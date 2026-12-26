// Başak tarlaları ve yangın. Tarla, öbek öbek yanar; ateş rüzgârla sıçrar.
import { AYAR } from '../ayarlar.js';

export const OBEK = 0.44; // İki öbek arası
const A = AYAR.yangin;
const YONLER = [[1, 0], [0, 1], [-1, 0], [0, -1]];

export class Tarla {
  constructor(zemin, engelVar, rastgele) {
    this.rastgele = rastgele;
    this.obekler = new Map(); // "i,j" -> { i, j, x, z, durum: 'dolu' | 'yanik' | 'kul', sure }
    this.yananlar = new Set();
    this.ruzgar = YONLER[0];
    this.ruzgarSuresi = A.ruzgarSuresi;
    this.sira = 0;
    this.tik = 0;
    for (let i = 0; i * OBEK < zemin.en; i++) for (let j = 0; j * OBEK < zemin.boy; j++) {
      const x = (i + 0.5) * OBEK, z = (j + 0.5) * OBEK;
      if (zemin.tarlada(x, z) && zemin.alan(x, z) > 0.12 && !engelVar(x, z)) this.obekler.set(`${i},${j}`, { i, j, x, z, durum: 'dolu', sure: 0 });
    }
  }

  obek(x, z) {
    return this.obekler.get(`${Math.floor(x / OBEK)},${Math.floor(z / OBEK)}`);
  }

  dolu(x, z) {
    return this.obek(x, z)?.durum === 'dolu';
  }

  yaniyor(x, z) {
    return this.obek(x, z)?.durum === 'yanik';
  }

  tutustur(o) {
    if (o?.durum !== 'dolu') return;
    o.durum = 'yanik';
    o.sure = A.sure;
    this.yananlar.add(o);
  }

  // Verilen koşula uyan bütün öbekleri tutuşturur; tutuşan var mı?
  yak(kosul) {
    let var_ = false;
    for (const o of this.obekler.values()) if (o.durum === 'dolu' && kosul(o)) { this.tutustur(o); var_ = true; }
    return var_;
  }

  adim(dt, olay) {
    this.ruzgarSuresi -= dt;
    if (this.ruzgarSuresi <= 0) {
      this.ruzgarSuresi = A.ruzgarSuresi;
      this.sira = (this.sira + (this.rastgele() < 0.5 ? 1 : 3)) % 4;
      this.ruzgar = YONLER[this.sira];
      olay('ruzgarDondu', { yon: this.ruzgar });
    }
    this.tik -= dt;
    const sicra = this.tik <= 0;
    if (sicra) this.tik = A.ara;
    for (const o of [...this.yananlar]) {
      o.sure -= dt;
      if (sicra) {
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
          const k = (i || j) && this.obekler.get(`${o.i + i},${o.j + j}`);
          if (!k || k.durum !== 'dolu') continue;
          const uyum = (i * this.ruzgar[0] + j * this.ruzgar[1]) / Math.hypot(i, j);
          if (this.rastgele() < A.olasilik + A.ruzgar * Math.max(0, uyum)) this.tutustur(k);
        }
      }
      if (o.sure <= 0) {
        o.durum = 'kul';
        this.yananlar.delete(o);
      }
    }
  }
}
