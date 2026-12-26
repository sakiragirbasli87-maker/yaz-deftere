// Yanardağ Köyü'nün evleri, gayzerleri, eşyaları ve büyük süsleri
import { boya, dondur, duz, grup, hale, halka, kabaCiz, kapsul, kaynak, koni, kure, kutu, silindir, yontu } from './sekiller.js';
import { cubuk, eksi, kivrim, kose, top } from './yontma.js';

const tek = (ad, uret, kaba = false) => ({ nesne: grup(kaynak(ad, kaba ? () => kabaCiz(uret) : uret)) });
const cevre = (adet, f, bas = 0) => Array.from({ length: adet }, (_, i) => f(bas + (i / adet) * Math.PI * 2, i));
const BAZALT = boya('#7a6a92', { cila: 0.4, alt: '#2f2142', arasi: [0, 1] });
const BAZALT_ACIK = boya('#a294b8', { cila: 0.4, alt: '#4a3a62', arasi: [0, 1] });
const KOR = boya('#ff7a1c', { isik: 1 });
const SARI = boya('#ffd04a', { isik: 1 });
const DEMIR = boya('#4a3f60', { cila: 0.9 });
const PIRINC = boya('#ffc24a', { cila: 1, isik: 0.12 });
const MUM = boya('#fff0cf', { cila: 0.5, alt: '#e8a878', arasi: [0, 0.5] });
const ALEV = boya('#ffd23a', { isik: 1 });
const mum = (x, z, r, b, y = 0) => [yontu(MUM, [cubuk([x, y, z], [x, y + b, z], r, r * 0.94), top(r * 0.3, [x + r * 0.9, y + b * 0.7, z], [1, 1.8, 1]), top(r * 0.3, [x - r * 0.6, y + b * 0.8, z + r * 0.7], [1, 2, 1])], { h: Math.max(0.035, r * 0.3) }), kapsul(DEMIR, 0.012, 0.05, [x, y + b + r * 0.9, z]), kure(ALEV, r * 0.42, [x, y + b + r * 0.95 + 0.09, z], [0.8, 1.7, 0.8])];

// Kara taş ev: kalın duvar, alçak kubbe ya da basamaklı çatı. cesit 0-1
export function tasEv(cesit) {
  const govde = kaynak(`tasEv${cesit}`, () => [
    yontu(boya(cesit ? '#8a6a8a' : '#7f7298', { alt: '#33234a', arasi: [0, 1.1] }), [kose([1.75, 1.05, 1.25], [0, 0.5, 0], 0.12), ...Array.from({ length: 14 }, (_, i) => kose([0.36, 0.24, 0.12], [-0.72 + (i % 5) * 0.36 + (Math.floor(i / 5) % 2) * 0.16, 0.14 + Math.floor(i / 5) * 0.3, 0.62], 0.06, [0, 0, (i % 3 - 1) * 0.06]))], { k: 0.025, h: 0.085 }),
    ...(cesit ? [yontu(boya('#c9485a', { cila: 0.4, alt: '#5a1f42', arasi: [1, 1.9] }), [0, 1, 2, 3].map((i) => kose([2.02 - i * 0.44, 0.27, 1.5 - i * 0.33], [0, 1.1 + i * 0.22, 0], 0.09)), { k: 0.03, h: 0.095 }), yontu(PIRINC, [top(0.13, [0, 1.98, 0])], { h: 0.06 })]
      : [yontu(boya('#5a4a80', { cila: 0.6, alt: '#2a1c48', arasi: [1, 1.9] }), [top(0.98, [0, 1.05, 0], [1, 0.8, 0.78]), kose([1.95, 0.18, 1.42], [0, 1.02, 0], 0.08)], { k: 0.04, h: 0.1 }), ...cevre(5, (a) => kapsul(PIRINC, 0.026, 0.05, [Math.sin(a) * 0.55, 1.62, Math.cos(a) * 0.42]))]),
    // İçerideki ocağın ışığı kapıdan ve pencerelerden vurur
    yontu(boya('#5f3f52', { alt: '#2a1636', arasi: [0, 0.7] }), [kose([0.58, 0.78, 0.16], [0, 0.36, 0.64], 0.07)], { h: 0.06 }), yontu(boya('#ff9a3a', { isik: 0.9 }), [kose([0.36, 0.42, 0.1], [0, 0.26, 0.7], 0.05), top(0.18, [0, 0.46, 0.7], [1, 0.9, 0.28])], { k: 0.03, h: 0.055 }),
    ...[-0.13, 0, 0.13].map((x) => kapsul(DEMIR, 0.018, 0.4, [x, 0.36, 0.77])),
    ...[-0.6, 0.6].flatMap((x) => [dondur(silindir(DEMIR, 0.17, 0.08, [x, 0.62, 0.66]), Math.PI / 2), dondur(silindir(boya('#ffc04a', { isik: 1 }), 0.125, 0.09, [x, 0.62, 0.67]), Math.PI / 2), kutu(DEMIR, [0.26, 0.03, 0.03], [x, 0.62, 0.72], 0.01), kutu(DEMIR, [0.03, 0.26, 0.03], [x, 0.62, 0.72], 0.01)]),
    yontu(boya('#6a5a80', { alt: '#33234a', arasi: [1, 2.1] }), [cubuk([0.5, 1, -0.16], [0.5, 1.95, -0.16], 0.19, 0.15), eksi(cubuk([0.5, 1.95, -0.16], [0.5, 2.4, -0.16], 0.09))], { h: 0.07 }), dondur(halka(KOR, 0.14, 0.03, [0.5, 2.06, -0.16]), Math.PI / 2),
  ]);
  return { nesne: grup(govde, hale('#ff8a3a', 1.7, [0, 0.4, 1])) };
}

