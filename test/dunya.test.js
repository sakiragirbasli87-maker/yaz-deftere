import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AYAR, MODLAR } from '../src/ayarlar.js';
import { Dunya } from '../src/oyun/dunya.js';
import { KOYLER } from '../src/veri/koyler.js';

// Düz bir yol, ortasında tarla. 32 birim = 1 adım; yol z = 3'te, genişliği 2 adım.
const koy = (ek = {}) => ({
  en: 640, boy: 192, baslangic: [64, 96], anahtar: [600, 96], kapi: [560, 96],
  yollar: [{ en: 64, nokta: [[48, 96], [600, 96]] }],
  kirilanlar: [], dusmanlar: [], enCokDusman: 3, ...ek,
});
const kur = (ek, sayi = 0.99) => new Dunya(koy(ek), { rastgele: () => sayi });
const bekle = (d, sure, yon = null) => { for (let t = 0; t < sure; t += 1 / 60) d.adim(1 / 60, yon); };

test('oyuncu her yöne yürür, duvarda kayarak ilerler', () => {
  const d = kur();
  bekle(d, 1, [0.7, 0.7]);
  assert.ok(d.oyuncu.x > 3.8, 'çapraz iterken duvar boyunca kaymalı');
  assert.ok(d.oyuncu.z <= 4 - AYAR.oyuncuBoyu + 0.02);
  assert.ok(d.zemin.alan(d.oyuncu.x, d.oyuncu.z) >= AYAR.oyuncuBoyu - 0.02);
});

test('bomba 2,5 saniyede patlar; duvarın arkasına geçmez, sandığı kırar', () => {
  const d = kur({ kirilanlar: [['sandik', 112, 96, 'menzil']] });
  assert.ok(d.bombaBirak());
  assert.ok(!d.bombaBirak(), 'tek bomba hakkı');
  bekle(d, 2.4, [-1, 0]);
  assert.equal(d.engeller.length, 1);
  const alan = d.etkiAlani(d.bombalar[0]);
  assert.ok(Math.max(...alan.uz) <= AYAR.patlamaBoyu.ilk + 1e-6);
  assert.ok(alan.uz[12] < 1.2, 'aşağıdaki duvarda durmalı');
  bekle(d, 0.15);
  assert.equal(d.engeller.length, 0);
  assert.equal(d.gucler[0].tip, 'menzil');
});

test('oyuncu bıraktığı bombadan çıkar ama geri giremez', () => {
  const d = kur();
  d.bombaBirak();
  bekle(d, 0.6, [1, 0]);
  assert.ok(d.oyuncu.x > 3);
  bekle(d, 1, [-1, 0]);
  assert.ok(d.oyuncu.x > d.bombalar[0].x + 0.55);
});

test('bombalar zincirleme patlar', () => {
  const d = kur();
  d.oyuncu.bomba = 2;
  d.bombaBirak();
  d.oyuncu.x += 1.2;
  d.bombaBirak();
  d.bombalar[0].sure = 0.01;
  d.oyuncu.x = 10;
  d.adim(1 / 60, null);
  assert.equal(d.bombalar.length, 0);
});

test('can kaybı: başlangıca döner, kısa süre dokunulmazdır; üçüncüde oyun biter', () => {
  const d = kur();
  d.oyuncu.x = 6;
  d.hasarAl();
  d.hasarAl();
  assert.equal(d.oyuncu.can, 2);
  bekle(d, 1);
  assert.ok(Math.abs(d.oyuncu.x - 2) < 0.01 && d.oyuncu.koruma > 0);
  for (let i = 0; i < 2; i++) { bekle(d, 3.5); d.hasarAl(); }
  bekle(d, 1);
  assert.equal(d.durum, 'kaybetti');
});

test('patlama tarlayı tutuşturur, ateş rüzgâra doğru yayılır ve söner', () => {
  const d = kur({ tarlalar: [[[160, 40], [480, 40], [480, 150], [160, 150]]] }, 0.45);
  d.patlat([{ x: 8, z: 3, menzil: 1 }]);
  assert.ok(d.tarla.yananlar.size > 4);
  assert.ok(d.tarla.yaniyor(8, 3));
  bekle(d, 4);
  const kul = [...d.tarla.obekler.values()].filter((o) => o.durum !== 'dolu').map((o) => o.x);
  assert.ok(Math.max(...kul) - 8 > 8 - Math.min(...kul) + 1, 'rüzgâr sağa esiyor');
  bekle(d, 9);
  assert.equal(d.tarla.yananlar.size, 0);
});

