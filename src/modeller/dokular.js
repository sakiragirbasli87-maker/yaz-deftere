// Oyunun bütün dokuları tarayıcıda boyanır; dışarıdan görsel yüklenmez.
import { CanvasTexture, SRGBColorSpace } from 'three';
import { boyaKabartma, gecis, gurultu, katmanli, palet, rastgeleUret } from './boyama.js';
import { zeminResmi, zeminSakla } from './depo.js';
import { zeminiSusle } from './zeminSusleri.js';

const hazir = new Map();
function doku(ad, en, boy, ciz) {
  if (!hazir.has(ad)) {
    const tuval = document.createElement('canvas');
    tuval.width = en;
    tuval.height = boy;
    ciz(tuval.getContext('2d'), rastgeleUret([...ad].reduce((t, h) => (t * 31 + h.charCodeAt(0)) % 1e9, 7)));
    const t = new CanvasTexture(tuval);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    hazir.set(ad, t);
  }
  return hazir.get(ad);
}

const K = 256;
const CATI = [
  palet('#6b1530', '#a82a3a', '#e04a3a', '#ff7350', '#ffa277', '#ffe0c0'),
  palet('#14285f', '#224a93', '#3a7fc4', '#5fb0e6', '#98d6f7', '#e6f8ff'),
  palet('#7a3a1a', '#b8642a', '#ec9a30', '#ffc24a', '#ffe07f', '#fff6cf'),
  palet('#2f1a4a', '#5a3478', '#8a52ac', '#b07fd0', '#d3aeea', '#f3e2ff'),
  palet('#123a4a', '#1f6474', '#359aa4', '#5fc4c4', '#a0e4dc', '#e6fff8'),
];
// Balık sırtı kiremit. Dokunun altı saçağa, üstü mahyaya gelir.
export const catiDokusu = (cesit) => doku(`cati${cesit}`, K * 2, K, (c) => {
  const SIRA = 5, ADET = 8;
  boyaKabartma(c, 0, 0, K, K, (x, y, o) => {
    let s = Math.floor(y * SIRA), v = y * SIRA - s;
    const yer = (n) => { const a = x * ADET + (n % 2) * 0.5; return [a - Math.floor(a), Math.floor(a)]; };
    let [u, n] = yer(s);
    // Kiremidin alt ucu yuvarlaktır; ucundan taşan yer bir alt sıraya aittir
    const uc = 0.66 + 0.34 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2));
    let alt = 0;
    if (v > uc) { s += 1; v -= 1; [u, n] = yer(s); alt = 1; }
    const kenar = Math.min(u, 1 - u);
    const tane = katmanli(x * 9 + cesit * 4, y * 9);
    o.h = 0.25 + (alt ? 0 : v * 0.34) + gecis(0, 0.2, kenar) * 0.12 + tane * 0.06;
    o.ton = 0.46 + (alt ? -0.12 : v * 0.1) + (((n * 7 + s * 11) % 5) - 2) * 0.035 + (tane - 0.5) * 0.14;
    o.renk = CATI[cesit];
  }, { guc: 4 });
  boyaKabartma(c, K, 0, K, K, (x, y, o) => { o.h = Math.abs(Math.sin(x * 25)) * 0.2; o.ton = 0.3; o.renk = CATI[cesit]; });
});