// Gayzer: ağzı kor dolu delik. Kızarır, fokurdar, fışkırır
export function gayzer() {
  const agiz = kaynak('gayzer', () => [
    yontu(boya('#8a7298', { alt: '#3a2648', arasi: [0, 0.22] }), [...cevre(9, (a, i) => kose([0.3, 0.16 + (i % 3) * 0.04, 0.22], [Math.sin(a) * 0.52, 0.03, Math.cos(a) * 0.52], 0.07, [0, a, 0.1])), eksi(top(0.4, [0, 0.12, 0], [1, 0.7, 1]))], { k: 0.04, h: 0.06 }),
    silindir(boya('#3a1a30'), 0.42, 0.02, [0, 0.015, 0]),
  ]);
  const kor = grup(kaynak('gayzer.kor', () => [silindir(boya('#ff6a1c', { isik: 1 }), 0.38, 0.02, [0, 0.03, 0]), silindir(SARI, 0.22, 0.022, [0, 0.036, 0])]));
  const sutun = grup(kaynak('gayzer.sutun', () => [
    yontu(boya('#ff6a1c', { isik: 1, alt: '#ffcf3a', arasi: [0, 2] }), [cubuk([0, 0, 0], [0, 1.7, 0], 0.3, 0.42), ...cevre(6, (a, i) => kivrim([[Math.sin(a) * 0.25, 1.2, Math.cos(a) * 0.25], [Math.sin(a) * 0.55, 2 + (i % 2) * 0.2, Math.cos(a) * 0.55], [Math.sin(a) * 0.95, 1.45, Math.cos(a) * 0.95]], 0.17, 0.09)).flat()], { k: 0.1, h: 0.1 }),
    yontu(boya('#fff0a0', { isik: 1 }), [cubuk([0, 0, 0.14], [0, 1.5, 0.2], 0.16, 0.2), top(0.24, [0, 1.95, 0.1])], { k: 0.08, h: 0.09 }),
  ], undefined, 0));
  const isik = hale('#ff7a2c', 2.2, [0, 0.12, 0], -Math.PI / 2);
  return {
    nesne: grup(agiz, kor, sutun, isik),
    guncelle({ durum, oran }, dt, t) {
      const uyari = durum === 'uyari', fiskir = durum === 'fiskir';
      kor.scale.setScalar(uyari ? 0.75 + oran * 0.35 + Math.sin(t * 24) * 0.06 : fiskir ? 1.1 : 0.55 + Math.sin(t * 2) * 0.05);
      kor.scale.y = 1;
      sutun.visible = fiskir;
      if (fiskir) { const b = Math.min(1, oran * 6) * (1 - Math.max(0, oran - 0.6) * 2); sutun.scale.set(0.75 + b * 0.3, Math.max(0.05, b * 1.15), 0.75 + b * 0.3); sutun.rotation.y = t * 9; }
      isik.visible = uyari || fiskir;
    },
  };
}