test('yangın düşmanı yakar, oyuncuyu da', () => {
  const d = kur({ tarlalar: [[[160, 40], [480, 40], [480, 150], [160, 150]]], dusmanlar: [['gezgin', 260, 96]] }, 0.45);
  const o = d.tarla.obek(260 / 32, 3);
  d.tarla.tutustur(o);
  d.tarla.tutustur(d.tarla.obek(300 / 32, 3));
  d.dusmanlar[0].samanCani = false;
  Object.assign(d.oyuncu, { x: 300 / 32, z: 3 });
  d.adim(1 / 60, null);
  assert.equal(d.dusmanlar.length, 0);
  assert.equal(d.oyuncu.can, 2);
});

test('yanan başağın yanındaki balya dağılır, tahta sandık dağılmaz', () => {
  const d = kur({ tarlalar: [[[160, 40], [480, 40], [480, 150], [160, 150]]], kirilanlar: [['saman', 300, 80], ['sandik', 400, 96]] }, 0.45);
  d.oyuncu.koruma = 99;
  d.patlat([{ x: 8, z: 3, menzil: 1 }]);
  bekle(d, 6);
  assert.deepEqual(d.engeller.map((e) => e.tur), ['sandik']);
});

test('yuva düşman çıkarır, sınırı aşmaz, bombalanınca durur', () => {
  const d = kur({ yuvalar: [[480, 96]] });
  d.oyuncu.koruma = 999;
  bekle(d, AYAR.yuva.ilk + AYAR.yuva.ara * 5);
  assert.equal(d.dusmanlar.length, 3);
  d.dusmanlar = [];
  d.patlat([{ x: 480 / 32 - 1, z: 3, menzil: 1 }]);
  assert.equal(d.yuvalar.length, 0);
  bekle(d, 20);
  assert.equal(d.dusmanlar.length, 0);
});

test('kovalayan oyuncuya ulaşır; anahtar alınınca gezginler de kovalar', () => {
  const d = kur({ anahtar: [500, 96], dusmanlar: [['kovalayan', 160, 96], ['gezgin', 420, 96]] });
  bekle(d, 5);
  assert.ok(d.oyuncu.can < 3);
  Object.assign(d.oyuncu, { x: d.anahtar.x, z: d.anahtar.z, bayilma: 0, koruma: 1 });
  d.adim(1 / 60, null);
  assert.equal(d.anahtar.durum, 'alindi');
  assert.ok(d.kapi.acik && d.uyandi);
  bekle(d, 0.5);
  assert.ok(d.dusmanlar.every((x) => x.kovaliyor));
});

test('kuşatma: iki yol varsa ikinci kovalayan öbür yoldan gelir', () => {
  const d = new Dunya({
    en: 512, boy: 512, baslangic: [256, 446], anahtar: [30, 30], kapi: [480, 30], enCokDusman: 9,
    halkalar: [{ yer: [256, 256, 190], en: 60 }], kirilanlar: [],
    dusmanlar: [['kovalayan', 240, 66], ['kovalayan', 214, 72]],
  }, { rastgele: () => 0.5 });
  AYAR.kovalamaMenzili += 20;
  d.oyuncu.koruma = 99;
  bekle(d, 5);
  AYAR.kovalamaMenzili -= 20;
  const [a, b] = d.dusmanlar;
  assert.ok((a.x - 8) * (b.x - 8) < 0, `iki yandan gelmeli: ${a.x.toFixed(1)}, ${b.x.toFixed(1)}`);
});

test('kapı anahtarsız geçilmez, anahtarla bölüm biter', () => {
  const d = kur();
  Object.assign(d.oyuncu, { x: 16, z: 3 });
  bekle(d, 1, [1, 0]);
  assert.ok(d.oyuncu.x < d.kapi.x);
  assert.equal(d.durum, 'oynaniyor');
  d.kapi.acik = true;
  bekle(d, 1, [1, 0]);
  assert.equal(d.durum, 'kazandi');
});

// ---- Zindan düzeni: iki mahalle, aralarında geçit
const oda = (gecit, ek = {}) => kur({
  gecitler: [gecit], mahalleler: [['Ön', 64, 96], ['Arka', 500, 96]], kapi: [48, 96], anahtar: [590, 96], ...ek,
});

