// Liman Köyü'nün eşyaları, tekneleri ve büyük süsleri
import { boya, dondur, grup, hale, halka, kabaCiz, kapsul, kaynak, koni, kure, kutu, silindir, yontu } from './sekiller.js';
import { cubuk, eksi, kivrim, kose, top } from './yontma.js';

const tek = (ad, uret, kaba = false) => ({ nesne: grup(kaynak(ad, kaba ? () => kabaCiz(uret) : uret)) });
const KALAS = boya('#c98f5c', { alt: '#7a4a38', arasi: [0, 0.6] });
const KOYU = boya('#6f4234');
const PIRINC = boya('#ffd02e', { cila: 1, isik: 0.14 });
const IP = boya('#f4dcae', { alt: '#b98a58', arasi: [0, 0.5] });

// ---- Kırılanlar
export const fici = () => tek('fici', () => [
  yontu(boya('#d98a4a', { cila: 0.5, alt: '#7f4028', arasi: [0, 0.75] }), [cubuk([0, 0.3, 0], [0, 0.46, 0], 0.37), kose([0.58, 0.76, 0.58], [0, 0.38, 0], 0.27)], { k: 0.05, h: 0.075, puruz: (x, y, z) => Math.max(0, Math.sin(Math.atan2(z, x) * 11)) * 0.012 }),
  ...[0.17, 0.59].map((y) => dondur(halka(boya('#7f8fb0', { cila: 1 }), 0.365, 0.034, [0, y, 0]), Math.PI / 2)),
  silindir(boya('#f0b06a'), 0.27, 0.04, [0, 0.765, 0]), silindir(KOYU, 0.055, 0.05, [0.1, 0.78, 0.05]),
]);
// Balık kasası: içinden kuyruklar taşar
const balik = (x, y, z, don, renk) => {
  const g = grup(
    yontu(boya(renk, { cila: 1, alt: '#eef6ff', arasi: [-0.08, 0.05] }), [top(0.13, [0, 0, 0], [1.7, 0.75, 0.7]), cubuk([-0.2, 0, 0], [-0.27, 0, 0], 0.045, 0.03), cubuk([-0.27, 0, 0], [-0.36, 0.08, 0], 0.045, 0.02), cubuk([-0.27, 0, 0], [-0.36, -0.08, 0], 0.045, 0.02)], { k: 0.03, h: 0.04 }),
    ...[-1, 1].map((s) => kure(boya('#2b2140'), 0.024, [0.14, 0.03, s * 0.075])),
  );
  g.position.set(x, y, z);
  g.rotation.set(0, don, 0.25);
  return g;
};
export const kasa = () => tek('kasa', () => [
  ...[-1, 1].flatMap((s) => [0.13, 0.33, 0.52].flatMap((y) => [
    kutu(boya(y === 0.33 ? '#8fd0dc' : '#6fb9cc', { alt: '#3a7f98', arasi: [-0.1, 0.1] }), [0.8, 0.15, 0.06], [0, y, s * 0.35], 0.02),
    kutu(boya(y === 0.33 ? '#8fd0dc' : '#6fb9cc', { alt: '#3a7f98', arasi: [-0.1, 0.1] }), [0.06, 0.15, 0.72], [s * 0.37, y, 0], 0.02),
  ])),
  ...[-1, 1].flatMap((a) => [-1, 1].map((b) => kutu(boya('#fff3d8', { alt: '#c9a884', arasi: [-0.3, 0.3] }), [0.1, 0.64, 0.1], [a * 0.37, 0.32, b * 0.35], 0.025))),
  kutu(boya('#dff4ff', { cila: 0.8, isik: 0.1 }), [0.7, 0.3, 0.64], [0, 0.36, 0], 0.06),
  balik(-0.05, 0.57, 0.12, 0.3, '#ff8f6a'), balik(0.08, 0.6, -0.14, 2.7, '#5fa8e0'), balik(0.02, 0.66, 0.02, 1.2, '#ffc24a'),
]);
// Balık ağı yığını ve mantarları
export const ag = () => tek('ag', () => [
  yontu(boya('#58b8a0', { alt: '#1f6a70', arasi: [0, 0.6] }), [top(0.46, [0, 0.16, 0], [1, 0.72, 0.95]), top(0.3, [0.22, 0.32, 0.05]), top(0.26, [-0.2, 0.3, 0.1])], { k: 0.09, h: 0.07, puruz: (x, y, z) => (Math.sin((x + y) * 34) * Math.sin((z - y) * 34) > 0.25 ? 0.022 : 0) }),
  yontu(IP, [kivrim([[-0.42, 0.14, 0.2], [-0.15, 0.4, 0.3], [0.18, 0.44, 0.24], [0.44, 0.16, 0.14]], 0.035)], { h: 0.04 }),
  ...[[-0.36, 0.26, 0.26], [-0.08, 0.45, 0.28], [0.22, 0.48, 0.2], [0.44, 0.2, 0.2], [-0.2, 0.55, -0.1], [0.1, 0.12, 0.45]].map((k, i) => kure(boya(i % 2 ? '#ff6a4d' : '#fff3d8', { cila: 0.7 }), 0.085, k)),
]);

