import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AYAR } from '../src/ayarlar.js';
import { Dunya } from '../src/oyun/dunya.js';
import bahce, { GOREVLER } from '../src/veri/bahce.js';

const ADIM = 1 / 60;
const kur = () => new Dunya(bahce, { rastgele: () => 0.4 });
const sira = (d) => GOREVLER.findIndex((g) => !g.bitti(d, 9));
// Yol bulmayla hedefe yürür; varınca true
function yuru(d, [x, z], sure = 12, yakin = 0.3) {
  for (let t = 0; t < sure; t += ADIM) {
    if (Math.hypot(d.oyuncu.x - x, d.oyuncu.z - z) < yakin || d.durum !== 'oynaniyor') return true;
    const u = d.zemin.uzakliklar(d.zemin.hucre(x, z, d.kapali), d.kapali);
    const y = Math.hypot(d.oyuncu.x - x, d.oyuncu.z - z) > 1.3 && d.zemin.ileri(d.oyuncu, u, d.kapali, AYAR.oyuncuBoyu);
const h = y || { x, z }, dx = h.x - d.oyuncu.x, dz = h.z - d.oyuncu.z, b = Math.hypot(dx, dz) || 1;
    d.adim(ADIM, [dx / b, dz / b]);
  }
  return false;
}
const bekle = (d, s) => { for (let t = 0; t < s; t += ADIM) d.adim(ADIM, null); };
const yer = (x, y) => [x / 32, y / 32];

test('öğretici bahçesi: sandık ve barikat yolu gerçekten kapatır, görevler sırayla biter', () => {
  const d = kur();
  assert.equal(sira(d), 1);
  assert.ok(!yuru(d, yer(366, 470), 8), 'sandık yolu kapatmalı');
  d.bombaBirak(); assert.ok(yuru(d, yer(110, 520))); bekle(d, 3);
  assert.equal(sira(d), 2);
  assert.equal(d.oyuncu.can, d.mod.can);
  assert.ok(yuru(d, yer(366, 470)));
  assert.ok(!yuru(d, yer(310, 190), 6), 'barikat yolu kapatmalı');
  d.bombaBirak(); assert.ok(yuru(d, yer(360, 490))); bekle(d, 3);
  assert.equal(sira(d), 3);
  assert.equal(d.anahtar.durum, 'pasif');
  d.dusmanlar = []; bekle(d, 0.1);
  assert.equal(d.anahtar.durum, 'aktif');
  assert.ok(yuru(d, yer(...bahce.anahtar)));
  bekle(d, 0.1);
  assert.equal(sira(d), 5);
  assert.ok(yuru(d, yer(...bahce.baslangic), 25));
  yuru(d, yer(...bahce.kapi), 5, 0.05);
  assert.equal(d.durum, 'kazandi');
  assert.equal(sira(d), -1);
});

test('öğretici bahçesinde can bitince oyun bitmez, canlar dolar', () => {
  const d = kur();
  for (let i = 0; i < d.mod.can; i++) { d.oyuncu.koruma = 0; d.hasarAl(); bekle(d, 1); }
  assert.equal(d.durum, 'oynaniyor');
  assert.equal(d.oyuncu.can, d.mod.can);
});

test('bahçedeki turp, dibine bırakılan bombadan yürüyerek kaçamaz', () => {
  for (let n = 1; n <= 40; n++) {
    let tohum = n * 7919;
    const d = new Dunya(bahce, { rastgele: () => (tohum = (tohum * 16807) % 2147483647) / 2147483647 });
    d.mahalle.gecitAc(d.gecitler[0].id);
    d.gecitler = [];
    bekle(d, n / 4);
    const t = d.dusmanlar[0];
    Object.assign(d.oyuncu, { x: t.x + 1, z: t.z, koruma: 99 });
    d.bombaBirak();
    Object.assign(d.oyuncu, { x: 366 / 32, z: 470 / 32 });
    bekle(d, 2.7);
    assert.equal(d.dusmanlar.length, 0, `deneme ${n}`);
  }
});
