// Köylerin yapıları ve kırılan eşyaları. Çoğu model birden çok yerde, tek çizimle çoğaltılır.
import { atesMalzemesi, BOYALI } from './malzeme.js';
import { catiDokusu, sandikDokusu } from './dokular.js';
import { boya, dokuluKutu, dondur, grup, hale, halka, kabaCiz, kapsul, kaynak, kure, kutu, silindir, yontu } from './sekiller.js';
import { cubuk, eksi, kivrim, kose, top } from './yontma.js';

const tek = (ad, uret, kaba = false) => ({ nesne: grup(kaynak(ad, kaba ? () => kabaCiz(uret) : uret)) });
const AHSAP = boya('#a8653a', { alt: '#6f3b2a', arasi: [0, 1] });
const KOYU_AHSAP = boya('#7a4530');
const ALTIN = boya('#ffd02e', { cila: 1, isik: 0.14 });
const TAS = boya('#dccdb8', { alt: '#8d7f93', arasi: [0, 0.4] });

// Kiremit çatının bir yüzü. yon: 1 ön, -1 arka
function catiYuzu(cesit, en, derin, tepe, egim, yon) {
  const boyu = derin / Math.cos(egim);
  const m = dokuluKutu(catiDokusu(cesit), [en, 0.12, boyu], [0, 0, boyu / 2], 0.05);
  const g = grup(m);
  g.rotation.set(egim, yon > 0 ? 0 : Math.PI, 0, 'YXZ');
  g.position.y = tepe;
  return g;
}

const pencere = (x, y, z, don = 0) => {
  const g = grup(
    kutu(KOYU_AHSAP, [0.36, 0.38, 0.08], [0, 0, 0], 0.03),
    kutu(boya('#ffd977', { isik: 0.85 }), [0.26, 0.28, 0.06], [0, 0, 0.025], 0.02),
    kutu(KOYU_AHSAP, [0.035, 0.28, 0.05], [0, 0, 0.045], 0.01), kutu(KOYU_AHSAP, [0.26, 0.035, 0.05], [0, 0, 0.045], 0.01),
    kutu(boya('#c9773f'), [0.42, 0.09, 0.14], [0, -0.23, 0.05], 0.03),
    ...[-0.13, 0, 0.13].map((a, i) => kure(boya(['#ff6f8f', '#ffe15a', '#ff8f5a'][i], { isik: 0.15 }), 0.062, [a, -0.16, 0.09])),
    ...[-0.07, 0.07].map((a) => kure(boya('#5fb544'), 0.055, [a, -0.17, 0.08])),
  );
  g.position.set(x, y, z);
  g.rotation.y = don;
  return g;
};

