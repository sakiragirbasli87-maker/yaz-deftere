// Yürünen yerin şekli. alan(x, z): kenara uzaklık; içeride artı, dışarıda eksi.
// Çarpışma, patlamanın yayılması, çitler ve düşmanların yol bulması hep bu sayıyı okur.
import { OLCEK } from '../veri/koyler.js';
import { Ray } from './vagon.js';

const ARA = 0.125; // Alanın hesaplandığı sıklık
const YUMUSAK = 0.35; // Yolların kavşakta birbirine kaynaşması
const PAY = 1; // Harita dışında hesaplanan kuşak
const HUCRE = 0.35; // Yol bulma karesi
export const ALCAK = 0.16; // Alçak iskele bu kadar aşağıdadır
export const RAY_ENI = 0.55; // Rayın iki yanında boş kalan şeridin yarısı
const TEKNE_ENI = 44; // Köprü olan teknenin eni, harita ölçüsüyle

// Noktalardan geçen yumuşak eğri (Catmull-Rom)
export function egri(noktalar, bolme = 8) {
  const n = (i) => noktalar[Math.min(noktalar.length - 1, Math.max(0, i))];
  const cikti = [];
  for (let i = 0; i < noktalar.length - 1; i++) {
    const [a, b, c, d] = [n(i - 1), n(i), n(i + 1), n(i + 2)];
    for (let k = 0; k < bolme; k++) {
      const t = k / bolme;
      cikti.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3)));
    }
  }
  cikti.push(noktalar.at(-1));
  return cikti;
}

const kok = (a, b) => Math.sqrt(a * a + b * b); // Math.hypot'tan kat kat hızlı

// Uzaklığın karesi. Açılışta milyonlarca kez çağrılır; kök en sonda bir kez alınır
function parcayaKare(x, z, ax, az, bx, bz) {
  const ux = bx - ax, uz = bz - az, px = x - ax, pz = z - az;
  let t = (px * ux + pz * uz) / (ux * ux + uz * uz || 1);
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const dx = px - ux * t, dz = pz - uz * t;
  return dx * dx + dz * dz;
}

const parcayaUzaklik = (x, z, [ax, az], [bx, bz]) => Math.sqrt(parcayaKare(x, z, ax, az, bx, bz));

// Çokgenin kenarına uzaklık: içeride artı, dışarıda eksi
export function cokgende(x, z, koseler) {
  let d = Infinity;
  let ic = false;
  for (let i = 0, a = koseler[koseler.length - 1]; i < koseler.length; i++) {
    const b = koseler[i];
    d = Math.min(d, parcayaKare(x, z, a[0], a[1], b[0], b[1]));
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) ic = !ic;
    a = b;
  }
  return ic ? Math.sqrt(d) : -Math.sqrt(d);
}

const kaynas = (a, b) => {
  const h = Math.max(YUMUSAK - Math.abs(a - b), 0) / YUMUSAK;
  return Math.max(a, b) + (h * h * YUMUSAK) / 4;
};

function yollaraUzaklik(f, x, z, yollar) {
  for (const { yari, nokta, kutu } of yollar) {
    if (x < kutu[0] || z < kutu[1] || x > kutu[2] || z > kutu[3]) continue;
    let d = Infinity;
    for (let i = 1; i < nokta.length; i++) d = Math.min(d, parcayaKare(x, z, nokta[i - 1][0], nokta[i - 1][1], nokta[i][0], nokta[i][1]));
    f = kaynas(f, yari - Math.sqrt(d));
  }
  return f;
}

// Zemin köy başına bir kez hesaplanır; yeniden başlarken beklenmez
const zeminler = new WeakMap();
export const hazirAlan = new WeakMap(); // Önceki açılıştan saklanan `sabit` haritası (modeller/depo.js)
export function zeminAl(koy, sifirla = true) {
  if (!zeminler.has(koy)) zeminler.set(koy, new Zemin(koy));
  const z = zeminler.get(koy);
  if (sifirla) z.gelgit('tam');
  return z;
}

