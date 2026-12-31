// Açılışta hesaplanan ağır işler telefonda saklanır; sonraki açılışlarda yeniden yapılmaz:
// boyanan köy zeminleri (resim), yontulan modeller ve yolların uzaklık haritası (sayı dizileri).
// Depo yoksa ya da dosya bozuksa hepsi eskisi gibi hesaplanır, oyun yine açılır.
import { BufferAttribute, BufferGeometry } from 'three';
import { hazirAlan, zeminAl } from '../oyun/zemin.js';

const ONEK = 'yaz-deftere-depo-';
// Derlenen dosyanın adında içeriğinin özeti vardır: oyun değişince eski dosyalar kullanılmaz
const DEPO = ONEK + import.meta.url.split('/').pop().split('?')[0];
const ACIK = Boolean(import.meta.env?.PROD) && 'caches' in globalThis;
const SURE = 2500; // Depo bundan uzun susarsa beklenmez
const TURLER = { Float32Array, Uint16Array, Uint32Array };

const adres = (ad) => new URL(`./depo/${ad}`, location.href).href;

// --- Sayı dizilerini tek dosyaya paketler: [başlığın boyu][başlık][diziler]
export function paketle(kayitlar) {
  const govde = [], baslik = [];
  let yer = 0;
  for (const { ad, diziler } of kayitlar) baslik.push({ ad, diziler: diziler.map(({ ad: d, dizi, boyut, oran }) => {
    const b = { d, tur: dizi.constructor.name, boyut, oran, yer, adet: dizi.length };
    const bos = (4 - (dizi.byteLength % 4)) % 4; // Diziler 4 baytlık sınırda başlar
    govde.push(dizi, new Uint8Array(bos));
    yer += dizi.byteLength + bos;
    return b;
  }) });
  let yazi = JSON.stringify(baslik);
  while (new TextEncoder().encode(yazi).length % 4) yazi += ' ';
  const y = new TextEncoder().encode(yazi);
  return new Blob([new Uint32Array([y.length]), y, ...govde]);
}
export function paketAc(tampon) {
  const boy = new Uint32Array(tampon, 0, 1)[0];
  return JSON.parse(new TextDecoder().decode(new Uint8Array(tampon, 4, boy))).map(({ ad, diziler }) => ({
    ad, diziler: diziler.map(({ d, tur, boyut, oran, yer, adet }) => ({ ad: d, boyut, oran, dizi: new TURLER[tur](tampon, 4 + boy + yer, adet) })),
  }));
}

export const geometridenDiziler = (g) => [
  ...Object.entries(g.attributes).map(([ad, a]) => ({ ad, dizi: a.array, boyut: a.itemSize, oran: a.normalized })),
  ...(g.index ? [{ ad: '', dizi: g.index.array, boyut: 1, oran: false }] : []),
];
export function dizilerdenGeometri(diziler) {
  const g = new BufferGeometry();
  for (const { ad, dizi, boyut, oran } of diziler) {
    const a = new BufferAttribute(dizi, boyut, oran);
    if (ad) g.setAttribute(ad, a); else g.setIndex(a);
  }
  return g;
}

// --- Bellekte bekleyenler
const resimler = new Map(); // Ad -> saklanmış zemin resmi
const modeller = new Map(); // Ad -> saklanmış geometri
const yeniResimler = new Map(); // Ad -> saklanacak tuval
let kullanilan = new Map(); // Bu köyde kullanılan geometriler
let eksik = false; // Bu köyün model dosyası yazılmalı mı?

// Köyün saklananlarını belleğe alır. Köy kurulmadan önce çağrılır.
export async function depodanGetir(bolum) {
  if (!ACIK) return;
  kullanilan = new Map();
  eksik = true;
  let bitti = false;
  const is = (async () => {
    const depo = await caches.open(DEPO);
    await Promise.all((await depo.keys()).map(async (istek) => {
      const ad = istek.url.split('/').pop();
      if (ad === `model-${bolum.no}`) {
        const kayitlar = paketAc(await (await depo.match(istek)).arrayBuffer());
        if (bitti) return;
        for (const k of kayitlar) {
          if (k.ad === 'alan') hazirAlan.set(bolum, k.diziler[0].dizi);
          else modeller.set(k.ad, dizilerdenGeometri(k.diziler));
        }
        eksik = false;
      } else if (ad.startsWith(`koy-${bolum.no}-`)) {
        const resim = await createImageBitmap(await (await depo.match(istek)).blob());
        if (!bitti) resimler.set(ad, resim);
      }
    }));
  })().catch(() => {});
  await Promise.race([is, new Promise((r) => { setTimeout(r, SURE); })]);
  bitti = true;
}

// Saklanmış zemin resmi. Bir kez kullanılır, sonra bellekten düşer.
export function zeminResmi(ad, en, boy) {
  const r = resimler.get(ad);
  resimler.delete(ad);
  return r?.width === en && r.height === boy ? r : null;
}
export function zeminSakla(ad, tuval) {
  if (ACIK) yeniResimler.set(ad, tuval);
}

export function hazirModel(ad, uret) {
  const g = modeller.get(ad);
  if (g) { modeller.delete(ad); return g; }
  eksik = true;
  return uret();
}
export function modelKullanildi(ad, geometri) {
  if (ACIK) kullanilan.set(ad, geometri);
}

// Yeni hesaplananları arkada yazar. Köy açıldıktan sonra çağrılır.
let yaziyor = false;
export async function depoyaYaz(bolum) {
  modeller.clear();
  if (!ACIK || yaziyor || !(yeniResimler.size || eksik)) return;
  yaziyor = true;
  try {
    const paket = eksik && paketle([
      { ad: 'alan', diziler: [{ ad: '', dizi: zeminAl(bolum, false).sabit, boyut: 1 }] },
      ...[...kullanilan].map(([ad, g]) => ({ ad, diziler: geometridenDiziler(g) })),
    ]);
    eksik = false;
    for (const ad of await caches.keys()) if (ad.startsWith(ONEK) && ad !== DEPO) await caches.delete(ad);
    const depo = await caches.open(DEPO);
    if (paket) await depo.put(adres(`model-${bolum.no}`), new Response(paket));
    for (const [ad, tuval] of yeniResimler) {
      yeniResimler.delete(ad);
      const resim = await new Promise((r) => { tuval.toBlob(r, 'image/webp', 0.95); });
      if (resim) await depo.put(adres(ad), new Response(resim));
      await new Promise((r) => { setTimeout(r, 300); }); // Oyun takılmasın diye araya nefes
    }
  } catch { yeniResimler.clear(); } // Yer yok ya da izin yok: her açılışta hesaplanır
  yaziyor = false;
}