const EV_RENGI = [
  { cati: ['#ff6b4a', '#b32c40'], duvar: ['#fff0cf', '#e0b083'], kapi: '#3f9fb0' },
  { cati: ['#4fa8dc', '#27559c'], duvar: ['#fff4dc', '#d8b196'], kapi: '#e2553f' },
  { cati: ['#ffc247', '#c9742a'], duvar: ['#ffe9d2', '#d79a84'], kapi: '#4f9f4a' },
  { cati: ['#8f5ab0', '#4a2f6f'], duvar: ['#ffdcb4', '#c98a78'], kapi: '#e2853f' },
  { cati: ['#3fa8b0', '#1f5f74'], duvar: ['#f6d0a8', '#b87a74'], kapi: '#c9504a' },
];
// Köy evi: taş temel, ahşap çatkılı duvar, kiremit çatı, baca. cesit: renk ve ek parça
export function ev(cesit) {
  const { cati, duvar, kapi } = EV_RENGI[cesit];
  const W = cesit === 1 ? 1.55 : 1.8, D = 1.2, egim = 0.76, H = 1.02;
  const tepe = H + 0.74;
  const govde = kaynak(`ev${cesit}`, () => [
    yontu(boya(duvar[0], { alt: duvar[1], arasi: [0.1, 1] }), [
      kose([W, H + 0.1, D], [0, H / 2, 0], 0.07),
      ...Array.from({ length: 4 }, (_, i) => kose([W - 0.04, 0.2, D * (1 - (i + 0.5) / 4.2)], [0, H + 0.02 + i * 0.14, 0], 0.05)),
    ], { k: 0.05, h: 0.105 }),
    yontu(TAS, Array.from({ length: 7 }, (_, i) => kose([0.3, 0.22 + (i % 3) * 0.05, 0.2], [((i + 0.5) / 7 - 0.5) * W, 0.09, D / 2], 0.07, [0, i, 0])), { k: 0.03, h: 0.075 }),
    // Çatkı
    ...[-1, 1].map((y) => kutu(AHSAP, [0.13, H, 0.12], [y * (W / 2 - 0.04), H / 2 + 0.05, D / 2], 0.03)),
    ...[-1, 1].map((y) => dondur(kutu(AHSAP, [0.09, 0.4, 0.08], [y * (W / 2 - 0.2), H - 0.2, D / 2 + 0.02], 0.03), 0, 0, y * 0.75)),
    kutu(AHSAP, [W, 0.11, 0.12], [0, H, D / 2 + 0.01], 0.03),
    yontu(boya(cati[0], { cila: 0.3, alt: cati[1], arasi: [tepe - 0.12, tepe + 0.1] }), Array.from({ length: 6 }, (_, i) => { const x = ((i + 0.5) / 6 - 0.5) * (W + 0.3); return cubuk([x - 0.13, tepe + 0.02, 0], [x + 0.12, tepe + 0.045, 0], 0.09, 0.105); }), { k: 0.015, h: 0.07 }),
    // Kapı
    yontu(boya(kapi, { alt: '#2b3350', arasi: [-0.3, 0.6] }), [kose([0.4, 0.46, 0.1], [0, 0.31, D / 2 + 0.03], 0.04), top(0.2, [0, 0.52, D / 2 + 0.03], [1, 0.9, 0.28])], { k: 0.03, h: 0.06 }),
    kure(ALTIN, 0.034, [0.11, 0.36, D / 2 + 0.1]),
    kutu(TAS, [0.52, 0.08, 0.3], [0, 0.04, D / 2 + 0.18], 0.03),
    pencere(-W * 0.31, 0.62, D / 2 + 0.03), pencere(W * 0.31, 0.62, D / 2 + 0.03),
    // Baca
    yontu(boya('#c98a72', { alt: '#8f5560', arasi: [1.1, 2] }), [kose([0.3, 0.8, 0.3], [W * 0.27, H + 0.55, -0.14], 0.05), kose([0.4, 0.13, 0.4], [W * 0.27, H + 0.98, -0.14], 0.04), eksi(kose([0.18, 0.3, 0.18], [W * 0.27, H + 1.04, -0.14], 0.03))], { k: 0.03, h: 0.07 }),
    ...(cesit === 2 ? [0, 1, 2, 3, 4].map((i) => // Odun yığını
      dondur(silindir(boya(i % 2 ? '#c98450' : '#b06d40'), 0.09, 0.42, [W / 2 + 0.16 + (i % 3) * 0.02, 0.09 + (i > 2 ? 0.16 : 0), -0.34 + (i % 3) * 0.19 + (i > 2 ? 0.09 : 0)]), 0, 0, Math.PI / 2))
      : cesit === 1 ? [ // Fıçı
        silindir(boya('#b9653a', { alt: '#7a3c30', arasi: [-0.2, 0.2] }), 0.17, 0.42, [-W / 2 - 0.2, 0.21, 0.35]),
        ...[0.1, 0.32].map((y) => dondur(halka(boya('#ffd27a', { cila: 0.6 }), 0.172, 0.02, [-W / 2 - 0.2, y, 0.35]), Math.PI / 2)),
      ] : [yontu(boya('#a6dc50', { alt: '#2f8a45', arasi: [0, 0.4] }), [top(0.22, [W / 2 + 0.12, 0.16, 0.42]), top(0.17, [W / 2 + 0.1, 0.13, 0.7])], { h: 0.09 })]),
  ]);
  return { nesne: grup(govde, ...[1, -1].map((y) => catiYuzu(cesit, W + 0.34, D / 2 + 0.2, tepe, egim, y))) };
}