export class Zemin {
  constructor(koy) {
    const o = (n) => n.map((v) => v * OLCEK);
    this.en = koy.en * OLCEK;
    this.boy = koy.boy * OLCEK;
    const yolla = (y) => {
      const yari = (y.en * OLCEK) / 2, nokta = egri(y.nokta.map(o));
      const uc = (e, f) => f(...nokta.map((p) => p[e]));
      const pay = yari + 1.6; // Yolun etkisi bundan öteye varmaz, hesabı hızlandırır
      return { yari, nokta, kutu: [uc(0, Math.min) - pay, uc(1, Math.min) - pay, uc(0, Math.max) + pay, uc(1, Math.max) + pay] };
    };
    this.yollar = (koy.yollar ?? []).map(yolla);
    this.alcaklar = (koy.alcaklar ?? []).map(yolla);
    this.tekneler = (koy.tekneler ?? []).map((nokta) => yolla({ en: TEKNE_ENI, nokta }));
    this.karalar = koy.karalar?.map((k) => egri([...k, k[0]].map(o), 5).slice(0, -1)); // Yoksa her yer karadır
    this.halkalar = (koy.halkalar ?? []).map((h) => ({ yari: (h.en * OLCEK) / 2, yer: o(h.yer) }));
    this.meydanlar = (koy.meydanlar ?? []).map(o);
    this.tarlalar = (koy.tarlalar ?? []).map((t) => t.map(o));
    this.tarlaKutu = this.tarlalar.map((t) => [0, 1].flatMap((e) => [Math.min(...t.map((p) => p[e])), Math.max(...t.map((p) => p[e]))]));

    this.gen = Math.round((this.en + PAY * 2) / ARA) + 1;
    this.yuk = Math.round((this.boy + PAY * 2) / ARA) + 1;
    const izgara = (f) => {
      const g = new Float32Array(this.gen * this.yuk);
      for (let j = 0; j < this.yuk; j++) for (let i = 0; i < this.gen; i++) g[j * this.gen + i] = f(i * ARA - PAY, j * ARA - PAY, j * this.gen + i);
      return g;
    };
    const hazir = hazirAlan.get(koy);
    this.sabit = hazir?.length === this.gen * this.yuk ? hazir : izgara((x, z) => this.hesapla(x, z)); // Suyun değmediği yerler
    this.deger = this.sabit;
    this.sutun = Math.ceil(this.en / HUCRE);
    this.satir = Math.ceil(this.boy / HUCRE);
    if (this.karalar) {
      // Kıyı düzdür: üç noktada bir hesaplanır, arası doldurulur
      const S = 3, g = Math.ceil(this.gen / S) + 2, kaba = new Float32Array(g * (Math.ceil(this.yuk / S) + 2));
      for (let n = 0; n < kaba.length; n++) for (const k of this.karalar) kaba[n] = Math.max(kaba[n] || -9, cokgende((n % g) * S * ARA - PAY, Math.floor(n / g) * S * ARA - PAY, k));
      this.kara = izgara((x, z, n) => {
        const a = (n % this.gen) / S, b = Math.floor(n / this.gen) / S, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, m = j * g + i;
        return (kaba[m] * (1 - u) + kaba[m + 1] * u) * (1 - v) + (kaba[m + g] * (1 - u) + kaba[m + g + 1] * u) * v;
      });
    }
    // Raylar: her noktanın raya uzaklığı (yakınında değilse 9)
    this.raylar = (koy.raylar ?? []).map(({ nokta, hiz, vagon }) => ({ ray: new Ray(nokta.map(o), hiz), adet: vagon }));
    if (this.raylar.length) {
      this.rayDeger = new Float32Array(this.gen * this.yuk).fill(9);
      const R = Math.ceil(1.4 / ARA);
      for (const { ray } of this.raylar) for (const [x, z] of ray.nokta) {
        const i0 = Math.round((x + PAY) / ARA), j0 = Math.round((z + PAY) / ARA);
        for (let j = Math.max(0, j0 - R); j <= Math.min(this.yuk - 1, j0 + R); j++) for (let i = Math.max(0, i0 - R); i <= Math.min(this.gen - 1, i0 + R); i++) {
          const n = j * this.gen + i;
          this.rayDeger[n] = Math.min(this.rayDeger[n], Math.hypot(i * ARA - PAY - x, j * ARA - PAY - z));
        }
      }
    }
    this.gelgitli = this.alcaklar.length + this.tekneler.length > 0;
    if (this.gelgitli) {
      const alcak = izgara((x, z) => yollaraUzaklik(-2, x, z, this.alcaklar)), tekne = izgara((x, z) => yollaraUzaklik(-2, x, z, this.tekneler));
      this.alcakDeger = alcak;
      this.tekneDeger = tekne;
      const kat = (deger) => { this.deger = deger; return { deger, acik: this.yolIzgarasi() }; };
      this.durumlar = {
        alcak: kat(izgara((x, z, n) => kaynas(this.sabit[n], alcak[n]))),
        yuksek: kat(izgara((x, z, n) => kaynas(this.sabit[n], tekne[n]))),
        tam: kat(izgara((x, z, n) => kaynas(kaynas(this.sabit[n], alcak[n]), tekne[n]))),
      };
      this.gelgit('tam');
    } else this.acik = this.yolIzgarasi();
  }