test('kapalı geçitten geçilmez, arkadakiler uyur; barikat bombayla açılır', () => {
  const d = oda(['barikat', 300, 96], { dusmanlar: [['kovalayan', 340, 96]] });
  d.oyuncu.koruma = 999;
  for (const yon of [[1, 0], [0.8, 0.6], [0.8, -0.6]]) bekle(d, 4, yon);
  assert.ok(d.oyuncu.x < 300 / 32 - 0.5, 'barikatın yanından sızmamalı');
  assert.ok(d.uykuda(d.dusmanlar[0]) && !d.dusmanlar[0].hareketli);
  d.patlat([{ x: 8, z: 3, menzil: 1 }]);
  assert.equal(d.gecitler.length, 0);
  assert.ok(!d.dusmanlar.some((v) => d.uykuda(v)));
  assert.equal(d.olaylariAl().find((o) => o.tur === 'mahalleAcildi').ad, 'Arka');
});

test('kilitli geçit bombaya dayanır, küçük anahtarla açılır', () => {
  const d = oda(['kilit', 300, 96], { hazineler: [['kucukAnahtar', 160, 96]] });
  d.oyuncu.koruma = 99;
  d.patlat([{ x: 8, z: 3, menzil: 1 }]);
  assert.equal(d.gecitler.length, 1);
  Object.assign(d.oyuncu, { x: 300 / 32 - 1, z: 3 });
  bekle(d, 0.2, [1, 0]);
  assert.equal(d.gecitler.length, 1);
  Object.assign(d.oyuncu, { x: 4, z: 3 });
  bekle(d, 0.3, [1, 0]);
  assert.equal(d.oyuncu.kucukAnahtar, 1);
  Object.assign(d.oyuncu, { x: 300 / 32 - 1, z: 3 });
  bekle(d, 0.2, [1, 0]);
  assert.equal(d.gecitler.length, 0);
  assert.equal(d.oyuncu.kucukAnahtar, 0);
});

test('sürgü yalnız kendi tarafından açılır', () => {
  const d = oda(['surgu', 300, 96, 'Arka']);
  Object.assign(d.oyuncu, { x: 300 / 32 - 1, z: 3 });
  bekle(d, 0.3, [1, 0]);
  assert.equal(d.gecitler.length, 1);
  Object.assign(d.oyuncu, { x: 300 / 32 + 1, z: 3 });
  bekle(d, 0.3, [-1, 0]);
  assert.equal(d.gecitler.length, 0);
});

test('mangalların hepsi yanınca geçit açılır; tarla yangını da yakar', () => {
  const d = oda(['mangal', 400, 96, 'a'], { mangallar: [['a', 128, 80], ['a', 260, 96]], tarlalar: [[[200, 60], [330, 60], [330, 140], [200, 140]]] });
  d.oyuncu.koruma = 99;
  d.patlat([{ x: 3, z: 3, menzil: 1 }]);
  assert.deepEqual(d.mangallar.map((m) => m.yaniyor), [true, false]);
  assert.equal(d.gecitler.length, 1);
  d.tarla.yak((o) => Math.hypot(o.x - 9.8, o.z - 3) < 0.5);
  d.rastgele = () => 0;
  d.tarla.rastgele = () => 0;
  bekle(d, 3);
  assert.equal(d.gecitler.length, 0);
});

test('tekmelenen bomba dar yoldan geçer, oyuncu geçemez', () => {
  const d = kur({ yollar: [{ en: 64, nokta: [[48, 96], [200, 96]] }, { en: 16, nokta: [[190, 96], [300, 96], [340, 120]] }], mangallar: [['a', 340, 120]], anahtar: [60, 96], anahtarKosulu: 'temizle', kapi: [48, 96] });
  Object.assign(d.oyuncu, { x: 5, z: 3, cizme: true, koruma: 99 });
  d.bombaBirak();
  d.oyuncu.x = 4.2;
  bekle(d, 2.2, [1, 0]);
  assert.ok(d.bombalar[0].x > 9.5, `bomba dar yolun sonuna varmalı: ${d.bombalar[0].x}`);
  assert.ok(d.oyuncu.x < 7.5);
  bekle(d, 0.5);
  assert.ok(d.mangallar[0].yaniyor);
});

test('temizlenen mahallede hazine ortaya çıkar; can kaybında yeni mahallenin girişine dönülür', () => {
  const d = oda(['barikat', 300, 96], { hazineler: [['can', 480, 96, 'temizle']], dusmanlar: [['gezgin', 540, 96]] });
  d.patlat([{ x: 8, z: 3, menzil: 1 }]);
  bekle(d, 0.6);
  assert.ok(d.hazineler[0].gizli);
  d.dusmanlar = [];
  Object.assign(d.oyuncu, { x: 12, z: 3 });
  bekle(d, 0.3);
  assert.ok(!d.hazineler[0].gizli);
  d.hasarAl();
  bekle(d, 1);
  assert.ok(Math.abs(d.oyuncu.x - 12) < 0.3);
  Object.assign(d.oyuncu, { x: 480 / 32 - 1, z: 3 });
  bekle(d, 0.3, [1, 0]);
  assert.equal(d.oyuncu.can, 3);
});

