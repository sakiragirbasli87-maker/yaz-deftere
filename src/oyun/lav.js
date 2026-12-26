// Yanardağ Köyü'nün tehlikeleri: aşağıdan yükselen lav ve yoldan fışkıran gayzerler.
// Köy kat kat yükselir. Oyuncu yeni kata çıkınca alttaki kat geri gelmemek üzere batar;
// bulunduğu katta lav ağır ağır yükselir, can alınca o katın dibine çekilir.
import { AYAR } from '../ayarlar.js';
import { OLCEK } from '../veri/koyler.js';

const A = AYAR.lav, G = AYAR.gayzer;
// Lavın kıyısı düz değildir. Görünüm de aynı eğriyi çizer (src/gorunum/lavGorunumu.js)
export const lavDalgasi = (x) => Math.sin(x * 0.55) * 0.32 + Math.sin(x * 1.37 + 1.3) * 0.18;

export class Lav {
  // katlar: her katın alt çizgisi, aşağıdan yukarı. sure: katın bütünüyle batması kaç saniye sürer
  constructor({ katlar, sure }) {
    this.katlar = katlar.map((y) => y * OLCEK);
    this.sure = sure;
    this.kat = 0;
    this.z = this.katlar[0]; // Lavın üst çizgisi
    this.bekle = A.ilk;
  }

  // Nokta lavın içinde mi? pay eksiyse kıyısı da sayılır
  lavda(x, z, pay = 0) { return z - lavDalgasi(x) - this.z > pay; }

  katta(z) { let k = 0; while (k < this.katlar.length - 1 && z < this.katlar[k + 1]) k++; return k; }

  kur(kat) {
    this.kat = kat;
    this.z = this.katlar[kat];
    this.bekle = A.bekle;
  }

  cekil() {
    this.z = Math.max(this.z, this.katlar[this.kat]);
    this.bekle = Math.max(this.bekle, A.nefes);
  }

  // Bulunulan katta kalan süre oranı (1: lav en altta, 0: kat battı). Son katta sınır yoktur
  get kalan() {
    const alt = this.katlar[this.kat], ust = this.katlar[this.kat + 1];
    return ust === undefined ? 1 : Math.max(0, Math.min(1, (this.z - ust) / (alt - ust)));
  }

  adim(dunya, dt) {
    const o = dunya.oyuncu, { katlar } = this;
    if (o.bayilma > 0) return;
    const yeni = this.katta(o.z + 0.6);
    if (yeni > this.kat) {
      this.kat = yeni;
      this.bekle = A.bekle;
      dunya.donus = { x: o.x, z: o.z };
      dunya.olay('katDegisti', { kat: yeni });
    }
    const taban = katlar[this.kat], tavan = katlar[this.kat + 1];
    const { uyandi, mod } = dunya;
    if (uyandi) this.z = (this.bekle -= dt) > 0 ? this.z : Math.max(-1, this.z - A.kacis * mod.lav * dt); // Anahtar alındı: yanardağ patladı, durmaz
    else if (this.z > taban) this.z = Math.max(taban, this.z - A.yetisme * dt);
    else if (this.bekle > 0) this.bekle -= dt;
    else if (tavan !== undefined) this.z = Math.max(tavan, this.z - ((taban - tavan) / this.sure[this.kat]) * mod.lav * dt);
    this.hizli = uyandi || this.z > taban; // Göz göre göre yükseliyor
    this.yut(dunya);
    if (this.lavda(o.x, o.z, -0.02)) {
      const can = o.can;
      dunya.hasarAl();
      if (o.can < can) { this.cekil(); dunya.olay('lavYakti', { x: o.x, z: o.z }); }
    }
  }

  // Lavın değdiği her şey yanar; mangal ise tutuşur
  yut(dunya) {
    const batti = (v) => this.lavda(v.x, v.z);
    dunya.dusmanlar = dunya.dusmanlar.filter((d) => {
      if (!batti(d)) return true;
      if (Math.hypot(d.x - dunya.oyuncu.x, d.z - dunya.oyuncu.z) < 8) dunya.olay('dusmanYenildi', { x: d.x, z: d.z, tip: d.tip, lav: true });
      return false;
    });
    for (const b of dunya.bombalar) if (batti(b)) b.sure = 0;
    for (const m of dunya.mangallar) if (!m.yaniyor && batti(m)) dunya.mangalYak(m);
    dunya.gucler = dunya.gucler.filter((g) => !batti(g));
    const yanan = [...dunya.engeller.filter(batti), ...dunya.yuvalar.filter(batti)];
    if (!yanan.length) return;
    dunya.engeller = dunya.engeller.filter((e) => !batti(e));
    dunya.yuvalar = dunya.yuvalar.filter((e) => !batti(e));
    for (const e of yanan) dunya.olay('lavYuttu', { x: e.x, z: e.z, id: e.id });
    dunya.katilariYenile();
    dunya.yolTik = 0;
  }
}

// Gayzer: bekler → kızarıp fokurdar → fışkırır. Hepsi sırayla, birbirinden ayrı zamanda
export class Gayzerler {
  constructor(liste) {
    this.liste = liste.map(([x, y], i) => ({ id: `gayzer${i}`, x: x * OLCEK, z: y * OLCEK, r: G.boy, durum: 'bekle', sure: G.ara * (0.3 + ((i * 0.37) % 0.7)) }));
  }

  adim(dunya, dt) {
    for (const g of this.liste) {
      if (g.mahalle === undefined) g.mahalle = dunya.mahalle.bul(g.x, g.z);
      if (dunya.uykuda(g) || dunya.lav?.lavda(g.x, g.z)) { g.durum = 'bekle'; continue; }
      g.sure -= dt;
      if (g.durum === 'fiskir') this.vur(g, dunya);
      if (g.sure > 0) continue;
      if (g.durum === 'bekle') { g.durum = 'uyari'; g.sure = G.uyari; dunya.yolTik = 0; dunya.olay('gayzerUyari', g); }
      else if (g.durum === 'uyari') { g.durum = 'fiskir'; g.sure = G.fiskirma; dunya.olay('gayzerFiskirdi', { x: g.x, z: g.z }); }
      else { g.durum = 'bekle'; g.sure = G.ara / dunya.mod.boss; dunya.yolTik = 0; }
    }
  }

  vur(g, dunya) {
    const degdi = (v, r) => Math.hypot(v.x - g.x, v.z - g.z) < g.r + r;
    for (const b of dunya.bombalar) if (degdi(b, 0)) b.sure = 0;
    for (const m of dunya.mangallar) if (!m.yaniyor && degdi(m, 0.2)) dunya.mangalYak(m);
    if (degdi(dunya.oyuncu, AYAR.oyuncuBoyu * 0.3)) dunya.hasarAl();
  }

  // Düşmanı yakan yer mi?
  yakar(v, r) { return this.liste.some((g) => g.durum === 'fiskir' && Math.hypot(v.x - g.x, v.z - g.z) < g.r + r * 0.4); }
}
