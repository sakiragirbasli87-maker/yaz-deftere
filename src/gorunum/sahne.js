// Dünyanın durumunu Three.js sahnesine yansıtır. Kural içermez.
import {
  CircleGeometry, Color, DirectionalLight, Euler, Group, HemisphereLight, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial,
  PCFShadowMap, PerspectiveCamera, PlaneGeometry, Quaternion, RingGeometry, Scene, Vector3, WebGLRenderer,
} from 'three';
import { AYAR } from '../ayarlar.js';
import { OLCEK } from '../veri/koyler.js';
import { ISIN } from '../oyun/dunya.js';
import { koyZemini } from '../modeller/dokular.js';
import { dekorGolgesi } from '../modeller/cevre.js';
import { modelOlustur } from '../modeller/index.js';
import { atesZamani } from '../modeller/malzeme.js';
import { rastgeleUret } from '../modeller/boyama.js';
import { bulutlarOlustur } from './bulutlar.js';
import { bossGorunumu } from './bossGorunumu.js';
import { denizOlustur } from './deniz.js';
import { geceOlustur } from './gece.js';
import { havaOlustur } from './hava.js';
import { isikOrtusuOlustur } from './isikOrtusu.js';
import { izlerOlustur } from './izler.js';
import { lavOlustur } from './lavGorunumu.js';
import { raylarOlustur } from './raylar.js';
import { ucurumOlustur } from './ucurum.js';
import { yasamOlustur } from './yasam.js';
import { cogalt } from './cogaltma.js';
import { kameraOlustur } from './kamera.js';
import { parcaciklarOlustur } from './parcaciklar.js';
import { TEMALAR } from './temalar.js';

const EN_COK_ALEV = 150;
const EN_COK_YANGIN = 90;
const DIS_PAY = 5.5; // Köyün dışında boyanan alan
const UZAK_PAY = 34; // Kaba boyanan uzak çimen
const OBEK_EN = 10.5, OBEK_BOY = 7.5;
const GECIT_MODELI = { barikat: 'barikat', catlak: 'catlak', kaya: 'kaya', kilit: 'gecitKilit', mangal: 'gecitMangal', surgu: 'gecitSurgu', muhur: 'gecitMuhur' };
const GUC_MODELI = { can: 'gucCan', cizme: 'gucCizme', kayaKiran: 'gucKayaKiran', samandira: 'gucSamandira', funye: 'gucFunye', kucukAnahtar: 'gucKucukAnahtar', menzil: 'gucMenzil', hiz: 'gucHiz', bomba: 'gucBomba', kalkan: 'gucKalkan' };
const KIRIK_RENGI = { sandik: ['#f7a94a', '#a95220', '#ffcf85'], fici: ['#d98a4a', '#7f4028', '#ffcf85'], kasa: ['#8fd0dc', '#ff8f6a', '#eaf8ff'], ag: ['#58b8a0', '#ff6a4d', '#f4dcae'], moloz: ['#e3a070', '#7f4250', '#ffcf9a'], cevher: ['#7f74b0', '#ffcf3a', '#fff0b0'], curuk: ['#a8704a', '#54304a', '#7fc95a'], mantarcik: ['#ff5f7a', '#ff9a3d', '#fff0d6'], bazalt: ['#6f5f8a', '#ff7a1c', '#2f2142'], kup: ['#e2774a', '#7a2a42', '#ffe0a0'] };
const TENCERE_YERI = { gezgin: 0.74, kovalayan: 0.98, kacan: 0.92 }; // Miğferin yüksekliği
const BUYUTME = 1.12; // Karakterler geniş haritada seçilsin
const KAHRAMAN_BOYU = 1.28;
const KOMSU_SURESI = 1.5; // Kostümü dağılan komşu bu kadar koşup gözden kaybolur
const yonAcisi = ([dx, dz]) => Math.atan2(dx, dz);
const matris = new Matrix4();
const yer = new Vector3();
const olcek = new Vector3();
const donme = new Quaternion();
const aci = new Euler();
// Karakterler kameraya doğru hafifçe yatar; yoksa tepeden bakışta yüzleri görünmez.
const YATIK = -0.42;
const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
const kur = (x, y, z, don, sx, sy = sx, sz = sx) => matris.compose(yer.set(x, y, z), donme.setFromEuler(aci.set(0, don, 0)), olcek.set(sx, sy, sz));

export function ciziciOlustur(tuval) {
  const cizici = new WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
  cizici.shadowMap.enabled = true;
  cizici.shadowMap.type = PCFShadowMap;
  return cizici;
}

// 'caliCit1' -> caliCit modelinin 1. çeşidi
const kenarModeli = (ad) => { const [, tur, c] = ad.match(/^(\D+)(\d?)$/); return modelOlustur(tur, Number(c)); };

// Aynı modelden çok sayıda koyar. yerler: [{ x, z, don, boy, uzat }]
function diz(grup, model, yerler, golge = true) {
  // Harita öbeklere bölünür; ekrana girmeyen öbek hiç çizilmez
  const obekler = Map.groupBy(yerler, (y) => `${Math.floor(y.x / OBEK_EN)},${Math.floor(y.z / OBEK_BOY)}`);
  if (obekler.size > 1) { for (const o of obekler.values()) diz(grup, model, o, golge); return; }
  if (!yerler.length) return;
  const c = cogalt(model, yerler.length, true);
  if (!golge) for (const m of c.grup.children) m.castShadow = false; // Gölgesi zemine boyalı
  yerler.forEach(({ x, z, don = 0, boy = 1, uzat = 1 }, i) => c.yaz(i, kur(x, 0, z, don, boy * uzat, boy, boy)));
  grup.add(c.grup);
}

// Cihaz zorlanırsa çözünürlük kademeli düşer; oyun boyunca geri yükselmez ki görüntü gidip gelmesin.
let enCokOran = 2;
let golgeArasi = 2; // Gölge haritası kaç karede bir yenilenir
const olcum = { sure: 0, kare: 0 };
function yavasMi(dt) {
  olcum.sure += dt;
  if (++olcum.kare < 90) return false;
  const ortalama = olcum.sure / olcum.kare;
  olcum.sure = olcum.kare = 0;
  const simdiki = Math.min(window.devicePixelRatio, enCokOran);
  if (ortalama < 1 / 48) return false;
  golgeArasi = 4;
  if (simdiki <= 1) return false;
  enCokOran = Math.max(1, simdiki - 0.35);
  document.documentElement.classList.add('yavas'); // Kenar bulanıklığı da kapanır
  return true;
}

