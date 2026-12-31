import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BoxGeometry } from 'three';
import { dizilerdenGeometri, geometridenDiziler, paketAc, paketle } from '../src/modeller/depo.js';
import { hazirAlan, Zemin } from '../src/oyun/zemin.js';
import { KOYLER } from '../src/veri/koyler.js';

test('saklanan model ve sayılar aynen geri gelir', async () => {
  const g = new BoxGeometry(1, 2, 3), tek = new Uint16Array([1, 2, 3]);
  const [a, b] = paketAc(await paketle([{ ad: 'ş|1', diziler: [{ ad: '', dizi: tek, boyut: 1 }] }, { ad: 'kutu', diziler: geometridenDiziler(g) }]).arrayBuffer());
  assert.equal(a.ad, 'ş|1');
  assert.deepEqual(a.diziler[0].dizi, tek);
  const h = dizilerdenGeometri(b.diziler);
  assert.deepEqual(h.index.array, g.index.array);
  for (const ad of Object.keys(g.attributes)) assert.deepEqual(h.attributes[ad].array, g.attributes[ad].array);
});

test('saklanmış yol haritasıyla kurulan zemin aynıdır; boyu tutmayan harita kullanılmaz', () => {
  const koy = KOYLER[1], a = new Zemin(koy);
  hazirAlan.set(koy, a.sabit.slice());
  assert.deepEqual(new Zemin(koy).acik, a.acik);
  hazirAlan.set(koy, new Float32Array(5));
  assert.equal(new Zemin(koy).sabit.length, a.sabit.length);
  hazirAlan.delete(koy);
});
