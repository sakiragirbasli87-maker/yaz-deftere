// Oyunun kuralları. Çizimden habersizdir; görünüm bu nesnenin durumunu ve olaylarını okur.
import { anlikKur } from './anlik.js';
import { AYAR, MODLAR } from '../ayarlar.js';
import { OLCEK } from '../veri/koyler.js';
import { Boss } from './boss.js';
import { dusmanGuncelle, dusmanOlustur } from './dusman.js';
import { Gelgit } from './gelgit.js';
import { Gayzerler, Lav } from './lav.js';
import { Mahalleler } from './mahalle.js';
import { Tarla } from './yangin.js';
import { vagonaKoy, vagonlariGuncelle, vagonlariKur, vagonTehlikesi } from './vagon.js';
import { zeminAl } from './zemin.js';

export const ISIN = 48; // Bir patlamanın yayıldığı yön sayısı
const ENGEL_BOYU = { sandik: 0.42, saman: 0.52, araba: 0.62, kasa: 0.44, fici: 0.4, ag: 0.52, moloz: 0.5, cevher: 0.44, curuk: 0.48, mantarcik: 0.46, kup: 0.42, bazalt: 0.5 };
const YANAR = new Set(['saman', 'araba', 'ag']); // Tarla yangınında tutuşan eşyalar
const GECIT_BOYU = 0.68;
const MANGAL_BOYU = 0.3;
const HAZINE_BOYU = 0.4;
const KAMPANA_BOYU = 0.32;
const FENER_BOYU = 0.3;
const ZIPZIP_BOYU = 0.46;
const KAYAN_BOMBA = 0.2; // Tekmelenen bomba bu yarıçapla dar yollara sığar
const BOMBA_BOYU = 0.34;
const YUVA_BOYU = 0.5;
const TIK = 0.2; // Düşmanların yol haritası bu aralıkla yenilenir

const uzaklik = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const yer = ([x, y]) => ({ x: x * OLCEK, z: y * OLCEK });

export class Dunya {
  // ilerleme: ozet() ile saklanan keşif. Açılanlar açık kalır, düşmanlar yeniden dizilir.
  // anlik: anlikAl() ile saklanan an (anlik.js); verilirse oyun tam oradan sürer.
  // mod: MODLAR'daki zorluk adı.
  constructor(bolum, { rastgele = Math.random, ilerleme = null, anlik = null, mod = 'normal' } = {}) {
    this.mod = MODLAR[mod] ?? MODLAR.normal;
    this.bolum = bolum;
    this.rastgele = rastgele;
    this.zemin = zeminAl(bolum);
    this.en = this.zemin.en;
    this.boy = this.zemin.boy;
    this.durum = 'oynaniyor'; // oynaniyor | kazandi | kaybetti
    this.olaylar = [];
    this.sonId = 0;
    this.t = 0;

    this.baslangic = yer(bolum.baslangic);
    this.anahtar = { ...yer(bolum.anahtar), durum: bolum.boss ? 'pasif' : 'aktif' }; // pasif | aktif | alindi
    this.kapi = { ...yer(bolum.kapi), acik: false };
    this.engeller = bolum.kirilanlar.map(([tur, x, y, guc]) => ({ id: ++this.sonId, tur, ...yer([x, y]), r: ENGEL_BOYU[tur], guc, yanma: 0 }));
    this.gecitler = (bolum.gecitler ?? []).map(([tur, x, y, ek]) => ({ id: ++this.sonId, tur, ...yer([x, y]), r: GECIT_BOYU, ek }));
    this.mangallar = (bolum.mangallar ?? []).map(([grup, x, y, ad, yol]) => ({ id: ++this.sonId, grup, ...yer([x, y]), r: MANGAL_BOYU, yaniyor: false, ad, yol }));
    this.hazineler = (bolum.hazineler ?? []).map(([icerik, x, y, kosul]) => ({ id: ++this.sonId, icerik, ...yer([x, y]), r: HAZINE_BOYU, gizli: kosul === 'temizle', acik: false }));
    if (bolum.anahtarKosulu) this.anahtar.durum = 'pasif';
    this.mahalle = new Mahalleler(this.zemin, this.gecitler, this.baslangic, bolum.mahalleler?.map(([ad, x, y]) => ({ ad, ...yer([x, y]) })));
    this.mahalleSirasi = (bolum.mahalleler ?? []).map(([ad]) => ad);
    this.gezilen = new Set(this.mahalle.acik);
    this.donus = this.baslangic; // Can kaybedince dönülen yer: en son girilen yeni mahallenin girişi
    this.yuvalar = (bolum.yuvalar ?? []).map((y, i) => ({ id: ++this.sonId, ...yer(y), r: YUVA_BOYU, sure: AYAR.yuva.ilk + i * 3 }));
    this.dusmanlar = bolum.dusmanlar.map(([tip, x, y, migfer]) => dusmanOlustur(++this.sonId, tip, x * OLCEK, y * OLCEK, migfer === 'migfer'));
    for (const v of [...this.yuvalar, ...this.dusmanlar, ...this.hazineler, this.anahtar]) v.mahalle = this.mahalle.bul(v.x, v.z);
    this.modaGoreDiz();
    for (const m of this.mangallar) {
      m.mahalle = m.ad ? this.mahalle.no(m.ad) : this.mahalle.bul(m.x, m.z);
      m.uzak = this.mahalle.uzaklik(m.x, m.z) > 1.3; // Yanına varılamaz, bomba ancak tekmeyle gider
    }
    this.kampanalar = (bolum.kampanalar ?? []).map((k) => ({ id: ++this.sonId, ...yer(k), r: KAMPANA_BOYU }));
    for (const k of this.kampanalar) k.mahalle = this.mahalle.bul(k.x, k.z);
    this.gelgit = this.zemin.gelgitli ? new Gelgit() : null;
    this.gece = Boolean(bolum.gece); // Yalnız ışığın değdiği yer görünür
    this.fenerler = (bolum.fenerler ?? []).map(([x, y, yanik]) => ({ id: ++this.sonId, ...yer([x, y]), r: FENER_BOYU, yaniyor: yanik === 'yanik' }));
    this.zipziplar = (bolum.zipzip ?? []).map((k) => ({ id: ++this.sonId, ...yer(k), r: ZIPZIP_BOYU }));
    this.lav = bolum.lav ? new Lav(bolum.lav) : null;
    this.gayzerler = bolum.gayzerler ? new Gayzerler(bolum.gayzerler) : null;
    this.izlenenGecit = null; // Oyuncunun değdiği mangallı geçit: ok, eksik mangalı gösterir
    this.tarla = new Tarla(this.zemin, (x, z) => [...this.yuvalar, ...this.mangallar, ...this.hazineler, ...this.kampanalar, ...this.fenerler, ...this.zipziplar, this.anahtar, this.kapi].some((e) => Math.hypot(e.x - x, e.z - z) < 0.6), rastgele);
    this.bombalar = [];
    this.patlamalar = []; // { x, z, uz: yön başına uzunluk, sure }
    this.gucler = [];
    this.boss = bolum.boss ? new Boss(bolum.boss) : null;
    if (this.boss) this.boss.mahalle = this.anahtar.mahalle;
    this.vagonlar = vagonlariKur(this.zemin.raylar, () => ++this.sonId);
    this.uyandi = false; // Anahtar alınınca köy ayaklanır

    this.oyuncu = {
      ...this.baslangic,
      yon: [0, 1],
      hareketli: false,
      can: this.mod.can,
      menzil: AYAR.menzil.ilk,
      hiz: AYAR.hiz.ilk,
      bomba: AYAR.bomba.ilk,
      kalkan: false,
      cizme: false, // Tekme Çizmesi: bombayı kaydırır
      kayaKiran: false, // Bombası kaya geçitleri de yıkar
      samandira: false, // Bombası suda yüzer
      funye: false, // Vagondaki bombayı düğmeyle patlatır
      kucukAnahtar: 0,
      koruma: 0,
      bayilma: 0,
    };
    for (const e of bolum.esyalar ?? []) this.oyuncu[e] = true; // Önceki köylerden gelen eşyalar

    this.hepsi = { engel: this.engeller.slice(), gecit: this.gecitler, mangal: this.mangallar, hazine: this.hazineler, yuva: this.yuvalar.slice(), fener: this.fenerler };
    if (anlik ?? ilerleme) this.ilerlemeKur(anlik?.ozet ?? ilerleme);
    this.zemin.gelgit('alcak');
    this.sonKuru = this.baslangic; // Suya kapılınca dönülen yer
    if (anlik) anlikKur(this, anlik);
    this.katilariYenile();
    this.yolSurumu = 0;
    this.yolTik = 0;
    this.kapali = new Uint8Array(this.zemin.acik.length); // Sandık, bomba ve yuvaların kapattığı hücreler
    this.bombaTehlikesi = new Uint8Array(this.zemin.acik.length); // 1: patlayacak, 2: patlamak üzere
    this.rayTehlikesi = new Set(); // Vagonun az sonra geçeceği hücreler
    this.tehlike = new Float32Array(this.zemin.acik.length); // Yangının ve bombanın yol bedeli
    this.yollariYenile();
    if (this.lav?.kat && !anlik) Object.assign(this.oyuncu, this.dogusYeri(this.donus)); // Yarım kalan yanardağa kalınan kattan girilir
  }

