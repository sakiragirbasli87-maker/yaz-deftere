// Boss: uyur → oyuncu alanına girince uyanır → yürür → uyarır → vurur → sersemler → yürür …
// Yalnız sersemken bombadan hasar alır. Vagon çarpınca da sersemler.
//   hucum: düz çizgide koşar, duvara çarpıp uzun sersemler
//   dalga: çevresindeki daireyi döver, kısa sersemler
//   kor:   oyuncunun çevresine kor yağdırır, hiç sersemlemez (canı azalınca)
// Fitilhan'ın ayrıca kendi hüneri vardır:
//   fitil: çevresine yıldız gibi fitiller açar, hepsi birden patlar; öfkelenince araları da patlatır. Alevi biter, sersemler
//   Yağdırdığı kor yerde yanan mum bırakır
import { AYAR } from '../ayarlar.js';
import { OLCEK } from '../veri/koyler.js';
import { dusmanOlustur } from './dusman.js';

const uzaklik = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export class Boss {
  constructor({ ad, model, can, fitilli = false, alan: [x, z, r] }) {
    this.alan = { x: x * OLCEK, z: z * OLCEK, r: r * OLCEK };
    Object.assign(this, { ad, model, can, fitilli, enCokCan: can, x: this.alan.x, z: this.alan.z, r: AYAR.boss.boy, yon: [0, 1], hareketli: false });
    this.durum = 'uyku'; // uyku | yuru | uyari | vurus | sersem | yenildi | yok
    this.sure = this.sureToplam = 0;
    this.bekleme = AYAR.boss.saldiriArasi;
    this.koruma = this.vagonAra = 0;
    this.saldiri = null; // { tur, daireler: [{ x, z, r }] } ya da { tur, x, z, dx, dz, uzun } ya da { tur: 'fitil', x, z, kollar: [{ dx, dz, uzun }] }
    this.mumlar = []; // Yerde yanan mum: { x, z, r, sure }
    this.sayac = 0;
  }

  get ofke() { return 1 - (this.can - 1) / Math.max(1, this.enCokCan - 1); } // 0: canı tam, 1: son canı

  alanda({ x, z }, pay = 0) { return Math.hypot(x - this.alan.x, z - this.alan.z) < this.alan.r + pay; }

  gec(durum, sure) {
    this.durum = durum;
    this.sure = this.sureToplam = sure;
  }

  uyut(dunya) {
    if (this.can <= 0 || this.durum === 'uyku') return;
    this.durum = 'uyku';
    this.saldiri = null;
    dunya.olay('bossUyudu', {});
  }

  adim(dunya, dt) {
    const A = AYAR.boss, o = dunya.oyuncu;
    this.hareketli = false;
    this.koruma = Math.max(0, this.koruma - dt);
    this.vagonAra = Math.max(0, this.vagonAra - dt);
    if (this.mumlar.length) this.mumlar = this.mumlar.filter((m) => { m.sure -= dt; return m.sure > 0 && this.can > 0; });
    if (this.durum === 'yok') return;
    if (this.can > 0 && (o.bayilma > 0 || !this.alanda(o, 1.2))) this.uyut(dunya);
    if (this.durum === 'uyku') {
      if (this.can < this.enCokCan || uzaklik(this, this.alan) > 0.2) this.git(this.alan, A.hiz, dt, dunya); // Yerine döner
      if (o.bayilma > 0 || o.koruma > 1 || !this.alanda(o, -0.6)) return;
      this.gec('yuru', 0);
      this.bekleme = A.saldiriArasi * 0.6;
      dunya.olay('bossUyandi', { ad: this.ad });
    }
    if (this.durum === 'yuru') {
      this.git(o, A.hiz * dunya.mod.boss * (1 + this.ofke * A.ofkeHizi), dt, dunya);
      this.bekleme -= dt * dunya.mod.boss * (1 + this.ofke * 0.6);
      if (this.bekleme <= 0) this.saldir(dunya);
      return;
    }
    this.sure -= dt;
    if (this.durum === 'vurus') this.vur(dunya, dt);
    if (this.sure > 0) return;
    if (this.durum === 'uyari') {
      this.gec('vurus', this.saldiri.tur === 'hucum' ? this.saldiri.uzun / A.hucumHizi : A.vurusSuresi);
      dunya.olay('bossVurdu', { x: this.x, z: this.z, saldiri: this.saldiri.tur, daireler: this.saldiri.daireler, kollar: this.saldiri.kollar });
    } else if (this.durum === 'vurus') {
      const { tur, daireler, ikinci, aci } = this.saldiri;
      if (tur === 'fitil' && !ikinci && this.ofke >= 0.5) { // Öfkeliyken kaçılan aralar da patlar
        this.fitille(dunya, aci + Math.PI / this.saldiri.kollar.length, true);
        return;
      }
      if (tur === 'kor' && this.fitilli) this.mumlar.push(...daireler.map((d) => ({ x: d.x, z: d.z, r: d.r * 0.8, sure: A.mumSuresi })));
      this.saldiri = null;
      this.bekleme = A.saldiriArasi;
      if (tur === 'kor') this.gec('yuru', 0);
      else this.sersemlet(A.sersem[tur]);
      if (tur === 'hucum') dunya.olay('bossCarpti', { x: this.x + this.yon[0] * 0.7, z: this.z + this.yon[1] * 0.7 });
    } else if (this.durum === 'sersem') {
      this.gec('yuru', 0);
      this.bekleme = A.saldiriArasi * 0.7;
    } else if (this.durum === 'yenildi') {
      this.durum = 'yok';
      dunya.bossBitti();
    }
  }

  sersemlet(sure) {
    this.saldiri = null;
    this.gec('sersem', sure * (1 - this.ofke * 0.25));
  }

  git(hedef, hiz, dt, dunya) {
    const u = uzaklik(this, hedef);
    if (u < 0.1) return;
    this.yon = [(hedef.x - this.x) / u, (hedef.z - this.z) / u];
    const yol = Math.min(u, hiz * dt);
    this.x += this.yon[0] * yol;
    this.z += this.yon[1] * yol;
    this.iceride(dunya);
    this.hareketli = true;
  }

  // Alanın içinde ve yolun üstünde kalır
  iceride(dunya) {
    const { x, z, r } = this.alan, u = Math.hypot(this.x - x, this.z - z), enCok = r - this.r;
    if (u > enCok) { this.x = x + ((this.x - x) / u) * enCok; this.z = z + ((this.z - z) / u) * enCok; }
    dunya.zemin.iceri(this, this.r);
  }

  saldir(dunya) {
    const A = AYAR.boss, o = dunya.oyuncu, u = uzaklik(this, o);
    const sira = this.sayac++;
    let tur = u < 2.4 ? 'dalga' : 'hucum';
    if (this.can < this.enCokCan && sira % 3 === 2) tur = 'kor';
    this.yon = u > 0.01 ? [(o.x - this.x) / u, (o.z - this.z) / u] : [0, 1];
    if (this.fitilli && sira % 3 === 1) tur = 'fitil';
    if (tur === 'fitil') { this.fitille(dunya, Math.atan2(this.yon[1], this.yon[0])); return; }
    if (tur === 'hucum') {
      const [dx, dz] = this.yon;
      let uzun = 0;
      while (uzun < 12 && this.alanda({ x: this.x + dx * uzun, z: this.z + dz * uzun }, -this.r)) uzun += 0.1;
      this.saldiri = { tur, x: this.x, z: this.z, dx, dz, uzun: Math.max(0.5, uzun) };
    } else if (tur === 'dalga') this.saldiri = { tur, daireler: [{ x: this.x, z: this.z, r: A.dalgaBoyu + this.ofke * 0.35 }] };
    else {
      const daireler = [{ x: o.x, z: o.z, r: A.korBoyu }];
      for (let i = 0, adet = A.korAdedi + Math.round(this.ofke * 3); i < 60 && daireler.length < adet; i++) {
        const a = dunya.rastgele() * Math.PI * 2, r = Math.sqrt(dunya.rastgele()) * (this.alan.r - 0.7);
        const y = { x: this.alan.x + Math.cos(a) * r, z: this.alan.z + Math.sin(a) * r, r: A.korBoyu };
        if (daireler.every((v) => uzaklik(v, y) > A.korBoyu * 1.9)) daireler.push(y);
      }
      this.saldiri = { tur, daireler };
    }
    this.gec('uyari', A.uyari[tur] * (1 - this.ofke * 0.2) / dunya.mod.boss);
    dunya.olay('bossUyari', { saldiri: tur });
  }

  // Fitiller avlunun kenarına kadar uzanır; ilki oyuncuyu gösterir
  fitille(dunya, aci, ikinci = false) {
    const A = AYAR.boss, adet = A.fitilKolu + Math.round(this.ofke * 3);
    const kollar = Array.from({ length: adet }, (_, i) => {
      const a = aci + (i / adet) * Math.PI * 2, dx = Math.cos(a), dz = Math.sin(a);
      let uzun = 0.6;
      while (uzun < 12 && this.alanda({ x: this.x + dx * uzun, z: this.z + dz * uzun })) uzun += 0.1;
      return { dx, dz, uzun };
    });
    this.saldiri = { tur: 'fitil', x: this.x, z: this.z, kollar, aci, ikinci };
    this.gec('uyari', (ikinci ? A.tekrar : A.uyari.fitil * (1 - this.ofke * 0.2)) / dunya.mod.boss);
    dunya.olay('bossUyari', { saldiri: 'fitil' });
  }

  // Yanan mumun üstünde mi?
  mumda(o) { return this.mumlar.some((m) => uzaklik(m, o) < m.r + AYAR.oyuncuBoyu * 0.3); }

  vur(dunya, dt) {
    const o = dunya.oyuncu, s = this.saldiri;
    if (s.tur === 'fitil') {
      const vurdu = s.kollar.some(({ dx, dz, uzun }) => {
        const boyunca = (o.x - s.x) * dx + (o.z - s.z) * dz;
        return boyunca > 0 && boyunca < uzun + 0.2 && Math.abs((o.x - s.x) * dz - (o.z - s.z) * dx) < AYAR.boss.fitilEni + AYAR.oyuncuBoyu * 0.4;
      });
      if (vurdu) dunya.hasarAl();
      return;
    }
    if (s.tur === 'hucum') {
      this.x += s.dx * AYAR.boss.hucumHizi * dt;
      this.z += s.dz * AYAR.boss.hucumHizi * dt;
      this.iceride(dunya);
    } else if (s.daireler.some((d) => uzaklik(d, o) < d.r + AYAR.oyuncuBoyu * 0.4)) dunya.hasarAl();
  }

  degiyor(o) {
    return !['uyku', 'sersem', 'yenildi', 'yok'].includes(this.durum) && uzaklik(this, o) < this.r + AYAR.bossTemasi;
  }

  vagonDegdi(v, dunya) {
    if (this.vagonAra > 0 || this.can <= 0 || !['yuru', 'uyari', 'vurus'].includes(this.durum) || uzaklik(this, v) > this.r + 0.45) return;
    this.vagonAra = AYAR.boss.vagonArasi;
    this.sersemlet(AYAR.boss.sersem.vagon);
    dunya.olay('bossCarpti', { x: this.x, z: this.z, vagon: true });
  }

  bombaDegdi(dunya) {
    if (this.koruma > 0 || this.can <= 0 || this.durum === 'uyku') return;
    this.koruma = AYAR.boss.koruma;
    if (this.durum !== 'sersem') { dunya.olay('bossKorundu', { x: this.x, z: this.z }); return; }
    this.can -= 1;
    dunya.olay('bossHasar', { x: this.x, z: this.z });
    if (this.can > 0) {
      this.gec('yuru', 0);
      this.bekleme = AYAR.boss.saldiriArasi * 0.5;
      this.cagir(dunya);
      return;
    }
    this.saldiri = null;
    this.gec('yenildi', AYAR.boss.yenilme);
    dunya.olay('bossYenildi', { x: this.x, z: this.z, ad: this.ad });
  }

  // Her can kaybında yardım çağırır
  cagir(dunya) {
    const m = dunya.mahalle.bul(this.alan.x, this.alan.z), adet = AYAR.boss.yardim + (this.enCokCan - this.can);
    for (let i = 0; i < adet; i++) {
      const a = (i / adet) * Math.PI * 2 + 0.4, x = this.alan.x + Math.cos(a) * (this.alan.r - 0.6), z = this.alan.z + Math.sin(a) * (this.alan.r - 0.6);
      if (uzaklik({ x, z }, dunya.oyuncu) < 2) continue;
      const d = dusmanOlustur(++dunya.sonId, 'kovalayan', x, z, i % 2 === 0);
      Object.assign(d, { cikis: 0.5, mahalle: m });
      dunya.dusmanlar.push(d);
      dunya.olay('yuvadanCikti', { x, z });
    }
  }
}
