// Mantar Köyü ile Yanardağ Köyü'ne özgü kurallar
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AYAR } from '../src/ayarlar.js';
import { Boss } from '../src/oyun/boss.js';
import { Dunya } from '../src/oyun/dunya.js';
import { OLCEK } from '../src/veri/koyler.js';

const koy = (ek = {}) => ({
  en: 640, boy: 192, baslangic: [64, 96], anahtar: [600, 96], kapi: [560, 96],
  yollar: [{ en: 64, nokta: [[48, 96], [600, 96]] }],
  kirilanlar: [], dusmanlar: [], enCokDusman: 3, ...ek,
});
const kur = (ek) => new Dunya(koy(ek), { rastgele: () => 0.99 });
const bekle = (d, sure, yon = null) => { for (let t = 0; t < sure; t += 1 / 60) d.adim(1 / 60, yon); };
const olay = (d, tur) => d.olaylar.some((o) => o.tur === tur);
// Aşağıdan yukarı çıkan üç katlı yol
const dag = (ek) => new Dunya({
  en: 192, boy: 960, baslangic: [96, 900], anahtar: [96, 60], kapi: [96, 140], yollar: [{ en: 64, nokta: [[96, 920], [96, 40]] }],
  kirilanlar: [], dusmanlar: [], enCokDusman: 3, lav: { katlar: [960, 640, 320], sure: [40, 40, 1] }, ...ek,
}, { rastgele: () => 0.99 });

test('fener mantarı patlamayla yanar, yanık kalır, saklanır; anahtar alınınca söner', () => {
  const d = kur({ gece: true, fenerler: [[100, 70], [300, 70, 'yanik']] });
  assert.deepEqual(d.fenerler.map((f) => f.yaniyor), [false, true]);
  d.bombaBirak();
  d.bombalar[0].sure = 0.01;
  d.oyuncu.x = 9;
  bekle(d, 0.1);
  assert.ok(d.fenerler[0].yaniyor && olay(d, 'fenerYandi'));
  const e = kur({ gece: true, fenerler: [[100, 70], [300, 70, 'yanik']] });
  e.ilerlemeKur(JSON.parse(JSON.stringify(d.ozet())));
  assert.deepEqual(e.fenerler.map((f) => f.yaniyor), [true, true]);
  Object.assign(d.oyuncu, { x: d.anahtar.x, z: d.anahtar.z });
  bekle(d, 0.05);
  assert.ok(d.uyandi && d.fenerler.every((f) => !f.yaniyor));
});

test('zıpzıp mantar tekmelenen bombayı geri, dibine bırakılanı uzağa fırlatır', () => {
  const d = kur({ esyalar: ['cizme'], zipzip: [[256, 96]] });
  d.bombalar.push({ id: 1, x: 6, z: 3, sure: 9, menzil: 1, kayma: [1, 0] });
  bekle(d, 0.6);
  assert.ok(olay(d, 'zipzipladi') && d.bombalar[0].kayma[0] < -0.9, 'geldiği yöne seker');
  d.bombalar = [{ id: 2, x: 8.8, z: 3, sure: 9, menzil: 1 }];
  bekle(d, AYAR.zipzip.it - 0.05);
  assert.ok(!d.bombalar[0].kayma);
  bekle(d, 0.5);
  assert.ok(d.bombalar[0].x > 10, 'bırakılan bomba fırlar');
});

test('lav bulunulan katın tavanında durur, can alınca dibe çekilir', () => {
  const d = dag();
  bekle(d, AYAR.lav.ilk - 1);
  assert.equal(d.lav.z, 30, 'önce bekler');
  Object.assign(d.oyuncu, { x: 3, z: 21 });
  bekle(d, 20);
  assert.ok(d.lav.z < 26);
  const can = d.oyuncu.can;
  Object.assign(d.oyuncu, { x: 3, z: d.lav.z + 1 });
  bekle(d, 0.05);
  assert.equal(d.oyuncu.can, can - 1);
  assert.equal(d.lav.z, 30);
  Object.assign(d.oyuncu, { x: 3, z: 21 });
  for (let i = 0; i < 70 * 60; i++) { d.oyuncu.koruma = 9; d.adim(1 / 60, null); }
  assert.ok(d.lav.z >= 20, 'üst kata çıkılmadan oraya taşmaz');
});