export class Sahne {
  constructor(cizici, dunya) {
    this.cizici = cizici;
    this.dunya = dunya;
    this.t = 0;
    this.sarsinti = 0;
    this.ruzgar = [...dunya.tarla.ruzgar];

    const { en, boy } = dunya;
    this.tema = TEMALAR[dunya.bolum.tema];
    this.yakinCekim = false; // Menüde kamera kahramana yaklaşır
    this.yakinKamera = new PerspectiveCamera(34, 1, 5.5, 60); // Kahramanın önündeki çatı ve ağaç çizilmez
    this.sahne = new Scene();
    this.sahne.background = new Color(this.tema.gokyuzu);
    this.sahne.add(new HemisphereLight(this.tema.isik.gok, this.tema.isik.yer, this.tema.isik.hemi), this.gunesOlustur(this.tema.isik));
    this.koyuKur();
    // Karaların dışı: köyüne göre deniz ya da uçurum
    this.deniz = dunya.zemin.kara && (this.tema.ucurum ? ucurumOlustur : denizOlustur)(dunya, this.tema);
    if (this.deniz) this.sahne.add(this.deniz.grup);
    this.raylar = dunya.vagonlar.length ? raylarOlustur(dunya, diz) : null;
    if (this.raylar) this.sahne.add(this.raylar.grup);
    this.boss = dunya.boss ? bossGorunumu(dunya) : null;
    if (this.boss) this.sahne.add(this.boss.grup);
    this.izleyen = kameraOlustur({ en, boy });
    this.kamera = this.izleyen.kamera;
    this.bulutlar = bulutlarOlustur(dunya, this.tema.bulut);
    this.sahne.add(this.bulutlar.grup);

    this.alevler = cogalt(modelOlustur('alev'), EN_COK_ALEV);
    this.yangin = cogalt(modelOlustur('kucukAlev'), EN_COK_YANGIN);
    this.parcaciklar = parcaciklarOlustur();
    this.sahne.add(this.alevler.grup, this.yangin.grup, this.parcaciklar.mesh);
    this.tarlayiKur();

    // Kırılan eşya ve yuvalar
    this.esyalar = new Map();
    for (const e of dunya.engeller) {
      const m = this.ekle(e.tur, e, 0, e.tur === 'sandik' ? [e.id % 2] : []);
      m.nesne.rotation.y = ((e.id * 2.4) % 1.2) - 0.6;
      this.esyalar.set(e.id, m);
    }
    this.gecitler = new Map(dunya.gecitler.map((g) => {
      const m = this.ekle(GECIT_MODELI[g.tur], g);
      m.nesne.rotation.y = this.yolunEni(g);
      return [g.id, m];
    }));
    this.mangallar = dunya.mangallar.map((v) => ({ v, m: this.ekle('mangal', v) }));
    this.kampanalar = new Map(dunya.kampanalar.map((v) => [v.id, this.ekle('kampana', v)]));
    // Sudaki mangal küçük bir kayalığın üstündedir
    for (const v of dunya.mangallar) if (!this.tema.ucurum && dunya.zemin.su(v.x, v.z) && !dunya.zemin.kuru(v.x, v.z)) this.ekle('kayalik', v).nesne.scale.set(1.5, 1, 1.9);
    this.fenerler = dunya.fenerler.map((v) => ({ v, m: this.ekle('fenerMantari', v) }));
    this.zipziplar = new Map(dunya.zipziplar.map((v) => [v.id, this.ekle('zipzip', v)]));
    this.gayzerler = (dunya.gayzerler?.liste ?? []).map((v) => ({ v, m: this.ekle('gayzer', v), daire: this.uyariDairesi(v) }));
    this.gece = dunya.gece ? geceOlustur(dunya) : null;
    if (this.gece) this.sahne.add(this.gece.grup);
    this.lav = dunya.lav ? lavOlustur(dunya) : null;
    if (this.lav) this.sahne.add(this.lav.nesne);
    this.hava = this.tema.hava && !azHareket.matches ? havaOlustur(this.tema.hava, 14, 16) : null;
    if (this.hava) this.sahne.add(this.hava.nesne);
    this.ortu = this.tema.ortu ? isikOrtusuOlustur(this.tema.ortu) : null;
    if (this.ortu) this.sahne.add(this.ortu.nesne);
    this.yasam = this.tema.yasam && !azHareket.matches ? yasamOlustur(dunya, this.tema.yasam) : null;
    if (this.yasam) this.sahne.add(this.yasam.grup);
    this.izler = izlerOlustur();
    this.sahne.add(this.izler.grup);
    this.hazineler = dunya.hazineler.map((v) => ({ v, m: this.ekle('hazine', v) }));
    this.gosterilen = new Set();
    this.gosteriyor = null; // { x, z, sure }
    this.ucanlar = []; // Patlamada fırlayan miğferler
    this.inenler = []; // Yere gömülerek açılan kapılar
    this.yuvalar = new Map(dunya.yuvalar.map((y) => [y.id, this.ekle('yuva', y)]));

    // Tekil nesneler
    this.oyuncu = this.ekle('oyuncu', dunya.oyuncu, YATIK);
    this.oyuncu.nesne.scale.setScalar(KAHRAMAN_BOYU);
    this.komsular = []; // Kostümünden çıkıp kaçanlar
    this.anahtar = this.ekle(dunya.anahtar.durum === 'pasif' ? 'anahtarZincirli' : 'anahtar', dunya.anahtar);
    this.kapi = this.ekle('kapi', dunya.kapi);
    this.kapi.nesne.scale.setScalar(1.25);
    if (dunya.uyandi) this.susler.forEach((s) => { if (s.ad === 'bekciKulubesi') s.m.nesne.userData.uyandi = true; });
    this.dusmanlar = new Map();
    this.bombalar = new Map();
    this.gucler = new Map();
  }

  // Gayzer fışkırmadan önce yerde dolan daire
  uyariDairesi({ x, z, r }) {
    const g = new Group(), renk = (c, opacity) => new MeshBasicMaterial({ color: c, transparent: true, opacity, depthWrite: false });
    const dolan = new Mesh(new CircleGeometry(1, 32).rotateX(-Math.PI / 2), renk('#ff5a2c', 0.45));
    g.add(new Mesh(new RingGeometry(0.93, 1, 32).rotateX(-Math.PI / 2), renk('#ffd23d', 0.9)), dolan);
    g.position.set(x, 0.07, z);
    g.scale.set(r, 1, r);
    g.visible = false;
    this.sahne.add(g);
    return { g, dolan };
  }

  gunesOlustur(isik) {
    const gunes = new DirectionalLight(isik.gunes, isik.guc);
    gunes.position.set(-6, 14, 3.5);
    gunes.castShadow = true;
    gunes.shadow.mapSize.set(1536, 1536);
    gunes.shadow.normalBias = 0.035;
    gunes.shadow.radius = 5;
    // Güneş kamerayla birlikte kayar, gölge haritası yalnız görünen yeri kaplar
    this.gunes = gunes;
    this.gunesYeri = new Group();
    this.gunesYeri.add(gunes, gunes.target);
    return this.gunesYeri;
  }