test('kaya geçit Kaya Kıran olmadan yıkılmaz; keşif saklanır, düşmanlar geri gelir', () => {
  const ek = { gecitler: [['kaya', 256, 96], ['barikat', 416, 96]], mahalleler: [['A', 64, 96], ['B', 336, 96], ['C', 500, 96]], hazineler: [['kayaKiran', 128, 80], ['kucukAnahtar', 336, 80, 'temizle']], dusmanlar: [['gezgin', 336, 96]] };
  const d = kur(ek);
  d.oyuncu.koruma = 99;
  const kaya = d.gecitler[0];
  d.kir(kaya);
  assert.ok(d.gecitler.includes(kaya));
  d.gucVer('kayaKiran');
  d.hazineler[0].acik = true;
  d.kir(kaya);
  assert.ok(!d.gecitler.includes(kaya));
  assert.equal(d.mahalle.acik.size, 2);
  d.dusmanlar = [];
  const ozet = JSON.parse(JSON.stringify(d.ozet()));
  const y = new Dunya(koy(ek), { rastgele: () => 0.99, ilerleme: ozet });
  assert.equal(y.gecitler.length, 1);
  assert.equal(y.mahalle.acik.size, 2);
  assert.ok(y.oyuncu.kayaKiran && y.hazineler[0].acik && y.hazineler[1].gizli);
  assert.equal(y.dusmanlar.length, 1);
  bekle(y, 0.5);
  assert.deepEqual(y.ozet(), ozet);
  y.oyuncu.menzil = 3;
  assert.equal(y.ozet().menzil, 3);
  assert.equal(y.ozet(true).menzil, 2, 'canlar bitince bir seviye düşer');
  y.oyuncu.bomba = 4;
  assert.equal(new Dunya(koy(ek), { ilerleme: y.ozet() }).oyuncu.bomba, 1, 'köye her girişte 1 bomba');
  assert.equal(new Dunya(koy(ek), { ilerleme: { ...y.ozet(), bomba: 4 } }).oyuncu.bomba, 1, 'eski kayıtla da 1 bomba');
});

test('köy açıldıkça zorlaşır; miğferli düşman iki patlamada yenilir', () => {
  const d = kur({ gecitler: [['barikat', 256, 96]], mahalleler: [['A', 64, 96], ['B', 336, 96]], dusmanlar: [['gezgin', 160, 96, 'migfer']] });
  d.oyuncu.koruma = 99;
  const once = [d.zorluk(), d.enCokDusman];
  d.gecitAc(d.gecitler[0]);
  assert.ok(d.zorluk() > once[0] && d.enCokDusman > once[1]);
  assert.ok(d.zorluk(d.mahalle.no('B')) > d.zorluk(d.mahalle.no('A')), 'uzak mahalle daha sert');
  assert.ok(new Dunya({ ...koy(), no: 3 }).zorluk() > new Dunya({ ...koy(), no: 2 }).zorluk());
  const e = d.dusmanlar[0];
  const vur = () => { d.bombalar.push({ id: 900 + d.t, x: e.x, z: e.z, sure: 0, menzil: 1 }); };
  vur();
  bekle(d, 0.7);
  assert.equal(d.dusmanlar.length, 1, 'ilk patlama yalnız miğferi uçurur');
  assert.ok(!e.migfer);
  bekle(d, 0.6);
  vur();
  bekle(d, 0.1);
  assert.equal(d.dusmanlar.length, 0);
});

test('mangallı geçit eksik mangalı gösterir; yetişilmeyen için önce çizmeyi söyler', () => {
  const d = kur({
    yollar: [{ en: 64, nokta: [[48, 96], [600, 96]] }, { en: 16, nokta: [[128, 120], [128, 170]] }],
    gecitler: [['mangal', 400, 96, 'a']], mangallar: [['a', 128, 170, 'A'], ['a', 260, 80]], hazineler: [['cizme', 200, 80]], mahalleler: [['A', 64, 96], ['B', 500, 96]],
  });
  d.oyuncu.koruma = 99;
  assert.deepEqual(d.mangallar.map((m) => m.uzak), [true, false]);
  assert.equal(d.hedef(), null);
  Object.assign(d.oyuncu, { x: 11.2, z: 3 });
  bekle(d, 0.3, [1, 0]);
  assert.equal(d.mangalIpucu(d.gecitler[0]).is, 'yak');
  assert.equal(d.hedef().tur, 'mangal');
  d.mangalYak(d.mangallar[1]);
  assert.equal(d.mangalIpucu(d.gecitler[0]).is, 'cizme');
  assert.equal(d.hedef(), null); // Sandığın yeri okla gösterilmez
  d.gucVer('cizme');
  assert.equal(d.mangalIpucu(d.gecitler[0]).is, 'tekme');
  d.mangalYak(d.mangallar[0]);
  assert.equal(d.hedef(), null);
});