// Yel değirmeni: gövde ve dönen kanatlar
export function degirmen() {
  const govde = kaynak('degirmen', () => [
    yontu(boya('#a9e058', { alt: '#4f9f43', arasi: [0, 0.4] }), [top(1.55, [0, -0.08, 0], [1.05, 0.26, 1])], { h: 0.13, puruz: (x, y, z) => Math.sin(x * 7) * Math.sin(z * 8) * 0.03 }),
    yontu(TAS, Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * 6.283; return kose([0.42, 0.34 + (i % 3) * 0.05, 0.3], [Math.sin(a) * 0.86, 0.42, Math.cos(a) * 0.86], 0.09, [0, a, 0]); }), { k: 0.03, h: 0.085 }),
    yontu(boya('#fff3d8', { alt: '#d9a987', arasi: [0.4, 2.4] }), [cubuk([0, 0.5, 0], [0, 2.1, 0], 0.86, 0.6)], { h: 0.11 }),
    ...[0.85, 1.55].map((y) => dondur(halka(boya('#a8653a'), 0.86 - (y - 0.5) * 0.165, 0.06, [0, y, 0]), Math.PI / 2)),
    yontu(boya('#ff6b4a', { cila: 0.3, alt: '#b32c40', arasi: [2.1, 3.1] }), [cubuk([0, 2.35, 0], [0, 3.02, -0.05], 0.78, 0.07), top(0.86, [0, 2.32, 0], [1, 0.2, 1])], { k: 0.12, h: 0.1 }),
    kure(ALTIN, 0.11, [0, 3.14, -0.05]),
    // Kapı ve pencereler
    yontu(boya('#3f9fb0', { alt: '#2b3350', arasi: [0.3, 1] }), [kose([0.46, 0.5, 0.12], [0, 0.68, 0.83], 0.05), top(0.23, [0, 0.92, 0.81], [1, 0.9, 0.3])], { k: 0.03, h: 0.055 }),
    kure(ALTIN, 0.036, [0.14, 0.72, 0.91]),
    pencere(-0.42, 1.4, 0.58, -0.6), pencere(0.42, 1.4, 0.58, 0.6),
    // Un çuvalları
    ...[[0.62, 0.36, 0.95, 0.2], [0.86, 0.32, 0.72, -0.3]].map(([x, y, z, a], i) => yontu(boya('#f7e3bd', { alt: '#b98d68', arasi: [0.2, 0.6] }), [top(0.2, [x, y + 0.02, z], [1, 1.15, 0.85]), cubuk([x, y + 0.2, z], [x + a * 0.1, y + 0.32, z], 0.06, 0.09)], { h: 0.06, k: 0.05 + i * 0.01 })),
  ]);
  const kanat = grup(kaynak('degirmen.kanat', () => [
    ...[0, 1, 2, 3].map((i) => {
      const g = grup(
        kutu(KOYU_AHSAP, [0.09, 1.5, 0.08], [0, 0.78, 0], 0.03),
        kutu(boya('#fff6e0', { alt: '#f0c493', arasi: [-0.6, 0.6] }), [0.4, 1.05, 0.035], [0.23, 0.94, 0.02], 0.015),
        ...[0.45, 0.78, 1.11, 1.44].map((y) => kutu(boya('#b8703f'), [0.46, 0.045, 0.06], [0.22, y, 0.045], 0.015)),
        kutu(boya('#e2553f'), [0.05, 1.05, 0.06], [0.43, 0.94, 0.045], 0.015),
      );
      g.rotation.z = (i * Math.PI) / 2;
      return g;
    }),
    dondur(silindir(ALTIN, 0.17, 0.2, [0, 0, 0.06]), Math.PI / 2), kure(boya('#e2553f', { cila: 0.8 }), 0.1, [0, 0, 0.17]),
  ]));
  const mil = grup(kanat);
  mil.position.set(0, 2.36, 0.86);
  mil.rotation.x = -0.32;
  return { nesne: grup(govde, mil), guncelle(d, dt) { kanat.rotation.z -= dt * 0.75; } };
}

// ---- Yolların kenarı: eksenleri x boyunca, boyu 1 (yerleştirirken uzatılır)
export const cit = () => tek('cit', () => [
  ...[-0.26, 0.24].map((x, i) => yontu(boya('#e0a064', { alt: '#8a4f34', arasi: [0, 0.45] }), [cubuk([x, 0, 0], [x + 0.02 * (i ? 1 : -1), 0.42 + i * 0.04, 0], 0.07, 0.06)], { h: 0.085 })),
  ...[0.17, 0.33].map((y, i) => dondur(kapsul(boya(i ? '#f2b878' : '#dc9a5e', { alt: '#c07a48', arasi: [-0.5, 0.5] }), 0.045, 1, [0, y, 0.06]), 0, 0, Math.PI / 2 + (i ? 0.03 : -0.03))),
]);
export const tasDuvar = () => tek('tasDuvar', () => [
  yontu(boya('#f0e2c8', { alt: '#8a7c96', arasi: [0, 0.36] }), [[-0.32, 0.12, 0.42, 0.28], [0.12, 0.11, 0.46, 0.25], [0.44, 0.1, 0.24, 0.24], [-0.12, 0.29, 0.44, 0.17], [0.3, 0.27, 0.36, 0.16]].map(([x, y, w, h], i) => kose([w, h, 0.32 - (i > 2 ? 0.05 : 0)], [x, y, (i % 2) * 0.03], 0.075, [0, (i - 2) * 0.06, (i % 3 - 1) * 0.06])), { k: 0.025, h: 0.08 }),
  yontu(boya('#a9e352', { alt: '#4c9a3c', arasi: [0.25, 0.45] }), [top(0.13, [-0.2, 0.39, 0], [1.4, 0.35, 0.9])], { h: 0.06 }),
]);
export const caliCit = (c) => tek(`caliCit${c}`, () => [
  yontu(boya('#8ad648', { cila: 0.45, alt: '#26793f', arasi: [0, 0.48] }), [top(0.26, [-0.26, 0.2, 0]), top(0.3, [0.05, 0.22, 0.02]), top(0.24, [0.34, 0.18, -0.01]), top(0.17, [0.18, 0.15, 0.2]), top(0.17, [-0.14, 0.14, 0.2])], { k: 0.025, h: 0.095 }),
  ...[[-0.3, 0.42, 0.12], [0.08, 0.5, 0.08], [0.33, 0.37, 0.14], [-0.06, 0.34, 0.26]].map((k, i) => kure(boya(['#ff7fae', '#fff3d6'][c], { isik: 0.25 }), i % 2 ? 0.05 : 0.065, k)),
]);

