// Raylar ve üstünde dönen kömür vagonları. Vagon önüne geleni ezer, rayda bulduğu bombayı taşır.
import { AYAR } from '../ayarlar.js';

const ADIM = 0.1;

// Kapalı ray: eşit aralıklı noktalar
export class Ray {
  constructor(noktalar, hiz) {
    const n = noktalar.length, ham = [];
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [-1, 0, 1, 2].map((k) => noktalar[(i + k + n) % n]);
      for (let k = 0; k < 16; k++) {
        const t = k / 16;
        ham.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3)));
      }
    }
    const uz = [0];
    for (let i = 1; i <= ham.length; i++) uz.push(uz[i - 1] + Math.hypot(ham[i % ham.length][0] - ham[i - 1][0], ham[i % ham.length][1] - ham[i - 1][1]));
    this.boy = uz.at(-1);
    this.hiz = hiz;
    const adet = Math.round(this.boy / ADIM);
    this.nokta = [];
    for (let i = 0, k = 1; i < adet; i++) {
      const s = (i / adet) * this.boy;
      while (uz[k] < s) k++;
      const t = (s - uz[k - 1]) / (uz[k] - uz[k - 1] || 1), a = ham[k - 1], b = ham[k % ham.length];
      this.nokta.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }

  // s kadar yol gidilince bulunulan yer ve bakılan yön
  yer(s) {
    const n = this.nokta.length, f = ((((s / this.boy) % 1) + 1) % 1) * n, i = Math.floor(f) % n, t = f - Math.floor(f);
    const a = this.nokta[i], b = this.nokta[(i + 1) % n], u = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, yon: [(b[0] - a[0]) / u, (b[1] - a[1]) / u] };
  }
}

const vagonKati = (dunya) => (dunya.uyandi ? AYAR.vagon.uyanis : 1);
const uzaklik = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export function vagonlariKur(raylar, sonId) {
  return raylar.flatMap(({ ray, adet }) => Array.from({ length: adet }, (_, i) => {
    const s = (i / adet) * ray.boy;
    return { id: sonId(), ray, s, ...ray.yer(s), bomba: null, tikirti: 0 };
  }));
}

// Bombayı vagona koyar. Fünye varken fitili söner, düğmeyi bekler.
export function vagonaKoy(v, b, dunya) {
  v.bomba = b;
  Object.assign(b, { vagon: v, kayma: null, ustunde: false, x: v.x, z: v.z });
  if (dunya.oyuncu.funye) Object.assign(b, { funyeli: true, sure: AYAR.vagon.funyeSuresi });
  dunya.olay('vagonYuklendi', { x: v.x, z: v.z, funyeli: Boolean(b.funyeli) });
}

export function vagonlariGuncelle(dunya, dt) {
  const { oyuncu: o, boss } = dunya, V = AYAR.vagon, kat = vagonKati(dunya);
  for (const v of dunya.vagonlar) {
    v.s += v.ray.hiz * kat * dt;
    Object.assign(v, v.ray.yer(v.s));
    if (v.bomba && !dunya.bombalar.includes(v.bomba)) v.bomba = null;
    for (const b of dunya.bombalar) {
      if (b.vagon || b.yuzuyor || uzaklik(b, v) > V.toplama) continue;
      if (!v.bomba) vagonaKoy(v, b, dunya);
      else b.sure = 0; // Dolu vagon bombaya çarpınca patlatır
    }
    if (v.bomba) Object.assign(v.bomba, { x: v.x, z: v.z });
    dunya.dusmanlar = dunya.dusmanlar.filter((d) => {
      if (dunya.uykuda(d) || d.cikis > 0 || d.ziplama || d.korunma > 0 || uzaklik(d, v) > V.ezme) return true;
      if (d.migfer) {
        Object.assign(d, { migfer: false, sersem: AYAR.migfer.sersem, korunma: 1.4 });
        // Kenara savrulur
        const yan = (d.x - v.x) * -v.yon[1] + (d.z - v.z) * v.yon[0] >= 0 ? 1 : -1;
        d.x += -v.yon[1] * yan * 0.7;
        d.z += v.yon[0] * yan * 0.7;
        dunya.carpis(d, AYAR.dusmanBoyu);
        dunya.olay('migferUctu', { x: d.x, z: d.z });
        return true;
      }
      dunya.olay('dusmanEzildi', { x: d.x, z: d.z, tip: d.tip });
      return false;
    });
    if (o.bayilma <= 0 && o.koruma <= 0 && uzaklik(o, v) < V.ezme) {
      dunya.olay('ezildi', { x: o.x, z: o.z });
      dunya.hasarAl();
    }
    if (boss) boss.vagonDegdi(v, dunya);
    v.tikirti -= dt;
    if (v.tikirti <= 0 && uzaklik(o, v) < 6) {
      v.tikirti = 0.42;
      dunya.olay('vagonGecti', { yakin: 1 - uzaklik(o, v) / 6 });
    }
  }
}

// Vagonun az sonra geçeceği yerler: düşmanlar buradan çekilir
export function vagonTehlikesi(dunya, isaretle) {
  const kat = vagonKati(dunya);
  for (const v of dunya.vagonlar) for (let t = 0; t <= 1.1; t += 0.12) {
    const y = v.ray.yer(v.s + v.ray.hiz * kat * t);
    dunya.zemin.daireHucreleri(y.x, y.z, 0.8, (n) => isaretle(n, t));
  }
}