// Anahtarla açılan mühürlü kapı: üstünde Fitilhan'ın mum mührü
export const gecitMuhur = () => {
  const ayak = kaynak('gecitMuhur.ayak', () => [-1, 1].flatMap((y) => [yontu(BAZALT_ACIK, [kose([0.36, 1.35, 0.42], [y * 0.86, 0.62, 0], 0.09), kose([0.46, 0.2, 0.52], [y * 0.86, 1.32, 0], 0.07)], { k: 0.03, h: 0.075 }), ...mum(y * 0.86, 0, 0.1, 0.16, 1.45)]));
  const kanat = grup(kaynak('gecitMuhur.kanat', () => [
    yontu(boya('#a8344a', { cila: 0.4, alt: '#4a1636', arasi: [0, 1.1] }), [-0.36, 0.36].map((x) => kose([0.7, 1.14, 0.2], [x, 0.56, 0], 0.07)), { k: 0.01, h: 0.075 }),
    ...[0.24, 0.9].map((y) => kutu(PIRINC, [1.4, 0.09, 0.06], [0, y, 0.12], 0.02)),
    yontu(boya('#ff4a3a', { cila: 0.9, alt: '#a01f3a', arasi: [0.3, 0.85] }), [cubuk([0, 0.57, 0.14], [0, 0.57, 0.18], 0.27), ...cevre(9, (a, i) => top(0.09 + (i % 2) * 0.025, [Math.sin(a) * 0.27, 0.57 + Math.cos(a) * 0.27, 0.15], [1, 1, 0.6])), cubuk([0.12, 0.38, 0.16], [0.13, 0.16, 0.15], 0.06, 0.05)], { k: 0.05, h: 0.05 }),
    yontu(PIRINC, [cubuk([0, 0.42, 0.22], [0, 0.62, 0.22], 0.05), top(0.09, [0, 0.72, 0.22], [0.8, 1.3, 0.7])], { k: 0.02, h: 0.04 }),
  ]));
  return { nesne: grup(ayak, kanat), kanat };
};

// ---- Kırılanlar
export const bazalt = () => tek('bazalt', () => [
  yontu(boya('#6f5f8a', { cila: 0.5, alt: '#2a1a3c', arasi: [0, 0.7] }), [kose([0.62, 0.54, 0.54], [-0.1, 0.22, -0.04], 0.12, [0.12, 0.3, 0.1]), kose([0.42, 0.4, 0.42], [0.28, 0.17, 0.12], 0.1, [0, 0.8, 0.12]), kose([0.34, 0.3, 0.34], [0.02, 0.53, -0.02], 0.09, [0.3, 0.5, -0.2])], { k: 0.022, h: 0.075 }),
  // Soğumuş kabuğun çatlaklarından sızan kor
  ...[[[-0.34, 0.12, 0.2], [-0.2, 0.26, 0.26], [-0.22, 0.42, 0.24]], [[-0.2, 0.26, 0.26], [0, 0.2, 0.28], [0.06, 0.06, 0.3]], [[0.3, 0.1, 0.34], [0.36, 0.24, 0.32]], [[-0.04, 0.5, 0.15], [0.06, 0.64, 0.13]]].map((k) => yontu(KOR, kivrim(k, 0.035, 0.025), { h: 0.032 })),
]);
export const kup = () => tek('kup', () => [
  yontu(boya('#e2774a', { cila: 0.8, alt: '#7a2a42', arasi: [0, 0.75] }), [top(0.36, [0, 0.35, 0], [1, 0.95, 1]), cubuk([0, 0.62, 0], [0, 0.76, 0], 0.18, 0.22), eksi(cubuk([0, 0.74, 0], [0, 1, 0], 0.15)), ...[-1, 1].flatMap((y) => kivrim([[y * 0.2, 0.7, 0], [y * 0.4, 0.66, 0], [y * 0.36, 0.42, 0]], 0.045))], { k: 0.04, h: 0.055 }),
  dondur(halka(boya('#ffe0a0'), 0.355, 0.03, [0, 0.42, 0]), Math.PI / 2), dondur(halka(boya('#3fa8b0', { cila: 0.6 }), 0.36, 0.024, [0, 0.33, 0]), Math.PI / 2), dondur(halka(boya('#ffe0a0'), 0.21, 0.03, [0, 0.79, 0]), Math.PI / 2),
]);