  // Yolun en dar yönü: barikat boydan boya kapatsın
  yolunEni({ x, z }) {
    let en = 0, enUzun = Infinity;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
      const u = this.dunya.zemin.isin(x, z, c, s, 3) + this.dunya.zemin.isin(x, z, -c, -s, 3);
      if (u < enUzun) { enUzun = u; en = a; }
    }
    return -en;
  }

  // Zemin, evler, çitler ve çevredeki yeşillik. Oyun boyunca değişmez.
  koyuKur() {
    const { bolum, zemin, en, boy, kapi } = this.dunya;
    const olc = ([x, y]) => ({ x: x * OLCEK, z: y * OLCEK });
    const r = rastgeleUret(bolum.no * 977);
    const koy = new Group();
    const golgeler = [];

    const evler = bolum.evler.map(([cesit, x, y, don = 0]) => ({ cesit, ...olc([x, y]), don }));
    for (const [cesit, liste] of Map.groupBy(evler, (e) => e.cesit)) diz(koy, modelOlustur('ev', cesit), liste);
    for (const e of evler) golgeler.push({ x: e.x, z: e.z + 0.1, r: 1.55 });
    this.bacalar = evler.filter((e) => e.z > 0.5 && e.x > 0 && e.x < en).map((e) => ({ x: e.x + 0.48, z: e.z - 0.14 }));
    const lavli = (ad) => ad === 'lavCatlagi' || ad === 'mumOcagi' || ad === 'golet';

    const dekorlar = bolum.agaclar.map(([x, y, boyu = 1]) => ({ ad: this.tema.agac[(x + y) % this.tema.agac.length], ...olc([x, y]), boy: boyu * 0.95 }));
    // Büyük süsler; denizdekileri deniz çizer
    this.susler = (bolum.susler ?? []).filter(([ad]) => ad !== 'kayik' && ad !== 'samandira').map(([ad, x, y, don = 0, boyu = 1]) => {
      const m = modelOlustur(ad), y2 = olc([x, y]);
      m.nesne.position.set(y2.x, zemin.su(y2.x, y2.z) ? -0.15 : 0, y2.z);
      m.nesne.rotation.y = don;
      m.nesne.scale.setScalar(boyu);
      koy.add(m.nesne);
      if (!zemin.su(y2.x, y2.z)) golgeler.push({ ...y2, r: ad === 'denizFeneri' ? 1.9 : lavli(ad) ? 0.5 : ad === 'kovukAgac' ? 1.7 : 0.9 });
      if (m.duman) this.bacalar.push({ ...y2, y: m.duman * boyu });
      return { ad, m, ...y2 };
    });
    // Köyün çevresi: evlerin arasını ve dışarıyı yeşillik doldurur
    const { cevre } = this.tema;
    const bos = (x, z, ad) => zemin.alan(x, z) < -0.45 - dekorGolgesi(ad) * 0.5 && zemin.kiyi(x, z) > 0.45 && zemin.raya(x, z) > 0.75 + dekorGolgesi(ad) * 0.6
      && this.susler.every((s) => Math.hypot(s.x - x, s.z - z) > 1.2 + dekorGolgesi(ad) * 0.6)
      && evler.every((e) => Math.abs(e.x - x) > 1.35 || Math.abs(e.z - z) > 1.05)
      && dekorlar.every((d) => Math.hypot(d.x - x, d.z - z) > (dekorGolgesi(ad) + dekorGolgesi(d.ad)) * 0.72)
      && (!bolum.degirmen || Math.hypot(x - bolum.degirmen[0] * OLCEK, z - bolum.degirmen[1] * OLCEK) > 2);
    for (let i = 0; i < 1500; i++) {
      const x = r() * (en + 8) - 4, z = r() * (boy + 9) - 4.5;
      const ad = cevre[Math.floor(r() * cevre.length)];
      const icte = x > 0 && x < en && z > 0 && z < boy;
      if (icte && this.tema.agac.includes(ad)) continue; // İçeridekiler haritada tek tek yazılı, yolu örtmesinler
      if (icte && i % 3) continue;
      if (bos(x, z, ad)) dekorlar.push({ ad, x, z, boy: icte ? 0.62 + r() * 0.2 : 0.85 + r() * 0.35 });
    }
    for (const d of dekorlar) Object.assign(d, { don: r() * 6.28, cesit: Math.floor(r() * 3) });
    const icte = (d) => d.x > -0.3 && d.x < en + 0.3 && d.z > 0 && d.z < boy;
    for (const liste of Map.groupBy(dekorlar, (d) => `${d.ad}${d.cesit}${icte(d)}`).values()) diz(koy, modelOlustur('dekor', liste[0].ad, liste[0].cesit), liste, icte(liste[0]) && this.tema.agac.includes(liste[0].ad));
    for (const d of dekorlar) golgeler.push({ x: d.x + 0.1, z: d.z + 0.05, r: dekorGolgesi(d.ad) * d.boy * 1.4 });

    // Yolların kenarı: aynı tür parçalar öbek öbek dizilir
    const parcalar = [];
    let sayac = 0;
    for (const cizgi of zemin.kenar(0.78)) {
      let tur = 0, kalan = 0, denizde = false;
      for (const p of cizgi) {
        const [gx, gz] = zemin.icYon(p.x, p.z, zemin.sabit);
        const suda = zemin.kiyi(p.x - gx * 0.2, p.z - gz * 0.2) < 0.1, turler = suda ? this.tema.denizKenari : this.tema.kenar;
        if (kalan-- <= 0 || suda !== denizde) { denizde = suda; tur = Math.floor(r() * turler.length); kalan = 2 + Math.floor(r() * 4); }
        if (Math.hypot(p.x - kapi.x, p.z - kapi.z) < 0.7) continue;
        if (zemin.raya(p.x, p.z) < 0.95) continue; // Rayın geçtiği yer açık
        // Alçak iskelenin ve teknenin bağlandığı yer açık kalır
        if (zemin.gelgitli && Math.max(zemin.alan(p.x, p.z, zemin.alcakDeger), zemin.alan(p.x, p.z, zemin.tekneDeger)) > -0.12) continue;
        parcalar.push({ ad: turler[tur], suda, x: p.x - gx * 0.14, z: p.z - gz * 0.14, don: p.aci, uzat: p.uzun * 1.02, sira: sayac++ });
      }
    }
    for (const [ad, liste] of Map.groupBy(parcalar, (p) => p.ad)) {
      const calimi = ad.startsWith('cali');
      if (this.tema.denizKenari?.includes(ad)) { diz(koy, modelOlustur(ad), liste, false); continue; }
      diz(koy, kenarModeli(ad), liste.map((p) => (calimi ? { ...p, uzat: 1, boy: 0.8 + (p.sira % 3) * 0.08, don: p.don + (p.sira % 2) * Math.PI } : p)), false);
    }
    for (const p of parcalar) if (!p.suda) golgeler.push({ x: p.x, z: p.z, r: 0.5 });

    if (bolum.degirmen) {
      this.degirmen = modelOlustur('degirmen');
      const y = olc(bolum.degirmen);
      this.degirmen.nesne.position.set(y.x, 0, y.z - 0.2);
      koy.add(this.degirmen.nesne);
      golgeler.push({ x: y.x, z: y.z, r: 2.4 });
    }

    const yuzey = (alan, siklik, y, ince) => {
      const doku = koyZemini(`${bolum.no}-${ince}`, zemin, bolum.tema, alan, siklik, { dosemeler: (bolum.dosemeler ?? []).map((d) => d.map((v) => v * OLCEK)), golgeler, ince: ince === true, ortulu: ince === false && !zemin.kara ? { x0: 2, z0: 2, x1: en - 2, z1: boy - 2 } : null, delik: zemin.kara && ince === 'uzak' ? { x0: 0.6 - DIS_PAY, z0: 0.6 - DIS_PAY, x1: en + DIS_PAY - 0.6, z1: boy + DIS_PAY - 0.6 } : null });
      const m = new Mesh(new PlaneGeometry(alan.en, alan.boy).rotateX(-Math.PI / 2), new MeshLambertMaterial({ map: doku, alphaTest: zemin.kara ? 0.5 : 0 }));
      m.position.set(alan.x + alan.en / 2, y, alan.z + alan.boy / 2);
      m.receiveShadow = true;
      return m;
    };
    const cevrili = (pay, siklik, y, ince) => yuzey({ x: -pay, z: -pay, en: en + pay * 2, boy: boy + pay * 2 }, siklik, y, ince);
    koy.add(
      cevrili(UZAK_PAY, 5, -0.05, 'uzak'), // Yalnız geniş ekranda görünür
      cevrili(DIS_PAY, 18, -0.02, false),
      cevrili(0.5, 52, 0, true),
    );
    this.sahne.add(koy);
  }

  tarlayiKur() {
    this.obekler = [...this.dunya.tarla.obekler.values()].map((o) => ({ o, x: o.x + Math.sin(o.i * 9.1 + o.j * 3.7) * 0.09, z: o.z + Math.cos(o.i * 5.3 + o.j * 7.9) * 0.09, mahalle: this.dunya.mahalle.bul(o.x, o.z), don: o.i * 1.7 + o.j * 2.9, boy: 0.98 + ((o.i * 7 + o.j * 5) % 5) * 0.07, faz: 0 }));
    this.basaklar = cogalt(modelOlustur(this.tema.basak), this.obekler.length);
    this.kuller = cogalt(modelOlustur('kul'), this.obekler.length);
    for (const m of [...this.basaklar.grup.children, ...this.kuller.grup.children]) m.castShadow = false;
    this.sahne.add(this.basaklar.grup, this.kuller.grup);
  }

  ekle(ad, { x, z }, yatik = 0, ek = []) {
    const model = modelOlustur(ad, ...ek);
    // Euler sırası XYZ olduğundan bu eğim, model hangi yöne dönerse dönsün hep kameraya doğrudur
    const dis = new Group();
    dis.add(model.nesne);
    model.nesne = dis;
    dis.rotation.x = yatik;
    if (yatik) dis.scale.setScalar(BUYUTME);
    dis.position.set(x, 0, z);
    // Göz, düğme gibi küçük parçaların gölgesi gövdeninkinin içinde kalır; ayrıca çizilmez
    dis.traverse((n) => {
      if (!n.isMesh || !n.castShadow) return;
      if (!n.geometry.boundingSphere) n.geometry.computeBoundingSphere();
      if (n.geometry.boundingSphere.radius < 0.26) n.castShadow = false;
    });
    this.sahne.add(dis);
    return model;
  }

  cikar(harita, id) {
    const m = harita.get(id);
    if (!m) return;
    this.sahne.remove(m.nesne);
    m.birak?.();
    harita.delete(id);
  }

  // Listeyi modellerle eşler: yeniyi ekler, kalmayanı çıkarır.
  esle(harita, liste, ad, guncelle, yatik) {
    const kalan = new Set(harita.keys());
    for (const v of liste) {
      if (!harita.has(v.id)) harita.set(v.id, this.ekle(ad(v), v, yatik));
      kalan.delete(v.id);
      guncelle(harita.get(v.id), v);
    }
    for (const k of kalan) this.cikar(harita, k);
  }

  // Kamera bir kez oraya kayıp döner; o sırada oyun bekler.
  goster(ad, { x, z }) {
    if (this.gosterilen.has(ad)) return;
    this.gosterilen.add(ad);
    if (this.dunya.mahalle.acik.has(this.dunya.mahalle.bul(x, z)) || this.dunya.mangallar.some((m) => m.x === x && m.z === z)) this.gosteriyor = { x, z, sure: 1.9 };
  }

  olay(o) {
    const { sac, duman } = this.parcaciklar;
    if (o.tur === 'gecitAcildi') {
      const m = this.gecitler.get(o.id);
      if (['barikat', 'catlak', 'kaya'].includes(o.gecit)) this.cikar(this.gecitler, o.id);
      else { this.gecitler.delete(o.id); this.inenler.push(m); }
      sac(o.x, 0.4, o.z, o.gecit === 'catlak' ? ['#cbb9a8', '#75677f'] : o.gecit === 'kaya' ? ['#8d86b8', '#453a78', '#8df0ff'] : ['#f7a94a', '#a95220', '#ffcf85'], 22, 4);
      duman(o.x, 0.4, o.z, '#ffe3b8', 8, 1.8);
      this.sarsinti = 0.3;
    } else if (o.tur === 'fenerYandi') { sac(o.x, 0.8, o.z, ['#ffe27a', '#fff6c0', '#ff9a3d'], 24, 3.4); }
    else if (o.tur === 'fenerlerSondu') this.susler.forEach((s) => { if (s.ad === 'bekciKulubesi') s.m.nesne.userData.uyandi = true; });
    else if (o.tur === 'zipzipladi') { this.zipziplar.get(o.id)?.zipla(); sac(o.x, 0.6, o.z, ['#3fe0c8', '#eafff8', '#7ff5dd'], 14, 3); }
    else if (o.tur === 'lavYuttu') { this.cikar(this.esyalar, o.id); this.cikar(this.yuvalar, o.id); if (this.izleyen.gorunur(o.x, o.z)) { sac(o.x, 0.4, o.z, ['#ff6a1c', '#ffcf3a', '#5a1420'], 14, 3.2); duman(o.x, 0.4, o.z, '#6a4a5a', 4); } }
    else if (o.tur === 'lavYakti') { this.sarsinti = 0.5; sac(o.x, 0.5, o.z, ['#ff6a1c', '#ffcf3a', '#fff0a0'], 30, 4.5); duman(o.x, 0.5, o.z, '#ffb070', 9, 1.8); }
    else if (o.tur === 'gayzerFiskirdi') { if (this.izleyen.gorunur(o.x, o.z) && !this.bulutlar.ortulu({ mahalle: this.dunya.mahalle.bul(o.x, o.z) })) { this.sarsinti = Math.max(this.sarsinti, 0.12); sac(o.x, 1.2, o.z, ['#ff6a1c', '#ffcf3a', '#fff0a0'], 16, 4.4); duman(o.x, 1.2, o.z, '#e8c8c0', 4, 1.4); } }
    else if (o.tur === 'katDegisti') this.sarsinti = 0.5;
    else if (o.tur === 'mangalYandi') sac(o.x, 0.7, o.z, ['#ffc03a', '#ff7a2c', '#fff2a8'], 20);
    else if (o.tur === 'hazineCikti') { sac(o.x, 0.5, o.z, ['#ffe066', '#ffffff', '#6fd6ff'], 26); duman(o.x, 0.3, o.z, '#ffffff', 7); }
    else if (o.tur === 'zincirKirildi') {
      this.sahne.remove(this.anahtar.nesne);
      this.anahtar = this.ekle('anahtar', this.dunya.anahtar);
      sac(o.x, 0.7, o.z, ['#5a5470', '#b9bccb', '#ffc928'], 26);
    } else if (o.tur === 'hazineAcildi') {
      // Çıkan eşya bir süre başının üstünde durur
      if (this.kazanilan) this.sahne.remove(this.kazanilan.m.nesne);
      this.kazanilan = { m: this.ekle(GUC_MODELI[o.icerik], o), sure: 1.8 };
      sac(o.x, 0.7, o.z, ['#ffe066', '#ffffff'], 20);
    }
    if (o.tur === 'mahalleAcildi') {
      this.bulutlar.ac(o.x, o.z);
      sac(o.x, 0.7, o.z, ['#ffc93a', '#ff6a4d', '#fff1d6', '#6fd6ff'], 30, 4.5);
    }
    if (o.tur === 'blokKirildi') {
      this.cikar(this.esyalar, o.id);
      sac(o.x, 0.4, o.z, KIRIK_RENGI[o.engel] ?? ['#ffd75e', '#e0a035', '#fff0a8'], 13);
      duman(o.x, 0.3, o.z, '#ffe3b8', 4);
    } else if (o.tur === 'patladi') {
      this.gece?.parla();
      this.izler.patladi(o.x, o.z, this.dunya.zemin.alan(o.x, o.z) > 0);
      this.sarsinti = 0.24;
      duman(o.x, 0.5, o.z, '#fff0d2', 7);
    } else if (o.tur === 'yuvaYikildi') {
      this.cikar(this.yuvalar, o.id);
      this.sarsinti = 0.34;
      sac(o.x, 0.4, o.z, ['#9a6a86', '#c98a5a', '#45264a', '#ff5038'], 26, 4);
      duman(o.x, 0.4, o.z, '#d8b8d8', 9, 1.8);
    } else if (o.tur === 'yuvadanCikti') duman(o.x, 0.3, o.z, '#d8b8d8', 6);
    else if (o.tur === 'dusmanYenildi') {
      sac(o.x, 0.5, o.z, [{ gezgin: '#ff4f93', kovalayan: '#8a4cf5', kacan: '#8bdc3a' }[o.tip], '#4fc43f', '#ffffff'], 18);
      duman(o.x, 0.4, o.z, '#ffffff', 5);
      this.komsuKacir(o);
    } else if (o.tur === 'samanKorudu') {
      sac(o.x, 0.9, o.z, ['#ffd45a', '#fff0a0', '#c98a2c'], 22, 3.6);
    } else if (o.tur === 'dusmanZipladi') {
      duman(o.x, 0.2, o.z, '#ffe3b8', 4);
    } else if (o.tur === 'migferUctu') {
      sac(o.x, 0.9, o.z, ['#f08a4a', '#ffd9a0', '#ffffff'], 14);
    } else if (o.tur === 'anahtarAlindi') {
      sac(o.x, 0.6, o.z, ['#ffc928', '#fff2a8'], 22);
      sac(this.dunya.kapi.x, 0.8, this.dunya.kapi.z, ['#ffc928', '#fff2a8', '#c79bff'], 26, 4);
    } else if (o.tur === 'gucAlindi') sac(o.x, 0.4, o.z, ['#ffffff', '#ffe066'], 10);
    else if (o.tur === 'kalkanKirildi') sac(o.x, 0.6, o.z, ['#6fd6ff', '#ffffff'], 18);
    else if (o.tur === 'kampanaCaldi') { this.kampanalar.get(o.id).cal(); sac(o.x, 1, o.z, ['#ffd02e', '#fff2a8', '#7fe0ff'], 16, 3); }
    else if (['islandi', 'dusmanBoguldu', 'bombaSondu', 'bombaYuzdu'].includes(o.tur)) { sac(o.x, 0.1, o.z, ['#eaffff', '#7fdcf0', '#38b0e0'], o.tur === 'bombaYuzdu' ? 12 : 26, 3.6); if (o.tur === 'bombaSondu') duman(o.x, 0.3, o.z, '#ffffff', 6); }
    else if (o.tur === 'vagonYuklendi') sac(o.x, 0.9, o.z, ['#ffd23d', '#ff8a4a', '#fff2a8'], 12, 2.6);
    else if (o.tur === 'dusmanEzildi') { sac(o.x, 0.5, o.z, ['#ff4f93', '#8a4cf5', '#8bdc3a', '#ffffff'], 20, 4); duman(o.x, 0.4, o.z, '#ffe3b8', 5); this.komsuKacir(o); }
    else if (o.tur === 'ezildi') { this.sarsinti = 0.4; sac(o.x, 0.6, o.z, ['#ffd23d', '#ff8a4a', '#ffffff'], 20, 4.5); }
    else if (o.tur === 'bossUyandi') { this.sarsinti = 0.6; duman(this.dunya.boss.x, 0.8, this.dunya.boss.z, '#ffb070', 14, 2); }
    else if (o.tur === 'bossVurdu') { this.sarsinti = 0.4; if (o.daireler) this.boss.vurdu(o.daireler); if (o.kollar) this.boss.fitilPatladi(o); }
    else if (o.tur === 'bossCarpti') { this.sarsinti = 0.45; sac(o.x, 1, o.z, ['#ffd23d', '#ffffff', '#ff8a4a'], 24, 4.5); duman(o.x, 0.5, o.z, '#ffe3b8', 9, 1.8); }
    else if (o.tur === 'bossKorundu') sac(o.x, 1.2, o.z, ['#d9dcf0', '#ffffff', '#8f8fb8'], 14, 4);
    else if (o.tur === 'bossHasar') { this.sarsinti = 0.4; sac(o.x, 1.2, o.z, ['#ff5038', '#ffc928', '#ffffff'], 34, 5); }
    else if (o.tur === 'bossYenildi') { this.sarsinti = 0.9; sac(o.x, 1.2, o.z, ['#ff8a1c', '#ffc928', '#ffffff', '#ff5038'], 60, 6); duman(o.x, 0.9, o.z, '#ffd0a0', 18, 2.4); }
    else if (o.tur === 'canKaybi') sac(o.x, 0.7, o.z, ['#ffffff', '#ff6b6b'], 12);
  }

  // Kostümün içindeki komşu oyuncudan uzağa kaçar
  komsuKacir({ x, z }) {
    const o = this.dunya.oyuncu, m = this.ekle('komsu', { x, z }, YATIK, [this.komsular.sira = ((this.komsular.sira ?? -1) + 1) % 3]);
    const a = Math.atan2(x - o.x, z - o.z) + (Math.random() - 0.5) * 0.9;
    m.nesne.rotation.y = a;
    this.komsular.push(Object.assign(m, { dx: Math.sin(a), dz: Math.cos(a), sure: KOMSU_SURESI }));
  }

  komsulariGuncelle(dt, t) {
    this.komsular = Object.assign(this.komsular.filter((m) => {
      m.sure -= dt;
      if (m.sure <= 0) { m.nesne.removeFromParent(); return false; }
      const gecen = KOMSU_SURESI - m.sure, { position: p } = m.nesne;
      p.x += m.dx * 2.9 * dt;
      p.z += m.dz * 2.9 * dt;
      p.y = Math.max(0, Math.sin(Math.min(1, gecen / 0.35) * Math.PI)) * 0.7; // Önce havaya sıçrar
      m.nesne.scale.setScalar(BUYUTME * 0.85 * Math.min(1, gecen * 6 + 0.2, m.sure * 3.5));
      m.guncelle(null, dt, t);
      return true;
    }), { sira: this.komsular.sira });
  }

  guncelle(dt) {
    this.t += dt;
    atesZamani.value = this.t;
    const { t, dunya } = this;
    const cevir = (nesne, yon) => {
      let fark = yonAcisi(yon) - nesne.rotation.y;
      fark = Math.atan2(Math.sin(fark), Math.cos(fark));
      nesne.rotation.y += fark * Math.min(1, dt * 14);
    };

    this.deniz?.guncelle(dt, t);
    this.raylar?.guncelle(dt, t, this.izleyen.gorunur);
    if (this.boss) this.boss.guncelle(dt, t, !this.bulutlar.ortulu(dunya.boss) && this.izleyen.gorunur(dunya.boss.x, dunya.boss.z, 2));
    const yuk = ({ x, z }) => dunya.zemin.yukseklik(x, z);

    const o = dunya.oyuncu;
    const n = this.oyuncu.nesne;
    const yer = this.yakinCekim ? this.yakinYer : o; // Menüde Kuruş hep kameranın önünde el sallar
    n.position.set(yer.x, yuk(yer), yer.z);
    n.rotation.x = this.yakinCekim ? YATIK * 0.55 : YATIK;
    cevir(n, this.yakinCekim || dunya.durum === 'kazandi' ? [0, 1] : o.yon);
    n.visible = this.yakinCekim || !(o.koruma > 0 && dunya.durum === 'oynaniyor' && Math.sin(t * 28) < -0.3);
    this.oyuncu.guncelle?.({
      animasyon: o.bayilma > 0 || o.can <= 0 ? 'bayil' : this.yakinCekim ? 'dur' : dunya.durum === 'kazandi' ? 'sevin' : o.hareketli ? 'yuru' : 'dur',
      hiz: (1 + AYAR.hizArtisi) ** o.hiz,
      kalkanli: o.kalkan,
      elSalla: this.yakinCekim,
    }, dt, t);

    this.komsulariGuncelle(dt, t);
    this.esle(this.dusmanlar, dunya.dusmanlar, (d) => d.tip, (m, d) => {
      m.nesne.visible = !this.bulutlar.ortulu(d) && this.izleyen.gorunur(d.x, d.z);
      if (!m.nesne.visible) return;
      m.nesne.position.set(d.x, d.ziplama ? Math.sin(d.ziplama.t * Math.PI) * 1.5 : yuk(d), d.z);
      if (d.korunma > 0 && Math.sin(t * 28) < -0.3) m.nesne.visible = false;
      m.nesne.scale.setScalar(BUYUTME * (d.cikis > 0 ? 1 - d.cikis * 1.6 : 1));
      cevir(m.nesne, d.yon);
      if (d.migfer && !m.migfer) {
        m.migfer = modelOlustur('tencere').nesne;
        m.migfer.position.set(0, TENCERE_YERI[d.tip], -0.02);
        m.nesne.children[0].add(m.migfer);
      } else if (!d.migfer && m.migfer) {
        m.migfer.removeFromParent();
        this.ucanlar.push({ nesne: m.migfer, hiz: [(Math.random() - 0.5) * 3, 6, (Math.random() - 0.5) * 3], sure: 1.1 });
        m.migfer.position.set(d.x, 1, d.z);
        this.sahne.add(m.migfer);
        m.migfer = null;
      }
      if (m.migfer) m.migfer.rotation.z = Math.sin(t * 9 + d.id) * (d.hareketli ? 0.09 : 0.02);
      // Hasır şapka: samana girince belirir, çıkınca ya da vurulunca kaybolur
      const sapkali = d.samanCani && !d.migfer && dunya.samanda(d);
      if (sapkali && !m.sapka) {
        m.sapka = modelOlustur('hasirSapka').nesne;
        m.sapka.position.set(0, TENCERE_YERI[d.tip] + 0.13, -0.1);
        m.sapka.rotation.x = -0.32; // Geriye yatık: yüz görünsün
        m.sapka.scale.setScalar(0.01);
        m.nesne.children[0].add(m.sapka);
      }
      if (m.sapka) {
        m.sapka.scale.setScalar(m.sapka.scale.x + ((sapkali ? 1 : 0) - m.sapka.scale.x) * Math.min(1, dt * 9));
        m.sapka.visible = m.sapka.scale.x > 0.05;
      }
      if (d.sersem > 0) m.nesne.rotation.y += Math.sin(t * 34) * 0.16;
      m.guncelle?.({ animasyon: d.hareketli ? 'yuru' : 'dur', kovaliyor: d.kovaliyor, kaciyor: d.kaciyor }, dt, t + d.id);
    }, YATIK);
    this.esle(this.bombalar, dunya.bombalar, () => 'bomba',
      (m, b) => {
        m.nesne.position.x = b.x;
        m.nesne.position.z = b.z;
        m.nesne.position.y = b.yuzuyor && dunya.zemin.alan(b.x, b.z) < 0 ? this.deniz.y - 0.06 + Math.sin(t * 7) * 0.04 : b.vagon ? 0.72 : yuk(b);
        if (b.yuzuyor && !m.simit) { m.simit = modelOlustur('simit').nesne; m.nesne.add(m.simit); }
        m.guncelle?.({ animasyon: 'dur', kalan: b.sure }, dt, t);
      });
    this.esle(this.gucler, dunya.gucler, (g) => GUC_MODELI[g.tip],
      (m) => m.guncelle?.({ animasyon: 'dur' }, dt, t));
    const uyanik = dunya.dusmanlar.filter((d) => !dunya.uykuda(d)).length;
    for (const y of dunya.yuvalar) {
      const dolu = uyanik >= dunya.enCokDusman || dunya.uykuda(y);
      this.yuvalar.get(y.id)?.guncelle({ hazir: dolu ? 0 : Math.max(0, 1 - y.sure / AYAR.yuva.uyari) }, dt, t);
    }
    for (const e of dunya.engeller) {
      if (e.yanma <= 0) continue;
      this.esyalar.get(e.id)?.nesne.scale.setScalar(1 + Math.sin(t * 30) * 0.05);
      if (Math.random() < dt * 20) this.parcaciklar.duman(e.x, 0.7, e.z, '#ff9a3a', 1, 0.4);
    }

    for (const { v, m } of this.mangallar) m.guncelle(v, dt, t);
    for (const { v, m } of this.fenerler) if (this.izleyen.gorunur(v.x, v.z)) m.guncelle(v, dt, t);
    for (const m of this.zipziplar.values()) m.guncelle(null, dt, t);
    for (const { v, m, daire } of this.gayzerler) {
      m.nesne.visible = this.izleyen.gorunur(v.x, v.z, 2);
      const uyari = m.nesne.visible && v.durum === 'uyari', oran = 1 - v.sure / (v.durum === 'uyari' ? AYAR.gayzer.uyari : AYAR.gayzer.fiskirma);
      daire.g.visible = uyari;
      if (uyari) daire.dolan.scale.setScalar(Math.max(0.01, oran));
      if (m.nesne.visible) m.guncelle({ durum: v.durum, oran }, dt, t);
    }
    this.lav?.guncelle(dt, t, this.izleyen);
    if (this.hava) { this.hava.nesne.position.set(this.izleyen.hedef.x - 7, 0, this.izleyen.hedef.z - 9); this.hava.guncelle(dt, t); }
    this.yasam?.guncelle(dt, t, this.izleyen);
    this.izler.guncelle(dt);
    if (this.ortu) {
      this.ortu.nesne.visible = !this.yakinCekim && golgeArasi < 4; // Zorlanan cihazda çizilmez
      this.ortu.guncelle(azHareket.matches ? 0 : dt, t, this.izleyen, this.ruzgar);
    }
    for (const { v, m } of this.hazineler) { m.nesne.visible = !v.gizli; m.guncelle(v, dt, t); }
    this.inenler = this.inenler.filter(({ kanat, nesne }) => {
      kanat.position.y -= dt * 1.6; // Ayakları yerinde kalır, kanatları gömülür
      if (kanat.position.y > -1.3) return true;
      nesne.children[0].remove(kanat);
      return false;
    });
    this.ucanlar = this.ucanlar.filter((u) => {
      u.sure -= dt;
      u.hiz[1] -= dt * 15;
      u.nesne.position.x += u.hiz[0] * dt;
      u.nesne.position.y = Math.max(0.1, u.nesne.position.y + u.hiz[1] * dt);
      u.nesne.position.z += u.hiz[2] * dt;
      u.nesne.rotation.x += dt * 9;
      u.nesne.scale.setScalar(Math.min(1, u.sure * 3));
      if (u.sure <= 0) this.sahne.remove(u.nesne);
      return u.sure > 0;
    });
    if (this.kazanilan) {
      const k = this.kazanilan;
      k.sure -= dt;
      k.m.nesne.position.set(o.x, 1.35 + Math.min(0.25, (1.8 - k.sure) * 1.2), o.z);
      k.m.guncelle?.({ animasyon: 'dur' }, dt, t);
      if (k.sure <= 0) { this.sahne.remove(k.m.nesne); this.kazanilan = null; }
    }

    this.anahtar.nesne.visible = dunya.anahtar.durum !== 'alindi';
    if (this.anahtar.nesne.visible) this.anahtar.guncelle?.({ animasyon: 'dur' }, dt, t);
    this.kapi.guncelle?.({ animasyon: dunya.kapi.acik ? 'acik' : 'kapali' }, dt, t);
    this.degirmen?.guncelle(null, dt);
    for (const k of this.kampanalar.values()) k.guncelle(null, dt, t);
    for (const s of this.susler) s.m.guncelle?.(null, dt, t);

    // Kamera, yürünen yönün biraz ilerisine bakar
    const ileri = o.hareketli ? 0.7 : 0;
    if (this.gosteriyor && !this.yakinCekim) {
      this.izleyen.izle(this.gosteriyor.x, this.gosteriyor.z, dt);
      this.gosteriyor.sure -= dt;
      if (this.gosteriyor.sure <= 0) this.gosteriyor = null;
    } else this.izleyen.izle(o.x + o.yon[0] * ileri, o.z + o.yon[1] * ileri, dt, !this.izledi || this.yakinCekim);
    this.izledi = true;
    const { hedef } = this.izleyen;
    // Gölge haritasının pikseline oturtulur, yoksa kamera kayarken gölge kenarları titrer
    if (this.yakinCekim) {
      this.gunesYeri.position.set(this.yakinYer.x, 0, this.yakinYer.z);
      if (dunya.durum === 'kazandi') this.yakinKur();
    }
    else this.gunesYeri.position.set(Math.round(hedef.x / 0.5) * 0.5, 0, Math.round(hedef.z / 0.5) * 0.5);
    this.bulutlar.guncelle(dt, t, this.yakinCekim ? () => true : this.izleyen.gorunur);
    this.gece?.guncelle(dt, t, this.izleyen, this.yakinCekim);

    this.tarlayiCiz(dt);
    this.alevleriCiz();
    // Bacalardan ara sıra duman tüter
    if (!azHareket.matches && Math.random() < dt * 3 && this.bacalar.length) {
      const b = this.bacalar[Math.floor(Math.random() * this.bacalar.length)];
      if (this.izleyen.gorunur(b.x, b.z)) this.parcaciklar.tut(b.x, b.y ?? 2.15, b.z, '#f4ece2', this.ruzgar);
    }
    // Savrulan başak tozu rüzgârın yönünü belli eder
    if (!azHareket.matches && Math.random() < dt * 5) {
      const b = this.obekler[Math.floor(Math.random() * this.obekler.length)];
      if (b?.o.durum === 'dolu' && this.izleyen.gorunur(b.x, b.z) && !this.bulutlar.ortulu(b)) this.parcaciklar.tut(b.x, 0.7, b.z, '#fff0a0', this.ruzgar, 0.45);
    }
    this.parcaciklar.guncelle(dt);
  }

  // Başaklar rüzgâr yönünde dalgalanır; içinden geçen onları iki yana iter.
  tarlayiCiz(dt) {
    const { t, dunya, ruzgar } = this;
    const hedef = dunya.tarla.ruzgar;
    for (const i of [0, 1]) ruzgar[i] += (hedef[i] - ruzgar[i]) * Math.min(1, dt * 1.5);
    const o = dunya.oyuncu;
    let alev = 0, dolu = 0, kul = 0;
    this.obekler.forEach((b, i) => {
      if (!this.izleyen.gorunur(b.x, b.z, 0.6) || this.bulutlar.ortulu(b)) return;
      if (b.o.durum === 'kul') { this.kuller.yaz(kul++, kur(b.x, 0, b.z, b.don, 1.2)); return; }
      const yanma = b.o.durum === 'yanik' ? 1 - b.o.sure / AYAR.yangin.sure : 0;
      const dalga = 0.14 + Math.sin(t * 2.3 - (b.x * ruzgar[0] + b.z * ruzgar[1]) * 1.3) * 0.14;
      let ex = ruzgar[0] * dalga, ez = ruzgar[1] * dalga;
      const dx = b.x - o.x, dz = b.z - o.z, d = Math.hypot(dx, dz);
      if (d < 0.75 && d > 0.01) { ex += (dx / d) * (0.75 - d) * 1.3; ez += (dz / d) * (0.75 - d) * 1.3; }
      kur(b.x, 0, b.z, b.don, b.boy * (1 - yanma * 0.3), b.boy * (1 - yanma * 0.75), b.boy * (1 - yanma * 0.3));
      const e = matris.elements; // y ekseni rüzgâra yatar: taban yerinde kalır
      e[4] = ex * b.boy; e[6] = ez * b.boy;
      this.basaklar.yaz(dolu++, matris);
      if (yanma > 0 && alev < EN_COK_YANGIN) {
        const s = Math.min(1, yanma * 6) * (1 - Math.max(0, yanma - 0.6) * 2) * (1.15 + Math.sin(t * 13 + i) * 0.15);
        kur(b.x, 0.02, b.z, i, Math.max(0.05, s));
        matris.elements[4] = ruzgar[0] * 0.5 * s; matris.elements[6] = ruzgar[1] * 0.5 * s;
        this.yangin.yaz(alev++, matris);
        if (Math.random() < dt * 0.5) this.parcaciklar.tut(b.x, 0.7, b.z, '#a8959a', ruzgar);
      }
    });
    for (const { v } of this.mangallar) {
      if (!v.yaniyor || !this.izleyen.gorunur(v.x, v.z) || alev >= EN_COK_YANGIN) continue;
      this.yangin.yaz(alev++, kur(v.x, 0.5, v.z, v.id, 0.95 + Math.sin(t * 11 + v.id) * 0.08));
      if (Math.random() < dt * 2) this.parcaciklar.tut(v.x, 1.2, v.z, '#a8959a', ruzgar);
    }
    this.yangin.sayi(alev);
    this.basaklar.sayi(dolu);
    this.kuller.sayi(kul);
  }

  // Patlama: ortadan dışa açılan alev halkaları. Her yönde alevin gerçekten ulaştığı yere kadar çizilir.
  alevleriCiz() {
    let i = 0;
    const yaz = (x, z, s, don) => { if (i < EN_COK_ALEV) this.alevler.yaz(i++, kur(x, 0, z, don, Math.max(0.05, s))); };
    for (const p of this.dunya.patlamalar) {
      const oran = 1 - p.sure / AYAR.alevSuresi;
      const sonme = 1 - Math.max(0, oran - 0.5) * 1.85;
      const enUzun = Math.max(...p.uz);
      yaz(p.x, p.z, Math.min(1, oran * 8) * sonme * 1.25, 0);
      for (let r = 0.62, h = 1; r < enUzun + 0.1; r += 0.58, h++) {
        const adet = Math.round((r * Math.PI * 2) / 0.72);
        const dogus = Math.min(1, Math.max(0, oran * 7 - r * 0.45));
        for (let k = 0; k < adet; k++) {
          const a = ((k + (h % 2) * 0.5) / adet) * Math.PI * 2;
          const uz = p.uz[Math.round((a / (Math.PI * 2)) * ISIN) % ISIN];
          if (r > uz + 0.08) continue;
          yaz(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r, dogus * sonme * (1.02 - (r / enUzun) * 0.25), a * 3 + h);
        }
      }
    }
    this.alevler.sayi(i);
  }

  boyutlandir(W, H, alan) {
    this.cizici.setPixelRatio(Math.min(window.devicePixelRatio, enCokOran));
    this.cizici.setSize(W, H, false);
    this.izleyen.sigdir(W, H, alan);
    this.izledi = false;
    this.sonBoyut = [W, H, alan];
    const g = this.izleyen.menzil(), c = this.gunes.shadow.camera;
    const yari = Math.min(11, Math.max(-g.x0, g.x1, -g.z0, g.z1)) + 1;
    Object.assign(c, { left: -yari, right: yari, top: yari, bottom: -yari, near: 1, far: 34 });
    c.updateProjectionMatrix();
    this.yakinKamera.aspect = W / H;
    this.yakinKur();
  }

  // Yakın çekim köyün girişindedir; oyunun sonunda kapının ışığından bir adım önde
  get yakinYer() {
    const { durum, oyuncu: o, baslangic } = this.dunya;
    return durum === 'kazandi' ? { x: o.x, z: o.z + 0.95 } : baslangic;
  }

  yakinKur() {
    const [W, H] = this.sonBoyut, { x, z } = this.yakinYer, k = this.yakinKamera;
    const kisa = W < H && H < 680 ? 1.28 : 1; // Kısa telefonda düğmeler yukarı çıkar: Kuruş da küçülüp yukarı kayar
    k.near = 5.5 * kisa;
    k.position.set(x, 4.4 * kisa, z + 5.8 * kisa);
    k.lookAt(x, W > H ? 0.75 : 0.62, z - 0.4);
    k.setViewOffset(W, H, W > H ? -W * 0.2 : 0, kisa > 1 ? H * 0.13 : 0, W, H); // Yatay ekranda menü solda, kahraman sağda
  }

  ciz(dt) {
    if (yavasMi(dt)) this.boyutlandir(...this.sonBoyut);
    this.sarsinti = Math.max(0, this.sarsinti - dt);
    const g = azHareket.matches ? 0 : this.sarsinti * 0.35;
    this.kamera.position.x += Math.sin(this.t * 71) * g;
    this.kamera.position.y += Math.sin(this.t * 97) * g;
    // Gölge haritası aralıklı yenilenir: telefonun yükünü azaltır, gözle ayırt edilmez
    this.cizici.shadowMap.autoUpdate = false;
    this.cizici.shadowMap.needsUpdate = (this.golgeSirasi = ((this.golgeSirasi ?? -1) + 1) % golgeArasi) === 0;
    this.cizici.render(this.sahne, this.yakinCekim ? this.yakinKamera : this.kamera);
  }

  // Yeniden başlarken GPU belleğini boşaltır.
  birak() {
    this.sahne.traverse((n) => {
      n.material?.map?.dispose(); // Doku bellekte kalır, gerekirse yeniden yüklenir
      n.geometry?.dispose();
      n.dispose?.();
    });
  }
}