// ---- İskelenin kenarı: ekseni x boyunca, boyu 1. Altındaki kalas, döşemenin kalınlığını gösterir
export const ipliDirek = () => tek('ipliDirek', () => [
  kutu(boya('#a8703f', { alt: '#5a3230', arasi: [-0.14, 0.12] }), [1.02, 0.3, 0.1], [0, -0.13, -0.02], 0.03),
  yontu(KALAS, [cubuk([-0.3, -0.42, -0.02], [-0.3, 0.3, -0.02], 0.085, 0.075)], { h: 0.075 }),
  silindir(boya('#fff3d8'), 0.095, 0.05, [-0.3, 0.32, -0.02]),
  yontu(IP, kivrim([[-0.5, 0.17, -0.02], [-0.3, 0.24, -0.02], [-0.02, 0.14, -0.02], [0.25, 0.13, -0.02], [0.5, 0.17, -0.02]], 0.028), { h: 0.05 }),
], true);
export const takoz = () => tek('takoz', () => [
  kutu(boya('#a8703f', { alt: '#5a3230', arasi: [-0.14, 0.12] }), [1.02, 0.3, 0.1], [0, -0.13, -0.02], 0.03),
  kutu(boya('#e0a868', { alt: '#a8703f', arasi: [-0.06, 0.06] }), [1.02, 0.13, 0.17], [0, 0.08, 0], 0.035),
  dondur(halka(boya('#4a3f5f', { cila: 0.6 }), 0.13, 0.055, [0.12, -0.1, 0.06]), 0.1),
], true);
export const kayalik = () => tek('kayalik', () => [
  yontu(boya('#e6d3b6', { alt: '#7f7090', arasi: [-0.3, 0.3] }), [kose([0.62, 0.42, 0.42], [-0.2, 0.02, 0], 0.13, [0.1, 0.3, 0.1]), kose([0.5, 0.34, 0.4], [0.26, 0, 0.04], 0.12, [0, -0.3, 0.1])], { k: 0.04, h: 0.09 }),
], true);

