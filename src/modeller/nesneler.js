import { atesMalzemesi, boyaliMalzeme, CAM, SOLUK } from './malzeme.js';
import { boya, dondur, grup, hale, halka, kapsul, kaynak, kure, kutu, silindir, yontu } from './sekiller.js';
import { cubuk, kivrim, kose, top } from './yontma.js';

const ALTIN = boya('#ffd02e', { cila: 1, isik: 0.14 });
const KOYU_ALTIN = boya('#e88d10', { cila: 0.8 });
const aynala = (uret) => [uret(-1), uret(1)];

const golgesiz = (m) => {
  m.traverse((n) => { n.castShadow = false; });
  return m;
};

export function bomba() {
  const malzeme = boyaliMalzeme(); // Patlamaya yakın kızarma için
  const demir = boya('#4d4585', { cila: 1, alt: '#1d1638', arasi: [0.05, 0.62] });
  const kirmizi = boya('#ff4b42', { cila: 0.6 });
  const ustGrup = grup(kaynak('bomba', () => [
    yontu(demir, [top(0.38, [0, 0.4, 0]), cubuk([0.08, 0.68, 0], [0.11, 0.78, 0], 0.15, 0.13)], { k: 0.05, h: 0.036 }),
    dondur(halka(kirmizi, 0.375, 0.042, [0, 0.38, 0]), Math.PI / 2),
    ...Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return kure(ALTIN, 0.03, [Math.sin(a) * 0.415, 0.38, Math.cos(a) * 0.415]); }),
    dondur(silindir(ALTIN, 0.15, 0.09, [0.105, 0.79, 0], 0.135), 0, 0, -0.25),
    // Alnındaki kıvılcım arması
    ...[0, 1, 2].map((i) => dondur(kapsul(boya('#ffb52e', { isik: 0.35 }), 0.03, 0.17, [-0.03, 0.56, 0.335]), -0.5, 0, (i * Math.PI) / 3)),
    yontu(boya('#fff0cf', { alt: '#c08a5a', arasi: [0.8, 1.02] }), kivrim([[0.11, 0.82, 0], [0.16, 0.94, 0.01], [0.27, 1.0, 0]], 0.042, 0.034), { h: 0.028 }),
  ], malzeme));
  const kivilcim = grup(kaynak('bomba.kivilcim', () => [
    ...[0, 1, 2, 3].map((i) => dondur(kapsul(boya('#ff9a1f', { isik: 1 }), 0.03, 0.24, [0, 0, 0]), 0, 0, (i * Math.PI) / 4)),
    kure(boya('#fff8c0', { isik: 1 }), 0.085, [0, 0, 0.02]),
  ], undefined, 0));
  kivilcim.position.set(0.3, 1.02, 0.02);
  const isilti = hale('#ffa53a', 0.9, [0.3, 1.02, 0.08], -0.9);
  golgesiz(kivilcim);
  return {
    nesne: grup(ustGrup, kivilcim, isilti),
    birak: () => malzeme.dispose(),
    // kalan: patlamaya kalan süre (sn)
    guncelle({ kalan }, dt, t) {
      const yakin = kalan < 0.8;
      const s = Math.sin(t * (yakin ? 24 : 9));
      ustGrup.scale.set(1 + s * (yakin ? 0.1 : 0.045), 1 - s * (yakin ? 0.1 : 0.045), 1 + s * (yakin ? 0.1 : 0.045));
      malzeme.userData.parla('#ff4a2a', yakin ? 0.28 + s * 0.28 : 0);
      kivilcim.rotation.z = t * 9;
      kivilcim.scale.setScalar(1 + Math.sin(t * 40) * 0.3);
      isilti.scale.setScalar((yakin ? 1.4 : 0.9) + Math.sin(t * 31) * 0.15);
    },
  };
}

