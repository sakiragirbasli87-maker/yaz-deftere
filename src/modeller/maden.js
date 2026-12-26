// Maden Köyü'nün rayları, vagonları, eşyaları ve büyük süsleri
import { boya, dondur, duz, grup, hale, halka, kabaCiz, kapsul, kaynak, kure, kutu, silindir, yontu } from './sekiller.js';
import { cubuk, eksi, kivrim, kose, top } from './yontma.js';

const tek = (ad, uret, kaba = false) => ({ nesne: grup(kaynak(ad, kaba ? () => kabaCiz(uret) : uret)) });
const AHSAP = boya('#b8703f', { alt: '#5a3040', arasi: [0, 1.2] });
const DEMIR = boya('#7f7fa8', { cila: 1, alt: '#3a3560', arasi: [0, 1] });
const KOYU = boya('#33203f', { cila: 0.5 });
const PIRINC = boya('#ffc24a', { cila: 1, isik: 0.12 });
const KAYA = boya('#e3a070', { alt: '#7f4250', arasi: [0, 0.9] });
const FENER = boya('#ffe07a', { isik: 1 });
const kristal = (renk, koyu, liste) => yontu(boya(renk, { cila: 1, isik: 0.35, alt: koyu, arasi: [0, 0.9] }), liste.map(([x, z, boy, r, ex = 0, ez = 0]) => cubuk([x, 0, z], [x + ex, boy, z + ez], r, r * 0.12)), { k: 0.015, h: 0.07 });

// ---- Raylar: ekseni x boyunca, boyu 0.5. Çok sayıda olduğu için en yalın kutulardan
export const RAY_PARCASI = 0.5;
export const rayParca = () => tek('rayParca', () => [
  duz(boya('#7a4450', { alt: '#4a2638', arasi: [-0.04, 0.04] }), [0.17, 0.07, 1.06], [0, 0.035, 0]),
  ...[-0.31, 0.31].map((z) => duz(boya('#f1e6f7', { cila: 1, alt: '#9a88b4', arasi: [-0.05, 0.03] }), [0.54, 0.08, 0.08], [0, 0.1, z])),
]);
// Uçurumun üstündeki rayı taşıyan ayak
export const rayAyagi = () => tek('rayAyagi', () => [
  duz(boya('#8f5038', { alt: '#5a3040', arasi: [-0.1, 0.1] }), [1.1, 0.15, 0.16], [0, -0.07, 0.31]), duz(boya('#8f5038', { alt: '#5a3040', arasi: [-0.1, 0.1] }), [1.1, 0.15, 0.16], [0, -0.07, -0.31]),
  duz(AHSAP, [0.16, 0.14, 1.1], [0, -0.2, 0]),
  ...[-1, 1].map((s) => dondur(duz(boya('#a8653f', { alt: '#4a2638', arasi: [-1.6, 1.2] }), [0.15, 3.2, 0.15], [0, -1.8, s * 0.55]), s * -0.12)),
  ...[-0.9, -2].map((y, i) => dondur(duz(boya('#8f5038'), [0.09, 1.3 + i * 0.2, 0.09], [0, y, 0]), i ? 1 : -1)),
]);
// Yaklaşan vagonu haber veren kor rengi travers
export const rayIsigi = () => ({ nesne: grup(kaynak('rayIsigi', () => [duz(boya('#ff5a2c', { isik: 1 }), [0.2, 0.05, 1.1], [0, 0.085, 0])], undefined, 0)) });