  // Suya göre yürünen yeri değiştirir. 'tam': haritayı kurarken, ikisi birden açık
  gelgit(ad) {
    if (this.gelgitli) Object.assign(this, this.durumlar[ad]);
  }

  hesapla(x, z) {
    let f = yollaraUzaklik(-2, x, z, this.yollar);
    for (const { yari, yer: [cx, cz, r] } of this.halkalar) f = kaynas(f, yari - Math.abs(kok(x - cx, z - cz) - r));
    for (const [cx, cz, r] of this.meydanlar) f = kaynas(f, r - kok(x - cx, z - cz));
    this.tarlalar.forEach((t, i) => { if (this.kutuda(i, x, z, YUMUSAK - f)) f = kaynas(f, cokgende(x, z, t)); }); // Ötesi sonucu değiştirmez
    return f;
  }

  alan(x, z, d = this.deger) {
    const a = Math.min(this.gen - 1.001, Math.max(0, (x + PAY) / ARA));
    const b = Math.min(this.yuk - 1.001, Math.max(0, (z + PAY) / ARA));
    const i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j;
    const n = j * this.gen + i;
    return (d[n] * (1 - u) + d[n + 1] * u) * (1 - v) + (d[n + this.gen] * (1 - u) + d[n + this.gen + 1] * u) * v;
  }

  // Kıyıya uzaklık: karada artı, denizde eksi
  kiyi(x, z) {
    return this.kara ? this.alan(x, z, this.kara) : 9;
  }

  su(x, z) {
    return this.kiyi(x, z) < 0;
  }

  // En yakın raya uzaklık; 1.4 adımdan ötesi hep 9
  raya(x, z) {
    return this.rayDeger ? this.alan(x, z, this.rayDeger) : 9;
  }

  // Her iki suda da yürünen yer mi?
  kuru(x, z, pay = 0) {
    return this.alan(x, z, this.sabit) >= pay;
  }

  // Haritalar ve boyama için: disi | yol | tarla | deniz | iskele | alcak | tekne
  tur(x, z) {
    const su = this.kiyi(x, z) < 0.2;
    if (this.kuru(x, z)) return this.tarlada(x, z) ? 'tarla' : su ? 'iskele' : 'yol';
    if (this.gelgitli && this.alan(x, z, this.alcakDeger) >= 0) return 'alcak';
    if (this.gelgitli && this.alan(x, z, this.tekneDeger) >= 0) return 'tekne';
    return su ? 'deniz' : 'disi';
  }

  // En yakın yolun neresinde: { boyunca, yan }. Kalaslar buna göre döşenir. En yakın parça küçük karelerde bir kez aranır
  yolda(x, z, yollar = this.yollar) {
    this.parcalar ??= new Map();
    if (!this.parcalar.has(yollar)) this.parcalar.set(yollar, new Map());
    const bellek = this.parcalar.get(yollar), i = Math.floor(x / 0.2), j = Math.floor(z / 0.2), ad = j * 4096 + i;
    let p = bellek.get(ad);
    if (p === undefined) bellek.set(ad, p = this.yakinParca((i + 0.5) * 0.2, (j + 0.5) * 0.2, yollar));
    if (!p) return null;
    const dx = x - p.x, dz = z - p.z;
    return { boyunca: p.bas + dx * p.ux + dz * p.uz, yan: dx * p.uz - dz * p.ux };
  }