// Kabarıp dalgalanan ateş topu; rengi ve hareketi malzemesinden gelir
export function alev() {
  const g = kaynak('alev', () => [
    yontu(boya('#ffffff'), [
      top(0.36, [0, 0.36, 0], [1.05, 0.95, 1.05]),
      ...Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return top(0.2, [Math.sin(a) * 0.32, 0.27 + (i % 2) * 0.17, Math.cos(a) * 0.32]); }),
      ...kivrim([[0, 0.55, 0], [0.05, 0.85, 0], [-0.02, 1.08, 0]], 0.2, 0.03),
      ...kivrim([[-0.2, 0.45, 0.08], [-0.27, 0.72, 0.08], [-0.22, 0.88, 0.06]], 0.14, 0.02), ...kivrim([[0.2, 0.42, -0.06], [0.28, 0.66, -0.04], [0.25, 0.8, -0.04]], 0.14, 0.02),
    ], { k: 0.09, h: 0.075 }),
  ], atesMalzemesi, 0);
  g.castShadow = g.receiveShadow = false;
  return { nesne: grup(g, hale('#ff7a1f', 2.1, [0, 0.1, 0], -Math.PI / 2)) };
}

// Dişleri ve üç yapraklı başıyla özgün anahtar
const anahtarParcalari = (ana, ic) => [
  // Yonca başlı: üç halka
  halka(ana, 0.105, 0.055, [-0.125, 0.27, 0]), halka(ana, 0.105, 0.055, [0.125, 0.27, 0]), halka(ana, 0.105, 0.055, [0, 0.45, 0]),
  kure(ic, 0.085, [0, 0.32, 0.03]),
  kapsul(ana, 0.065, 0.36, [0, -0.06, 0]),
  halka(ic, 0.07, 0.035, [0, 0.11, 0]).rotateX(Math.PI / 2),
  kutu(ana, [0.2, 0.1, 0.11], [0.11, -0.13, 0], 0.035),
  kutu(ana, [0.15, 0.1, 0.11], [0.09, -0.28, 0], 0.035),
];

export function anahtar() {
  const govde = grup(kaynak('anahtar', () => anahtarParcalari(ALTIN, boya('#ff4d5e', { cila: 1, isik: 0.25 }))));
  const isiltilar = golgesiz(kaynak('anahtar.isilti', () => [0, 1, 2, 3].flatMap((i) => {
    const a = (i / 4) * Math.PI * 2;
    const yer = [Math.cos(a) * 0.46, 0.35 + (i % 2) * 0.45, Math.sin(a) * 0.46];
    return [kutu(boya('#fffbd0', { isik: 1 }), [0.13, 0.035, 0.035], yer, 0.015), kutu(boya('#fffbd0', { isik: 1 }), [0.035, 0.13, 0.035], yer, 0.015)];
  })));
  const zemin = golgesiz(kaynak('anahtar.zemin', () => [
    dondur(halka(boya('#ffe45c', { isik: 1 }), 0.4, 0.035, [0, 0.03, 0]), Math.PI / 2),
    dondur(halka(boya('#fff8c4', { isik: 1 }), 0.31, 0.018, [0, 0.03, 0]), Math.PI / 2),
  ]));
  return {
    nesne: grup(govde, isiltilar, zemin),
    guncelle(durum, dt, t) {
      govde.position.z = 0.12;
      govde.scale.setScalar(1.25);
      govde.position.y = 0.62 + Math.sin(t * 2.6) * 0.07;
      govde.rotation.set(-0.7, Math.sin(t * 1.7) * 0.35, Math.sin(t * 1.4) * 0.18);
      isiltilar.rotation.y = t * 1.3;
      zemin.scale.setScalar(1 + Math.sin(t * 4) * 0.08);
    },
  };
}

// Boss yenilene kadar görünen anahtar: gri, yarı saydam, zincirli
export function anahtarZincirli() {
  const gri = boya('#b9bccb', { cila: 0.5 });
  const govde = kaynak('anahtarZincirli', () => anahtarParcalari(gri, boya('#83879c')), SOLUK);
  govde.position.y = 0.6;
  govde.scale.setScalar(1.45);
  const demir = boya('#5a5470', { cila: 0.8 });
  const koyuDemir = boya('#3f3a55', { cila: 0.6 });
  const zincir = grup(kaynak('zincir', () => [-1, 1].flatMap((yon) => [-3, -2, -1, 0, 1, 2, 3].map((i) => {
    const h = halka(i % 2 ? koyuDemir : demir, 0.07, 0.032, [i * 0.125 * yon, 0.6 + i * 0.075, 0.18]);
    h.scale.x = 1.35;
    return dondur(h, i % 2 ? 1.0 : 0, 0, yon * 0.62);
  }))));
  const kilit = kaynak('zincir.kilit', () => [
    kutu(demir, [0.27, 0.23, 0.13], [0, 0.57, 0.23], 0.05),
    halka(koyuDemir, 0.085, 0.032, [0, 0.69, 0.22], Math.PI),
    kure(boya('#ff4a42', { isik: 0.7 }), 0.05, [0, 0.57, 0.3]),
  ]);
  const hepsi = golgesiz(grup(govde, zincir, kilit));
  hepsi.rotation.x = -0.75; // Yukarıdan bakan kameraya yüzünü dönsün
  hepsi.position.set(0, 0.1, 0.42);
  return {
    nesne: grup(hepsi),
    guncelle(durum, dt, t) {
      zincir.position.x = Math.sin(t * 1.5) * 0.012;
    },
  };
}