test('samandaki düşmanın bir canı fazladır, açıktakinin değildir', () => {
  const d = kur({ tarlalar: [[[160, 40], [330, 40], [330, 150], [160, 150]]], dusmanlar: [['gezgin', 260, 96], ['gezgin', 420, 96]] }, 0.45);
  d.oyuncu.koruma = 99;
  const [icteki, distaki] = d.dusmanlar;
  assert.deepEqual([d.samanda(icteki), d.samanda(distaki)], [true, false]);
  const vur = () => { d.patlamalar = [icteki, distaki].map((e) => ({ ...d.etkiAlani({ x: e.x, z: e.z, menzil: 1 }), kalan: 0.1 })); d.hasarlar(); };
  vur();
  assert.deepEqual(d.dusmanlar, [icteki]);
  vur(); // Aynı patlama ikinci kez vurmaz
  assert.equal(d.dusmanlar.length, 1);
  assert.ok(icteki.sersem > 0);
  icteki.korunma = icteki.sersem = 0;
  vur();
  assert.equal(d.dusmanlar.length, 0);
});

test('kutuların arasında sıkışan düşman üstlerinden atlayıp çıkar, kapalı geçidi aşmaz', () => {
  const kutular = [['sandik', 200, 72], ['sandik', 200, 96], ['sandik', 200, 120], ['sandik', 290, 72], ['sandik', 290, 96], ['sandik', 290, 120]];
  const d = kur({ kirilanlar: kutular, dusmanlar: [['gezgin', 245, 96]] }, 0.45);
  d.oyuncu.koruma = 99;
  const [e] = d.dusmanlar;
  bekle(d, 6);
  assert.ok(e.x < 200 / 32 || e.x > 290 / 32, `x ${e.x * 32}`);
  // Bir yanı kutu, öbür yanı kapalı barikat: kutunun üstünden atlar, barikatı aşmaz
  const k = oda(['barikat', 400, 96], { kirilanlar: kutular.slice(3).map(([t, , y]) => [t, 320, y]), dusmanlar: [['gezgin', 362, 96]] });
  k.oyuncu.koruma = 99;
  for (let i = 0; i < 600; i++) { k.adim(1 / 60, null); assert.ok(k.dusmanlar[0].x < 400 / 32); }
  assert.ok(k.dusmanlar[0].x < 320 / 32, `x ${k.dusmanlar[0].x * 32}`);
});

// Karşılıklı iki iskele: arasında alçak iskele (z = 3) ve tekne (z = 6). Dışı denizdir
const liman = (ek = {}) => new Dunya({
  en: 640, boy: 320, baslangic: [64, 96], anahtar: [600, 200], kapi: [560, 200], karalar: [[[-90, -90], [30, -90], [30, 420], [-90, 420]]],
  yollar: [{ en: 48, nokta: [[64, 96], [224, 96]] }, { en: 48, nokta: [[352, 96], [600, 96], [600, 200]] }, { en: 48, nokta: [[200, 96], [200, 192]] }, { en: 48, nokta: [[376, 96], [376, 192]] }],
  alcaklar: [{ en: 42, nokta: [[224, 96], [352, 96]] }], tekneler: [[[200, 192], [376, 192]]],
  kirilanlar: [], dusmanlar: [], enCokDusman: 3, ...ek,
}, { rastgele: () => 0.99 });

test('gelgit: alçakken alçak iskele, yüksekken tekne yürünür; dönmeden önce uyarır', () => {
  const d = liman();
  assert.ok(d.zemin.alan(9, 3) > 0.3 && d.zemin.alan(9, 6) < 0);
  bekle(d, AYAR.gelgit.sure - AYAR.gelgit.uyari + 0.1);
  assert.ok(d.gelgit.uyari && d.olaylariAl().some((o) => o.tur === 'gelgitUyari' && o.yukseliyor));
  assert.ok(d.zemin.alan(9, 3) > 0.3, 'uyarı sürerken yol açık kalmalı');
  bekle(d, AYAR.gelgit.uyari);
  assert.ok(d.gelgit.yuksek && d.zemin.alan(9, 3) < 0 && d.zemin.alan(9, 6) > 0.3);
});