  // Saklanan keşif: listelerdeki sıra numaralarıyla. Canlar bitince menzil ve hız bir seviye düşer.
  // Bomba sayısı saklanmaz: köye her girişte 1 ile başlanır, fazlası sandıklardan yeniden toplanır.
  ozet(yenildi = false) {
    const { hepsi, oyuncu: o } = this;
    const sec = (liste, uygun) => liste.flatMap((v, i) => (uygun(v) ? [i] : []));
    return {
      gecit: sec(hepsi.gecit, (g) => !this.gecitler.includes(g)), mangal: sec(hepsi.mangal, (m) => m.yaniyor), hazine: sec(hepsi.hazine, (h) => h.acik),
      yuva: sec(hepsi.yuva, (y) => !this.yuvalar.includes(y)), yuvaAdedi: hepsi.yuva.length,
      ...(hepsi.fener.length && { fener: sec(hepsi.fener, (f) => f.yaniyor) }),
      ...(this.lav && { kat: this.lav.kat, donus: [this.donus.x, this.donus.z] }), // Batan katlara dönülmez
      ...Object.fromEntries(['menzil', 'hiz'].map((g) => [g, Math.max(AYAR[g].ilk, o[g] - (yenildi ? 1 : 0))])),
      cizme: o.cizme, kayaKiran: o.kayaKiran, samandira: o.samandira, funye: o.funye, kucukAnahtar: o.kucukAnahtar,
      ...(this.boss?.can === 0 && { bossYenik: true }),
    };
  }

  ilerlemeKur({ gecit, mangal, hazine, yuva = [], yuvaAdedi, fener = [], kat = 0, donus, bossYenik, ...esya }) {
    const { hepsi } = this, { eskiYuvaSirasi } = this.bolum;
    if (eskiYuvaSirasi && !yuvaAdedi) yuva = yuva.map((i) => eskiYuvaSirasi.indexOf(i)).filter((i) => i >= 0);
    if (bossYenik && this.boss) {
      Object.assign(this.boss, { can: 0, durum: 'yok' });
      this.anahtar.durum = 'aktif';
    }
    for (const i of gecit) this.mahalle.gecitAc(hepsi.gecit[i].id);
    this.gecitler = hepsi.gecit.filter((_, i) => !gecit.includes(i));
    for (const i of mangal) hepsi.mangal[i].yaniyor = true;
    for (const i of fener) hepsi.fener[i].yaniyor = true;
    for (const i of hazine) Object.assign(hepsi.hazine[i], { acik: true, gizli: false });
    this.yuvalar = hepsi.yuva.filter((_, i) => !yuva.includes(i));
    Object.assign(this.oyuncu, esya, { bomba: AYAR.bomba.ilk }); // Eski kayıtlarda bomba sayısı da durur
    this.gezilen = new Set(this.mahalle.acik);
    if (this.lav && kat > 0) {
      this.lav.kur(kat);
      this.donus = { x: donus[0], z: donus[1] };
      Object.assign(this.oyuncu, this.donus);
      this.lav.yut(this);
      this.olaylar = [];
    }
  }

  // Kolayda kalabalık mahalleler bir düşman eksilir, zorda bazı düşmanlar baştan tencerelidir.
  modaGoreDiz() {
    const { seyrelt, migferli } = this.mod;
    if (seyrelt) {
      const sayi = new Map();
      for (const d of this.dusmanlar) sayi.set(d.mahalle, (sayi.get(d.mahalle) ?? 0) + 1);
      this.dusmanlar = this.dusmanlar.filter((d) => {
        if (sayi.get(d.mahalle) < 3) return true;
        sayi.set(d.mahalle, 0);
        return false;
      });
    }
    if (migferli) this.dusmanlar.forEach((d, i) => { if (i % migferli === migferli - 1) d.migfer = true; });
  }

  olay(tur, veri = {}) {
    this.olaylar.push({ tur, ...veri });
  }

  // Birikmiş olayları verir ve listeyi boşaltır.
  olaylariAl() {
    return this.olaylar.splice(0);
  }

  // Yürüyeni ve alevi durduran bütün eşyalar
  katilariYenile() {
    this.katilar = [...this.engeller, ...this.yuvalar, ...this.gecitler, ...this.mangallar, ...this.kampanalar, ...this.fenerler, ...this.zipziplar, ...this.hazineler.filter((h) => !h.gizli)];
  }