test('üst kata çıkınca alttaki kat batar: düşman, sandık, yuva yanar; doğuş yeri yükselir', () => {
  const d = dag({ dusmanlar: [['gezgin', 96, 860]], kirilanlar: [['sandik', 80, 800]], yuvalar: [[110, 760]] });
  Object.assign(d.oyuncu, { x: 3, z: 18 });
  bekle(d, 0.05);
  assert.ok(olay(d, 'katDegisti') && d.lav.kat === 1);
  bekle(d, 8);
  assert.equal(d.lav.z, 20);
  assert.deepEqual([d.dusmanlar.length, d.engeller.length, d.yuvalar.length], [0, 0, 0]);
  assert.ok(!d.lav.lavda(d.dogusYeri(d.baslangic).x, d.dogusYeri(d.baslangic).z), 'lavın içinde doğulmaz');
  const e = dag({ kirilanlar: [['sandik', 80, 800]] });
  e.ilerlemeKur(JSON.parse(JSON.stringify(d.ozet())));
  assert.ok(e.lav.kat === 1 && e.oyuncu.z < 20 && e.engeller.length === 0, 'yarım kalan köy aynı kattan sürer');
});

test('lav değen mangal tutuşur; anahtar alınınca mühür açılır ve lav durmadan yükselir', () => {
  const d = dag({ mangallar: [['a', 96, 940, undefined, 'lav']], gecitler: [['muhur', 96, 110]] });
  bekle(d, AYAR.lav.ilk + 6);
  assert.ok(d.mangallar[0].yaniyor);
  Object.assign(d.oyuncu, { x: d.anahtar.x, z: d.anahtar.z });
  bekle(d, 0.05);
  assert.ok(d.uyandi && !d.gecitler.length);
  const z = d.lav.z;
  bekle(d, AYAR.lav.nefes + 4);
  assert.ok(d.lav.z < z - 2);
});

test('gayzer önce uyarır, sonra oyuncuyu ve düşmanı yakar, bombayı patlatır', () => {
  const d = kur({ gayzerler: [[256, 96]] }), g = d.gayzerler.liste[0];
  while (g.durum === 'bekle') d.adim(1 / 60, null);
  Object.assign(d.oyuncu, { x: 8, z: 3, koruma: 0 });
  bekle(d, AYAR.gayzer.uyari - 0.1);
  assert.equal(d.oyuncu.can, 3);
  d.bombalar.push({ id: 1, x: 8.5, z: 3, sure: 9, menzil: 1 });
  bekle(d, 0.2);
  assert.equal(d.oyuncu.can, 2);
  assert.equal(d.bombalar.length, 0);
});

test('Fitilhan fitil açar: kolun üstü yakar, arası güvenlidir; sonra sersemler', () => {
  const alan = [320, 96, 90];
  const d = kur({ halkalar: [], meydanlar: [[320, 96, 92]], boss: { ad: 'Fitilhan', model: 'fitilhan', can: 6, fitilli: true, alan } }), b = d.boss;
  assert.ok(b instanceof Boss && b.fitilli);
  Object.assign(d.oyuncu, { x: 12, z: 3, koruma: 0 });
  b.yon = [1, 0];
  b.fitille(d, 0);
  assert.equal(b.saldiri.kollar.length, AYAR.boss.fitilKolu);
  assert.ok(b.saldiri.kollar[0].uzun > 2);
  bekle(d, AYAR.boss.uyari.fitil + 0.1);
  assert.equal(d.oyuncu.can, 2, 'kolun üstü yakar');
  const e = kur({ meydanlar: [[320, 96, 92]], boss: { ad: 'Fitilhan', model: 'fitilhan', can: 6, fitilli: true, alan } });
  const a = Math.PI / AYAR.boss.fitilKolu;
  Object.assign(e.oyuncu, { x: e.boss.x + Math.cos(a) * 1.8, z: e.boss.z + Math.sin(a) * 1.8, koruma: 0 });
  e.boss.fitille(e, 0);
  bekle(e, AYAR.boss.uyari.fitil + AYAR.boss.vurusSuresi + 0.2);
  assert.equal(e.oyuncu.can, 3, 'kolların arası güvenli');
  assert.equal(e.boss.durum, 'sersem');
  assert.ok(OLCEK > 0);
});