test('suya kapılan bir can kaybeder ve son bastığı kuru yere döner; kalkan korur', () => {
  const d = liman();
  bekle(d, 1.2, [1, 0]);
  const kuru = d.oyuncu.x;
  assert.ok(d.zemin.kuru(kuru, d.oyuncu.z, 0.25));
  d.oyuncu.x = 9;
  d.gelgit.sure = 0.01;
  d.gelgit.uyari = true;
  d.adim(1 / 60, null);
  assert.equal(d.oyuncu.can, MODLAR.normal.can - 1);
  bekle(d, AYAR.bayilmaSuresi + 0.1);
  assert.ok(d.zemin.kuru(d.oyuncu.x, d.oyuncu.z, 0.2) && Math.abs(d.oyuncu.x - kuru) < 0.8);
  Object.assign(d.oyuncu, { x: 9, z: 6, kalkan: true, koruma: 0 });
  Object.assign(d.gelgit, { sure: 0.01, uyari: true });
  d.adim(1 / 60, null);
  assert.equal(d.oyuncu.can, MODLAR.normal.can - 1);
  assert.ok(d.zemin.kuru(d.oyuncu.x, d.oyuncu.z, 0.2));
});

test('düşman uyarıda alçak iskeleden kaçar; kaçamayan suya kapılır', () => {
  const d = liman({ dusmanlar: [['gezgin', 290, 96]] });
  Object.assign(d.gelgit, { sure: AYAR.gelgit.uyari + 0.01 });
  bekle(d, AYAR.gelgit.uyari + 0.2);
  assert.equal(d.dusmanlar.length, 1);
  assert.ok(d.zemin.kuru(d.dusmanlar[0].x, d.dusmanlar[0].z));
  Object.assign(d.dusmanlar[0], { x: 9, z: 6 });
  Object.assign(d.gelgit, { sure: 0.01, uyari: true });
  d.adim(1 / 60, null);
  assert.equal(d.dusmanlar.length, 0);
});

test('alev suyun üstünden geçer; kampana suları hemen döndürür', () => {
  const d = liman({ kampanalar: [[128, 80]] });
  const alan = d.etkiAlani({ x: 7, z: 3.3, menzil: 1 });
  assert.ok(alan.uz[36] > 1.7, 'kuzeydeki denize uzanmalı');
  d.patlat([{ x: 4.8, z: 3, menzil: 1 }]);
  assert.ok(d.gelgit.uyari && d.gelgit.sure <= AYAR.gelgit.kampana);
  bekle(d, AYAR.gelgit.kampana + 0.05);
  assert.ok(d.gelgit.yuksek);
});

test('Can Simidi olmadan bomba suya girmez, olunca yüzüp denizdeki mangalı yakar', () => {
  const kurulum = { mangallar: [['a', 128, 200]], esyalar: ['cizme'] };
  const dene = (samandira) => {
    const d = liman(kurulum);
    Object.assign(d.oyuncu, { x: 4, z: 2.95, samandira });
    d.bombaBirak();
    d.oyuncu.z = 2.3;
    d.bombalar[0].ustunde = false;
    for (let t = 0; t < 1 && !d.bombalar[0].kayma && !d.bombalar[0].yuzuyor; t += 1 / 60) d.adim(1 / 60, [0, 1]);
    bekle(d, 2.6);
    return d;
  };
  assert.ok(!dene(false).mangallar[0].yaniyor);
  assert.ok(dene(true).mangallar[0].yaniyor);
});

test('anahtar alınınca temizlenmiş mahallelere kovalayanlar döner', () => {
  const d = kur({ dusmanlar: [['gezgin', 400, 96], ['gezgin', 440, 96], ['gezgin', 90, 96]], baskin: 2, anahtar: [80, 96] });
  d.dusmanlar = [];
  bekle(d, 0.2, [1, 0]);
  assert.equal(d.anahtar.durum, 'alindi');
  assert.equal(d.dusmanlar.length, 2);
  assert.ok(d.dusmanlar.every((e) => e.tip === 'kovalayan' && Math.hypot(e.x - d.oyuncu.x, e.z - d.oyuncu.z) > 6));
});

// Geniş alan, içinde dönen ray. Vagon (160, 160)'tan başlar.
const maden = (ek = {}) => new Dunya(koy({
  en: 640, boy: 640, baslangic: [320, 320], anahtar: [320, 200], kapi: [80, 80],
  yollar: [{ en: 480, nokta: [[290, 320], [350, 320]] }],
  raylar: [{ hiz: 2, vagon: 1, nokta: [[200, 200], [440, 200], [440, 440], [200, 440]] }], ...ek,
}), { rastgele: () => 0.5 });