  // Zorluk 0'dan başlar, sonraki köylerde daha yüksekten. Mahalle verilmezse köyün geneli, verilirse o mahalle:
  // girişe uzak mahalleler serttir, açılan her mahalle de hepsini biraz sertleştirir.
  zorluk(m) {
    const { sayi, acik } = this.mahalle, son = Math.max(1, sayi - 1);
    const genel = (acik.size - 1) / son;
    const sira = m === undefined ? genel : Math.max(0, this.mahalleSirasi.indexOf(this.mahalle.adlar[m])) / son;
    const koy = (this.bolum.no ?? 1) - 1;
    return (this.bolum.zorlukFarki ?? 0) + koy * AYAR.zorluk.koyBasina + (sira * 0.7 + genel * 0.3) * (1 + koy * AYAR.zorluk.egim);
  }

  // Anahtar alındıktan sonraki dönüş yolu her köyde bir kademe daha serttir
  get kademe() { return (this.bolum.no ?? 1) - 1; }

  // Anahtar alınınca kalabalığın artışı; üçüncü köyden sonra büyümez, dar yollar geçilebilir kalsın.
  get telas() { return this.bolum.telas ?? Math.min(this.kademe, 2); }

  // Bu sayıya ulaşılınca yuvalar bekler.
  get enCokDusman() {
    return Math.round((this.bolum.enCokDusman + this.zorluk() * AYAR.zorluk.dusman + (this.uyandi ? this.telas * (this.telas + 3) : 0)) * this.mod.kalabalik);
  }

  // Kapalı mahalledekiler uyur: ne yürür ne de yuvadan çıkar.
  uykuda(v) {
    return !this.mahalle.acik.has(v.mahalle);
  }

  // Anahtarla dönüş yolu: kapı ekranın dışındaysa göstergedeki ok onu gösterir.
  hedef() {
    if (this.anahtar.durum === 'alindi') return { ...this.kapi, tur: 'kapi' };
    const { hedef } = this.mangalIpucu(this.gecitler.find((g) => g.id === this.izlenenGecit)) ?? {};
    return hedef ?? null; // Gerisini oyuncu keşfeder
  }

  // Mangallı geçidi açmak için sıradaki iş. is: 'yak' | 'cizme' | 'tekme' | 'samandira' | 'yuzdur' | 'vagon' | 'funye' | 'funyele' | 'zipzip' | 'lav'
  mangalIpucu(g) {
    if (g?.tur !== 'mangal') return null;
    const o = this.oyuncu, eksik = this.mangallar.filter((m) => m.grup === g.ek && !m.yaniyor).sort((a, b) => (a.uzak || Boolean(a.yol)) - (b.uzak || Boolean(b.yol)) || uzaklik(a, o) - uzaklik(b, o));
    if (!eksik.length) return null;
    const [m] = eksik, sonuc = (is, h, tur) => ({ is, kalan: eksik.length, hedef: { x: h.x, z: h.z, tur } });
    if (m.yol === 'vagon' || m.yol === 'zipzip' || m.yol === 'lav') return sonuc(m.yol, m, 'mangal');
    if (m.yol === 'funye' && o.funye) return sonuc('funyele', m, 'mangal');
    if (!m.uzak) return sonuc('yak', m, 'mangal');
    const denizde = this.zemin.su(m.x, m.z), gereken = m.yol === 'funye' ? 'funye' : denizde ? 'samandira' : 'cizme';
    const sandik = !o[gereken] && this.hazineler.find((h) => h.icerik === gereken);
    // Sandığın yeri okla gösterilmez, yalnız mahallesi söylenir
    return sandik ? { is: gereken, kalan: eksik.length, hedef: null, yer: this.mahalle.adlar[sandik.mahalle] } : sonuc(denizde ? 'yuzdur' : 'tekme', m, 'mangal');
  }

  // ---- Hareket ve çarpışma

  // Cismi önce engellerden, sonra duvardan dışarı iter; böylece kenarlarda kayarak ilerler.
  carpis(p, r, oyuncuMu = false) {
    for (let tur = 0; tur < 2; tur++) {
      const it = (e, er) => {
        const R = r + er, dx = p.x - e.x, dz = p.z - e.z;
        if (dx >= R || dx <= -R || dz >= R || dz <= -R) return; // Çoğu uzaktadır, ucuza elenir
        const d = Math.hypot(dx, dz), eksik = R - d;
        if (eksik <= 0) return;
        const [x, z] = d > 1e-4 ? [(p.x - e.x) / d, (p.z - e.z) / d] : [0, 1];
        p.x += x * eksik;
        p.z += z * eksik;
      };
      for (const e of this.katilar) it(e, e.r);
      for (const b of this.bombalar) if (!b.vagon && !(oyuncuMu && b.ustunde)) it(b, BOMBA_BOYU);
      if (!this.kapi.acik || !oyuncuMu) it(this.kapi, 0.45);
      this.zemin.iceri(p, r);
    }
  }

  // ---- Bomba ve patlama

  bombaBirak() {
    const o = this.oyuncu;
    if (this.durum !== 'oynaniyor' || o.bayilma > 0) return false;
    const hazir = this.patlatilabilir;
    if (hazir) { hazir.sure = 0; this.olay('funyelendi', { x: hazir.x, z: hazir.z }); return true; }
    if (this.bombalar.length >= o.bomba || this.bombalar.some((b) => uzaklik(b, o) < BOMBA_BOYU * 2)) return false;
    const b = { id: ++this.sonId, x: o.x, z: o.z, sure: AYAR.bombaSuresi, menzil: o.menzil, ustunde: true };
    this.bombalar.push(b);
    const v = this.vagonlar.find((k) => !k.bomba && uzaklik(k, o) < AYAR.vagon.yanindan);
    if (v) vagonaKoy(v, b, this);
    this.yolTik = 0;
    this.olay('bombaBirakildi', { x: o.x, z: o.z });
    return true;
  }

  // Vagonda düğmeyi bekleyen bomba: bomba düğmesi yeni bomba bırakmaz, onu patlatır
  get patlatilabilir() { return this.bombalar.find((b) => b.funyeli && b.vagon); }

  // Alev her yöne yayılır; duvarda durur, çarptığı ilk sandığı ya da yuvayı vurur.
  etkiAlani({ x, z, menzil }) {
    const R = AYAR.patlamaBoyu.ilk + (menzil - 1) * AYAR.patlamaBoyu.artis;
    const uz = new Float32Array(ISIN);
    const vurulan = new Set();
    const yakin = this.katilar.filter((e) => Math.hypot(e.x - x, e.z - z) < R + e.r);
    for (let i = 0; i < ISIN; i++) {
      const a = (i / ISIN) * Math.PI * 2, dx = Math.cos(a), dz = Math.sin(a);
      let t = this.zemin.isin(x, z, dx, dz, R, true);
      let ilk = null;
      for (const e of yakin) {
        const boyunca = (e.x - x) * dx + (e.z - z) * dz;
        const yan = Math.abs((e.x - x) * dz - (e.z - z) * dx);
        if (yan >= e.r * 0.9) continue;
        const giris = Math.max(0, boyunca - Math.sqrt(e.r * e.r - yan * yan));
        if (boyunca > -e.r * 0.5 && giris < t) { t = giris; ilk = e; }
      }
      if (ilk) { vurulan.add(ilk); t = Math.min(R, t + ilk.r); }
      uz[i] = t;
    }
    return { x, z, uz, vurulan };
  }

