// Boss'un kendisi ve vuruştan önce yerde yanan işaretleri. Kuralları: src/oyun/boss.js
import { CircleGeometry, Color, Group, Mesh, MeshBasicMaterial, PlaneGeometry, RingGeometry } from 'three';
import { AYAR } from '../ayarlar.js';
import { modelOlustur } from '../modeller/index.js';

const BOY = 1.3, ISARET = 9, KOL = 9;
const yatir = (g) => g.rotateX(-Math.PI / 2);

export function bossGorunumu(dunya) {
  const { boss } = dunya, grup = new Group(), DIKEN = boss.fitilli ? 54 : 26;
  const model = modelOlustur(boss.model);
  model.nesne.scale.setScalar(1);
  const tasiyici = new Group();
  tasiyici.add(model.nesne);
  tasiyici.scale.setScalar(BOY);
  tasiyici.rotation.order = 'YXZ';
  grup.add(tasiyici);

  const dolgu = new MeshBasicMaterial({ color: '#ff2f45', transparent: true, opacity: 0.4, depthWrite: false });
  const cizgi = new MeshBasicMaterial({ color: '#ffd23d', transparent: true, opacity: 0.95, depthWrite: false });
  const ic = new MeshBasicMaterial({ color: '#ff5a2c', transparent: true, opacity: 0.55, depthWrite: false });
  const daireler = Array.from({ length: ISARET }, () => {
    const g = new Group(), dolan = new Mesh(yatir(new CircleGeometry(1, 36)), ic);
    dolan.position.y = 0.01;
    g.add(new Mesh(yatir(new CircleGeometry(1, 36)), dolgu), new Mesh(yatir(new RingGeometry(0.92, 1, 36)), cizgi), dolan);
    g.position.y = 0.09;
    g.visible = false;
    grup.add(g);
    return { g, dolan };
  });
  // Hücum çizgisi: boss'tan çarpacağı yere uzanan şerit
  const seritKur = (kenar) => {
  const serit = new Group(), seritIci = new Mesh(yatir(new PlaneGeometry(1, 1).translate(0, -0.5, 0)), ic);
  seritIci.position.y = 0.01;
  serit.add(new Mesh(yatir(new PlaneGeometry(1, 1).translate(0, -0.5, 0)), dolgu), seritIci, ...[-kenar, kenar].map((x) => { const k = new Mesh(yatir(new PlaneGeometry(0.05, 1).translate(0, -0.5, 0)), cizgi); k.position.set(x, 0.02, 0); return k; }));
  serit.position.y = 0.09;
  serit.visible = false;
  grup.add(serit);
  return { serit, seritIci };
  };
  const { serit, seritIci } = seritKur(0.48);
  // Fitilhan: yıldız gibi açılan fitiller ve yerde yanan mum
  const kollar = boss.fitilli ? Array.from({ length: KOL }, () => {
    const k = seritKur(0.46), kivilcim = modelOlustur('kucukAlev').nesne;
    kivilcim.visible = false;
    grup.add(kivilcim);
    return { ...k, kivilcim };
  }) : [];
  const mumlar = boss.fitilli ? Array.from({ length: ISARET * 2 }, () => {
    const g = new Group(), alev = modelOlustur('kucukAlev').nesne;
    const katman = [['#fff0cf', 1, 0], ['#ff9a3a', 0.86, 0.01], ['#ffd84a', 0.5, 0.02]].map(([renk, r, y]) => { const m = new Mesh(yatir(new CircleGeometry(r, 24)), new MeshBasicMaterial({ color: renk })); m.position.y = y; return m; });
    g.add(...katman, alev);
    g.position.y = 0.05;
    g.visible = false;
    grup.add(g);
    return { g, alev };
  }) : [];

  const dikenler = Array.from({ length: DIKEN }, () => { const { nesne } = modelOlustur('sokDalgasi'); nesne.visible = false; grup.add(nesne); return { nesne, sure: 0, gecikme: 0 }; });
  let sira = 0;
  const firlat = (x, z, gecikme, s = 1) => {
    const d = dikenler[sira++ % DIKEN];
    d.nesne.position.set(x, 0, z);
    Object.assign(d, { sure: 0.5, gecikme, s });
  };
  const beyaz = new Color('#ffd23d'), kizil = new Color('#ff4a2a');

  return {
    grup,
    vurdu(alanlar) {
      for (const { x, z, r } of alanlar) {
        firlat(x, z, 0, 1.1);
        const adet = r > 1.4 ? 9 : 4;
        for (let i = 0; i < adet; i++) { const a = (i / adet) * 6.283; firlat(x + Math.cos(a) * r * 0.62, z + Math.sin(a) * r * 0.62, 0.05, r > 1.4 ? 1 : 0.7); }
      }
    },
    fitilPatladi({ x, z, kollar: liste }) {
      liste.forEach(({ dx, dz, uzun }) => { for (let u = 1.1; u < uzun + 0.1; u += 0.85) firlat(x + dx * u, z + dz * u, (u - 1) * 0.03, 0.85); });
    },
    guncelle(dt, t, gorunur) {
      const { durum, saldiri: s } = boss, oran = boss.sureToplam ? 1 - boss.sure / boss.sureToplam : 0;
      tasiyici.visible = durum !== 'yok' && gorunur;
      tasiyici.position.set(boss.x, 0, boss.z);
      let fark = Math.atan2(boss.yon[0], boss.yon[1]) - tasiyici.rotation.y;
      if (durum === 'uyku') fark = -tasiyici.rotation.y;
      tasiyici.rotation.y += Math.atan2(Math.sin(fark), Math.cos(fark)) * Math.min(1, dt * 10);
      model.guncelle({ animasyon: durum === 'uyku' ? 'dur' : durum === 'yuru' ? (boss.hareketli ? 'yuru' : 'dur') : durum, oran, hasarli: boss.koruma > AYAR.boss.koruma - 0.5 && boss.can < boss.enCokCan }, dt, t);

      const uyari = durum === 'uyari';
      const yanip = 0.5 + Math.sin(t * (10 + oran * 16)) * 0.5;
      dolgu.opacity = 0.26 + yanip * 0.2;
      cizgi.color.lerpColors(beyaz, kizil, yanip * oran);
      daireler.forEach(({ g, dolan }, i) => {
        const d = uyari && s?.daireler?.[i];
        g.visible = Boolean(d);
        if (!d) return;
        g.position.x = d.x;
        g.position.z = d.z;
        g.scale.set(d.r, 1, d.r);
        dolan.scale.setScalar(Math.max(0.01, oran)); // Dolunca vurur
      });
      serit.visible = uyari && s?.tur === 'hucum';
      if (serit.visible) {
        serit.position.set(s.x, 0.09, s.z);
        serit.rotation.y = Math.atan2(s.dx, s.dz);
        serit.scale.set(boss.r * 2, 1, s.uzun + boss.r);
        seritIci.scale.z = Math.max(0.01, oran);
      }
      kollar.forEach((k, i) => {
        const d = uyari && s?.tur === 'fitil' && s.kollar[i];
        k.serit.visible = k.kivilcim.visible = Boolean(d);
        if (!d) return;
        k.serit.position.set(s.x, 0.085 + i * 0.002, s.z);
        k.serit.rotation.y = Math.atan2(d.dx, d.dz);
        k.serit.scale.set(AYAR.boss.fitilEni * 2, 1, d.uzun);
        k.seritIci.scale.z = Math.max(0.01, oran);
        k.kivilcim.position.set(s.x + d.dx * d.uzun * oran, 0.05, s.z + d.dz * d.uzun * oran); // Kıvılcım fitilde koşar
        k.kivilcim.scale.setScalar(0.75 + Math.sin(t * 30 + i) * 0.15);
      });
      mumlar.forEach(({ g, alev }, i) => {
        const m = boss.mumlar[i];
        g.visible = Boolean(m);
        if (!m) return;
        const b = Math.min(1, m.sure * 2.5, (AYAR.boss.mumSuresi - m.sure) * 6 + 0.2);
        g.position.x = m.x; g.position.z = m.z;
        g.scale.set(m.r * b, b, m.r * b);
        alev.scale.setScalar(0.9 + Math.sin(t * 13 + i) * 0.12);
      });
      for (const d of dikenler) {
        d.gecikme -= dt;
        if (d.gecikme <= 0) d.sure -= dt;
        d.nesne.visible = d.sure > 0 && d.gecikme <= 0;
        if (d.nesne.visible) d.nesne.scale.setScalar(Math.sin((1 - d.sure / 0.5) * Math.PI) * d.s + 0.01);
      }
    },
  };
}