test('vagon önündekini ezer: oyuncu can kaybeder, düşman ölür', () => {
  const d = maden();
  const v = d.vagonlar[0], once = v.ray.yer(v.s + 1);
  Object.assign(d.oyuncu, { x: once.x, z: once.z, koruma: 0 });
  bekle(d, 0.7);
  assert.equal(d.oyuncu.can, MODLAR.normal.can - 1);
  assert.ok(d.olaylariAl().some((o) => o.tur === 'ezildi'));
  const e = maden({ dusmanlar: [['gezgin', 320, 240]] });
  const w = e.vagonlar[0];
  Object.assign(e.dusmanlar[0], { x: w.x, z: w.z });
  e.adim(1 / 60, null);
  assert.equal(e.dusmanlar.length, 0);
});

test('rayın yanına bırakılan bomba vagonla gider; süresi dolunca vagonda patlar', () => {
  const d = maden();
  const v = d.vagonlar[0];
  Object.assign(d.oyuncu, { x: v.x + 0.8, z: v.z + 0.8, koruma: 9 });
  assert.ok(d.bombaBirak());
  const b = d.bombalar[0], ilk = { x: b.x, z: b.z };
  assert.equal(b.vagon, v);
  bekle(d, 2);
  assert.ok(Math.hypot(b.x - ilk.x, b.z - ilk.z) > 2.5);
  assert.ok(Math.hypot(b.x - v.x, b.z - v.z) < 0.01);
  bekle(d, 0.6);
  assert.equal(d.bombalar.length, 0);
});

test('Fünye varken vagondaki bomba düğmeyi bekler', () => {
  const d = maden();
  const v = d.vagonlar[0];
  Object.assign(d.oyuncu, { x: v.x + 0.8, z: v.z + 0.8, koruma: 9, funye: true });
  d.bombaBirak();
  bekle(d, 4);
  assert.ok(d.patlatilabilir, 'fitil sönmüş olmalı');
  assert.ok(d.bombaBirak());
  bekle(d, 0.05);
  assert.equal(d.bombalar.length, 0);
  assert.ok(!d.patlatilabilir);
});

const bosslu = () => {
  const d = maden({ raylar: [], boss: { ad: 'Deneme', model: 'kazanbas', can: 2, alan: [320, 320, 200] } });
  Object.assign(d.oyuncu, { x: 7, z: 10, koruma: 0 });
  d.adim(1 / 60, null);
  return d;
};

test('boss oyuncu alana girince uyanır, ayrılınca uyur, canı azalmış kalır', () => {
  const d = bosslu();
  assert.equal(d.boss.durum, 'yuru');
  d.boss.can = 1;
  Object.assign(d.oyuncu, { x: 2.9, z: 3 });
  d.adim(1 / 60, null);
  assert.equal(d.boss.durum, 'uyku');
  assert.equal(d.boss.can, 1);
});

test('boss yalnız sersemken hasar alır; yenilince anahtar serbest kalır', () => {
  const d = bosslu(), b = d.boss;
  assert.equal(d.anahtar.durum, 'pasif');
  b.bombaDegdi(d);
  assert.equal(b.can, 2);
  for (const kalan of [1, 0]) {
    b.koruma = 0;
    b.sersemlet(3);
    b.bombaDegdi(d);
    assert.equal(b.can, kalan);
  }
  d.oyuncu.koruma = 9;
  bekle(d, AYAR.boss.yenilme + 0.2);
  assert.equal(b.durum, 'yok');
  assert.equal(d.anahtar.durum, 'aktif');
});

test('yenilen boss, canlar bitip yeniden başlayınca yenik kalır', () => {
  const d = bosslu();
  d.boss.can = 0;
  const y = new Dunya(d.bolum, { ilerleme: JSON.parse(JSON.stringify(d.ozet(true))) });
  assert.equal(y.boss.durum, 'yok');
  assert.equal(y.anahtar.durum, 'aktif');
  Object.assign(y.oyuncu, { x: 7, z: 10, koruma: 0 });
  bekle(y, 0.3);
  assert.equal(y.boss.durum, 'yok');
});

test('vagon boss\'u sersemletir ama art arda değil', () => {
  const d = bosslu(), b = d.boss, v = { x: b.x, z: b.z };
  b.vagonDegdi(v, d);
  assert.equal(b.durum, 'sersem');
  b.gec('yuru', 0);
  b.vagonDegdi(v, d);
  assert.equal(b.durum, 'yuru');
});