  // r yarıçaplı cisim patlamanın içinde mi?
  patlamada(p, x, z, r) {
    const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
    if (d < r + 0.2) return true;
    const i = Math.round((Math.atan2(dz, dx) / (Math.PI * 2)) * ISIN + ISIN) % ISIN;
    return d < p.uz[i] + r * 0.4;
  }

  patlat(sira) {
    const patlayan = new Set(sira);
    for (const b of patlayan) { // Set, dolaşırken eklenen zincir bombaları da gezer
      const alan = this.etkiAlani(b);
      for (const c of this.bombalar) if (this.patlamada(alan, c.x, c.z, BOMBA_BOYU)) patlayan.add(c);
      this.patlamalar.push({ id: ++this.sonId, x: b.x, z: b.z, uz: alan.uz, sure: AYAR.alevSuresi });
      this.olay('patladi', { x: b.x, z: b.z });
      if (this.tarla.yak((o) => this.patlamada(alan, o.x, o.z, 0.15))) this.olay('tutustu', { x: b.x, z: b.z });
      for (const e of alan.vurulan) this.kir(e);
    }
    this.bombalar = this.bombalar.filter((b) => !patlayan.has(b));
    this.yolTik = 0;
  }

  kir(e) {
    if (this.kampanalar.includes(e)) {
      this.olay('kampanaCaldi', { x: e.x, z: e.z, id: e.id });
      this.gelgit?.cevir((tur, veri) => this.olay(tur, veri));
    } else if (this.fenerler.includes(e)) {
      if (e.yaniyor) return;
      e.yaniyor = true;
      this.olay('fenerYandi', { x: e.x, z: e.z, id: e.id });
    } else if (this.yuvalar.includes(e)) {
      if (this.uykuda(e)) return; // Suyun üstünden aşan alev kapalı mahallenin yuvasını yıkmaz
      this.yuvalar.splice(this.yuvalar.indexOf(e), 1);
      this.olay('yuvaYikildi', { x: e.x, z: e.z, id: e.id, kalan: this.yuvalar.length });
    } else if (this.engeller.includes(e)) {
      this.engeller.splice(this.engeller.indexOf(e), 1);
      this.olay('blokKirildi', { x: e.x, z: e.z, id: e.id, engel: e.tur });
      if (YANAR.has(e.tur)) this.tarla.yak((o) => uzaklik(o, e) < 0.9);
      this.gucCikar(e);
    } else if (this.mangallar.includes(e)) this.mangalYak(e);
    else if (this.gecitler.includes(e)) {
      if (![...this.mahalle.yanlar.get(e.id)].some((m) => this.mahalle.acik.has(m))) return;
      if (e.tur === 'barikat' || e.tur === 'catlak' || (e.tur === 'kaya' && this.oyuncu.kayaKiran)) this.gecitAc(e);
      else this.olay('gecitKapali', { gecit: e.tur });
    }
    this.katilariYenile();
    this.yolTik = 0;
  }

  // ---- Keşif: geçitler, mangallar ve hazineler

  gecitAc(g) {
    this.gecitler = this.gecitler.filter((v) => v !== g);
    this.katilariYenile();
    this.yolTik = 0;
    this.olay('gecitAcildi', { x: g.x, z: g.z, id: g.id, gecit: g.tur });
    for (const m of this.mahalle.gecitAc(g.id)) this.olay('mahalleAcildi', { x: g.x, z: g.z, mahalle: m, ad: this.mahalle.adlar[m] });
  }

  // Aynı gruptaki bütün mangallar yanınca o grubun geçidi açılır.
  mangalYak(m) {
    if (m.yaniyor) return;
    m.yaniyor = true;
    const kalan = this.mangallar.filter((v) => v.grup === m.grup && !v.yaniyor).length;
    this.olay('mangalYandi', { x: m.x, z: m.z, kalan });
    const g = this.gecitler.find((v) => v.tur === 'mangal' && v.ek === m.grup);
    if (!g) return;
    if (kalan) this.izlenenGecit = g.id;
    else this.gecitAc(g);
  }

  // Oyuncunun değdiği geçit ve hazine
  dokun() {
    const o = this.oyuncu;
    const degiyor = (v) => uzaklik(v, o) < v.r + AYAR.oyuncuBoyu + 0.12;
    for (const g of this.gecitler) {
      if (!degiyor(g)) continue;
      if (g.tur === 'kilit' && o.kucukAnahtar) { o.kucukAnahtar -= 1; this.gecitAc(g); }
      else if (g.tur === 'surgu' && this.mahalle.bul(o.x, o.z) === this.mahalle.no(g.ek)) this.gecitAc(g);
      else if (o.hareketli) {
        if (g.tur === 'mangal') this.izlenenGecit = g.id;
        this.olay('gecitKapali', { gecit: g.tur, id: g.id });
      }
      break;
    }
    const h = this.hazineler.find((v) => !v.acik && !v.gizli && degiyor(v));
    if (!h) return;
    h.acik = true;
    this.gucVer(h.icerik);
    this.olay('hazineAcildi', { x: h.x, z: h.z, id: h.id, icerik: h.icerik });
  }

  // Düşmanı ve yuvası kalmayan mahallede saklı hazine ortaya çıkar, zincirli anahtar çözülür.
  temizlikler() {
    const temiz = (m) => this.mahalle.acik.has(m) && ![...this.dusmanlar, ...this.yuvalar].some((v) => v.mahalle === m);
    for (const h of this.hazineler) {
      if (!h.gizli || !temiz(h.mahalle) || uzaklik(h, this.oyuncu) < 0.8) continue;
      h.gizli = false;
      this.yolTik = 0;
      this.olay('hazineCikti', { x: h.x, z: h.z, id: h.id });
    }
    if (this.anahtar.durum === 'pasif' && !this.boss && temiz(this.anahtar.mahalle)) {
      this.anahtar.durum = 'aktif';
      this.olay('zincirKirildi', { x: this.anahtar.x, z: this.anahtar.z });
    }
  }

  gucVer(tip) {
    const o = this.oyuncu;
    if (tip === 'can') o.can = Math.min(this.mod.can, o.can + 1);
    else if (tip === 'funye' || tip === 'kalkan' || tip === 'cizme' || tip === 'kayaKiran' || tip === 'samandira') o[tip] = true;
    else if (tip === 'kucukAnahtar') o.kucukAnahtar += 1;
    else o[tip] = Math.min(AYAR[tip].enCok, o[tip] + 1);
  }

