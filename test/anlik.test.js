import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Dunya } from '../src/oyun/dunya.js';
import { anlikAl } from '../src/oyun/anlik.js';
import { KOYLER } from '../src/veri/koyler.js';

const rasgele = (tohum) => () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;
const tur = (v) => JSON.parse(JSON.stringify(v)); // Depoya yazılıp okunmuş gibi

for (const koy of KOYLER) test(`${koy.ad}: kaydedilen an aynen geri gelir ve oyun sürer`, () => {
  const d = new Dunya(koy, { rastgele: rasgele(koy.no * 101) }), r = rasgele(77);
  for (const g of d.gecitler.slice(0, 6)) d.gecitAc(g);
  d.engeller.splice(2, 5);
  d.yuvalar.splice(1, 1);
  Object.assign(d.oyuncu, { bomba: 3, menzil: 2, kalkan: true, koruma: 999 });
  for (let t = 0, a = 0; t < 30 * 60; t++) {
    if (t % 40 === 0) a = r() * 6.28;
    if (t % 200 === 0) d.bombaBirak();
    d.adim(1 / 60, [Math.cos(a), Math.sin(a)]);
  }
  assert.equal(d.durum, 'oynaniyor');
  const an = tur(anlikAl(d)), e = new Dunya(koy, { rastgele: rasgele(5), anlik: an });
  assert.deepEqual(tur(anlikAl(e)), an);
  assert.equal(e.oyuncu.bomba, d.oyuncu.bomba);
  assert.deepEqual(e.engeller.map((v) => v.id), d.engeller.map((v) => v.id));
  assert.deepEqual(e.yuvalar.map((v) => v.id), d.yuvalar.map((v) => v.id));
  assert.deepEqual([...e.mahalle.acik], [...d.mahalle.acik]);
  assert.ok(JSON.stringify(an).length < 20000, `kayıt ${JSON.stringify(an).length} bayt`);
  for (let t = 0; t < 600; t++) e.adim(1 / 60, [1, 0]);
});

for (const koy of KOYLER) test(`${koy.ad}: anahtar alındıktan sonra kaydedilince kaçış sürer`, () => {
  const d = new Dunya(koy, { rastgele: rasgele(9) });
  for (const g of [...d.gecitler]) d.gecitAc(g);
  if (d.boss) { Object.assign(d.boss, { can: 0, durum: 'yok' }); d.bossBitti(); }
  Object.assign(d.oyuncu, { x: d.anahtar.x, z: d.anahtar.z, koruma: 999 });
  d.dusmanlar = [];
  d.yuvalar = [];
  for (let t = 0; t < 5; t++) d.adim(1 / 60, null);
  assert.equal(d.anahtar.durum, 'alindi');
  const e = new Dunya(koy, { anlik: tur(anlikAl(d)) });
  assert.ok(e.uyandi && e.kapi.acik && e.anahtar.durum === 'alindi');
  assert.ok(e.fenerler.every((f) => !f.yaniyor));
  assert.equal(e.hedef().tur, 'kapi');
});

test('son can gidince an saklanmaz; can kaybederken kaydedilen oyun eksik canla sürer', () => {
  const d = new Dunya(KOYLER[0]);
  d.hasarAl();
  const an = anlikAl(d);
  assert.equal(an.oyuncu.can, d.mod.can - 1);
  assert.equal(new Dunya(KOYLER[0], { anlik: an }).oyuncu.bayilma, 0);
  d.oyuncu.can = 0;
  assert.equal(anlikAl(d), null);
});

test('yaralı bossun canı saklanır; modun can sınırı aşılmaz', () => {
  const koy = KOYLER[2], d = new Dunya(koy, { mod: 'kolay' });
  d.boss.can = 1;
  const e = new Dunya(koy, { mod: 'zor', anlik: tur(anlikAl(d)) });
  assert.equal(e.boss.can, 1);
  assert.equal(e.oyuncu.can, e.mod.can);
});

test('kayıtsız girişte ve yalnız keşifle girişte 1 bombayla başlanır', () => {
  const d = new Dunya(KOYLER[0]);
  d.oyuncu.bomba = 4;
  assert.equal(new Dunya(KOYLER[0], { ilerleme: d.ozet() }).oyuncu.bomba, 1);
  assert.equal(new Dunya(KOYLER[0]).oyuncu.bomba, 1);
});
