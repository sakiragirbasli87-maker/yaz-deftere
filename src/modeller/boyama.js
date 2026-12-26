// Doku boyacısı: önce bir kabartma (yükseklik) üretir, sonra sol üstten gelen ışıkla elle boyanmış gibi renklendirir.
export function rastgeleUret(tohum) {
  let s = (tohum % 2147483646) + 1;
  return () => ((s = (s * 48271) % 2147483647) / 2147483647);
}

const TABLO = (() => {
  const r = rastgeleUret(9187);
  return Float32Array.from({ length: 65536 }, r);
})();
const nokta = (i, j) => TABLO[((j & 255) << 8) | (i & 255)];
const yumusat = (t) => t * t * (3 - 2 * t);

// 0-1 arası yumuşak gürültü
export function gurultu(x, y) {
  const i = Math.floor(x), j = Math.floor(y);
  const u = yumusat(x - i), v = yumusat(y - j);
  const a = nokta(i, j), b = nokta(i + 1, j), c = nokta(i, j + 1), d = nokta(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const katmanli = (x, y) => gurultu(x, y) * 0.55 + gurultu(x * 2.1 + 7, y * 2.1 + 3) * 0.29 + gurultu(x * 4.3 + 1, y * 4.3 + 9) * 0.16;
export const gecis = (a, b, x) => yumusat(Math.min(1, Math.max(0, (x - a) / (b - a))));
export const kutuUzakligi = (x, y, cx, cy, en, boy, r) => {
  const a = Math.abs(x - cx) - en / 2 + r, b = Math.abs(y - cy) - boy / 2 + r;
  return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r;
};
const onalti = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const palet = (...renkler) => {
  const p = renkler.map(onalti);
  return (t, c) => {
    const k = Math.min(0.9999, Math.max(0, t)) * (p.length - 1);
    const i = Math.floor(k), f = k - i;
    for (let n = 0; n < 3; n++) c[n] = p[i][n] + (p[i + 1][n] - p[i][n]) * f;
    return c;
  };
};

function bulaniklastir(kaynak, en, boy, r) {
  const ara = new Float32Array(en * boy);
  const son = new Float32Array(en * boy);
  const gec = (a, b, n, m, adim, atla) => {
    for (let s = 0; s < m; s++) {
      let t = 0;
      const o = s * atla;
      for (let i = -r; i <= r; i++) t += a[o + Math.min(n - 1, Math.max(0, i)) * adim];
      for (let i = 0; i < n; i++) {
        b[o + i * adim] = t / (2 * r + 1);
        t += a[o + Math.min(n - 1, i + r + 1) * adim] - a[o + Math.max(0, i - r) * adim];
      }
    }
  };
  gec(kaynak, ara, en, boy, 1, en);
  gec(ara, son, boy, en, en, 1);
  return son;
}

// kabartma(x, y) -> { h: yükseklik, renk: palet, ton: 0-1 }   x, y: 0-1
// Oyuk yerler koyulaşır, kenarlar ışık yakalar; geçişler kademeli olduğundan fırçayla boyanmış durur.
export function boyaKabartma(c, x0, y0, en, boy, kabartma, { guc = 5, cevreGolge = 1 } = {}) {
  const h = new Float32Array(en * boy);
  const ton = new Float32Array(en * boy);
  const renkler = new Array(en * boy);
  const silik = new Uint8Array(en * boy); // o.sil verilen yerler saydam kalır
  const cikti = {};
  for (let j = 0; j < boy; j++) for (let i = 0; i < en; i++) {
    const n = j * en + i;
    kabartma(i / en, j / boy, cikti);
    h[n] = cikti.h;
    ton[n] = cikti.ton;
    renkler[n] = cikti.renk;
    if (cikti.sil) { silik[n] = 1; cikti.sil = false; }
  }
  const genis = bulaniklastir(h, en, boy, Math.max(2, Math.round(en / 28)));
  const resim = c.createImageData(en, boy);
  const o = resim.data;
  const renk = [0, 0, 0];
  const olcek = (en * guc) / 256;
  for (let j = 0; j < boy; j++) for (let i = 0; i < en; i++) {
    const n = j * en + i;
    const dx = (h[n + (i < en - 1 ? 1 : 0)] - h[n - (i ? 1 : 0)]) * olcek;
    const dy = (h[n + (j < boy - 1 ? en : 0)] - h[n - (j ? en : 0)]) * olcek;
    const isik = (dx * 0.5 + dy * 0.72 + 0.62) / Math.sqrt(1 + dx * dx + dy * dy) - 0.62; // sol üstten
    const cukur = (h[n] - genis[n]) * 1.5 * cevreGolge;
    renkler[n](ton[n] + Math.max(-0.42, Math.min(0.42, isik * 0.75)) + Math.max(-0.4, Math.min(0.16, cukur)), renk);
    o[n * 4] = renk[0]; o[n * 4 + 1] = renk[1]; o[n * 4 + 2] = renk[2]; o[n * 4 + 3] = silik[n] ? 0 : 255;
  }
  c.putImageData(resim, x0, y0);
}