  // Tekme Çizmesi: üstüne yürünen bomba kayar.
  tekmele() {
    const o = this.oyuncu;
    for (const b of this.bombalar) {
      if (b.ustunde || b.kayma || b.vagon) continue;
      const d = uzaklik(b, o), dx = (b.x - o.x) / d, dz = (b.z - o.z) / d;
      if (d > BOMBA_BOYU + AYAR.oyuncuBoyu + 0.08 || dx * o.yon[0] + dz * o.yon[1] < 0.7) continue;
      const u = Math.hypot(dx + o.yon[0], dz + o.yon[1]);
      b.kayma = [(dx + o.yon[0]) / u, (dz + o.yon[1]) / u];
      // Aşağı yukarı mangala doğru tekmelenen bomba yolunu bulur
      const m = this.mangallar.find((v) => v.uzak && !v.yaniyor && !v.yol && uzaklik(v, b) < (o.samandira ? 6.5 : 5) && this.zemin.gorus(b.x, b.z, v.x, v.z, 0.05, o.samandira)
        && ((v.x - b.x) * b.kayma[0] + (v.z - b.z) * b.kayma[1]) / uzaklik(v, b) > 0.6);
      if (m) b.kayma = [(m.x - b.x) / uzaklik(m, b), (m.z - b.z) / uzaklik(m, b)];
      this.olay('bombaTekme', { x: b.x, z: b.z });
    }
  }

  // Kayan bomba kenara değince onu izler; önü kapanınca durur. Şamandıralı bomba iskeleden suya atlar.
  kaydir(b, dt) {
    for (let i = 0; i < 3 && b.kayma; i++) {
      const adim = ((b.yuzuyor ? AYAR.gelgit.yuzmeHizi : b.sekti ? AYAR.zipzip.hiz : AYAR.kaymaHizi) * dt) / 3, once = { x: b.x, z: b.z };
      const ilerisi = [b.x + b.kayma[0] * 0.3, b.z + b.kayma[1] * 0.3];
      if (!b.yuzuyor && this.oyuncu.samandira && this.zemin.alan(...ilerisi) < 0 && this.zemin.su(...ilerisi)) {
        const [ix, iz] = this.zemin.icYon(b.x, b.z);
        if (b.kayma[0] * ix + b.kayma[1] * iz < -0.45) { b.yuzuyor = true; this.olay('bombaYuzdu', { x: ilerisi[0], z: ilerisi[1] }); }
      }
      b.x += b.kayma[0] * adim;
      b.z += b.kayma[1] * adim;
      if (b.yuzuyor) {
        // Kıyıda, öbür iskelenin dibinde ve haritanın ucunda durur
        const x = b.x + b.kayma[0] * 0.3, z = b.z + b.kayma[1] * 0.3;
        b.denizde ||= this.zemin.alan(b.x, b.z) < 0;
        if (b.denizde && (this.zemin.alan(x, z) >= 0 || !this.zemin.su(x, z) || x < 0 || z < 0 || x > this.en || z > this.boy)) { Object.assign(b, once); b.kayma = null; break; }
      } else this.zemin.iceri(b, KAYAN_BOMBA);
      const yol = uzaklik(once, b);
      const z = this.zipziplar.find((e) => uzaklik(e, b) < e.r + KAYAN_BOMBA && uzaklik(e, b) < uzaklik(e, once));
      if (z) { Object.assign(b, once); this.sektir(b, z); continue; }
      const carpti = [...this.katilar, this.kapi, ...this.bombalar, ...this.dusmanlar]
        .some((e) => e !== b && uzaklik(e, b) < (e.r ?? 0.3) + KAYAN_BOMBA && uzaklik(e, b) < uzaklik(e, once));
      if (carpti || yol < adim * 0.4) {
        if (carpti) Object.assign(b, once);
        b.kayma = null;
        this.yolTik = 0;
      } else b.kayma = [(b.x - once.x) / yol, (b.z - once.z) / yol];
    }
  }

  // Zıpzıp mantar bombayı geri fırlatır. Köşenin ardındaki mangalı görüyorsa hep ona atar.
  sektir(b, z) {
    const u = uzaklik(b, z) || 1, n = u > 0.05 ? [(b.x - z.x) / u, (b.z - z.z) / u] : [0, 1];
    const [kx, kz] = b.kayma ?? [-n[0], -n[1]], ic = kx * n[0] + kz * n[1];
    b.kayma = ic < 0 ? [kx - 2 * ic * n[0], kz - 2 * ic * n[1]] : n;
    b.sekti = true;
    b.yuzuyor = b.yuzuyor && this.zemin.alan(b.x, b.z) < 0;
    const m = this.mangallar.find((v) => v.uzak && !v.yaniyor && v.yol !== 'lav' && uzaklik(v, b) < 7 && this.zemin.gorus(b.x, b.z, v.x, v.z, 0.05)
      && (v.yol === 'zipzip' || ((v.x - b.x) * b.kayma[0] + (v.z - b.z) * b.kayma[1]) / uzaklik(v, b) > AYAR.zipzip.nisan));
    if (m) b.kayma = [(m.x - b.x) / uzaklik(m, b), (m.z - b.z) / uzaklik(m, b)];
    this.yolTik = 0;
    this.olay('zipzipladi', { x: z.x, z: z.z, id: z.id });
  }

  // Dibine bırakılan ya da orada duran bomba az sonra fırlar.
  zipzipla(dt) {
    for (const b of this.bombalar) {
      if (b.kayma || b.vagon) continue;
      const z = this.zipziplar.find((e) => uzaklik(e, b) < e.r + BOMBA_BOYU + 0.3);
      b.gergin = z ? (b.gergin ?? 0) + dt : 0;
      if (z && b.gergin > AYAR.zipzip.it) { b.gergin = 0; this.sektir(b, z); }
    }
  }

  gucCikar({ x, z, guc }) {
    const ekle = (tip) => this.gucler.push({ id: ++this.sonId, x, z, tip });
    if (guc) { ekle(guc); return; }
    if (this.rastgele() >= AYAR.gucOlasiligi * this.mod.guc) return;
    const o = this.oyuncu;
    const adaylar = Object.entries(AYAR.gucAgirligi)
      .filter(([tip]) => (tip === 'kalkan' ? !o.kalkan : tip === 'can' ? o.can < this.mod.can : o[tip] < AYAR[tip].enCok));
    let r = this.rastgele() * adaylar.reduce((t, [, w]) => t + w, 0);
    const secilen = adaylar.find(([, w]) => (r -= w) < 0);
    if (secilen) ekle(secilen[0]);
  }

  // ---- Akış

  // yon: [dx, dz] (uzunluğu en çok 1) ya da null
  adim(dt, yon) {
    if (this.durum !== 'oynaniyor') return;
    this.t += dt;
    this.katilariYenile();
    this.gelgitGuncelle(dt);
    this.lav?.adim(this, dt);
    this.gayzerler?.adim(this, dt);
    if (this.zipziplar.length) this.zipzipla(dt);
    this.yolTik -= dt;
    if (this.yolTik <= 0) this.yollariYenile();
    this.oyuncuGuncelle(dt, yon);
    this.yuvalariGuncelle(dt);
    if (this.boss && this.mahalle.acik.has(this.anahtar.mahalle)) this.boss.adim(this, dt);
    vagonlariGuncelle(this, dt);
    this.kare = (this.kare ?? 0) + 1;
    for (const d of this.dusmanlar) {
      if (this.uykuda(d)) continue;
      // Ekrandan uzaktaki düşman iki karede bir, iki kat adımla yürür
      const uzak = !this.uyandi && dt < 0.025 && (Math.abs(d.x - this.oyuncu.x) > 12 || Math.abs(d.z - this.oyuncu.z) > 14);
      if (!uzak) dusmanGuncelle(d, this, dt);
      else if ((this.kare + d.id) % 2 === 0) dusmanGuncelle(d, this, dt * 2);
    }
    this.tarla.adim(dt, (tur, veri) => this.olay(tur, veri));
    this.balyalariYak(dt);
    this.mangallariYak();

    for (const p of this.patlamalar) p.sure -= dt;
    this.patlamalar = this.patlamalar.filter((p) => p.sure > 0);
    for (const b of this.bombalar) {
      b.sure -= dt;
      if (b.ustunde && uzaklik(b, this.oyuncu) > BOMBA_BOYU + AYAR.oyuncuBoyu) b.ustunde = false;
      if (b.kayma) this.kaydir(b, dt);
    }
    const patlayan = this.bombalar.filter((b) => b.sure <= 0);
    if (patlayan.length) this.patlat(patlayan);

    this.hasarlar();
    this.temizlikler();
    this.topla();
  }