// ---- Denizdekiler
const govde = (renk, koyu, L, W) => [
  yontu(boya(renk, { cila: 0.8, alt: koyu, arasi: [-0.25, 0.12] }), [
    cubuk([-L * 0.28, 0, 0], [L * 0.28, 0, 0], W * 0.5), cubuk([L * 0.28, 0.02, 0], [L * 0.52, 0.1, 0], W * 0.42, W * 0.08), cubuk([-L * 0.28, 0, 0], [-L * 0.44, 0.04, 0], W * 0.45, W * 0.3),
    eksi(kose([L * 1.4, W, W * 1.6], [0, W * 0.5 + 0.14, 0], 0.02)), eksi(cubuk([-L * 0.27, 0.1, 0], [L * 0.27, 0.1, 0], W * 0.38)), eksi(cubuk([L * 0.27, 0.1, 0], [L * 0.42, 0.14, 0], W * 0.32, W * 0.1)),
  ], { k: 0.05, h: 0.085 }),
];
// Süs olarak bağlı duran sandal
export const kayik = (c) => tek(`kayik${c}`, () => [
  ...govde(['#ff6a4d', '#3f9fd0', '#ffc247'][c], ['#8a2038', '#1f4a86', '#b3602a'][c], 1.7, 0.86),
  ...[-0.35, 0.15].map((x) => kutu(boya('#ffe2b0'), [0.2, 0.05, 0.66], [x, 0.08, 0], 0.02)),
  dondur(kapsul(KALAS, 0.03, 1.1, [-0.05, 0.17, 0.2]), 0, 0.35, Math.PI / 2), kutu(KALAS, [0.3, 0.04, 0.14], [0.58, 0.17, -0.02], 0.02),
]);
// Köprü olan mavna: güvertesi düz, x boyunca uzatılır
export const mavna = () => tek('mavna', () => [
  yontu(boya('#3f86c8', { cila: 0.6, alt: '#1c3f7c', arasi: [-0.3, 0] }), [kose([1, 0.4, 1.42], [0, -0.17, 0], 0.09)], { h: 0.09 }),
  ...Array.from({ length: 5 }, (_, i) => kutu(boya(i % 2 ? '#ffd98f' : '#f6c777', { alt: '#c98a4a', arasi: [-0.06, 0.04] }), [0.185, 0.08, 1.24], [-0.4 + i * 0.2, 0.02, 0], 0.02)),
  ...[-1, 1].map((s) => kutu(boya('#ff6a4d', { cila: 0.6, alt: '#a8323f', arasi: [-0.08, 0.08] }), [1, 0.16, 0.09], [0, 0.07, s * 0.67], 0.03)),
  ...[-1, 1].flatMap((s) => [-0.25, 0.25].map((x) => dondur(halka(boya('#463a58', { cila: 0.5 }), 0.13, 0.055, [x, -0.08, s * 0.74]), 0))),
]);
export const samandira = () => tek('samandiraSusu', () => [
  yontu(boya('#ff5a45', { cila: 0.9, alt: '#a3263c', arasi: [-0.2, 0.3] }), [top(0.32, [0, 0, 0], [1, 0.8, 1]), cubuk([0, 0.1, 0], [0, 0.52, 0], 0.2, 0.09)], { k: 0.06, h: 0.07 }),
  dondur(halka(boya('#ffffff', { cila: 0.7 }), 0.2, 0.05, [0, 0.27, 0]), Math.PI / 2), kure(boya('#ffe98a', { isik: 1 }), 0.09, [0, 0.66, 0]),
]);
// Batık gemi: kırık gövde, eğik direk, yırtık yelken
export const batik = () => tek('batik', () => [
  yontu(boya('#a8653a', { alt: '#4a2a38', arasi: [-0.4, 0.6] }), [
    cubuk([-1, -0.1, 0], [0.7, 0.12, 0], 0.62, 0.55), cubuk([0.7, 0.12, 0], [1.6, 0.62, 0], 0.5, 0.1), eksi(kose([4, 1.4, 2], [0, 1.05, 0], 0.02, [0, 0, 0.22])), eksi(cubuk([-1.2, 0.2, 0], [0.9, 0.42, 0], 0.46, 0.4)), eksi(top(0.3, [-0.3, 0, 0.55])),
  ], { k: 0.06, h: 0.1 }),
  ...[-0.8, -0.35, 0.1, 0.55].map((x, i) => yontu(KALAS, kivrim([[x, 0, -0.5], [x, 0.5 + i * 0.1, -0.62], [x + 0.03, 0.8 + i * 0.1, -0.5]], 0.06, 0.045), { h: 0.07 })),
  yontu(boya('#c98f5c', { alt: '#6f4234', arasi: [0, 2] }), [cubuk([-0.55, 0, -0.25], [-0.95, 1.9, -0.4], 0.09, 0.06), cubuk([-1.45, 1.25, -0.4], [-0.3, 1.5, -0.35], 0.055)], { h: 0.075 }),
  yontu(boya('#fff0d8', { alt: '#d8a890', arasi: [0.5, 1.5] }), [kose([0.86, 0.75, 0.05], [-0.8, 1, -0.33], 0.02, [0.06, 0.05, 0.2]), eksi(top(0.17, [-0.95, 0.8, -0.33])), eksi(top(0.2, [-0.38, 0.62, -0.33]))], { k: 0.02, h: 0.06 }),
  ...[[1.05, 0.62, 0.32], [0.35, 0.36, 0.52]].map((k) => kure(boya('#ff8fae', { cila: 0.5 }), 0.1, k)),
]);