test('düşmana değince can gider; duvarın ardındaki düşman ve kısa dokunulmazlık can almaz', () => {
  for (const tip of ['gezgin', 'kovalayan', 'kacan']) {
    const d = kur({ dusmanlar: [[tip, 160, 96]] });
    const o = d.oyuncu, e = d.dusmanlar[0];
    const dene = (u) => { Object.assign(o, { can: 3, koruma: 0, bayilma: 0, kalkan: false }); Object.assign(e, { x: o.x + u, z: o.z, cikis: 0 }); d.hasarlar(); return o.can; };
    assert.equal(dene(0.95), 3, `${tip} değmeden can gitmez`);
    assert.equal(dene(0.75), 2, `${tip} değince can gider`);
    d.zemin = Object.assign(Object.create(d.zemin), { gorus: () => false });
    assert.equal(dene(0.75), 3, `${tip} çitin ardından can almaz`);
  }
  assert.ok(AYAR.korumaSuresi <= 1.5);
});

test('can kaybından sonra düşmanın dibinde değil, uzağında ve gezilmiş yerde doğulur', () => {
  const d = kur({ dusmanlar: [['gezgin', 160, 96]] });
  const e = d.dusmanlar[0];
  bekle(d, 0.1);
  Object.assign(e, { x: d.donus.x, z: d.donus.z });
  const y = d.dogusYeri(d.donus);
  assert.ok(Math.hypot(y.x - e.x, y.z - e.z) >= AYAR.dogusUzakligi.dusman, 'düşmandan uzak');
  assert.ok(d.gezilen.has(d.mahalle.bul(y.x, y.z)));
  Object.assign(e, { x: d.donus.x + 40, z: d.donus.z });
  assert.deepEqual(d.dogusYeri(d.donus), { x: d.donus.x, z: d.donus.z }, 'tehlike yoksa yeri değişmez');
});

test('Kolay, Normal ve Zor: her köyde sıralı; her modda köyler ilerledikçe zorlaşır', () => {
  const hazir = KOYLER.filter((k) => k.hazir);
  const olc = (k, mod) => {
    const d = new Dunya(k, { mod, rastgele: () => 0.5 });
    for (const g of [...d.gecitler]) d.mahalle.gecitAc(g.id);
    return { d, sinir: d.enCokDusman, menzil: d.yolSiniri(), dizili: d.dusmanlar.length, migfer: d.dusmanlar.filter((e) => e.migfer).length };
  };
  for (const k of hazir) {
    const [a, b, c] = ['kolay', 'normal', 'zor'].map((m) => olc(k, m));
    for (const n of ['sinir', 'menzil']) assert.ok(a[n] < b[n] && b[n] < c[n], `${k.ad} ${n}`);
    assert.ok(a.dizili < b.dizili && b.dizili === c.dizili && b.migfer < c.migfer, k.ad);
    assert.equal(b.dizili, k.dusmanlar.length);
    // Seyreltme hiçbir mahalleyi boşaltmaz: hazine ve kilit düzeni bozulmasın
    const dolu = (d) => new Set(d.dusmanlar.map((e) => e.mahalle)).size;
    assert.equal(dolu(a.d), dolu(b.d));
    for (const { d } of [a, b, c]) assert.equal(d.oyuncu.bomba, 1);
  }
  for (const mod of Object.keys(MODLAR)) {
    const s = hazir.map((k) => olc(k, mod));
    for (let i = 1; i < s.length; i++) assert.ok(s[i].menzil > s[i - 1].menzil, `${mod} ${i + 1}. köy`);
  }
  assert.ok(AYAR.dusmanHizi.sinir < AYAR.oyuncuHizi, 'oyuncu her modda düşmandan hızlıdır');
  assert.equal(new Dunya(koy(), { mod: 'kolay' }).oyuncu.can, 5);
  assert.equal(new Dunya(koy(), { mod: 'yok' }).mod, MODLAR.normal);
});

test('Liman Köyü: 18 yuvalı eski haritadan kalan oyunda aynı yuvalar yıkık kalır', () => {
  const liman = KOYLER[1], bos = { gecit: [], mangal: [], hazine: [] };
  const d = new Dunya(liman, { ilerleme: { ...bos, yuva: [0, 4, 17] } }); // 4. yuva artık yok
  assert.equal(d.yuvalar.length, liman.yuvalar.length - 2);
  assert.ok(!d.yuvalar.some((y) => (y.x === 276 / 32 && y.z === 250 / 32) || (y.x === 1414 / 32 && y.z === 1000 / 32)));
  const tekrar = new Dunya(liman, { ilerleme: d.ozet() });
  assert.deepEqual(tekrar.yuvalar.map((y) => [y.x, y.z]), d.yuvalar.map((y) => [y.x, y.z]));
});