// ---- Kırılanlar
export const sandik = (c) => ({ nesne: grup(dokuluKutu(sandikDokusu(c), [0.78, 0.66, 0.78], [0, 0.33, 0], 0.06)) });
export const saman = () => tek('saman', () => {
  const g = grup(
    dondur(yontu(boya('#ffd75e', { alt: '#d58f26', arasi: [-0.5, 0.5] }), [cubuk([0, -0.24, 0], [0, 0.24, 0], 0.3), kose([0.72, 0.66, 0.72], [0, 0, 0], 0.3)], { k: 0.1, h: 0.075, puruz: (x, y, z) => Math.sin(Math.atan2(z, x) * 16 + y * 5) * 0.014 }), 0, 0, Math.PI / 2),
    ...[-0.17, 0.17].map((x) => dondur(halka(boya('#c2452f', { cila: 0.3 }), 0.375, 0.032, [x, 0, 0]), 0, Math.PI / 2)),
    ...[-1, 1].flatMap((y) => [0.24, 0.13].map((r) => dondur(halka(boya('#e0a035'), r, 0.022, [y * 0.335, 0, 0]), 0, Math.PI / 2))),
  );
  g.position.y = 0.38;
  g.rotation.y = 0.35;
  return [g, ...[[0.42, 0.25], [-0.36, 0.34], [0.1, 0.46], [-0.44, -0.12]].map(([x, z], i) => dondur(kapsul(boya('#f6c94a'), 0.02, 0.24, [x, 0.03, z]), Math.PI / 2, 0, i * 1.3))];
});
export const araba = () => tek('araba', () => [
  yontu(boya('#c9773f', { alt: '#7a4030', arasi: [0.2, 0.7] }), [kose([1.05, 0.12, 0.72], [0, 0.34, 0], 0.04), kose([1.08, 0.24, 0.08], [0, 0.48, 0.36], 0.035), kose([1.08, 0.24, 0.08], [0, 0.48, -0.36], 0.035), kose([0.08, 0.26, 0.7], [-0.52, 0.48, 0], 0.035)], { k: 0.02, h: 0.06 }),
  yontu(boya('#ffd75e', { alt: '#d58f26', arasi: [0.4, 0.95] }), [top(0.33, [-0.2, 0.6, 0.02], [1.1, 0.8, 0.95]), top(0.3, [0.2, 0.58, -0.02], [1.1, 0.75, 0.95]), top(0.2, [0, 0.8, 0], [1.2, 0.8, 1])], { k: 0.09, h: 0.075, puruz: (x, y, z) => Math.sin(x * 26 + y * 9) * Math.sin(z * 24) * 0.018 }),
  ...[-1, 1].flatMap((y) => [
    halka(boya('#8a4f34'), 0.26, 0.05, [-0.05, 0.28, y * 0.46]), kure(ALTIN, 0.07, [-0.05, 0.28, y * 0.48]),
    ...[0, 1, 2].map((i) => dondur(kapsul(boya('#b8703f'), 0.024, 0.46, [-0.05, 0.28, y * 0.46]), 0, 0, i * 1.047)),
    dondur(kapsul(boya('#b8703f'), 0.035, 0.5, [0.74, 0.3, y * 0.24]), 0, 0, Math.PI / 2 - 0.15),
  ]),
]);

