import { MODLAR } from '../ayarlar.js';

// Biten bölümler, zorluk modu ve ses tercihi cihazda saklanır. Depolama kapalıysa oyun yine çalışır, yalnızca hatırlamaz.
const AD = 'bombali-labirent'; // Oyunun eski adı. Değişirse oyuncuların kayıtları kaybolur
const kayit = { surum: 2, bitenler: [], efekt: true, muzik: true, hikaye: false, ogretici: true, mod: 'normal', kesif: {}, son: null }; // son: en son oynanan köyün numarası

try {
  const eski = JSON.parse(localStorage.getItem(AD)) ?? {};
  if (eski.surum === 2 && Array.isArray(eski.bitenler)) // Sürüm 1'deki bölümler artık yok
    kayit.bitenler = eski.bitenler.filter(Number.isInteger);
  if (eski.surum === 2 && eski.kesif && typeof eski.kesif === 'object') kayit.kesif = eski.kesif;
  for (const k of ['efekt', 'muzik', 'hikaye']) if (typeof eski[k] === 'boolean') kayit[k] = eski[k];
  if (typeof eski.ogretici === 'boolean') kayit.ogretici = eski.ogretici;
  else if (kayit.bitenler.length || Object.keys(kayit.kesif).length) kayit.ogretici = false; // Oyunu zaten bilen
  if (Number.isInteger(eski.son)) kayit.son = eski.son;
  if (Object.hasOwn(MODLAR, eski.mod)) kayit.mod = eski.mod;
} catch { /* depolama yok ya da bozuk: varsayılanla devam */ }

function yaz() {
  try { localStorage.setItem(AD, JSON.stringify(kayit)); } catch { /* yazılamadı */ }
}

export const bittiMi = (no) => kayit.bitenler.includes(no);
export function bitir(no) {
  if (bittiMi(no)) return;
  kayit.bitenler.push(no);
  yaz();
}
// Yarım kalan köy: açılan geçitler ve bulunan eşyalar. Harita değiştiyse eski kayıt geçersizdir.
const ESKI_IZ = { 1: -706910274 }; // Geçitleri ve sandıkları aynı olan önceki harita: kayıt geçerli kalır
const iz = (b) => [...JSON.stringify([b.gecitler, b.mangallar, b.hazineler, b.yollar])].reduce((t, c) => (t * 31 + c.charCodeAt(0)) | 0, 7);
export function kesifOku(bolum) {
  const k = kayit.kesif[bolum.no];
  return k && (k.iz === iz(bolum) || k.iz === ESKI_IZ[bolum.no]) ? k.ozet : null;
}
export function kesifYaz(bolum, ozet) {
  if (ozet) kayit.kesif[bolum.no] = { iz: iz(bolum), ozet };
  else { delete kayit.kesif[bolum.no]; anlikYaz(bolum, null); }
  yaz();
}

// Kaldığın an (oyun/anlik.js): sık yazıldığı için her köyünki ayrı durur. Haritanın herhangi bir yeri değiştiyse geçersizdir.
const izler = new WeakMap();
function tamIz(b) {
  if (!izler.has(b)) izler.set(b, [...JSON.stringify(b)].reduce((t, c) => (t * 31 + c.charCodeAt(0)) | 0, 7));
  return izler.get(b);
}
const oku = (ad) => { try { return JSON.parse(localStorage.getItem(ad)); } catch { return null; } };
function sakla(ad, v) {
  try {
    if (v) localStorage.setItem(ad, JSON.stringify(v)); else localStorage.removeItem(ad);
    return true;
  } catch { return false; }
}
const anAdi = (bolum) => `${AD}-an-${bolum.no}`;
export function anlikOku(bolum) {
  const k = oku(anAdi(bolum));
  return k?.an && k.iz === tamIz(bolum) ? k.an : null;
}
export function anlikYaz(bolum, an) {
  if (an && kayit.son !== bolum.no) { kayit.son = bolum.no; yaz(); }
  return sakla(anAdi(bolum), an && { iz: tamIz(bolum), an });
}
export const sonKoy = () => kayit.son;

// Oyuncunun kendi kaydettiği anlar
export const KAYIT_YERI = 3;
const yerAdi = (n) => `${AD}-kayit-${n}`;
export function yerOku(n) {
  const k = oku(yerAdi(n));
  return k?.an ? { ...k, gecerli: (bolum) => k.iz === tamIz(bolum) } : null;
}
export const yereYaz = (n, bolum, an, bilgi) => sakla(yerAdi(n), { no: bolum.no, iz: tamIz(bolum), an, zaman: Date.now(), ...bilgi });
export function yerdenYukle(n, bolum) {
  const { an } = yerOku(n);
  kesifYaz(bolum, an.ozet);
  anlikYaz(bolum, an);
}
// Açılış hikâyesi izlendi mi? Bir kez kendiliğinden açılır.
export const hikayeGorulduMu = () => kayit.hikaye;
export function hikayeGoruldu() {
  kayit.hikaye = true;
  yaz();
}
// Öğretici köye girerken açılsın mı? 'Bir daha gösterme' işaretliyse açılmaz.
export const ogreticiAcilsinMi = () => kayit.ogretici;
export function ogreticiAyarla(acilsin) {
  kayit.ogretici = acilsin;
  yaz();
}
// Zorluk modu. Köye bir sonraki girişte geçerli olur; biten köyler ve keşif bütün modlarda ortaktır.
export const modOku = () => kayit.mod;
export function modYaz(mod) {
  kayit.mod = mod;
  yaz();
}
export const sesAcik = (tur) => kayit[tur];
export function sesAyarla(tur, acik) {
  kayit[tur] = acik;
  yaz();
}