export function kapi() {
  const tas = (i) => boya(['#b06cff', '#9a55f0', '#c48aff'][i % 3], { cila: 0.35, alt: '#5a26a8', arasi: [0, 0.9] });
  const koyuMor = boya('#43187f', { cila: 0.4 });
  const ahsap = (i) => boya(['#ff9d47', '#f58a35', '#ffab58'][i % 3], { alt: '#b8501f', arasi: [0, 0.8] });
  const zeminBoya = boyaliMalzeme(); // Açılınca parlar
  const kemer = Array.from({ length: 7 }, (_, i) => { const a = (i / 6 - 0.5) * Math.PI; return [Math.sin(a) * 0.43, 0.76 + Math.cos(a) * 0.36, a]; });
  const cerceve = kaynak('kapi.cerceve', () => [
    // Tek tek taşlardan örülmüş kemer
    ...aynala((y) => [0.13, 0.38, 0.62].map((yuk, i) => yontu(tas(i + (y > 0)), [kose([0.18, 0.245, 0.26], [y * 0.43, yuk, -0.2], 0.05)], { h: 0.05 }))).flat(),
    ...kemer.map(([x, y, a], i) => yontu(tas(i), [kose([0.235, 0.18, 0.26], [x, y, -0.2], 0.05, [0, 0, -a])], { h: 0.05 })),
    ...aynala((y) => yontu(ALTIN, [kose([0.3, 0.1, 0.4], [y * 0.42, 0.05, -0.2], 0.04)], { h: 0.045 })),
    // Tepedeki arma: altın yuvada mücevher
    yontu(ALTIN, [top(0.15, [0, 1.13, -0.05], [1.1, 1, 0.55]), ...aynala((y) => top(0.065, [y * 0.17, 1.12, -0.06], [1.2, 0.8, 0.7]))], { k: 0.05, h: 0.036 }),
    dondur(kutu(boya('#ff3d6b', { cila: 1, isik: 0.2 }), [0.125, 0.125, 0.09], [0, 1.14, 0.04], 0.04), 0, 0, 0.785),
    // Kapının arkasındaki karanlık
    kutu(koyuMor, [0.66, 0.9, 0.06], [0, 0.45, -0.32], 0.02),
  ]);
  const kanat = grup(kaynak('kapi.kanat', () => [
    ...[-0.225, -0.075, 0.075, 0.225].map((x, i) => yontu(ahsap(i), [kose([0.155, 0.86 - Math.abs(x) * 0.5, 0.11], [x, 0.43 - Math.abs(x) * 0.25, 0], 0.04)], { h: 0.045 })),
    ...[0.17, 0.62].map((y) => kutu(koyuMor, [0.6, 0.09, 0.15], [0, y, 0], 0.035)),
    ...[0.17, 0.62].flatMap((y) => [-0.23, 0.23].map((x) => kure(ALTIN, 0.03, [x, y, 0.085]))),
    yontu(ALTIN, [kose([0.34, 0.3, 0.14], [0, 0.4, 0.12], 0.08)], { h: 0.04 }),
    halka(KOYU_ALTIN, 0.11, 0.042, [0, 0.55, 0.12], Math.PI),
    kure(boya('#3a1a4d'), 0.052, [0, 0.43, 0.19]),
    kutu(boya('#3a1a4d'), [0.045, 0.12, 0.04], [0, 0.36, 0.185], 0.015),
  ]));
  kanat.position.z = -0.16;
  const zemin = kaynak('kapi.zemin', () => [
    ...[[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.22], [0.22, 0.22]].map(([x, z], i) => kutu(boya(i % 3 ? '#a583d6' : '#b694e6'), [0.42, 0.07, 0.4], [x, 0.03, z], 0.03)),
  ], zeminBoya);
  const isin = golgesiz(kaynak('kapi.isin', () => [silindir(boya('#ffe98a', { isik: 1 }), 0.4, 1.5, [0, 0.75, 0], 0.52)], CAM, 0));
  const parilti = hale('#ffd65a', 2.4, [0, 0.12, 0.1], -Math.PI / 2);
  // Hafif geriye yatık: tepeden bakışta kanat ve kilit görünsün
  const dik = grup(cerceve, kanat);
  dik.rotation.x = -0.22;
  let acilma = 0;
  return {
    nesne: grup(dik, zemin, isin, parilti),
    guncelle({ animasyon }, dt, t) {
      acilma = Math.min(1, Math.max(0, acilma + (animasyon === 'acik' ? dt : -dt) * 2.5));
      kanat.position.y = -1.05 * acilma;
      kanat.visible = acilma < 1;
      zeminBoya.userData.parla('#fff3a0', acilma * (0.8 + Math.sin(t * 5) * 0.2));
      isin.visible = parilti.visible = acilma > 0;
      isin.scale.set(1 + Math.sin(t * 3) * 0.05, acilma, 1 + Math.sin(t * 3) * 0.05);
      parilti.scale.setScalar(acilma * (2.4 + Math.sin(t * 4) * 0.25));
    },
  };
}