// Mahalle barikatı: çapraz çakılmış kalaslar ve "burayı bombala" levhası. Ekseni x boyunca, boyu yaklaşık 1,5
export const barikat = () => tek('barikat', () => [
  ...[-0.62, -0.21, 0.21, 0.62].map((x, i) => yontu(boya(i % 2 ? '#d08a52' : '#bf7743', { cila: 0.4, alt: '#6f3b2a', arasi: [0, 0.8] }), [cubuk([x, 0, 0], [x * 1.03, 0.78 + (i % 2) * 0.12, 0], 0.17, 0.16), cubuk([x * 1.03, 0.8 + (i % 2) * 0.12, 0], [x * 1.03, 1.02 + (i % 2) * 0.12, 0], 0.15, 0.02)], { k: 0.03, h: 0.075 })),
  ...[-1, 1].map((y) => dondur(kutu(boya(y > 0 ? '#ff6a4d' : '#fff1d6', { cila: 0.5 }), [1.62, 0.17, 0.09], [0, 0.5, 0.2 + y * 0.035], 0.035), 0, 0, y * 0.36)),
  dondur(silindir(boya('#ffc93a', { cila: 0.6 }), 0.33, 0.08, [0, 0.58, 0.33]), Math.PI / 2),
  halka(boya('#8a4f34'), 0.33, 0.035, [0, 0.58, 0.36]),
  kure(boya('#2b2140', { cila: 1 }), 0.17, [-0.02, 0.55, 0.37], [1, 1, 0.45]), dondur(kapsul(boya('#2b2140'), 0.035, 0.1, [0.12, 0.7, 0.38]), 0, 0, -0.75), kure(boya('#ff5a2c', { isik: 0.9 }), 0.055, [0.19, 0.77, 0.38]),
  ...[[-0.68, 0.24], [0.68, 0.24], [-0.68, 0.76], [0.68, 0.76]].map((k) => kure(ALTIN, 0.045, [...k, 0.29])),
]);
// Taş ayaklı, çift kanatlı geçit kapısı. Üstündeki arma nasıl açılacağını söyler: kilit, mangal ya da sürgü
const GECIT_RENGI = { kilit: ['#4c8fe0', '#234a93'], mangal: ['#e2553f', '#8a2038'], surgu: ['#5fb050', '#256a45'] };
const ARMA = {
  kilit: () => [yontu(ALTIN, [kose([0.4, 0.34, 0.14], [0, 0.5, 0.26], 0.07)], { h: 0.05 }), halka(ALTIN, 0.13, 0.045, [0, 0.68, 0.26], Math.PI), kure(KOYU_AHSAP, 0.06, [0, 0.54, 0.34]), kutu(KOYU_AHSAP, [0.05, 0.13, 0.05], [0, 0.46, 0.34], 0.015)],
  mangal: () => [dondur(silindir(boya('#4a2233'), 0.3, 0.07, [0, 0.58, 0.22]), Math.PI / 2), yontu(boya('#ffc93a', { isik: 0.7, alt: '#ff6a2c', arasi: [0.4, 0.8] }), [top(0.15, [0, 0.5, 0.28], [1, 1, 0.5]), ...kivrim([[0, 0.55, 0.28], [0.05, 0.7, 0.28], [-0.01, 0.84, 0.28]], 0.1, 0.02)], { k: 0.05, h: 0.045 })],
  surgu: () => [yontu(boya('#c98a5a', { alt: '#8a4f34', arasi: [0.4, 0.7] }), [kose([1.2, 0.17, 0.13], [0, 0.55, 0.26], 0.05)], { h: 0.055 }), ...[-0.36, 0.36].map((x) => yontu(ALTIN, [kose([0.13, 0.32, 0.2], [x, 0.55, 0.24], 0.04)], { h: 0.05 }))],
};
function gecitKapisi(tur) {
  const [renk, koyu] = GECIT_RENGI[tur];
  const ayak = kaynak('gecit.ayak', () => [-1, 1].flatMap((y) => [
    yontu(TAS, [0, 1, 2].map((i) => kose([0.34 - i * 0.02, 0.36, 0.36], [y * 0.78, 0.17 + i * 0.34, 0], 0.07, [0, i * 0.15, 0])), { k: 0.02, h: 0.075 }),
    kure(ALTIN, 0.13, [y * 0.78, 1.12, 0]),
  ]));
  const kanat = grup(kaynak(`gecit.${tur}`, () => [
    ...[-1, 1].map((y) => yontu(boya(renk, { cila: 0.5, alt: koyu, arasi: [0, 0.8] }), [0.16, 0.44].map((x, i) => kose([0.27, 0.92 - i * 0.12, 0.17], [y * x, 0.46 - i * 0.06, 0], 0.05)), { k: 0.012, h: 0.06 })),
    ...[0.2, 0.74].map((y) => kutu(KOYU_AHSAP, [1.2, 0.09, 0.22], [0, y, 0], 0.03)),
    ...ARMA[tur](),
  ]));
  // Hafif geriye yatık: tepeden bakışta arma görünsün
  kanat.rotation.x = -0.25;
  return { nesne: grup(ayak, kanat), kanat };
}
export const gecitKilit = () => gecitKapisi('kilit');
export const gecitMangal = () => gecitKapisi('mangal');
export const gecitSurgu = () => gecitKapisi('surgu');
// Gizli geçit: çatlak kaya yığını
export const catlak = () => tek('catlak', () => [
  yontu(boya('#cbb9a8', { alt: '#75677f', arasi: [0, 0.8] }), [kose([0.62, 0.72, 0.5], [-0.42, 0.3, 0], 0.14, [0.1, 0.3, 0.1]), kose([0.66, 0.86, 0.52], [0.2, 0.36, 0.02], 0.15, [0, -0.25, -0.08]), kose([0.4, 0.5, 0.44], [0.68, 0.2, 0.04], 0.12, [0, 0.4, 0.1])], { k: 0.03, h: 0.085 }),
  ...[[[-0.02, 0.72, 0.2], [0.08, 0.5, 0.33], [-0.03, 0.34, 0.35], [0.06, 0.14, 0.36]], [[0.08, 0.5, 0.33], [0.3, 0.42, 0.33], [0.36, 0.26, 0.34]], [[-0.03, 0.34, 0.35], [-0.24, 0.3, 0.31], [-0.4, 0.4, 0.29]]].map((k) => yontu(boya('#3a2c48'), kivrim(k, 0.035, 0.025), { h: 0.032 })),
  yontu(boya('#a9e352', { alt: '#4c9a3c', arasi: [0.5, 0.8] }), [top(0.2, [-0.44, 0.66, 0], [1.2, 0.35, 0.9])], { h: 0.07 }),
]);