  // Düşmanların okuduğu haritalar: neresi kapalı, neresi tehlikeli, oyuncuya hangi yoldan gidilir
  yollariYenile() {
    this.yolTik = TIK;
    const { zemin, tehlike, bombaTehlikesi } = this;
    const eski = this.kapali.slice();
    this.kapali.fill(0);
    const kapat = (e, r) => zemin.daireHucreleri(e.x, e.z, r, (n) => { this.kapali[n] = 1; });
    for (const e of this.katilar) kapat(e, e.r + 0.2);
    for (const b of this.bombalar) if (!b.vagon) kapat(b, 0.45);
    kapat(this.kapi, 0.6);
    if (eski.some((v, n) => v !== this.kapali[n])) this.yolSurumu++;

    tehlike.fill(0);
    bombaTehlikesi.fill(0);
    for (const b of this.bombalar) {
      const alan = this.etkiAlani(b);
      zemin.daireHucreleri(b.x, b.z, 5, (n) => {
        const y = zemin.hucreYeri(n);
        if (!this.patlamada(alan, y.x, y.z, 0.35)) return;
        bombaTehlikesi[n] = b.sure < 0.9 ? 2 : Math.max(1, bombaTehlikesi[n]);
        tehlike[n] = b.sure < 1.2 ? 4 : 0;
      });
    }
    for (const o of this.tarla.yananlar) zemin.daireHucreleri(o.x, o.z, 0.6, (n) => { tehlike[n] = 6; });
    for (const g of this.gayzerler?.liste ?? []) if (g.durum !== 'bekle') zemin.daireHucreleri(g.x, g.z, g.r + 0.3, (n) => { tehlike[n] = 6; bombaTehlikesi[n] = 2; });
    if (this.lav) { // Lavın altı kapalı, kıyısı tehlikelidir
      for (let n = Math.max(0, Math.floor((this.lav.z - 2) / 0.35)) * zemin.sutun; n < this.kapali.length; n++) {
        const y = zemin.hucreYeri(n);
        if (this.lav.lavda(y.x, y.z)) this.kapali[n] = 1;
        else if (this.lav.lavda(y.x, y.z, -1.1)) { tehlike[n] = 6; bombaTehlikesi[n] = 2; }
      }
    }

    this.rayTehlikesi.clear();
    vagonTehlikesi(this, (n, t) => { this.rayTehlikesi.add(n); tehlike[n] = Math.max(tehlike[n], 6 - t * 3); });

    // Su dönmek üzereyken kapanacak yer, patlayacak bomba kadar tehlikelidir
    if (this.gelgit?.uyari) {
      const sonra = zemin.durumlar[this.gelgit.yuksek ? 'alcak' : 'yuksek'].acik;
      for (let n = 0; n < sonra.length; n++) if (zemin.acik[n] && !sonra[n]) { bombaTehlikesi[n] = 2; tehlike[n] = 6; }
    }
    if (this.gelgit && zemin.kuru(this.oyuncu.x, this.oyuncu.z, 0.25)) this.sonKuru = { x: this.oyuncu.x, z: this.oyuncu.z };

    const hedef = zemin.hucre(this.oyuncu.x, this.oyuncu.z);
    const m = this.mahalle.hucreler[hedef] ?? -1;
    if (m >= 0 && !this.gezilen.has(m)) {
      this.gezilen.add(m);
      this.donus = this.kuruYer(this.oyuncu);
      this.olay('mahalleyeGirildi', { ad: this.mahalle.adlar[m] });
    }
    this.oyuncuyaYol = zemin.uzakliklar(hedef, this.kapali, tehlike, this.yolSiniri());
    this.kusatmaHesapla(hedef);
  }

  // Köy uyanmadan uzaktakiler kovalamaz, oraları hesaplamak gerekmez
  yolSiniri() {
    return this.uyandi ? Infinity : (AYAR.kovalamaMenzili + (this.zorluk() + 1) * AYAR.zorluk.menzil) * this.mod.menzil + 6;
  }

  // En yakın kovalayanın yolu pahalı sayılır; kanattakiler oyuncuya öbür taraftan varır.
  kusatmaHesapla(hedef) {
    const { zemin, kapali } = this;
    const kovalayanlar = this.dusmanlar.filter((d) => (d.tip === 'kovalayan' || this.uyandi) && !this.uykuda(d))
      .map((d) => ({ d, n: zemin.hucre(d.x, d.z, kapali) })).filter((k) => k.n >= 0 && this.oyuncuyaYol[k.n] < Infinity)
      .sort((a, b) => this.oyuncuyaYol[a.n] - this.oyuncuyaYol[b.n]);
    kovalayanlar.forEach((k, i) => { k.d.kanat = i % 2 === 1; });
    this.kusatmaYolu = this.oyuncuyaYol;
    if (kovalayanlar.length < 2) return;
    const bedel = this.tehlike.slice();
    let { n } = kovalayanlar[0];
    for (let i = 0; i < 60 && n !== hedef; i++) {
      const y = zemin.hucreYeri(n);
      zemin.daireHucreleri(y.x, y.z, 0.9, (m) => { bedel[m] = Math.max(bedel[m], 1.6); });
      let en = n;
      zemin.komsular(n, kapali, (m) => { if (this.oyuncuyaYol[m] < this.oyuncuyaYol[en]) en = m; });
      if (en === n) break;
      n = en;
    }
    this.kusatmaYolu = zemin.uzakliklar(hedef, kapali, bedel, this.yolSiniri() * 1.5);
  }

  // ---- Gelgit

  // Noktaya en yakın, suyun hiç basmadığı ve vagonun geçmediği yer
  kuruYer({ x, z }) {
    const raydan = (y) => this.zemin.raya(y.x, y.z) > 1.1;
    if ((!this.gelgit || this.zemin.kuru(x, z, 0.3)) && raydan({ x, z })) return { x, z };
    const { alcak, yuksek } = this.zemin.durumlar ?? { alcak: this.zemin, yuksek: this.zemin };
    let en = this.gelgit ? this.sonKuru : { x, z }, enD = Infinity;
    for (let n = 0; n < alcak.acik.length; n++) {
      if (!alcak.acik[n] || !yuksek.acik[n] || this.kapali[n]) continue;
      const y = this.zemin.hucreYeri(n), d = Math.hypot(y.x - x, y.z - z);
      if (d < enD && raydan(y) && this.zemin.kuru(y.x, y.z, 0.3)) { enD = d; en = y; }
    }
    return en;
  }