// Güçlendirmeler: renkli kaide üstünde kameraya bakan simge
function guclendirme(ad, renk, koyuRenk, simge) {
  const ust = grup(kaynak(`${ad}.simge`, simge));
  const kaide = kaynak(`${ad}.kaide`, () => [
    silindir(boya(koyuRenk), 0.43, 0.09, [0, 0.045, 0], 0.41),
    dondur(halka(boya('#ffe08a', { cila: 1 }), 0.385, 0.035, [0, 0.1, 0]), Math.PI / 2),
    silindir(boya(renk, { cila: 0.5 }), 0.37, 0.06, [0, 0.1, 0], 0.35),
    silindir(boya(koyuRenk), 0.27, 0.03, [0, 0.135, 0]),
  ]);
  const isilti = hale(renk, 1.5, [0, 0.16, 0], -Math.PI / 2);
  return {
    nesne: grup(kaide, isilti, ust),
    guncelle(durum, dt, t) {
      ust.position.y = 0.48 + Math.sin(t * 3) * 0.05;
      ust.rotation.set(-0.95, 0, Math.sin(t * 1.8) * 0.18); // yüzü kameraya
      ust.scale.setScalar(1.22 + Math.sin(t * 6) * 0.035);
      isilti.scale.setScalar(1.35 + Math.sin(t * 3) * 0.2);
    },
  };
}

// Dört yana uzayan patlama
export function gucMenzil() {
  return guclendirme('gucMenzil', '#ff6a2b', '#a82c14', () => [
    yontu(boya('#ff9a1f', { cila: 0.6, isik: 0.3 }), [0, 1, 2, 3].flatMap((i) => {
      const a = (i * Math.PI) / 2; const u = (r, y) => [Math.cos(a) * r - Math.sin(a) * y, Math.sin(a) * r + Math.cos(a) * y, 0];
      return [cubuk(u(0, 0), u(0.2, 0), 0.075), cubuk(u(0.2, 0.1), u(0.34, 0), 0.05, 0.03), cubuk(u(0.2, -0.1), u(0.34, 0), 0.05, 0.03), cubuk(u(0.2, 0), u(0.31, 0), 0.05, 0.035)];
    }), { k: 0.03, h: 0.028 }),
    kure(boya('#fff3b0', { isik: 0.8 }), 0.13, [0, 0, 0.04]),
  ]);
}