// Kaya Kıran bulunana kadar geçit vermeyen sert kaya
export const kaya = () => tek('kaya', () => [
  yontu(boya('#8d86b8', { cila: 0.5, alt: '#453a78', arasi: [0, 0.9] }), [kose([1.1, 1, 0.72], [-0.1, 0.44, 0], 0.22, [0.08, 0.2, 0.06]), kose([0.62, 0.74, 0.6], [0.56, 0.3, 0.05], 0.18, [0, -0.35, -0.1]), kose([0.5, 0.52, 0.52], [-0.66, 0.2, 0.1], 0.15, [0, 0.5, 0.12])], { k: 0.04, h: 0.09 }),
  ...[[-0.34, 0.86, 0.2, 0.2], [0.08, 0.92, 0.1, 0.27], [-0.1, 0.6, 0.36, 0.17], [0.54, 0.66, 0.16, 0.2], [-0.62, 0.46, 0.2, 0.15], [0.34, 0.9, -0.14, 0.17]].map(([x, y, z, r]) => yontu(boya('#8df0ff', { cila: 1, isik: 0.35 }), [cubuk([x, y - r, z], [x * 1.12, y + r * 1.5, z * 1.2], r * 0.62, r * 0.12)], { h: 0.05 })),
]);

// Taş mangal. Yanınca alevi sahne çizer, burada yalnız korları parlar
export function mangal() {
  const govde = kaynak('mangal', () => [
    yontu(boya('#b9aecb', { cila: 0.4, alt: '#5d5078', arasi: [0, 0.6] }), [cubuk([0, 0.05, 0], [0, 0.3, 0], 0.2, 0.13), kose([0.46, 0.1, 0.46], [0, 0.05, 0], 0.04), top(0.35, [0, 0.5, 0], [1, 0.62, 1]), eksi(top(0.29, [0, 0.66, 0], [1, 0.6, 1]))], { k: 0.04, h: 0.06 }),
    dondur(halka(ALTIN, 0.33, 0.035, [0, 0.55, 0]), Math.PI / 2),
  ]);
  const sonuk = kaynak('mangal.sonuk', () => [[-0.1, 0.05], [0.1, 0.02], [0, -0.1], [0.02, 0.13]].map(([x, z], i) => kure(boya(i % 2 ? '#4a3a52' : '#5f4a5c'), 0.1, [x, 0.53, z])));
  const kor = kaynak('mangal.kor', () => [[-0.1, 0.05], [0.1, 0.02], [0, -0.1], [0.02, 0.13]].map(([x, z], i) => kure(boya(i % 2 ? '#ff7a2c' : '#ffc03a', { isik: 1 }), 0.1, [x, 0.53, z])));
  const cagri = hale('#ffb03a', 1.7, [0, 0.08, 0], -Math.PI / 2); // Sönükken yanıp sönerek kendini gösterir
  const nesne = grup(govde, sonuk, kor);
  nesne.scale.setScalar(1.2);
  nesne.add(cagri);
  return {
    nesne,
    guncelle({ yaniyor }, dt, t) {
      kor.visible = yaniyor;
      sonuk.visible = cagri.visible = !yaniyor;
      cagri.scale.setScalar(1.5 + Math.sin(t * 3.5) * 0.45);
    },
  };
}