const AHSAP = palet('#4a1c1c', '#8a3f1f', '#cc6f26', '#f29c3a', '#ffc765', '#fff0b4');
const DEMIR = palet('#2a1d3d', '#4b3d66', '#75688f', '#ab9fbe', '#e6dff0');
// Tahta sandık. cesit: 0 çapraz destekli, 1 çift çaprazlı
export const sandikDokusu = (cesit) => doku(`sandik${cesit}`, K * 2, K, (c) => {
  const yuz = (yan) => (x, y, o) => {
    const q = cesit * 11 + (yan ? 7 : 0);
    const kenar = Math.min(x, 1 - x, y, 1 - y);
    const damar = (u, v) => gurultu(u * 3.5 + q, v * 34) * 0.55 + gurultu(u * 7, v * 70 + q) * 0.25 + gurultu(u * 2, v * 9) * 0.2;
    const tahta = (d, u, v, taban, ton) => { // d: tahtanın kenarına uzaklık
      const g = damar(u, v);
      o.h = taban + gecis(0, 0.032, d) * 0.2 + g * 0.09;
      o.ton = ton + (g - 0.5) * 0.36;
    };
    o.renk = AHSAP;
    // Köşe demirleri
    const kx = Math.min(x, 1 - x), ky = Math.min(y, 1 - y);
    if (kx + ky < 0.3 && kenar < 0.17) {
      o.renk = DEMIR;
      o.h = 0.92 + 0.08 * gecis(0.3, 0.26, kx + ky) + 0.28 * gecis(0.036, 0.014, Math.hypot(kx - 0.085, ky - 0.085));
      o.ton = 0.42 + (katmanli(x * 9, y * 9) - 0.5) * 0.3;
      return;
    }
    if (kenar < 0.165) {
      const yatay = Math.min(y, 1 - y) <= kx;
      tahta(Math.min(kenar + 0.01, 0.165 - kenar), yatay ? x : y, yatay ? y : x, 0.66, yan ? 0.5 : 0.57);
      return;
    }
    const s1 = Math.abs(x + y - 1) / 1.414, s2 = Math.abs(x - y) / 1.414;
    if (s1 < 0.078) { tahta(0.078 - s1, x - y, x + y, 0.58, 0.58); return; }
    if (cesit && s2 < 0.078) { tahta(0.078 - s2, x + y, x - y, 0.46, 0.54); return; }
    const n = Math.floor(x * 6), a = (x * 6) % 1;
    tahta(Math.min(a, 1 - a) * 0.166, y + n * 3, x, 0.14, 0.36 + (n % 3) * 0.05);
  };
  boyaKabartma(c, 0, 0, K, K, yuz(false), { guc: 4 });
  boyaKabartma(c, K, 0, K, K, yuz(true), { guc: 4 });
});

function ot(c, r, x, y, boy, renkler, gizli) {
  c.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 0.32 + (r() - 0.5) * 0.3;
    if (gizli) continue; // Rastgele sıra bozulmasın diye sayı yine çekilir
    c.strokeStyle = renkler[i % renkler.length];
    c.lineWidth = boy * 0.2;
    c.beginPath();
    c.moveTo(x + (i - 2) * boy * 0.1, y);
    c.quadraticCurveTo(x + Math.sin(a) * boy * 0.4, y - boy * 0.6, x + Math.sin(a) * boy, y - Math.cos(a) * boy);
    c.stroke();
  }
}

function cakil(c, x, y, r, acik, koyu) {
  c.fillStyle = koyu;
  c.beginPath(); c.ellipse(x + 1, y + 2, r * 1.15, r * 0.9, 0, 0, 7); c.fill();
  c.fillStyle = acik;
  c.beginPath(); c.ellipse(x, y, r, r * 0.75, 0, 0, 7); c.fill();
}