  yakinParca(x, z, yollar) {
    let en = Infinity, sonuc = null;
    for (const { nokta, kutu, yari } of yollar) {
      if (x < kutu[0] || z < kutu[1] || x > kutu[2] || z > kutu[3]) continue;
      let bas = 0;
      for (let i = 1; i < nokta.length; i++) {
        const [ax, az] = nokta[i - 1], u = Math.hypot(nokta[i][0] - ax, nokta[i][1] - az) || 1;
        const d = parcayaUzaklik(x, z, nokta[i - 1], nokta[i]) - yari;
        if (d < en) { en = d; sonuc = { x: ax, z: az, ux: (nokta[i][0] - ax) / u, uz: (nokta[i][1] - az) / u, bas }; }
        bas += u;
      }
    }
    return sonuc;
  }

  // Ayağın bastığı yükseklik: alçak iskele öbürlerinden aşağıdadır
  yukseklik(x, z) {
    if (!this.gelgitli) return 0;
    const s = Math.max(this.alan(x, z, this.sabit), this.alan(x, z, this.tekneDeger));
    return this.alan(x, z, this.alcakDeger) > 0 ? -ALCAK * Math.min(1, Math.max(0, -s / 0.25)) : 0;
  }

  // Kenardan içeriye bakan birim yön
  icYon(x, z, d) {
    const gx = this.alan(x + 0.1, z, d) - this.alan(x - 0.1, z, d);
    const gz = this.alan(x, z + 0.1, d) - this.alan(x, z - 0.1, d);
    const g = Math.hypot(gx, gz) || 1;
    return [gx / g, gz / g];
  }

  // r yarıçaplı cismi yürünen yerin içine iter.
  iceri(p, r) {
    for (let i = 0; i < 4; i++) {
      const eksik = r - this.alan(p.x, p.z);
      if (eksik <= 0.001) return;
      const [gx, gz] = this.icYon(p.x, p.z);
      p.x += gx * eksik;
      p.z += gz * eksik;
    }
  }

  tarlada(x, z) {
    return this.tarlalar.some((t, i) => this.kutuda(i, x, z, 0) && cokgende(x, z, t) > 0);
  }

  // Nokta, tarlayı saran dikdörtgene pay kadar yakın mı? Çokgene bakmadan elemek için
  kutuda(i, x, z, pay) {
    const [x0, x1, z0, z1] = this.tarlaKutu[i];
    return x >= x0 - pay && x <= x1 + pay && z >= z0 - pay && z <= z1 + pay;
  }

  // (x, z)'den verilen yönde duvara kadar olan uzaklık. suyuAs: alev gibi, denizin ve rayın üstünden geçer
  isin(x, z, dx, dz, enCok, suyuAs = false) {
    for (let t = 0; t < enCok; t += 0.1) if (this.alan(x + dx * t, z + dz * t) < 0 && !(suyuAs && (this.su(x + dx * t, z + dz * t) || this.raya(x + dx * t, z + dz * t) < RAY_ENI + 0.25))) return t;
    return enCok;
  }

  // İki nokta arasında r yarıçaplı cisim düz yürüyebilir mi?
  gorus(ax, az, bx, bz, r = 0, suyuAs = false) {
    const d = Math.hypot(bx - ax, bz - az);
    for (let t = 0; t <= d; t += 0.15) {
      const x = ax + ((bx - ax) * t) / d, z = az + ((bz - az) * t) / d;
      if (this.alan(x, z) < r && !(suyuAs && this.su(x, z))) return false;
    }
    return true;
  }