// Kanatlı bot
export function gucHiz() {
  return guclendirme('gucHiz', '#2f9bff', '#134a9e', () => [
    yontu(boya('#4fb4ff', { cila: 0.8, alt: '#1c62d6', arasi: [-0.2, 0.2] }), [cubuk([-0.05, 0.2, 0], [-0.06, -0.08, 0], 0.115, 0.115), top(0.12, [0.1, -0.13, 0], [1.4, 0.85, 0.9])], { k: 0.09, h: 0.03 }),
    kutu(boya('#fff3da'), [0.46, 0.075, 0.23], [0.04, -0.235, 0], 0.035),
    dondur(halka(boya('#ffd02e', { cila: 1 }), 0.115, 0.036, [-0.05, 0.215, 0]), Math.PI / 2),
    yontu(boya('#ffffff', { isik: 0.45 }), [[0.13, 0.36], [0.03, 0.31], [-0.06, 0.25]].map(([y, r], i) => cubuk([-0.09, 0.02 + i * 0.01, 0.13], [-0.09 - r, y + 0.05, 0.13], 0.055, 0.03)), { k: 0.03, h: 0.03 }),
  ]);
}

export function gucBomba() {
  return guclendirme('gucBomba', '#a653f0', '#4f1c8c', () => {
    const arti = boya('#ffffff', { isik: 0.6 });
    return [
      kure(boya('#4d4585', { cila: 1, alt: '#1d1638', arasi: [-0.2, 0.2] }), 0.24, [-0.05, -0.03, 0]),
      silindir(ALTIN, 0.085, 0.08, [-0.05, 0.215, 0]),
      yontu(boya('#fff0cf'), kivrim([[-0.05, 0.24, 0], [-0.01, 0.32, 0], [0.07, 0.35, 0]], 0.03), { h: 0.026 }),
      kure(boya('#ff8a1f', { isik: 1 }), 0.06, [0.1, 0.355, 0]),
      silindir(boya('#ffd02e', { cila: 1 }), 0.15, 0.05, [0.19, -0.13, 0.17]).rotateX(Math.PI / 2),
      silindir(boya('#8c34e0'), 0.12, 0.05, [0.19, -0.13, 0.185]).rotateX(Math.PI / 2),
      kutu(arti, [0.16, 0.052, 0.05], [0.19, -0.13, 0.215], 0.02),
      kutu(arti, [0.052, 0.16, 0.05], [0.19, -0.13, 0.215], 0.02),
    ];
  });
}

export function gucKalkan() {
  const kalkan = (b, o, z, kalin) => yontu(b, [
    kose([0.5 * o, 0.26 * o, kalin], [0, 0.11 * o, z], 0.05), cubuk([-0.17 * o, 0.02, z], [0, -0.24 * o, z], 0.075 * o, 0.045 * o), cubuk([0.17 * o, 0.02, z], [0, -0.24 * o, z], 0.075 * o, 0.045 * o), top(0.17 * o, [0, -0.04, z], [1.1, 1, 0.45]),
  ], { k: 0.05, h: 0.03 });
  return guclendirme('gucKalkan', '#2fcf78', '#0f6b3e', () => [
    kalkan(boya('#ffd75a', { cila: 1, alt: '#e8952a', arasi: [-0.3, 0.2] }), 1.08, 0, 0.13),
    kalkan(boya('#3be08a', { cila: 0.8, alt: '#0f9a5c', arasi: [-0.2, 0.2] }), 0.8, 0.06, 0.12),
    yontu(boya('#ffffff', { isik: 0.4 }), [0, 1, 2, 3, 4].map((i) => { const a = i * 1.2566 + 1.5708; return cubuk([0, 0.03, 0.14], [Math.cos(a) * 0.115, 0.03 + Math.sin(a) * 0.115, 0.13], 0.05, 0.02); }), { k: 0.02, h: 0.024 }),
  ]);
}