// ---- Karadakiler
// Deniz feneri: kırmızı beyaz kule, dönen ışık
export function denizFeneri() {
  const kule = kaynak('denizFeneri', () => [
    yontu(boya('#e6d3b6', { alt: '#8d7f93', arasi: [0, 0.4] }), [cubuk([0, 0.05, 0], [0, 0.22, 0], 1.1, 0.98)], { h: 0.13 }),
    ...[0, 1, 2, 3, 4].map((i) => silindir(boya(i % 2 ? '#fff6e6' : '#ff5a45', { cila: 0.5, alt: i % 2 ? '#d9b8b0' : '#b8303f', arasi: [-0.3, 0.3] }), 0.82 - i * 0.075, 0.56, [0, 0.55 + i * 0.55, 0], 0.82 - (i + 1) * 0.075)),
    silindir(boya('#fff6e6', { cila: 0.5 }), 0.62, 0.12, [0, 3.08, 0], 0.66), silindir(boya('#ffe98a', { isik: 0.9 }), 0.34, 0.5, [0, 3.38, 0]),
    ...Array.from({ length: 8 }, (_, i) => kapsul(boya('#3f3560'), 0.03, 0.34, [Math.sin(i * 0.785) * 0.57, 3.28, Math.cos(i * 0.785) * 0.57])),
    dondur(halka(boya('#3f3560'), 0.57, 0.03, [0, 3.46, 0]), Math.PI / 2), koni(boya('#ff5a45', { cila: 0.5, alt: '#a3263c', arasi: [-0.3, 0.3] }), 0.52, 0.5, [0, 3.88, 0]), kure(PIRINC, 0.09, [0, 4.16, 0]),
    kutu(KOYU, [0.4, 0.62, 0.12], [0, 0.56, 0.8], 0.1), kure(PIRINC, 0.04, [0.12, 0.55, 0.88]),
    ...[[1.4, 0.2], [2.45, -0.15]].map(([y, x]) => kutu(boya('#5fb0e6', { isik: 0.4, cila: 1 }), [0.22, 0.3, 0.1], [x, y, 0.72 - y * 0.075], 0.08)),
  ]);
  const isik = grup(hale('#fff0a0', 2.2, [0, 0, 0]));
  isik.position.set(0, 3.4, 0.3);
  const demet = hale('#fff2b0', 1, [0, 0, 1.9], -Math.PI / 2);
  demet.scale.set(1.1, 4.4, 1);
  const kol = grup(demet);
  kol.position.y = 3.38;
  return { nesne: grup(kule, isik, kol), guncelle(d, dt, t) { kol.rotation.y = t * 0.9; isik.scale.setScalar(1 + Math.sin(t * 3) * 0.08); } };
}
export const tezgah = () => tek('tezgah', () => [
  yontu(KALAS, [kose([1.2, 0.1, 0.62], [0, 0.46, 0.1], 0.03), ...[-0.52, 0.52].flatMap((x) => [cubuk([x, 0, 0.32], [x, 0.44, 0.32], 0.05), cubuk([x, 0, -0.24], [x, 1.2, -0.24], 0.05)])], { k: 0.02, h: 0.07 }),
  ...Array.from({ length: 6 }, (_, i) => dondur(kutu(boya(i % 2 ? '#fff6e6' : '#ff6a4d', { cila: 0.3 }), [0.215, 0.06, 0.95], [-0.54 + i * 0.216, 1.16, 0.08], 0.025), 0.35)),
  balik(-0.3, 0.6, 0.18, 0.4, '#5fa8e0'), balik(0.05, 0.6, 0.12, 0.2, '#ff8f6a'), balik(0.38, 0.6, 0.2, 0.5, '#ffc24a'),
]);
export function bayrak() {
  const direk = kaynak('bayrak', () => [yontu(KALAS, [cubuk([0, 0, 0], [0, 1.9, 0], 0.07, 0.05), cubuk([0, 0.02, 0], [0, 0.12, 0], 0.24, 0.17)], { h: 0.07 }), kure(PIRINC, 0.09, [0, 1.97, 0])]);
  const bez = grup(kaynak('bayrak.bez', () => [kutu(boya('#2f4f9f', { cila: 0.3 }), [0.86, 0.54, 0.05], [0.46, 0, 0], 0.02), dondur(halka(boya('#ffffff', { isik: 0.2 }), 0.1, 0.03, [0.44, 0.11, 0.035]), 0), kapsul(boya('#ffffff', { isik: 0.2 }), 0.03, 0.24, [0.44, -0.08, 0.035]), halka(boya('#ffffff', { isik: 0.2 }), 0.15, 0.03, [0.44, -0.06, 0.035], -Math.PI)]));
  bez.position.y = 1.6;
  return { nesne: grup(direk, bez), guncelle(d, dt, t) { bez.rotation.y = Math.sin(t * 2.2) * 0.3; bez.rotation.z = Math.sin(t * 3.1) * 0.05; } };
}
// Kampana: patlama değince sallanır ve suları döndürür
export function kampana() {
  const ayak = kaynak('kampana', () => [
    yontu(KALAS, [...[-0.3, 0.3].map((x) => cubuk([x, 0, 0], [x * 0.9, 1.05, 0], 0.075, 0.06)), cubuk([-0.38, 1.05, 0], [0.38, 1.05, 0], 0.07)], { k: 0.03, h: 0.065 }),
    dondur(halka(boya('#55c5e8', { isik: 0.4 }), 0.34, 0.045, [0, 0.03, 0]), Math.PI / 2),
  ]);
  const can = grup(kaynak('kampana.can', () => [
    yontu(PIRINC, [cubuk([0, -0.12, 0], [0, -0.34, 0], 0.13, 0.2), cubuk([0, -0.4, 0], [0, -0.42, 0], 0.25), eksi(cubuk([0, -0.46, 0], [0, -0.6, 0], 0.17))], { k: 0.05, h: 0.045 }), kure(KOYU, 0.07, [0, -0.5, 0]),
  ]));
  can.position.y = 1.02;
  let guc = 0;
  return { nesne: grup(ayak, can), cal() { guc = 1; }, guncelle(d, dt, t) { guc = Math.max(0, guc - dt * 0.35); can.rotation.z = Math.sin(t * 11) * guc * 0.9 + Math.sin(t * 1.4) * 0.04; } };
}