// Kömür vagonu: önü +x yönünde. Bomba tepesine oturur
export const vagon = () => {
  const govde = kaynak('vagon', () => [
    yontu(boya('#ff8a4a', { cila: 0.8, alt: '#8a2f4a', arasi: [0.2, 0.75] }), [kose([1.02, 0.42, 0.72], [0, 0.44, 0], 0.09), kose([1.16, 0.12, 0.84], [0, 0.63, 0], 0.05), eksi(kose([0.92, 0.4, 0.6], [0, 0.76, 0], 0.06))], { k: 0.04, h: 0.075 }),
    ...[-0.3, 0.3].map((x) => kutu(DEMIR, [0.09, 0.44, 0.78], [x, 0.43, 0], 0.025)),
    kutu(KOYU, [1.1, 0.1, 0.42], [0, 0.22, 0], 0.03),
    ...[-0.32, 0.32].flatMap((x) => [-0.33, 0.33].flatMap((z) => [
      dondur(silindir(boya('#4a3f68', { cila: 0.8 }), 0.18, 0.09, [x, 0.2, z]), Math.PI / 2), dondur(silindir(PIRINC, 0.07, 0.03, [x, 0.2, z + Math.sign(z) * 0.055]), Math.PI / 2),
    ])),
    ...[[-0.28, 0.12], [0.02, -0.12], [0.28, 0.1], [0.05, 0.14], [-0.22, -0.14], [0.3, -0.13]].map(([x, z], i) => yontu(boya(i % 2 ? '#463762' : '#5c4c80', { cila: 0.8 }), [kose([0.28, 0.22, 0.26], [x, 0.62 + (i % 3) * 0.02, z], 0.07, [i, i * 2, 0.3])], { h: 0.08 })),
    kutu(KOYU, [0.1, 0.2, 0.2], [0.56, 0.5, 0], 0.04), dondur(silindir(PIRINC, 0.12, 0.08, [0.63, 0.5, 0], 0.14), 0, 0, Math.PI / 2), kure(FENER, 0.1, [0.66, 0.5, 0], [0.6, 1, 1]),
  ]);
  const isik = hale('#ffcf6a', 1.5, [0.95, 0.35, 0]);
  return { nesne: grup(govde, isik) };
};

// ---- Kırılanlar
export const moloz = () => tek('moloz', () => [
  yontu(KAYA, [kose([0.6, 0.5, 0.5], [-0.12, 0.2, -0.06], 0.13, [0.15, 0.3, 0.1]), kose([0.42, 0.38, 0.4], [0.27, 0.16, 0.1], 0.1, [0, 0.8, 0.15]), kose([0.34, 0.28, 0.32], [-0.22, 0.13, 0.29], 0.08, [0.2, -0.4, 0]), kose([0.36, 0.3, 0.34], [0.06, 0.48, -0.02], 0.09, [0.3, 0.5, -0.2])], { k: 0.022, h: 0.075 }),
  yontu(boya('#ffcf9a', { alt: '#e3a070', arasi: [0.4, 0.6] }), [top(0.12, [-0.2, 0.44, -0.06], [1.3, 0.35, 1])], { h: 0.06 }),
]);
// Cevher: taşın içinden altın damarı ve kristal taşar
export const cevher = () => tek('cevher', () => [
  yontu(boya('#7f74b0', { cila: 0.4, alt: '#3f2f66', arasi: [0, 0.6] }), [kose([0.66, 0.48, 0.58], [0, 0.2, 0], 0.15, [0.1, 0.4, 0.08]), kose([0.34, 0.3, 0.32], [0.24, 0.14, 0.2], 0.09, [0, 0.9, 0.1])], { k: 0.03, h: 0.075 }),
  ...[[-0.18, 0.42, 0.16, 0.12], [0.16, 0.44, -0.02, 0.14], [-0.04, 0.24, 0.32, 0.11], [0.3, 0.28, 0.24, 0.09], [-0.32, 0.2, 0.06, 0.1]].map(([x, y, z, r], i) => yontu(boya('#ffcf3a', { cila: 1, isik: 0.25, alt: '#e0842a', arasi: [y - r, y + r] }), [kose([r * 1.7, r * 1.6, r * 1.6], [x, y, z], r * 0.4, [i, i * 1.7, 0.4])], { h: 0.05 })),
]);