  // Can kaybından sonra doğulacak yer: istenen yere yoldan en yakın, düşmandan, yuvadan, bombadan ve ateşten uzak nokta.
  // Yalnız gezilmiş mahallelere ve yürüyerek ulaşılan yerlere bakar; tehlikeye bir adım yakınlık, 8 adım geri gitmek kadar kötü sayılır.
  dogusYeri(yer) {
    const { zemin, boss } = this, U = AYAR.dogusUzakligi;
    const tehditler = [
      ...this.dusmanlar.filter((d) => !this.uykuda(d)).map((d) => [d, U.dusman]),
      ...this.yuvalar.filter((y) => !this.uykuda(y)).map((y) => [y, U.yuva]),
      ...[...this.bombalar, ...this.patlamalar, ...this.tarla.yananlar].map((b) => [b, U.bomba]),
    ];
    if (boss && boss.durum !== 'yok' && boss.durum !== 'yenildi') tehditler.push([boss.alan, boss.alan.r + 0.6]);
    const pay = (y) => tehditler.reduce((en, [t, r]) => Math.min(en, uzaklik(t, y) - r), 0); // 0: hepsinden yeterince uzak
    const batik = (y, p) => Boolean(this.lav?.lavda(y.x, y.z, p));
    if (pay(yer) === 0 && !batik(yer, -1.5)) return { x: yer.x, z: yer.z };
    let en = yer, enKotu = batik(yer, -1.5) ? Infinity : -pay(yer) * 8;
    const yol = zemin.uzakliklar(zemin.hucre(yer.x, yer.z), enKotu < Infinity ? this.kapali : null, null, enKotu);
    for (let n = 0; n < yol.length; n++) {
      if (yol[n] >= enKotu || this.kapali[n] || !this.gezilen.has(this.mahalle.hucreler[n])) continue;
      const y = zemin.hucreYeri(n), kotu = yol[n] - pay(y) * 8;
      if (batik(y, -1.5)) continue;
      if (kotu >= enKotu) continue;
      if (zemin.raya(y.x, y.z) <= 1.1 || (this.gelgit && !zemin.kuru(y.x, y.z, 0.3))) continue;
      en = y; enKotu = kotu;
    }
    return { x: en.x, z: en.z };
  }

  gelgitGuncelle(dt) {
    if (!this.gelgit?.adim(dt, this.zorluk() - ((this.bolum.no ?? 1) - 1) * AYAR.zorluk.koyBasina, (tur, veri) => this.olay(tur, veri))) return;
    const { zemin, oyuncu: o } = this;
    zemin.gelgit(this.gelgit.ad);
    this.yolSurumu++;
    this.yolTik = 0;
    const acikta = (v) => zemin.alan(v.x, v.z) < 0;
    this.dusmanlar = this.dusmanlar.filter((d) => {
      if (!acikta(d) || this.uykuda(d)) return true;
      this.olay('dusmanBoguldu', { x: d.x, z: d.z, tip: d.tip });
      return false;
    });
    for (const d of this.dusmanlar) d.hedef = d.gezi = null;
    this.bombalar = this.bombalar.filter((b) => {
      if (b.yuzuyor || !acikta(b)) return true;
      if (o.samandira) { b.yuzuyor = b.denizde = true; b.ustunde = false; return true; }
      this.olay('bombaSondu', { x: b.x, z: b.z });
      return false;
    });
    if (o.bayilma > 0 || !acikta(o)) return;
    this.olay('islandi', { x: o.x, z: o.z });
    o.islak = true;
    this.hasarAl();
    if (o.bayilma <= 0) Object.assign(o, this.sonKuru, { islak: false }); // Kalkan ya da koruma can kaybını önledi
  }

  oyuncuGuncelle(dt, yon) {
    const o = this.oyuncu;
    o.hareketli = false;
    if (o.bayilma > 0) {
      o.bayilma -= dt;
      if (o.bayilma > 0) return;
      if (o.can <= 0 && this.bolum.ogretici) o.can = this.mod.can;
      if (o.can <= 0) {
        this.durum = 'kaybetti';
        this.olay('kaybetti');
        return;
      }
      Object.assign(o, this.dogusYeri(o.islak ? this.sonKuru : this.donus), { bayilma: 0, islak: false, koruma: AYAR.korumaSuresi * this.mod.koruma, yon: [0, 1] });
      for (const d of this.dusmanlar) Object.assign(d, { oyalan: Math.max(d.oyalan ?? 0, AYAR.izKaybi), hedef: null });
      this.olay('oyuncuDondu');
      return;
    }
    o.koruma = Math.max(0, o.koruma - dt);
    const guc = yon ? Math.min(1, Math.hypot(...yon)) : 0;
    if (guc < 0.05) return;

    o.yon = [yon[0] / Math.hypot(...yon), yon[1] / Math.hypot(...yon)];
    o.basakta = this.tarla.dolu(o.x, o.z);
    const hiz = AYAR.oyuncuHizi * (1 + AYAR.hizArtisi) ** o.hiz * (o.basakta ? AYAR.yangin.tarlaYavasligi : 1);
    const once = { x: o.x, z: o.z };
    o.x += o.yon[0] * hiz * guc * dt;
    o.z += o.yon[1] * hiz * guc * dt;
    if (o.cizme && guc > 0.5) this.tekmele();
    this.carpis(o, AYAR.oyuncuBoyu, true);
    o.hareketli = uzaklik(once, o) > 0.004;
    if (!this.kapi.acik && uzaklik(o, this.kapi) < 0.8) this.olay('kapiKilitli');
  }

  yuvalariGuncelle(dt) {
    const uyanik = this.dusmanlar.filter((d) => !this.uykuda(d)).length;
    for (const y of this.yuvalar) {
      if (this.uykuda(y)) continue;
      y.sure -= dt * this.mod.yuva * (this.bolum.yuvaHizi ?? 1) * (this.uyandi ? 1.8 + this.telas : 1) * Math.min(AYAR.yuva.enHizli, 1 + this.zorluk(y.mahalle) * AYAR.zorluk.yuva);
      if (y.sure > 0) continue;
      const { enCok, mahallede, taban, basina } = AYAR.yuva, kalabalik = this.mod.kalabalik;
      const yuvaSayisi = this.yuvalar.filter((v) => v.mahalle === y.mahalle).length;
      const tavan = Math.min(enCok * Math.max(1, kalabalik), (taban + yuvaSayisi * basina) * kalabalik, (mahallede + this.zorluk(y.mahalle) * AYAR.zorluk.mahallede) * kalabalik);
      if (uyanik >= this.enCokDusman || this.dusmanlar.filter((d) => d.mahalle === y.mahalle).length >= tavan) { y.sure = 1.5; continue; }
      y.sure = AYAR.yuva.ara;
      const tip = this.rastgele() < Math.min(0.7, 0.25 + this.zorluk(y.mahalle) * 0.6) ? 'kovalayan' : 'gezgin'; // İlerledikçe daha çok kovalayan
      // Yuvanın önündeki açık hücreden çıkar
      const n = this.zemin.hucre(y.x, y.z, this.kapali);
      if (n < 0) continue;
      const c = this.zemin.hucreYeri(n);
      const d = dusmanOlustur(++this.sonId, tip, c.x, c.z, this.rastgele() < (this.zorluk(y.mahalle) - AYAR.migfer.esik) * 0.7);
      d.cikis = 0.5;
      d.mahalle = y.mahalle;
      this.dusmanlar.push(d);
      this.olay('yuvadanCikti', { x: c.x, z: c.z });
    }
  }