// ---- Hazineden çıkanlar
export function gucCan() {
  return guclendirme('gucCan', '#ff5a6e', '#8f1a3a', () => [
    yontu(boya('#ff3f56', { cila: 1, alt: '#c01f42', arasi: [-0.25, 0.2] }), [top(0.17, [-0.13, 0.09, 0], [1, 1, 0.7]), top(0.17, [0.13, 0.09, 0], [1, 1, 0.7]), cubuk([0, 0.02, 0], [0, -0.24, 0], 0.17, 0.03), cubuk([-0.15, 0.05, 0], [0, -0.22, 0], 0.14, 0.04), cubuk([0.15, 0.05, 0], [0, -0.22, 0], 0.14, 0.04)], { k: 0.04, h: 0.04 }),
    kure(boya('#ffffff', { isik: 0.6 }), 0.045, [-0.15, 0.15, 0.11]),
  ]);
}
export function gucKucukAnahtar() {
  return guclendirme('gucKucukAnahtar', '#5f9cf0', '#234a93', () => {
    const g = boya('#dfe6f5', { cila: 1, alt: '#8a98c0', arasi: [-0.3, 0.3] });
    return [halka(g, 0.13, 0.055, [0, 0.2, 0]), kapsul(g, 0.055, 0.34, [0, -0.09, 0]), kutu(g, [0.17, 0.08, 0.09], [0.1, -0.16, 0], 0.03), kutu(g, [0.13, 0.08, 0.09], [0.08, -0.28, 0], 0.03)];
  });
}
export function gucCizme() {
  return guclendirme('gucCizme', '#ffb52e', '#9a4a1a', () => [
    yontu(boya('#c9502f', { cila: 0.8, alt: '#7f2436', arasi: [-0.3, 0.2] }), [cubuk([-0.08, 0.26, 0], [-0.08, -0.12, 0], 0.13, 0.12), cubuk([-0.08, -0.16, 0], [0.18, -0.18, 0], 0.13, 0.12)], { k: 0.07, h: 0.045 }),
    yontu(ALTIN, [cubuk([-0.08, 0.27, 0], [-0.08, 0.3, 0], 0.16)], { h: 0.045 }), kutu(boya('#4a2a3a'), [0.52, 0.07, 0.24], [0.04, -0.31, 0], 0.03),
    ...[0, 1, 2].map((i) => dondur(kapsul(boya('#fff3c0', { isik: 0.8 }), 0.022, 0.14, [-0.36, -0.04 - i * 0.1, 0]), 0, 0, Math.PI / 2)),
  ]);
}
// Şamandıralı bomba: suda yüzer
export function gucSamandira() {
  return guclendirme('gucSamandira', '#4fc8f0', '#1f5f9a', () => [
    kure(boya('#2f2748', { cila: 1, isik: 0.1 }), 0.21, [0, 0.03, 0]), kure(boya('#ffffff', { isik: 0.7 }), 0.045, [-0.08, 0.12, 0.17]),
    halka(boya('#ff5a45', { cila: 0.8 }), 0.27, 0.085, [0, -0.02, 0]),
    ...[0.785, 2.356, 3.927, 5.498].map((a) => dondur(kutu(boya('#ffffff', { cila: 0.6 }), [0.12, 0.2, 0.2], [Math.cos(a) * 0.27, Math.sin(a) * 0.27 - 0.02, 0], 0.03), 0, 0, a + Math.PI / 2)),
  ]);
}
// Fünye kutusu: kolu inip kalkar gibi durur
export function gucFunye() {
  return guclendirme('gucFunye', '#ff6a4d', '#8a2038', () => [
    yontu(boya('#ff5a45', { cila: 0.8, alt: '#a3263c', arasi: [-0.25, 0.1] }), [kose([0.5, 0.3, 0.3], [0, -0.12, 0], 0.06)], { h: 0.05 }),
    kutu(boya('#fff3d8'), [0.3, 0.14, 0.05], [0, -0.12, 0.15], 0.02), kapsul(boya('#d9dcf0', { cila: 1 }), 0.035, 0.24, [0, 0.14, 0]), dondur(kapsul(boya('#ffd02e', { cila: 1, isik: 0.2 }), 0.055, 0.3, [0, 0.29, 0]), 0, 0, Math.PI / 2),
    kure(boya('#ffe07a', { isik: 1 }), 0.05, [0.17, 0.05, 0.1]),
  ]);
}
export function gucKayaKiran() {
  return guclendirme('gucKayaKiran', '#7f73d8', '#3b2f80', () => [
    kure(boya('#4a3d8f', { cila: 1, isik: 0.1 }), 0.25, [0, -0.03, 0]),
    ...[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2 + 0.5; return dondur(yontu(boya('#8df0ff', { cila: 1, isik: 0.4 }), [cubuk([0, 0.2, 0], [0, 0.37, 0], 0.08, 0.02)], { h: 0.035 }), 0, 0, a).translate(0, -0.03, 0); }),
    kure(boya('#ffffff', { isik: 0.7 }), 0.05, [-0.09, 0.07, 0.21]),
  ]);
}