// ---- Yol kenarları: ekseni x boyunca, boyu 1
export const kayaCit = () => tek('kayaCit', () => [
  yontu(boya('#f0bd8c', { alt: '#b0705a', arasi: [0, 0.32] }), [[-0.32, 0.12, 0.4, 0.32], [0.08, 0.16, 0.44, 0.4], [0.42, 0.1, 0.28, 0.26]].map(([x, y, w, h], i) => kose([w, h, 0.32], [x, y, (i % 2) * 0.04], 0.09, [0.1, (i - 1) * 0.4, (i - 1) * 0.12])), { k: 0.025, h: 0.085 }),
], true);
export const kalasCit = () => tek('kalasCit', () => [
  ...[-0.4, -0.2, 0, 0.2, 0.4].map((x, i) => kutu(boya(i % 2 ? '#d08a52' : '#b8703f', { alt: '#6a3540', arasi: [-0.2, 0.2] }), [0.18, 0.36 + (i % 3) * 0.05, 0.08], [x, 0.17, 0], 0.025)),
  kutu(boya('#8f5038'), [1.02, 0.08, 0.06], [0, 0.22, 0.06], 0.02),
], true);
// Tahta köprünün kenarı: altında çapraz payanda görünür
export const payanda = () => tek('payanda', () => [
  kutu(boya('#a8703f', { alt: '#5a3230', arasi: [-0.14, 0.12] }), [1.02, 0.3, 0.1], [0, -0.13, -0.02], 0.03),
  kutu(boya('#e0a868', { alt: '#a8703f', arasi: [-0.06, 0.06] }), [1.02, 0.12, 0.16], [0, 0.07, 0], 0.035),
  duz(boya('#a8653f', { alt: '#4a2638', arasi: [-1.4, 1.2] }), [0.15, 2.8, 0.15], [0, -1.55, 0.02]), ...[-1, 1].map((s) => dondur(duz(boya('#8f5038'), [0.09, 1.1, 0.09], [s * 0.3, -0.62, 0]), 0, 0, s * -0.7)),
], true);