const KOY_ZEMINI = {
  degirmen: {
    disi: palet('#3a9a48', '#52ad48', '#69bd4a', '#83cb50', '#a6dc62'), ot: ['#45a546', '#7fcf4c', '#aee263'],
    yol: palet('#8f5f3f', '#c4915a', '#e6bd7c', '#f6d89c', '#fff0c6'), golge: 'rgba(28,66,70,',
    tarla: palet('#5f3a30', '#8f5f3a', '#bd8a48', '#dcb060', '#f0cf85'),
    tas: palet('#6f5f78', '#a08f98', '#cdbcae', '#ead9bf', '#fff4dc'),
  },
  liman: {
    disi: palet('#2f9a5a', '#4cb35a', '#72c65a', '#94d663', '#bdea78'), ot: ['#4cae56', '#8fd65a', '#c4ec78'],
    yol: palet('#a8744f', '#d2a06a', '#efcb8e', '#fbe2ac', '#fff4d2'), golge: 'rgba(24,60,84,',
    tarla: palet('#5a5a3a', '#7f8a4a', '#a8a85a', '#c8c070', '#e4dc96'),
    tas: palet('#5f6a80', '#8f9aa8', '#bcc4c4', '#dcdccc', '#fff6e2'),
    kum: palet('#c89a68', '#e6c088', '#f6dca4', '#ffeec4', '#fffae0'),
    kalas: palet('#4a2a2c', '#8a5236', '#c08350', '#dfab6e', '#f8d9a0'),
    islak: palet('#2a3a44', '#4a6258', '#6f8a68', '#97ac78', '#d2dca0'),
  },
  maden: {
    disi: palet('#8f4a40', '#b86f4c', '#cf8a5a', '#e0a470', '#f3c492'), ot: ['#d9a04a', '#f0c868', '#b87a44'],
    yol: palet('#a06048', '#cf9466', '#ecc08a', '#fadcaa', '#fff0d0'), golge: 'rgba(74,26,58,',
    tarla: palet('#5f3a30', '#8f5f3a', '#bd8a48', '#dcb060', '#f0cf85'),
    tas: palet('#4f4270', '#7a6a98', '#a596b8', '#ccbcd0', '#f4e6ea'),
    kalas: palet('#4a2230', '#8a4a38', '#bd7a4e', '#dda068', '#f8d2a0'),
  },
  mantar: {
    disi: palet('#255a5a', '#357a66', '#4f9068', '#6fa870', '#a0cc88'), ot: ['#3a8070', '#6fb070', '#a0d088'],
    yol: palet('#6a5478', '#94789a', '#c0a4b4', '#dec8c8', '#f6ecdc'), golge: 'rgba(22,24,74,',
    tarla: palet('#3a4a4a', '#54685a', '#7a8a64', '#98a878', '#c0cc98'),
    tas: palet('#4f5a88', '#7a88b0', '#a4b4cc', '#c8d8dc', '#eefcf0'),
    kalas: palet('#33203c', '#6a4450', '#96685e', '#ba8a72', '#e2bc98'),
  },
  yanardag: {
    disi: palet('#3b1f3f', '#54304e', '#6a405c', '#80506a', '#a87484'), ot: ['#7a4a62', '#a86a5a', '#5a3854'],
    yol: palet('#6a5068', '#94788e', '#b89aa8', '#d4bcc0', '#f2e2d8'), golge: 'rgba(32,8,36,',
    tarla: palet('#5f3a30', '#8f5f3a', '#bd8a48', '#dcb060', '#f0cf85'),
    tas: palet('#5a2a42', '#8a4452', '#b46a62', '#d89880', '#ffd8b0'),
    kalas: palet('#33203c', '#5f4660', '#86688a', '#a88aa8', '#d8c0d0'),
  },
};
// Sıkışık yuvarlak taşlar: en yakın taşın kenarına uzaklık ve kimliği
function kaldirim(x, y) {
  const i = Math.floor(x), j = Math.floor(y);
  let d1 = 9, d2 = 9, kim = 0;
  for (let b = j - 1; b <= j + 1; b++) for (let a = i - 1; a <= i + 1; a++) {
    const px = a + 0.5 + (gurultu(a + 0.5, b * 3.7) - 0.5) * 0.7, py = b + 0.5 + (gurultu(a * 2.9, b + 0.5) - 0.5) * 0.7;
    const d = Math.sqrt((x - px) ** 2 + (y - py) ** 2);
    if (d < d1) { d2 = d1; d1 = d; kim = a * 7 + b * 13; } else if (d < d2) d2 = d;
  }
  return [d2 - d1, kim];
}
// Köyün zemini: çimen, kıvrılan toprak yollar, sürülmüş tarlalar ve taş döşeme.
// Kenarlar zemin.alan() ile çizildiğinden yürünen yer ile görünen yer hep aynıdır.
// alan: { x, z, en, boy } boyanacak dikdörtgen, siklik: adım başına piksel
// delik: üstünü daha ince boyanmış bir parçanın örttüğü dikdörtgen; orası saydam bırakılır, yoksa kaba kenarı kıyıdan taşar
// ortulu: üstü bütünüyle örtülen dikdörtgen; hiç görünmediği için boyanmadan geçilir
// kat: 'alcak' ise yalnız alçak iskeleler boyanır, gerisi saydamdır. Denizin üstü de saydamdır
export function koyZemini(ad, zemin, tur, { x: x0, z: z0, en, boy }, siklik, { dosemeler = [], golgeler = [], ince = true, kat = '', delik = null, ortulu = null } = {}) {
  const W = Math.round(en * siklik), H = Math.round(boy * siklik);
  const adi = `koy-${ad}-${siklik}`;
  return doku(adi, W, H, (c, r) => {
    const sakli = zeminResmi(adi, W, H);
    if (sakli) { c.drawImage(sakli, 0, 0); sakli.close(); return; }
    zeminSakla(adi, c.canvas);
    const gizli = (x, z, pay = 0) => ortulu && x > ortulu.x0 + pay && x < ortulu.x1 - pay && z > ortulu.z0 + pay && z < ortulu.z1 - pay;
    const { disi, ot: otlar, yol, tarla, tas, golge, kum, kalas, islak } = KOY_ZEMINI[tur];
    // Enine çakılmış kalaslar
    const dose = (o, yer, renk, kenar) => {
      const a = yer.boyunca * 3.1, n = Math.floor(a), u = a - n;
      const damar = gurultu(yer.yan * 2.2 + n * 7.3, a * 9) * 0.6 + gurultu(yer.yan * 6 + n * 3.1, a * 24) * 0.4;
      const civi = Math.min(Math.hypot((u - 0.5) * 0.32, Math.abs(yer.yan) - 0.5), 1);
      o.renk = renk;
      o.h = 0.3 + gecis(0, 0.1, Math.min(u, 1 - u)) * 0.2 + damar * 0.06 - gecis(0.05, 0.02, civi) * 0.12;
      o.ton = 0.4 + ((((n * 7) % 5) + 5) % 5) * 0.04 + (damar - 0.5) * 0.26 - gecis(0.14, 0, kenar) * 0.2;
    };
    boyaKabartma(c, 0, 0, W, H, (u, v, o) => {
      const x = x0 + u * en, z = z0 + v * boy;
      if (gizli(x, z)) { o.h = o.ton = 0.4; o.renk = disi; return; }
      const kiyida = zemin.kiyi(x, z);
      if (delik && x > delik.x0 && x < delik.x1 && z > delik.z0 && z < delik.z1) { o.h = o.ton = 0.4; o.renk = disi; o.sil = true; return; }
      if (kat === 'alcak' || kiyida < 0) {
        const kenar = zemin.alan(x, z, kat ? zemin.alcakDeger : zemin.sabit);
        const yer = kenar >= 0 && zemin.yolda(x, z, kat ? zemin.alcaklar : zemin.yollar);
        if (yer) dose(o, yer, kat ? islak : kalas, kenar);
        else { o.h = 0.2; o.ton = 0.3; o.renk = kalas; o.sil = true; }
        return;
      }
      const leke = katmanli(x * 0.45 + 50, z * 0.45 + 50);
      const inceG = gurultu(x * 5, z * 5);
      const f = zemin.alan(x, z, zemin.sabit) + (inceG - 0.5) * 0.12 + (leke - 0.5) * 0.1;
      // Suya yakın yer kumsaldır
      if (kum && kiyida < 1.15 + (leke - 0.5) * 1.6 && (f < 0 || kiyida < 0.9)) {
        const dalgali = Math.sin((kiyida + leke) * 16) * gecis(1.4, 0.2, kiyida);
        o.renk = kum;
        o.h = 0.36 + dalgali * 0.02 + inceG * 0.03 + gecis(0, 0.16, f) * -0.1;
        o.ton = 0.5 + (leke - 0.5) * 0.2 - gecis(0.3, 0, kiyida) * 0.26 + (f > 0 ? 0.08 : 0);
        return;
      }
      if (f < 0) { // Çimen
        o.renk = disi;
        o.h = 0.4 + leke * 0.05 + (ince ? inceG * 0.03 : 0);
        o.ton = 0.36 + gecis(0.36, 0.64, leke) * 0.24; // Yumuşak kenarlı iki ton çimen
        return;
      }
      const kiyi = gecis(0, 0.16, f);
      if (zemin.tarlada(x, z)) {
        const sira = Math.sin((z + leke * 0.25) * 14.28);
        o.renk = tarla;
        o.h = 0.4 - kiyi * 0.14 + sira * 0.06 + inceG * 0.06;
        o.ton = 0.5 + sira * 0.08 + (leke - 0.5) * 0.24;
        return;
      }
      const doseli = Math.min(...dosemeler.map(([a, b, q]) => Math.hypot(x - a, z - b) - q)) + (leke - 0.5) * 1.1;
      if (doseli < 0 && f > 0.1) {
        const [d, kim] = kaldirim(x * 2.9, z * 2.9);
        const derz = gecis(0.03, 0.17, d);
        o.renk = tas;
        o.h = 0.2 + derz * 0.2 + inceG * 0.04;
        o.ton = 0.3 + derz * 0.26 + ((((kim % 5) + 5) % 5) - 2) * 0.035 + (leke - 0.5) * 0.18;
        return;
      }
      o.renk = yol;
      const cakilli = gurultu(x * 11 + 4, z * 11);
      o.h = 0.4 - kiyi * 0.18 + inceG * 0.02 + gecis(0.9, 0.96, cakilli) * 0.08;
      o.ton = 0.5 + (leke - 0.5) * 0.24 + kiyi * 0.1;
    }, { guc: ince ? 6 : 4 });
    if (kat) return;
    if (zemin.kara) c.globalCompositeOperation = 'source-atop'; // Gölge denizin ve uçurumun üstüne düşmez
    zeminiSusle(c, r, tur, zemin, { x0, z0, en, boy, siklik });
    const px = (x) => (x - x0) * siklik, pz = (z) => (z - z0) * siklik;
    for (const { x, z, r: cap } of golgeler) {
      const g = c.createRadialGradient(px(x), pz(z), 0, px(x), pz(z), cap * siklik);
      g.addColorStop(0, `${golge}.7)`);
      g.addColorStop(0.6, `${golge}.42)`);
      g.addColorStop(1, `${golge}0)`);
      c.fillStyle = g;
      c.fillRect(px(x) - cap * siklik, pz(z) - cap * siklik, cap * siklik * 2, cap * siklik * 2);
    }
    // Çimen tutamları yalnızca yolun dışında ve kıyısında
    for (let i = 0; i < en * boy * 2.4; i++) {
      const x = x0 + r() * en, z = z0 + r() * boy, f = zemin.alan(x, z, zemin.sabit);
      if (zemin.kiyi(x, z) < (kum ? 1.3 : 0.2)) continue;
      if (f < 0.05) ot(c, r, px(x), pz(z), siklik * (0.08 + r() * 0.08), otlar, gizli(x, z));
      else if (f < 0.35 && r() < 0.5) cakil(c, px(x), pz(z), siklik * (0.02 + r() * 0.04), '#fff0d0', '#a57a58');
    }
  });
}
