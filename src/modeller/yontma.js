// Kil gibi yontma: basit hacimler yumuşak geçişlerle kaynaşır, tek ve pürüzsüz bir yüzeye dönüşür.
// Her hacim, bir noktanın yüzeye uzaklığını veren bir fonksiyondur (içeride negatif).
import { BufferAttribute, BufferGeometry, Euler, Matrix4, Vector3 } from 'three';

const enk = Math.min;
const enb = Math.max;
const kok = (a, b, c) => Math.sqrt(a * a + b * b + c * c); // Math.hypot'tan kat kat hızlı

// Döndürülmüş ve taşınmış hacim için yerel koordinata çeviren sarmalayıcı
function yerlestir(uzaklik, [x, y, z], yaricap, don) {
  if (!don) return { d: (a, b, c) => uzaklik(a - x, b - y, c - z), m: [x, y, z], R: yaricap };
  const e = new Matrix4().makeRotationFromEuler(new Euler(...don)).invert().elements;
  return {
    d(a, b, c) {
      a -= x; b -= y; c -= z;
      return uzaklik(e[0] * a + e[4] * b + e[8] * c, e[1] * a + e[5] * b + e[9] * c, e[2] * a + e[6] * b + e[10] * c);
    },
    m: [x, y, z],
    R: yaricap,
  };
}

export const elipsoit = (rx, ry, rz) => (a, b, c) => {
  const p = a / rx, q = b / ry, s = c / rz;
  const k0 = Math.sqrt(p * p + q * q + s * s);
  const k1 = kok(p / rx, q / ry, s / rz);
  return k1 < 1e-6 ? -enk(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
};
export const yuvarlakKutu = (en, boy, der, r) => (a, b, c) => {
  const x = Math.abs(a) - en / 2 + r, y = Math.abs(b) - boy / 2 + r, z = Math.abs(c) - der / 2 + r;
  return kok(enb(x, 0), enb(y, 0), enb(z, 0)) + enk(enb(x, y, z), 0) - r;
};

// Elipsoit
export const top = (r, konum, [ex, ey, ez] = [1, 1, 1], don) => yerlestir(elipsoit(r * ex, r * ey, r * ez), konum, r * enb(ex, ey, ez), don);
// Yuvarlak köşeli kutu
export const kose = ([en, boy, der], konum, r, don) => yerlestir(yuvarlakKutu(en, boy, der, r), konum, kok(en, boy, der) / 2, don);
// İki nokta arasında, kalınlığı r1'den r2'ye değişen çubuk
export function cubuk([ax, ay, az], [bx, by, bz], r1, r2 = r1) {
  const ux = bx - ax, uy = by - ay, uz = bz - az;
  const u2 = ux * ux + uy * uy + uz * uz;
  return {
    d(x, y, z) {
      const t = enk(1, enb(0, ((x - ax) * ux + (y - ay) * uy + (z - az) * uz) / u2));
      return kok(x - ax - ux * t, y - ay - uy * t, z - az - uz * t) - r1 - (r2 - r1) * t;
    },
    m: [(ax + bx) / 2, (ay + by) / 2, (az + bz) / 2],
    R: Math.sqrt(u2) / 2 + enb(r1, r2),
  };
}
// Noktalardan geçen, ucu incelebilen kıvrım
export const kivrim = (noktalar, r1, r2 = r1) => noktalar.slice(1).map((n, i) => {
  const adim = noktalar.length - 1;
  return cubuk(noktalar[i], n, r1 + ((r2 - r1) * i) / adim, r1 + ((r2 - r1) * (i + 1)) / adim);
});
// Yontudan oyulacak hacim
export const eksi = (hacim) => ({ ...hacim, oy: true });

// Hacimleri k kadar yumuşak geçişle tek hacim yapar. puruz: yüzeye eklenen küçük dalga
export function birlestir(hacimler, k, puruz) {
  const dolu = hacimler.filter((h) => !h.oy);
  const oyuk = hacimler.filter((h) => h.oy);
  return (x, y, z) => {
    let d = Infinity;
    for (const h of dolu) {
      const e = h.d(x, y, z);
      const f = enb(k - Math.abs(d - e), 0);
      d = enk(d, e) - (f < k ? (f * f) / (4 * k) : 0);
    }
    for (const h of oyuk) {
      const e = -h.d(x, y, z);
      const f = enb(k * 0.6 - Math.abs(d - e), 0);
      d = enb(d, e) + (f * f) / (2.4 * k);
    }
    return puruz ? d + puruz(x, y, z) : d;
  };
}

// Uzaklık alanını üçgenlere çevirir (surface nets). h: hücre boyu
export function yuzey(uzaklik, hacimler, h) {
  const alt = [Infinity, Infinity, Infinity];
  const ust = [-Infinity, -Infinity, -Infinity];
  for (const { m, R, oy } of hacimler) {
    if (oy) continue;
    for (let i = 0; i < 3; i++) { alt[i] = enk(alt[i], m[i] - R); ust[i] = enb(ust[i], m[i] + R); }
  }
  const pay = h * 2.2;
  const n = alt.map((a, i) => Math.ceil((ust[i] - a + pay * 2) / h) + 1);
  const [X, Y, Z] = n;
  const bas = alt.map((a) => a - pay);
  const deger = new Float32Array(X * Y * Z);
  const no = (i, j, k) => i + X * (j + Y * k);
  for (let k = 0; k < Z; k++) for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) {
    deger[no(i, j, k)] = uzaklik(bas[0] + i * h, bas[1] + j * h, bas[2] + k * h);
  }

  const kose8 = [0, 1, X, X + 1, X * Y, X * Y + 1, X * Y + X, X * Y + X + 1];
  const hucre = new Int32Array(X * Y * Z).fill(-1);
  const konum = [];
  const v = new Float32Array(8);
  for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) {
    const t = no(i, j, k);
    let maske = 0;
    for (let c = 0; c < 8; c++) { v[c] = deger[t + kose8[c]]; if (v[c] < 0) maske |= 1 << c; }
    if (maske === 0 || maske === 255) continue;
    let px = 0, py = 0, pz = 0, adet = 0;
    for (let a = 0; a < 8; a++) for (let e = 0; e < 3; e++) {
      const b = a | (1 << e);
      if (b === a || (v[a] < 0) === (v[b] < 0)) continue;
      const o = v[a] / (v[a] - v[b]);
      px += (a & 1) + (e === 0 ? o : 0);
      py += ((a >> 1) & 1) + (e === 1 ? o : 0);
      pz += ((a >> 2) & 1) + (e === 2 ? o : 0);
      adet++;
    }
    hucre[t] = konum.length / 3;
    konum.push(bas[0] + (i + px / adet) * h, bas[1] + (j + py / adet) * h, bas[2] + (k + pz / adet) * h);
  }

  const dizin = [];
  const kenar = [1, X, X * Y];
  for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) {
    const t = no(i, j, k);
    const ic = deger[t] < 0;
    for (let e = 0; e < 3; e++) {
      if (ic === deger[t + kenar[e]] < 0) continue;
      const u = kenar[(e + 1) % 3], w = kenar[(e + 2) % 3];
      const a = hucre[t], b = hucre[t - u], c = hucre[t - u - w], d = hucre[t - w];
      if (ic) dizin.push(a, b, c, a, c, d);
      else dizin.push(a, c, b, a, d, c);
    }
  }

  // Noktaları tam yüzeye çeker, normalleri uzaklık alanından okur: az üçgenle pürüzsüz görünür.
  const normal = new Float32Array(konum.length);
  const e = h * 0.35;
  for (let i = 0; i < konum.length; i += 3) {
    let [x, y, z] = [konum[i], konum[i + 1], konum[i + 2]];
    for (let tekrar = 0; ; tekrar++) {
      let gx = uzaklik(x + e, y, z) - uzaklik(x - e, y, z);
      let gy = uzaklik(x, y + e, z) - uzaklik(x, y - e, z);
      let gz = uzaklik(x, y, z + e) - uzaklik(x, y, z - e);
      const g = kok(gx, gy, gz) || 1;
      gx /= g; gy /= g; gz /= g;
      if (tekrar === 1) { normal.set([gx, gy, gz], i); break; }
      const d = enb(-h * 0.5, enk(h * 0.5, uzaklik(x, y, z)));
      x -= gx * d; y -= gy * d; z -= gz * d;
    }
    konum[i] = x; konum[i + 1] = y; konum[i + 2] = z;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(konum), 3));
  g.setAttribute('normal', new BufferAttribute(normal, 3));
  g.setIndex(dizin);
  return g;
}