// ---- Büyük süsler
export const madenAgzi = () => tek('madenAgzi', () => [
  yontu(boya('#dc9468', { alt: '#7f4250', arasi: [0, 1.9] }), [top(1.15, [0, 0.35, -0.55], [1.25, 1.15, 0.8]), kose([0.9, 1, 0.7], [-1.05, 0.4, -0.35], 0.22, [0.1, 0.4, 0.1]), kose([0.9, 0.86, 0.7], [1.05, 0.34, -0.35], 0.22, [0, -0.5, -0.1]), kose([0.7, 0.6, 0.6], [0.35, 1.5, -0.55], 0.18, [0.2, 0.3, 0.2]), eksi(kose([1, 1.9, 1.3], [0, 0.2, 0.25], 0.12))], { k: 0.05, h: 0.12, puruz: (x, y, z) => Math.sin(y * 8 + x * 2) * 0.025 }),
  kutu(boya('#2a1636'), [1.04, 1.2, 0.1], [0, 0.6, -0.36], 0.03),
  ...[-0.56, 0.56].map((x) => kutu(AHSAP, [0.2, 1.24, 0.24], [x, 0.62, 0.3], 0.05)), dondur(kutu(boya('#d08a52', { alt: '#8f5038', arasi: [-0.1, 0.1] }), [1.56, 0.24, 0.28], [0, 1.3, 0.3], 0.06), 0, 0, 0.04),
  dondur(silindir(PIRINC, 0.27, 0.07, [0, 1.36, 0.48]), Math.PI / 2 - 0.2), ...[-1, 1].map((s) => dondur(kapsul(KOYU, 0.035, 0.3, [0, 1.36, 0.53]), 0, 0, s * 0.8)),
  ...[-0.27, 0.27].map((z) => duz(boya('#f1e6f7', { cila: 1 }), [0.08, 0.08, 1.1], [z, 0.08, 0.15])), ...[-0.2, 0.15, 0.5].map((z) => duz(boya('#7a4450'), [0.84, 0.07, 0.16], [0, 0.035, z])),
  silindir(KOYU, 0.09, 0.05, [0.62, 1.04, 0.46]), kure(FENER, 0.1, [0.62, 0.95, 0.46], [1, 1.2, 1]),
]);
// Dönen makaralı vinç kulesi
export function vinc() {
  const govde = kaynak('vinc', () => [
    yontu(boya('#c98048', { alt: '#6a3540', arasi: [0, 2.4] }), [...[-1, 1].flatMap((a) => [-1, 1].map((b) => cubuk([a * 0.62, 0, b * 0.5], [a * 0.2, 2.35, b * 0.16], 0.085, 0.065))), ...[0.7, 1.45].flatMap((y) => { const w = 0.62 - y * 0.18, d = 0.5 - y * 0.145; return [-1, 1].flatMap((s) => [cubuk([-w, y, s * d], [w, y, s * d], 0.05), cubuk([s * w, y, -d], [s * w, y, d], 0.05)]); }), cubuk([-0.56, 0.05, 0.47], [0.44, 0.75, 0.38], 0.045), cubuk([0.44, 0.75, 0.38], [-0.34, 1.48, 0.29], 0.045)], { k: 0.02, h: 0.085 }),
    yontu(boya('#8f5ab0', { cila: 0.3, alt: '#4a2f6f', arasi: [2.3, 2.9] }), [cubuk([0, 2.62, 0], [0, 3, 0], 0.52, 0.05)], { h: 0.09 }),
    kapsul(boya('#f4dcae'), 0.025, 1.3, [0, 1.35, 0.1]), yontu(boya('#6b4a7c', { alt: '#33203f', arasi: [0.3, 0.7] }), [cubuk([0, 0.42, 0.1], [0, 0.62, 0.1], 0.2, 0.24), eksi(cubuk([0, 0.6, 0.1], [0, 0.8, 0.1], 0.18))], { h: 0.065 }),
  ]);
  const tekerlek = grup(kaynak('vinc.teker', () => [halka(PIRINC, 0.42, 0.06, [0, 0, 0]), ...[0, 1, 2].map((i) => dondur(kapsul(boya('#8f5038'), 0.035, 0.78, [0, 0, 0]), 0, 0, i * 1.047)), dondur(silindir(KOYU, 0.09, 0.2, [0, 0, 0]), Math.PI / 2)]));
  tekerlek.position.set(0, 2.15, 0.3);
  return { nesne: grup(govde, tekerlek), guncelle(d, dt, t) { tekerlek.rotation.z = Math.sin(t * 0.5) * 5; } };
}
// Dökümhanenin körüklü bacası
export function korukBaca() {
  const govde = kaynak('korukBaca', () => [
    yontu(boya('#c9605a', { cila: 0.3, alt: '#5a2440', arasi: [0, 2.2] }), [cubuk([0, 0.4, 0], [0, 1, 0], 0.72, 0.6), cubuk([0, 1.2, 0], [0, 2.7, 0], 0.36, 0.28), eksi(cubuk([0, 2.8, 0], [0, 3.3, 0], 0.22)), eksi(top(0.36, [0, 0.52, 0.66], [1, 1, 0.7]))], { k: 0.12, h: 0.11, puruz: (x, y, z) => Math.max(0, Math.sin(y * 16)) * 0.012 }),
    ...[[0.2, 0.75], [1.12, 0.6], [2.72, 0.34]].map(([y, r]) => dondur(halka(PIRINC, r, 0.06, [0, y, 0]), Math.PI / 2)),
    kure(boya('#ff8a1c', { isik: 1 }), 0.3, [0, 0.5, 0.48], [1, 0.95, 0.5]), kure(boya('#ffef8a', { isik: 1 }), 0.16, [0, 0.45, 0.6], [1.2, 0.8, 0.4]), ...[-0.14, 0, 0.14].map((x) => kapsul(KOYU, 0.026, 0.46, [x, 0.52, 0.7])),
    yontu(boya('#b8703f', { alt: '#5a3040', arasi: [0, 0.7] }), [0, 1, 2, 3].map((i) => kose([0.12, 0.7 - i * 0.09, 0.56 - i * 0.07], [0.86 + i * 0.13, 0.42, 0], 0.05)), { k: 0.02, h: 0.07 }),
  ]);
  const isik = hale('#ff7a2c', 2, [0, 0.5, 0.9]);
  return { nesne: grup(govde, isik), guncelle(d, dt, t) { isik.scale.setScalar(1.9 + Math.sin(t * 5) * 0.25); }, duman: 2.9 };
}
export const kristalObegi = () => tek('kristalObegi', () => [
  yontu(boya('#7f74b0', { alt: '#3f2f66', arasi: [0, 0.4] }), [top(0.62, [0, 0, 0], [1.1, 0.4, 0.8])], { h: 0.1 }),
  kristal('#ff9af0', '#8a3fc0', [[0, 0, 1.3, 0.24, 0.05, -0.1], [-0.36, 0.08, 0.8, 0.17, -0.22, 0.04], [0.34, 0.12, 0.9, 0.18, 0.24, 0.06], [0.06, 0.34, 0.5, 0.13, 0.02, 0.2], [-0.16, 0.3, 0.42, 0.1, -0.12, 0.16]]),
]);
export const komurYigini = () => tek('komurYigini', () => [
  yontu(boya('#5c4c80', { cila: 0.8, alt: '#2a1d3d', arasi: [0, 0.7] }), [top(0.6, [0, 0, 0], [1.15, 0.75, 0.9]), ...Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, r = 0.62 - i * 0.05; return kose([0.32, 0.26, 0.3], [Math.cos(a) * r, 0.08 + i * 0.042, Math.sin(a) * r * 0.8], 0.06, [i, i * 1.3, 0.4]); })], { k: 0.02, h: 0.09 }),
  yontu(AHSAP, [cubuk([0.25, 0.3, 0.3], [0.85, 0.75, 0.55], 0.04)], { h: 0.06 }), dondur(kutu(DEMIR, [0.3, 0.05, 0.32], [0.16, 0.25, 0.26], 0.02), 0, 0.5, 0.6),
]);