// Hazine sandığı: kapağı açılır
export function hazine() {
  const mavi = boya('#3f7fe0', { cila: 0.6, alt: '#1f3f93', arasi: [0, 0.5] });
  const govde = kaynak('hazine', () => [
    yontu(mavi, [kose([0.78, 0.4, 0.54], [0, 0.22, 0], 0.07), eksi(kose([0.62, 0.3, 0.4], [0, 0.42, 0], 0.03))], { h: 0.06 }),
    ...[-0.3, 0.3].map((x) => yontu(ALTIN, [kose([0.12, 0.43, 0.6], [x, 0.22, 0], 0.035), eksi(kose([0.2, 0.3, 0.4], [x, 0.42, 0], 0.02))], { h: 0.05 })),
    kutu(boya('#ffe98a', { isik: 0.9 }), [0.6, 0.03, 0.38], [0, 0.31, 0], 0.01),
  ]);
  const kapak = grup(kaynak('hazine.kapak', () => [
    yontu(mavi, [cubuk([-0.36, 0, 0.27], [0.36, 0, 0.27], 0.27), eksi(kose([1, 0.4, 0.8], [0, -0.2, 0.27], 0.01))], { h: 0.06 }),
    ...[-0.3, 0.3].map((x) => yontu(ALTIN, [cubuk([x - 0.03, 0, 0.27], [x + 0.03, 0, 0.27], 0.295), eksi(kose([1, 0.4, 0.8], [0, -0.2, 0.27], 0.01))], { h: 0.05 })),
    yontu(ALTIN, [kose([0.18, 0.2, 0.1], [0, -0.02, 0.56], 0.04)], { h: 0.04 }), kure(KOYU_AHSAP, 0.035, [0, -0.03, 0.62]),
  ]));
  kapak.position.set(0, 0.42, -0.27);
  let aci = 0;
  return { nesne: grup(govde, kapak), guncelle({ acik }, dt) { aci += ((acik ? -1.9 : 0) - aci) * Math.min(1, dt * 9); kapak.rotation.x = aci; } };
}

// Kapalı mahalleyi örten pamuk topağı
export const bulut = () => tek('bulut', () => kabaCiz(() => [
  yontu(boya('#e9effb', { isik: 0.12, alt: '#93a8e0', arasi: [-0.6, 0.55] }), [top(0.78, [0, 0, 0], [1, 0.85, 1]), top(0.52, [0.55, -0.08, 0.3]), top(0.5, [-0.5, -0.05, 0.38]), top(0.5, [0.1, -0.1, -0.6]), top(0.42, [-0.5, -0.1, -0.35]), top(0.4, [0.15, 0.42, 0.2])], { k: 0.07, h: 0.17 }),
]));

// Bir öbek başak; tabanı sabit, tepesi rüzgârda eğilir
export const basak = () => tek('basak', () => kabaCiz(() => [
  yontu(boya('#ffdc52', { isik: 0.22, alt: '#d1932a', arasi: [0.1, 0.62] }), Array.from({ length: 6 }, (_, i) => {
    const a = i * 1.2566 + 0.4, r = i < 5 ? 0.17 : 0, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.4 + (i % 3) * 0.06;
    return [cubuk([x, 0, z], [x * 1.2, h, z * 1.2], 0.05, 0.045), top(0.105, [x * 1.25, h + 0.08, z * 1.25], [0.82, 1.6, 0.82])];
  }).flat(), { k: 0.03, h: 0.062 }),
]));
export const kul = () => tek('kul', () => kabaCiz(() => [
  silindir(boya('#54404c'), 0.36, 0.03, [0, 0.012, 0], 0.3),
  yontu(boya('#6f5660', { alt: '#2a1f30', arasi: [0, 0.18] }), Array.from({ length: 5 }, (_, i) => { const a = i * 1.2566; return cubuk([Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15], [Math.cos(a) * 0.17, 0.1 + (i % 3) * 0.04, Math.sin(a) * 0.15], 0.045, 0.03); }), { h: 0.055 }),
]));
// Tarla yangınının alevi: patlama alevinden küçük ve az üçgenli
export function kucukAlev() {
  const g = kaynak('kucukAlev', () => kabaCiz(() => [yontu(boya('#fff'), [
    top(0.2, [0, 0.18, 0], [1.1, 0.9, 1.1]), ...kivrim([[0, 0.25, 0], [0.04, 0.5, 0], [-0.02, 0.72, 0]], 0.15, 0.02), ...kivrim([[0.13, 0.15, 0.05], [0.2, 0.42, 0.04]], 0.1, 0.02), ...kivrim([[-0.13, 0.15, -0.03], [-0.19, 0.36, -0.03]], 0.1, 0.02),
  ], { k: 0.07, h: 0.075 })]), atesMalzemesi, 0);
  g.castShadow = g.receiveShadow = false;
  return { nesne: grup(g) };
}

