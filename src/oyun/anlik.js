// Oyunun o anki hâli: oyuncunun yeri ve canı, düşmanlar, kırılan sandıklar, sular, lav, boss…
// Yerdeki bomba ve alev saklanmaz: bomba çantaya döner, yanan başak kül olur.
import { dusmanOlustur } from './dusman.js';

const y2 = (n) => Math.round(n * 100) / 100;
const sirala = (liste, uygun) => liste.flatMap((v, i) => (uygun(v) ? [i] : []));
const ESYALAR = ['can', 'menzil', 'hiz', 'bomba', 'kalkan', 'cizme', 'kayaKiran', 'samandira', 'funye', 'kucukAnahtar'];

// Oyun bittiyse ya da son can gittiyse null verir.
export function anlikAl(d) {
  const { oyuncu: o, hepsi } = d;
  if (d.durum !== 'oynaniyor' || o.can <= 0) return null;
  const yer = o.bayilma > 0 ? d.dogusYeri(o.islak ? d.sonKuru : d.donus) : o; // Can kaybederken kapatılan oyun, doğulacak yerden sürer
  return {
    ozet: { ...d.ozet(), ...(d.lav && { donus: [y2(d.donus.x), y2(d.donus.z)] }) },
    oyuncu: { x: y2(yer.x), z: y2(yer.z), yon: o.yon.map(y2), ...Object.fromEntries(ESYALAR.map((e) => [e, o[e]])) },
    kirik: sirala(hepsi.engel, (e) => !d.engeller.includes(e)),
    dusman: d.dusmanlar.map((v) => { const p = v.ziplama?.b ?? v; return [v.tip, y2(p.x), y2(p.z), v.mahalle, Number(v.migfer), Number(v.samanCani)]; }),
    guc: d.gucler.map((g) => [g.tip, y2(g.x), y2(g.z)]),
    cikan: sirala(hepsi.hazine, (h) => !h.gizli),
    yuvaSure: d.yuvalar.map((v) => y2(v.sure)),
    kul: sirala([...d.tarla.obekler.values()], (b) => b.durum !== 'dolu'),
    anahtar: d.anahtar.durum,
    gezilen: [...d.gezilen],
    donus: [y2(d.donus.x), y2(d.donus.z)],
    vagon: d.vagonlar.map((v) => y2(v.s)),
    ...(d.gelgit && { gelgit: { yuksek: d.gelgit.yuksek, sure: y2(d.gelgit.sure), uyari: d.gelgit.uyari, uyariSuresi: d.gelgit.uyariSuresi } }),
    ...(d.lav && { lav: { kat: d.lav.kat, z: y2(d.lav.z), bekle: y2(d.lav.bekle) } }),
    ...(d.boss && { boss: d.boss.can }),
  };
}

// Yeni kurulmuş, ozet'i işlenmiş dünyaya anlık hâli geri koyar.
export function anlikKur(d, a) {
  const { oyuncu: o, hepsi } = d;
  Object.assign(o, a.oyuncu, { can: Math.min(d.mod.can, a.oyuncu.can), koruma: 2 }); // Dönünce toparlanacak kadar korunur
  d.engeller = hepsi.engel.filter((_, i) => !a.kirik.includes(i));
  d.dusmanlar = a.dusman.map(([tip, x, z, mahalle, migfer, samanCani]) => Object.assign(dusmanOlustur(++d.sonId, tip, x, z, Boolean(migfer)), { mahalle, samanCani: Boolean(samanCani) }));
  d.gucler = a.guc.map(([tip, x, z]) => ({ id: ++d.sonId, x, z, tip }));
  hepsi.hazine.forEach((h, i) => { h.gizli = !a.cikan.includes(i); });
  hepsi.fener.forEach((f, i) => { f.yaniyor = a.ozet.fener.includes(i); }); // Bekçinin söndürdükleri de sönük kalır
  d.yuvalar.forEach((v, i) => { v.sure = a.yuvaSure[i] ?? v.sure; });
  const obekler = [...d.tarla.obekler.values()];
  for (const i of a.kul) if (obekler[i]) obekler[i].durum = 'kul';
  if (d.anahtar.durum !== 'aktif' || a.anahtar !== 'pasif') d.anahtar.durum = a.anahtar; // Boss yenilirken kapatıldıysa zincir kırık başlar
  d.uyandi = d.kapi.acik = a.anahtar === 'alindi';
  d.gezilen = new Set(a.gezilen);
  d.donus = { x: a.donus[0], z: a.donus[1] };
  d.sonKuru = d.donus;
  d.vagonlar.forEach((v, i) => { v.s = a.vagon[i] ?? v.s; Object.assign(v, v.ray.yer(v.s)); });
  if (d.gelgit) { Object.assign(d.gelgit, a.gelgit); d.zemin.gelgit(d.gelgit.ad); }
  if (d.lav) Object.assign(d.lav, a.lav);
  if (d.boss && d.boss.can > 0) d.boss.can = a.boss;
}