  // Hiç su basmayan yerin kenar çizgisi: [{ x, z, aci }] çit parçaları için eşit aralıklı noktalar
  kenar(aralik, d = this.sabit) {
    const parca = new Map();
    const g = this.gen;
    for (let j = 0; j < this.yuk - 1; j++) for (let i = 0; i < g - 1; i++) {
      const k = [d[j * g + i], d[j * g + i + 1], d[(j + 1) * g + i + 1], d[(j + 1) * g + i]];
      const kose = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
      const ad = [`y${i},${j}`, `d${i + 1},${j}`, `y${i},${j + 1}`, `d${i},${j}`]; // Hücre kenarının adı, iki komşuda aynıdır
      const kesim = [];
      for (let e = 0; e < 4; e++) {
        const f = (e + 1) % 4;
        if (k[e] >= 0 === k[f] >= 0) continue;
        const t = k[e] / (k[e] - k[f]);
        kesim.push({ ad: ad[e], giris: k[e] >= 0, p: [0, 1].map((n) => (kose[e][n] + (kose[f][n] - kose[e][n]) * t) * ARA - PAY) });
      }
      for (const a of kesim.filter((q) => q.giris)) {
        const b = kesim.filter((q) => !q.giris)[kesim.filter((q) => q.giris).indexOf(a)];
        parca.set(a.ad, { a: a.p, b: b.p, son: b.ad });
      }
    }
    const cizgiler = [];
    // Haritanın kenarında başlayan açık çizgiler başından okunur, kapalı halkalar herhangi bir yerinden
    const sonlar = new Set([...parca.values()].map((v) => v.son)), baslar = [...parca.keys()].filter((k) => !sonlar.has(k));
    while (parca.size) {
      let anahtar = baslar.pop() ?? parca.keys().next().value;
      const cizgi = [parca.get(anahtar).a];
      while (parca.has(anahtar)) {
        const { b, son } = parca.get(anahtar);
        parca.delete(anahtar);
        cizgi.push(b);
        anahtar = son;
      }
      const uzun = cizgi.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - cizgi[i][0], p[1] - cizgi[i][1]), 0);
      const adet = Math.round(uzun / aralik);
      if (adet < 3) continue;
      const noktalar = [];
      let yol = 0, sira = 1, onceki = 0;
      for (let i = 1; i < cizgi.length && noktalar.length < adet; i++) {
        yol += Math.hypot(cizgi[i][0] - cizgi[i - 1][0], cizgi[i][1] - cizgi[i - 1][1]);
        while (sira <= adet && (sira * uzun) / adet <= yol + 1e-6) {
          const t = 1 - (yol - (sira * uzun) / adet) / (yol - onceki || 1);
          noktalar.push([0, 1].map((n) => cizgi[i - 1][n] + (cizgi[i][n] - cizgi[i - 1][n]) * t));
          sira++;
        }
        onceki = yol;
      }
      cizgiler.push(noktalar.map((p, i) => {
        const s = noktalar[(i + 1) % noktalar.length];
        return { x: (p[0] + s[0]) / 2, z: (p[1] + s[1]) / 2, aci: Math.atan2(-(s[1] - p[1]), s[0] - p[0]), uzun: Math.hypot(s[0] - p[0], s[1] - p[1]) };
      }));
    }
    return cizgiler;
  }

  // ---- Yol bulma: HUCRE boyunda gizli bir ağ. Oyuncu bunu hiç görmez.
  yolIzgarasi() {
    const acik = new Uint8Array(this.sutun * this.satir);
    for (let n = 0; n < acik.length; n++) {
      const { x, z } = this.hucreYeri(n);
      acik[n] = this.alan(x, z) >= 0.3 ? 1 : 0;
    }
    return acik;
  }

  hucreYeri(n) {
    return { x: ((n % this.sutun) + 0.5) * HUCRE, z: (Math.floor(n / this.sutun) + 0.5) * HUCRE };
  }

  // Noktaya en yakın açık hücre
  hucre(x, z, kapali) {
    const i0 = Math.floor(x / HUCRE), j0 = Math.floor(z / HUCRE);
    let en = -1, enD = Infinity;
    for (let r = 0; r < 5 && en < 0; r++) {
      for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) {
        if (i < 0 || j < 0 || i >= this.sutun || j >= this.satir) continue;
        const n = j * this.sutun + i;
        if (!this.acik[n] || kapali?.[n]) continue;
        const y = this.hucreYeri(n);
        const d = Math.hypot(y.x - x, y.z - z);
        if (d < enD) { enD = d; en = n; }
      }
    }
    return en;
  }

  daireHucreleri(x, z, r, is) {
    for (let j = Math.max(0, Math.floor((z - r) / HUCRE)); j <= Math.min(this.satir - 1, Math.floor((z + r) / HUCRE)); j++) {
      for (let i = Math.max(0, Math.floor((x - r) / HUCRE)); i <= Math.min(this.sutun - 1, Math.floor((x + r) / HUCRE)); i++) {
        const n = j * this.sutun + i, y = this.hucreYeri(n);
        if (Math.hypot(y.x - x, y.z - z) <= r) is(n);
      }
    }
  }

  // Hedef hücreden her yere uzaklık. kapali: geçilmez hücreler, ek: hücre başına ek bedel, enCok: bundan ötesine bakılmaz
  uzakliklar(hedef, kapali, ek, enCok = Infinity) {
    const u = new Float64Array(this.acik.length).fill(Infinity);
    if (hedef < 0) return u;
    const yigin = [[0, hedef]];
    u[hedef] = 0;
    const ittir = (d, n) => {
      let i = yigin.push([d, n]) - 1;
      while (i) {
        const a = (i - 1) >> 1;
        if (yigin[a][0] <= yigin[i][0]) break;
        [yigin[a], yigin[i]] = [yigin[i], yigin[a]];
        i = a;
      }
    };
    const cek = () => {
      const ilk = yigin[0], son = yigin.pop();
      if (yigin.length) {
        yigin[0] = son;
        for (let i = 0; ;) {
          let k = i * 2 + 1;
          if (k >= yigin.length) break;
          if (k + 1 < yigin.length && yigin[k + 1][0] < yigin[k][0]) k++;
          if (yigin[i][0] <= yigin[k][0]) break;
          [yigin[i], yigin[k]] = [yigin[k], yigin[i]];
          i = k;
        }
      }
      return ilk;
    };
    while (yigin.length) {
      const [d, n] = cek();
      if (d > u[n] || d > enCok) continue;
      this.komsular(n, kapali, (m, bedel) => {
        const y = d + bedel + (ek ? ek[m] : 0);
        if (y < u[m]) { u[m] = y; ittir(y, m); }
      });
    }
    return u;
  }

  komsular(n, kapali, is) {
    const W = this.sutun, i = n % W, j = (n / W) | 0;
    const gecer = (a, b) => a >= 0 && b >= 0 && a < W && b < this.satir && this.acik[b * W + a] && !kapali?.[b * W + a];
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if ((!di && !dj) || !gecer(i + di, j + dj)) continue;
      if (di && dj && (!gecer(i + di, j) || !gecer(i, j + dj))) continue;
      is((j + dj) * W + i + di, di && dj ? HUCRE * 1.414 : HUCRE);
    }
  }

  // İki nokta arasında sandık gibi bir engel yok mu? Çıkış noktasının dibindekine bakılmaz.
  bos(a, b, kapali) {
    const d = Math.hypot(b.x - a.x, b.z - a.z);
    for (let t = 0.3; t < d; t += 0.12) {
      const i = Math.floor((a.x + ((b.x - a.x) * t) / d) / HUCRE), j = Math.floor((a.z + ((b.z - a.z) * t) / d) / HUCRE);
      if (kapali?.[j * this.sutun + i]) return false;
    }
    return true;
  }

  // Uzaklık haritasında yokuş aşağı birkaç adım ilerideki görünür nokta; köşeleri yumuşak döndürür.
  ileri(p, u, kapali, r) {
    let n = this.hucre(p.x, p.z, kapali);
    if (n < 0 || u[n] === Infinity) return null;
    let hedef = this.hucreYeri(n);
    for (let k = 0; k < 6; k++) {
      let en = n;
      this.komsular(n, kapali, (m) => { if (u[m] < u[en]) en = m; });
      if (en === n) break;
      n = en;
      const y = this.hucreYeri(n);
      if (k && (!this.gorus(p.x, p.z, y.x, y.z, r * 0.9) || !this.bos(p, y, kapali))) break;
      hedef = y;
    }
    return hedef;
  }
}