// ---- Yol kenarları: ekseni x boyunca, boyu 1
export const bazaltCit = () => tek('bazaltCit', () => [
  yontu(BAZALT_ACIK, [[-0.38, 0.3], [-0.13, 0.42], [0.12, 0.34], [0.37, 0.46]].map(([x, b], i) => kose([0.25, b, 0.28], [x, b / 2 - 0.04, (i % 2) * 0.05 - 0.02], 0.055, [0, i * 0.5, 0])), { k: 0.012, h: 0.075 }),
], true);
export const korCit = () => tek('korCit', () => [
  yontu(boya('#5f4a78', { cila: 0.4, alt: '#2a1a3c', arasi: [0, 0.35] }), [[-0.3, 0.12, 0.42, 0.3], [0.12, 0.15, 0.42, 0.36], [0.42, 0.09, 0.26, 0.24]].map(([x, y, w, h], i) => kose([w, h, 0.32], [x, y, (i % 2) * 0.04], 0.08, [0.1, (i - 1) * 0.4, (i - 1) * 0.12])), { k: 0.02, h: 0.08 }),
  yontu(KOR, kivrim([[-0.4, 0.1, 0.17], [-0.1, 0.17, 0.19], [0.2, 0.08, 0.19]], 0.03), { h: 0.035 }),
], true);
export const zincirCit = () => tek('zincirCit', () => [
  ...[-0.46, 0.46].map((x) => yontu(DEMIR, [cubuk([x, 0, 0], [x, 0.44, 0], 0.075, 0.06), top(0.09, [x, 0.5, 0])], { h: 0.05 })),
  ...Array.from({ length: 6 }, (_, i) => { const u = (i + 0.5) / 6 - 0.5; return dondur(halka(PIRINC, 0.062, 0.02, [u * 0.86, 0.26 + u * u * 0.56, 0]), i % 2 ? Math.PI / 2 : 0); }),
], true);
export const demirKorkuluk = () => tek('demirKorkuluk', () => [
  duz(boya('#6a5a80', { alt: '#2a1a3c', arasi: [-0.14, 0.12] }), [1.02, 0.28, 0.12], [0, -0.12, 0]), kutu(DEMIR, [1.02, 0.07, 0.09], [0, 0.34, 0], 0.02), ...[-0.33, 0, 0.33].map((x) => duz(DEMIR, [0.05, 0.34, 0.05], [x, 0.17, 0])),
  duz(boya('#4a3a62', { alt: '#7a1f1c', arasi: [-1.4, 1.2] }), [0.18, 2.8, 0.18], [0, -1.55, 0]),
], true);