  // Anahtar alınınca temizlenmiş mahallelere de kovalayanlar döner; dönüş yolu boş kalmasın.
  baskin() {
    const { baskin = 0, dusmanlar } = this.bolum, sayi = new Map();
    if (!baskin) return;
    for (const d of this.dusmanlar) sayi.set(d.mahalle, (sayi.get(d.mahalle) ?? 0) + 1);
    for (const [, x, y] of dusmanlar) {
      const v = yer([x, y]), m = this.mahalle.bul(v.x, v.z), n = sayi.get(m) ?? 0;
      if (n >= baskin || !this.mahalle.acik.has(m) || uzaklik(v, this.oyuncu) < 7 || this.lav?.lavda(v.x, v.z)) continue;
      sayi.set(m, n + 1);
      const d = dusmanOlustur(++this.sonId, 'kovalayan', v.x, v.z, n % 2 === 0);
      d.cikis = 0.5;
      d.mahalle = m;
      this.dusmanlar.push(d);
    }
  }

  // Yanan başağa değen saman balyası ve araba tutuşur, az sonra dağılır.
  balyalariYak(dt) {
    for (const e of [...this.engeller]) {
      if (!YANAR.has(e.tur)) continue;
      if (e.yanma > 0) {
        e.yanma -= dt;
        if (e.yanma <= 0) this.kir(e);
      } else {
        for (const o of this.tarla.yananlar) if (uzaklik(o, e) < e.r + 0.45) { e.yanma = AYAR.yangin.balya; break; }
      }
    }
  }

  // Tarladaki ateş yanındaki mangalı da yakar.
  mangallariYak() {
    for (const m of this.mangallar) if (!m.yaniyor) for (const o of this.tarla.yananlar) if (uzaklik(o, m) < m.r + 0.55) { this.mangalYak(m); break; }
  }

  // Yanıp kül olmamış başağın içinde mi?
  samanda({ x, z }) {
    const o = this.tarla.obek(x, z);
    return Boolean(o) && o.durum !== 'kul';
  }

  hasarlar() {
    const o = this.oyuncu;
    const yanar = (v, r) => this.patlamalar.some((p) => this.patlamada(p, v.x, v.z, r)) || this.tarla.yaniyor(v.x, v.z) || (v !== o && Boolean(this.gayzerler?.yakar(v, r)));
    this.dusmanlar = this.dusmanlar.filter((d) => {
      if (this.uykuda(d) || d.cikis > 0 || d.sersem > 0 || d.korunma > 0 || !yanar(d, AYAR.dusmanBoyu)) return true;
      if (d.migfer) { // İlk vuruş yalnız miğferi uçurur
        d.migfer = false;
        d.sersem = AYAR.migfer.sersem;
        this.olay('migferUctu', { x: d.x, z: d.z });
        return true;
      }
      if (d.samanCani && this.samanda(d)) { // Saman bir vuruşu karşılar
        d.samanCani = false;
        d.korunma = AYAR.saman.koruma;
        d.sersem = AYAR.saman.sersem;
        this.olay('samanKorudu', { x: d.x, z: d.z });
        return true;
      }
      this.olay('dusmanYenildi', { x: d.x, z: d.z, tip: d.tip });
      return false;
    });
    const { boss } = this;
    if (boss && this.patlamalar.some((p) => this.patlamada(p, boss.x, boss.z, boss.r))) boss.bombaDegdi(this);
    if (boss?.degiyor(o) || boss?.mumda(o)) this.hasarAl();
    if (yanar(o, AYAR.oyuncuBoyu * 0.6)) this.hasarAl();
    if (this.dusmanlar.some((d) => d.cikis <= 0 && this.degiyor(d, o))) this.hasarAl();
  }

  // Gövdeler birbirine değiyor mu? Çitin ya da duvarın öbür yanındaki düşman değmiş sayılmaz.
  degiyor(d, o) {
    const u = uzaklik(d, o);
    return u < AYAR.temasMesafesi && (u < 0.4 || this.zemin.gorus(d.x, d.z, o.x, o.z, 0, true));
  }

  // Boss yenilince anahtarın zinciri kırılır.
  bossBitti() {
    this.anahtar.durum = 'aktif';
    this.olay('zincirKirildi', { x: this.anahtar.x, z: this.anahtar.z });
  }

  hasarAl() {
    const o = this.oyuncu;
    if (o.koruma > 0 || o.bayilma > 0) return;
    if (o.kalkan) {
      o.kalkan = false;
      o.koruma = AYAR.korumaSuresi * this.mod.koruma;
      this.olay('kalkanKirildi', { x: o.x, z: o.z });
      return;
    }
    o.can -= 1;
    o.bayilma = AYAR.bayilmaSuresi;
    this.olay('canKaybi', { x: o.x, z: o.z });
  }

  topla() {
    const o = this.oyuncu;
    if (o.bayilma > 0) return;
    this.gucler = this.gucler.filter((g) => {
      if (uzaklik(g, o) > 0.6) return true;
      this.gucVer(g.tip);
      this.olay('gucAlindi', g);
      return false;
    });

    this.dokun();
    const a = this.anahtar;
    if (uzaklik(a, o) < 0.65) {
      if (a.durum === 'pasif') this.olay('anahtarZincirli');
      if (a.durum === 'aktif') {
        a.durum = 'alindi';
        this.kapi.acik = true;
        this.uyandi = true;
        const muhur = this.gecitler.find((g) => g.tur === 'muhur');
        if (muhur) this.gecitAc(muhur); // Kaçış yolu anahtarla açılır
        if (this.lav) this.lav.bekle = AYAR.lav.nefes;
        this.baskin();
        this.olay('anahtarAlindi', { x: a.x, z: a.z });
        if (this.fenerler.some((f) => f.yaniyor)) { // Bekçi uyandı, fenerleri söndürdü: dönüş yolu karanlıktır
          for (const f of this.fenerler) f.yaniyor = false;
          this.olay('fenerlerSondu', {});
        }
      }
    }
    if (this.kapi.acik && uzaklik(this.kapi, o) < 0.4) {
      this.durum = 'kazandi';
      this.olay('kazandi');
    }
  }
}