// Düşman yuvası: çalı çırpıdan kubbe, içinde parlayan gözler
export function yuva() {
  const govde = grup(kaynak('yuva', () => [
    yontu(boya('#9a6a86', { alt: '#45264a', arasi: [0, 0.75] }), [top(0.52, [0, 0.2, 0], [1, 1, 1]), eksi(top(0.27, [0, 0.22, 0.5], [1, 0.95, 0.9]))], { k: 0.08, h: 0.07, puruz: (x, y, z) => Math.sin(Math.atan2(x, z) * 9 + y * 14) * 0.03 }),
    ...Array.from({ length: 11 }, (_, i) => {
      const a = i * 0.571 + 0.45;
      return yontu(boya(i % 2 ? '#c98a5a' : '#8f5340'), [cubuk([Math.sin(a) * 0.52, 0.05, Math.cos(a) * 0.52], [Math.sin(a + 0.35) * 0.3, 0.72 + (i % 3) * 0.07, Math.cos(a + 0.35) * 0.3], 0.045, 0.02)], { h: 0.055 });
    }),
    kure(boya('#1a0c26'), 0.25, [0, 0.24, 0.22]),
    ...[-1, 1].flatMap((y) => [yontu(boya('#6fc64a', { alt: '#2b7a40', arasi: [0, 0.2] }), [top(0.14, [y * 0.46, 0.06, 0.32], [1.2, 0.7, 1])], { h: 0.06 })]),
    ...[-0.2, 0, 0.2].map((x) => yontu(boya('#fff3d8'), [cubuk([x, 0.46 - Math.abs(x) * 0.4, 0.46], [x * 0.9, 0.33 - Math.abs(x) * 0.4, 0.5], 0.04, 0.008)], { h: 0.035 })),
  ]));
  const gozler = grup(kaynak('yuva.goz', () => [-0.09, 0.09].map((x) => kure(boya('#ff5038', { isik: 1 }), 0.052, [x, 0.27, 0.45], [1, 0.8, 0.5])), BOYALI, 0));
  return {
    nesne: grup(govde, gozler),
    // hazir: 0-1, yeni düşman çıkmak üzereyken 1'e yaklaşır
    guncelle({ hazir = 0 }, dt, t) {
      const s = Math.sin(t * 34) * hazir;
      govde.scale.set(1 + s * 0.05 + hazir * 0.06, 1 - s * 0.05 + hazir * 0.04, 1 + s * 0.05 + hazir * 0.06);
      gozler.scale.setScalar(1 + hazir * 0.4);
      gozler.visible = Math.sin(t * 1.3) > -0.93;
    },
  };
}

// Düşmanın kafasına ters geçirdiği bakır tencere
export const tencere = () => tek('tencere', () => {
  const bakir = boya('#f08a4a', { cila: 1, alt: '#9c3f2a', arasi: [0, 0.3] });
  return [
    yontu(bakir, [cubuk([0, 0.02, 0], [0, 0.2, 0], 0.36, 0.33), top(0.33, [0, 0.2, 0], [1, 0.55, 1]), eksi(top(0.28, [0, -0.06, 0], [1, 0.7, 1]))], { k: 0.04, h: 0.055 }),
    dondur(halka(ALTIN, 0.37, 0.035, [0, 0.01, 0]), Math.PI / 2),
    ...[-1, 1].map((y) => dondur(halka(KOYU_AHSAP, 0.09, 0.032, [y * 0.44, 0.12, 0]), Math.PI / 2)),
    kure(ALTIN, 0.07, [0, 0.42, 0]),
  ];
});

// Samanın içindeki düşmanın hasır şapkası: fazladan canını gösterir
export const hasirSapka = () => tek('hasirSapka', () => {
  const hasir = boya('#ffd45a', { cila: 0.2, alt: '#c98a2c', arasi: [-0.05, 0.25] });
  return [
    yontu(hasir, [top(0.4, [0, 0, 0], [1, 0.13, 1]), top(0.21, [0, 0.1, 0], [1, 0.85, 1])], { k: 0.05, h: 0.035 }),
    dondur(halka(boya('#e2553f'), 0.205, 0.032, [0, 0.09, 0]), Math.PI / 2),
    ...[[0.33, 0.24], [-0.38, 0.12], [0.1, -0.38], [-0.24, 0.32]].map(([x, z], i) => dondur(kapsul(hasir, 0.018, 0.14, [x, 0.02, z]), 1.3, i, 0.4)),
  ];
});