// ---- Büyük süsler
export const nal = () => tek('nal', () => [ // Demircinin örsü
  yontu(boya('#8f5a48', { alt: '#4a2638', arasi: [0, 0.4] }), [cubuk([0, 0, 0], [0, 0.34, 0], 0.36, 0.32)], { h: 0.07 }),
  yontu(boya('#8a80b0', { cila: 1, alt: '#3a2f5c', arasi: [0.4, 0.9] }), [kose([0.42, 0.18, 0.34], [0, 0.48, 0], 0.05), kose([0.28, 0.2, 0.24], [0, 0.6, 0], 0.05), kose([0.7, 0.18, 0.36], [0.04, 0.76, 0], 0.05), cubuk([-0.3, 0.77, 0], [-0.62, 0.79, 0], 0.13, 0.03)], { k: 0.03, h: 0.055 }),
  dondur(kapsul(boya('#c98a5a'), 0.035, 0.5, [0.2, 0.98, 0.05]), 0, 0, 1), kutu(DEMIR, [0.2, 0.16, 0.3], [-0.02, 0.92, 0.05], 0.04), yontu(KOR, [cubuk([0.12, 0.87, -0.08], [0.42, 0.87, -0.06], 0.04)], { h: 0.04 }),
]);
export function firin() {
  const isik = hale('#ff7a2c', 2.1, [0, 0.5, 1]);
  return { nesne: grup(kaynak('firin', () => [
    yontu(boya('#c9605a', { alt: '#4a1f3a', arasi: [0, 1.6] }), [top(0.98, [0, 0.5, 0], [1, 1, 0.9]), kose([2, 0.3, 1.7], [0, 0.08, 0], 0.1), eksi(top(0.42, [0, 0.5, 0.82], [1, 1, 0.8]))], { k: 0.06, h: 0.1, puruz: (x, y) => Math.max(0, Math.sin(y * 18)) * 0.015 }),
    kure(KOR, 0.38, [0, 0.46, 0.56], [1, 0.95, 0.5]), kure(SARI, 0.2, [0, 0.4, 0.7], [1.2, 0.8, 0.4]), ...cevre(7, (a, i) => (i < 5 ? kutu(BAZALT_ACIK, [0.2, 0.18, 0.2], [Math.cos((i / 4) * Math.PI) * 0.46, 0.42 + Math.sin((i / 4) * Math.PI) * 0.46, 0.78], 0.05) : kure(KOR, 0.01, [0, 0, 0]))),
    yontu(boya('#8f4a58', { alt: '#4a1f3a', arasi: [1.3, 2.3] }), [cubuk([0, 1.3, -0.2], [0, 2.1, -0.2], 0.28, 0.22), eksi(cubuk([0, 2.1, -0.2], [0, 2.7, -0.2], 0.14))], { h: 0.08 }),
    ...[[-0.8, 0.95], [0.85, 0.9]].map(([x, z]) => yontu(boya('#e2774a', { cila: 0.8, alt: '#7a2a42', arasi: [0, 0.5] }), [top(0.2, [x, 0.2, z]), cubuk([x, 0.36, z], [x, 0.44, z], 0.1, 0.13)], { k: 0.03, h: 0.055 })),
  ]), isik), guncelle(d, dt, t) { isik.scale.setScalar(2 + Math.sin(t * 6) * 0.25); }, duman: 2.4 };
}
// Mum tüccarının tezgâhı: iplere dizilmiş mumlar
export const mumTezgahi = () => tek('mumTezgahi', () => [
  kutu(boya('#8f5a48', { alt: '#4a2638', arasi: [-0.3, 0.3] }), [1.5, 0.5, 0.6], [0, 0.25, 0], 0.05), kutu(boya('#d08a5a'), [1.66, 0.09, 0.72], [0, 0.54, 0], 0.03), ...[-0.72, 0.72].map((x) => kutu(boya('#8f5a48'), [0.09, 1.55, 0.09], [x, 0.78, -0.28], 0.02)),
  ...Array.from({ length: 6 }, (_, i) => dondur(kutu(boya(i % 2 ? '#fff0cf' : '#c9485a'), [0.3, 0.07, 0.9], [-0.72 + i * 0.29, 1.58, 0.02], 0.025), 0.32)),
  ...[-0.5, -0.25, 0, 0.25, 0.5].map((x, i) => yontu(boya(['#ffe0a0', '#ff8a7a', '#fff0cf', '#9ad8d0', '#ffc24a'][i], { cila: 0.5 }), [cubuk([x, 1.02, -0.2], [x, 1.34, -0.2], 0.055, 0.03)], { h: 0.045 })),
  ...[[-0.5, 0.1, 0.09, 0.2], [-0.24, 0.02, 0.07, 0.3], [0.02, 0.12, 0.1, 0.14], [0.52, 0.06, 0.08, 0.26]].flatMap(([x, z, r, b]) => mum(x, z, r, b, 0.6)), yontu(boya('#c9485a', { alt: '#7a1f42', arasi: [0.58, 0.8] }), [kose([0.24, 0.14, 0.2], [0.28, 0.65, 0.08], 0.03)], { h: 0.05 }),
]);
// Kale avlusunun mumlu sütunu
export function sutun() {
  const isik = hale('#ffb04a', 2, [0, 2.45, 0.2]);
  return { nesne: grup(kaynak('sutun', () => [
    yontu(BAZALT_ACIK, [kose([0.8, 0.28, 0.8], [0, 0.1, 0], 0.07), cubuk([0, 0.2, 0], [0, 1.7, 0], 0.27, 0.23), kose([0.68, 0.22, 0.68], [0, 1.78, 0], 0.07), ...cevre(8, (a) => eksi(cubuk([Math.sin(a) * 0.29, 0.35, Math.cos(a) * 0.29], [Math.sin(a) * 0.25, 1.6, Math.cos(a) * 0.25], 0.045)))], { k: 0.03, h: 0.07 }),
    ...[0.42, 1.5].map((y) => dondur(halka(PIRINC, 0.27, 0.045, [0, y, 0]), Math.PI / 2)), kutu(boya('#c9344a', { alt: '#6a1636', arasi: [-0.3, 0.3] }), [0.32, 0.62, 0.05], [0, 1.04, 0.28], 0.02), kure(PIRINC, 0.07, [0, 1.08, 0.31], [0.8, 1.3, 0.5]),
    ...mum(0, 0, 0.18, 0.3, 1.9),
  ]), isik), guncelle(d, dt, t) { isik.scale.setScalar(1.9 + Math.sin(t * 7 + 1) * 0.18); } };
}
export function lavCatlagi() {
  const isik = hale('#ff5a1c', 1.6, [0, 0.06, 0], -Math.PI / 2);
  return { nesne: grup(kaynak('lavCatlagi', () => kabaCiz(() => [
    yontu(BAZALT, cevre(9, (a, i) => kose([0.3, 0.18 + (i % 3) * 0.07, 0.26], [Math.sin(a) * 0.62, 0.05, Math.cos(a) * 0.4], 0.07, [0, a, 0.12])), { k: 0.03, h: 0.08 }),
    kure(boya('#ff6a1c', { isik: 1 }), 0.55, [0, 0.03, 0], [1, 0.05, 0.62]), kure(boya('#ffc83a', { isik: 1 }), 0.32, [0.06, 0.05, 0.02], [1, 0.06, 0.6]), kure(boya('#ffef9a', { isik: 1 }), 0.07, [-0.2, 0.08, 0.08]), kure(boya('#ffef9a', { isik: 1 }), 0.05, [0.24, 0.08, -0.06]),
  ])), isik), guncelle(d, dt, t) { isik.scale.setScalar(1.5 + Math.sin(t * 2.6 + isik.id) * 0.2); } };
}
export const bacaKaya = () => ({ ...tek('bacaKaya', () => [
  yontu(boya('#6f5f8a', { cila: 0.3, alt: '#2a1a3c', arasi: [0, 1.2] }), [cubuk([0, 0, 0], [0.06, 1.05, 0], 0.6, 0.3), cubuk([0.45, 0, 0.2], [0.42, 0.42, 0.16], 0.28, 0.16), cubuk([-0.42, 0, 0.1], [-0.4, 0.32, 0.1], 0.26, 0.15), eksi(top(0.22, [0.06, 1.25, 0], [1, 1.1, 1]))], { k: 0.08, h: 0.09, puruz: (x, y) => Math.sin(y * 10 + x * 3) * 0.025 }),
  silindir(KOR, 0.2, 0.05, [0.06, 1.14, 0]), yontu(KOR, kivrim([[0.2, 1.2, 0.2], [0.3, 0.8, 0.36], [0.26, 0.4, 0.5]], 0.06, 0.05), { h: 0.05 }),
], true), duman: 1.5 });
export const mumOcagi = () => tek('mumOcagi', () => [[0, 0, 0.16, 0.3], [0.27, 0.12, 0.11, 0.16], [-0.22, 0.16, 0.1, 0.22], [0.05, 0.28, 0.08, 0.08]].flatMap(([x, z, r, b]) => mum(x, z, r, b)).concat(yontu(MUM, [top(0.42, [0.02, 0, 0.1], [1.1, 0.14, 0.9])], { h: 0.06 })), true);