// Köşe gölgesi: her noktanın önünde ne kadar açıklık olduğunu ölçer, dar yerleri koyulaştırır.
// parcalar: [{ geometri (yerine yerleştirilmiş), ters (Matrix4), olcek, uzaklik, m, R }]
const ADIMLAR = [[0.045, 0.3], [0.12, 0.38], [0.26, 0.32]];
export function koseGolgesi(parcalar, guc = 1) {
  const n = new Vector3();
  for (const { geometri } of parcalar) {
    const { position: p, normal, color } = geometri.attributes;
    for (let i = 0; i < p.count; i++) {
      n.fromBufferAttribute(normal, i).normalize();
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const yakin = parcalar.filter((q) => kok(q.m.x - x, q.m.y - y, q.m.z - z) < q.R + 0.3);
      let kapali = 0;
      for (const [h, agirlik] of ADIMLAR) {
        const a = x + n.x * h, b = y + n.y * h, c = z + n.z * h;
        let d = h;
        for (const q of yakin) {
          const e = q.ters.elements;
          d = enk(d, q.olcek * q.uzaklik(
            e[0] * a + e[4] * b + e[8] * c + e[12], e[1] * a + e[5] * b + e[9] * c + e[13], e[2] * a + e[6] * b + e[10] * c + e[14]));
        }
        kapali += agirlik * enk(1, (h - d) / h);
      }
      const isik = 1 - enk(0.72, kapali * 0.95 * guc);
      // Gölge siyaha değil, sıcak mora döner
      color.setXYZ(i, color.getX(i) * isik ** 0.9, color.getY(i) * isik ** 1.25, color.getZ(i) * isik ** 0.85);
    }
  }
}