// Yolların dışını dolduran küçük parçalar (cevre.js dekor listesine eklenir)
export const MADEN_DEKORU = {
  sivri: { r: 0.85, uret: (c) => [
    yontu(boya(['#e8a878', '#dc9468', '#c98068'][c], { alt: '#7f4250', arasi: [0, 1.5] }), [cubuk([0, 0, 0], [0.08, 1.5 + c * 0.2, -0.05], 0.55, 0.2), cubuk([0.5, 0, 0.18], [0.56, 0.75, 0.16], 0.32, 0.12), cubuk([-0.48, 0, 0.1], [-0.52, 0.5 + c * 0.15, 0.1], 0.28, 0.12)], { k: 0.07, h: 0.12, puruz: (x, y) => Math.sin(y * 9 + x * 2) * 0.03 }),
  ] },
  tepecik: { r: 0.65, uret: (c) => [
    yontu(KAYA, [kose([0.62, 0.46, 0.5], [0, 0.16, 0], 0.14, [0.2, 0.3 + c, 0.12]), kose([0.36, 0.3, 0.34], [0.4, 0.1, 0.14], 0.1, [0, 0.5, 0.2]), kose([0.26, 0.2, 0.24], [-0.36, 0.07, 0.2], 0.07, [0, 1, 0])], { k: 0.03, h: 0.085 }),
  ] },
  kuruCali: { r: 0.45, uret: (c) => [
    yontu(boya(['#e8c05a', '#d9a04a', '#c8b04a'][c], { alt: '#9a5a40', arasi: [0, 0.45] }), Array.from({ length: 8 }, (_, i) => { const a = i * 0.785 + c; return cubuk([0, 0, 0], [Math.cos(a) * 0.34, 0.3 + (i % 3) * 0.09, Math.sin(a) * 0.34], 0.06, 0.03); }), { k: 0.02, h: 0.06 }),
  ] },
  kristal: { r: 0.5, uret: (c) => [kristal(['#8df0ff', '#ff9af0', '#ffd86a'][c], ['#2f7fc0', '#8a3fc0', '#c0662a'][c], [[0, 0, 0.62, 0.13, 0.03, -0.04], [0.2, 0.08, 0.4, 0.1, 0.12, 0.03], [-0.18, 0.1, 0.34, 0.09, -0.1, 0.05]])] },
  cakil: { r: 0.25, uret: (c) => [[0, 0, 0.13], [0.24, 0.1, 0.09], [-0.18, 0.16, 0.08]].map(([x, z, r], i) => yontu(boya(i === c ? '#8f7fc0' : '#ffcf9a', { alt: '#9a5a50', arasi: [0, 0.14] }), [top(r, [x, r * 0.4, z], [1.2, 0.8, 1])], { h: 0.06 })) },
};