// Yolların dışını dolduran küçük parçalar (cevre.js dekor listesine eklenir)
export const YANARDAG_DEKORU = {
  bazaltObek: { r: 0.8, uret: (c) => [yontu(boya(['#7f6f9a', '#6f5f8a', '#8a6a8a'][c], { cila: 0.5, alt: '#2a1a3c', arasi: [0, 1.3] }), [[0, 0, 1.15], [0.36, 0.06, 0.8], [-0.34, 0.1, 0.9], [0.14, 0.34, 0.55], [-0.2, -0.3, 0.7], [0.3, -0.28, 0.5]].map(([x, z, b], i) => kose([0.36, b, 0.36], [x, b / 2 - 0.08, z], 0.06, [0.04 * (i % 3 - 1), i * 0.5 + c, 0.03])), { k: 0.012, h: 0.09 })] },
  kuruAgac: { r: 0.6, uret: (c) => [yontu(boya('#5f4560', { alt: '#2a1636', arasi: [0, 1.4] }), [...kivrim([[0, 0, 0], [0.06, 0.6, 0], [-0.05, 1.15, 0]], 0.16, 0.09), ...[[0.5, 1.3, 0.1], [-0.48, 1.45, 0], [0.12, 1.65, -0.1], [-0.3, 1.1, 0.3]].map((k, i) => cubuk([0, 0.6 + i * 0.15, 0], k, 0.07, 0.025))], { k: 0.04, h: 0.075 }), ...(c ? [[0.5, 1.34, 0.1], [-0.48, 1.48, 0]].map((k) => kure(KOR, 0.045, k)) : [])] },
  korKaya: { r: 0.42, uret: (c) => [yontu(BAZALT, [kose([0.5, 0.36, 0.44], [0, 0.13, 0], 0.11, [0.1, c, 0.1])], { h: 0.075 }), yontu(KOR, kivrim([[-0.18, 0.12, 0.2], [0, 0.24, 0.2], [0.16, 0.16, 0.2]], 0.032), { h: 0.035 })] },
  kulYigini: { r: 0.35, uret: (c) => [yontu(boya(['#b8a8b8', '#a898b0', '#c8b0b0'][c], { alt: '#6a5872', arasi: [0, 0.2] }), [top(0.32, [0, 0, 0], [1.2, 0.5, 1]), top(0.18, [0.28, 0, 0.12], [1, 0.5, 1])], { k: 0.05, h: 0.07 })] },
  dikenOt: { r: 0.3, uret: (c) => [yontu(boya(['#c86a5a', '#d98a4a', '#a85a78'][c], { alt: '#4a2442', arasi: [0, 0.35] }), cevre(7, (a, i) => cubuk([0, 0, 0], [Math.sin(a) * 0.22, 0.28 + (i % 3) * 0.07, Math.cos(a) * 0.22], 0.05, 0.012), c), { k: 0.015, h: 0.055 })] },
};