// Sazlık: uçları kahverengi kamışlar
export const saz = () => tek('saz', () => [
  yontu(boya('#c6dc5a', { isik: 0.1, alt: '#4a9a58', arasi: [0, 0.6] }), Array.from({ length: 6 }, (_, i) => {
    const a = i * 1.2566 + 0.3, r = i < 5 ? 0.19 : 0;
    return cubuk([Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * r * 1.5, 0.5 + (i % 3) * 0.09, Math.sin(a) * r * 1.5], 0.075, 0.05);
  }), { k: 0.03, h: 0.062 }),
  ...[0, 2, 4].map((i) => { const a = i * 1.2566 + 0.7; return kapsul(boya('#b06a3c', { alt: '#6a3530', arasi: [-0.1, 0.1] }), 0.055, 0.12, [Math.cos(a) * 0.22, 0.6 + i * 0.03, Math.sin(a) * 0.22]); }),
], true);

// Yüzen bombanın can simidi
export const simit = () => tek('simit', () => [
  dondur(halka(boya('#ff5a45', { cila: 0.8 }), 0.4, 0.1, [0, 0.14, 0]), Math.PI / 2),
  ...[0, 1, 2, 3].map((i) => dondur(kutu(boya('#ffffff', { cila: 0.6 }), [0.24, 0.22, 0.14], [Math.sin(i * 1.571) * 0.4, 0.14, Math.cos(i * 1.571) * 0.4], 0.04), 0, i * 1.571 + 1.571)),
]);
