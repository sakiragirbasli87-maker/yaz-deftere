// Doğa ve atölye dekorları. Oyunu etkilemez.
import { boya, dondur, grup, halka, kabaCiz, kapsul, kaynak, koni, kure, kutu, silindir, yontu } from './sekiller.js';
import { cubuk, eksi, kivrim, kose, top } from './yontma.js';
import { YENI_DEKOR } from './dekorlar.js';
import { MADEN_DEKORU } from './maden.js';
import { MANTAR_DEKORU } from './mantar.js';
import { YANARDAG_DEKORU } from './yanardag.js';

// Her dekor: { r: gölge yarıçapı, uret: (cesit) => parçalar }
const DEKOR = {
  ...YENI_DEKOR,
  ...MADEN_DEKORU, ...MANTAR_DEKORU, ...YANARDAG_DEKORU,
  agac: { r: 0.95, uret: (c) => [
    yontu(boya('#b9713f', { alt: '#6d3a2c', arasi: [0, 0.7] }), [cubuk([0, 0, 0], [0.05, 0.8, 0], 0.24, 0.15), cubuk([0, 0.12, 0], [0.32, 0, 0.12], 0.12, 0.05), cubuk([0, 0.12, 0], [-0.26, 0, 0.2], 0.12, 0.05)], { h: 0.11 }),
    // Tombul taç: iç içe geçmiş pürüzsüz toplar
    yontu(boya(['#7fd048', '#a5d83c', '#58c05a'][c], { cila: 0.45, alt: ['#23823f', '#4c8f34', '#17704c'][c], arasi: [0.7, 1.9] }), [
      top(0.66, [0, 1.42, 0], [1, 0.92, 1]), ...Array.from({ length: 6 }, (_, i) => { const a = i * 1.047 + c; return top(0.4 + (i % 2) * 0.05, [Math.cos(a) * 0.46, 1.08 + (i % 2) * 0.1, Math.sin(a) * 0.46]); }),
    ], { k: 0.035, h: 0.115 }),
    ...(c === 1 ? [[0.35, 1.4, 0.42], [-0.3, 1.5, 0.38], [0.02, 1.15, 0.8]].map((k) => kure(boya('#ff4b3d', { cila: 0.8 }), 0.1, k)) : []),
  ] },
  cam: { r: 0.8, uret: (c) => [
    silindir(boya('#8f5236'), 0.17, 0.5, [0, 0.25, 0], 0.13),
    yontu(boya(c ? '#6fd487' : '#54c98a', { alt: '#0f5f56', arasi: [0.35, 2.3] }), [0, 1, 2].flatMap((i) => {
      const y = 0.45 + i * 0.5, R = 0.68 - i * 0.16;
      return [cubuk([0, y + 0.1, 0], [0, y + 0.72, 0], R * 0.72, 0.05), ...Array.from({ length: 7 }, (_, j) => { const a = (j / 7) * 6.283 + i; return cubuk([Math.sin(a) * R * 0.5, y + 0.12, Math.cos(a) * R * 0.5], [Math.sin(a) * R, y - 0.06, Math.cos(a) * R], 0.16, 0.05); })];
    }), { k: 0.08, h: 0.1 }),
  ] },
  cali: { r: 0.6, uret: (c) => [
    yontu(boya('#86d44a', { cila: 0.45, alt: '#2b8545', arasi: [0, 0.6] }), [top(0.36, [0, 0.26, 0]), top(0.27, [0.34, 0.18, 0.1]), top(0.25, [-0.32, 0.16, 0.12]), top(0.22, [0.06, 0.16, 0.34])], { k: 0.025, h: 0.09 }),
    ...[[0.05, 0.55, 0.14], [0.36, 0.4, 0.2], [-0.3, 0.38, 0.2], [-0.12, 0.42, 0.33]].map((k, i) => kure(boya(['#ff6f9c', '#ffd23f', '#ff5b4a'][c], { cila: 0.4 }), i % 2 ? 0.055 : 0.07, k)),
  ] },
  mantar: { r: 0.42, uret: (c) => [[0, 0, 1], [0.32, 0.14, 0.6]].flatMap(([x, z, s]) => {
    const u = grup(
      yontu(boya('#fff2d8', { alt: '#cfa27c', arasi: [0, 0.2] }), [cubuk([0, 0.02, 0], [0, 0.26, 0], 0.13, 0.08)], { h: 0.07 }),
      yontu(boya(['#ff4b45', '#ff9a2e', '#b46bff'][c], { cila: 0.8, alt: ['#b21f3f', '#c95a1f', '#6b2fb5'][c], arasi: [0.22, 0.46] }), [top(0.3, [0, 0.28, 0], [1, 0.72, 1]), eksi(top(0.3, [0, 0.12, 0], [1.05, 0.5, 1.05]))], { k: 0.03, h: 0.07 }),
      ...[[0.1, 0.47, 0.09], [-0.14, 0.43, 0.07], [0.02, 0.39, 0.23], [0.2, 0.36, 0.13]].map((k, i) => kure(boya('#fff8ea', { isik: 0.2 }), 0.055 - (i % 2) * 0.012, k, [1, 0.7, 1])),
    );
    u.position.set(x, 0, z); u.scale.setScalar(s);
    return [u];
  }) },
  cicek: { r: 0.3, uret: (c) => [[0, 0], [0.3, 0.12], [-0.16, 0.26]].flatMap(([x, z], i) => [
    kapsul(boya('#3f9d3a'), 0.022, 0.16, [x, 0.1, z]),
    yontu(boya(['#ff7aa8', '#fff6e2', '#c08bff'][(c + i) % 3], { isik: 0.2 }), Array.from({ length: 5 }, (_, j) => { const a = j * 1.257; return top(0.062, [x + Math.cos(a) * 0.08, 0.22, z + Math.sin(a) * 0.08], [1, 0.5, 1]); }), { k: 0.02, h: 0.042 }),
    kure(boya('#ffb01f', { isik: 0.3 }), 0.048, [x, 0.245, z]),
  ]) },
  kaya: { r: 0.6, uret: () => [
    yontu(boya('#f0dcb8', { alt: '#8d7480', arasi: [0, 0.42] }), [kose([0.62, 0.46, 0.5], [0, 0.16, 0], 0.14, [0.2, 0.3, 0.12]), kose([0.36, 0.3, 0.34], [0.4, 0.1, 0.14], 0.1, [0, 0.5, 0.2])], { k: 0.04, h: 0.085 }),
    yontu(boya('#a9e352', { alt: '#4c9a3c', arasi: [0.25, 0.45] }), [top(0.2, [-0.06, 0.37, -0.02], [1.1, 0.3, 0.9])], { h: 0.075 }),
  ] },
  tutam: { r: 0.22, uret: (c) => Array.from({ length: 7 }, (_, i) => {
    const a = i * 0.9 + c, e = i ? 0.42 : 0, y = 0.3 + ((i * 3 + c) % 4) * 0.05;
    return dondur(koni(boya('#a4e552', { cila: 0.5, alt: '#2f9a45', arasi: [-0.18, 0.12] }), 0.055, y, [Math.cos(a) * e * 0.3, y * 0.42, Math.sin(a) * e * 0.3], 6), Math.sin(a) * e, 0, -Math.cos(a) * e);
  }) },
  kutuk: { r: 0.55, uret: () => [
    yontu(boya('#a7623a', { alt: '#6d3a2c', arasi: [0, 0.4] }), [cubuk([0, 0.05, 0], [0, 0.32, 0], 0.3, 0.27), cubuk([0, 0.08, 0], [0.45, 0, 0.12], 0.12, 0.05), cubuk([0, 0.08, 0], [-0.3, 0, 0.34], 0.12, 0.05)], { h: 0.08 }),
    silindir(boya('#ffd592'), 0.25, 0.06, [0, 0.58, 0], 0.24), dondur(halka(boya('#d9944e'), 0.15, 0.018, [0, 0.615, 0]), 1.5708), dondur(halka(boya('#d9944e'), 0.07, 0.016, [0, 0.615, 0]), 1.5708),
  ] },
  golet: { r: 0.2, uret: () => [
    ...Array.from({ length: 15 }, (_, i) => { const a = i * 0.4189; return yontu(boya(i % 3 ? '#e9d3ae' : '#cbb09a', { alt: '#8d7480', arasi: [-0.05, 0.16] }), [top(0.2, [Math.cos(a) * 1.18, 0.05, Math.sin(a) * 0.86], [1, 0.65, 0.85])], { h: 0.09 }); }),
    silindir(boya('#3fc3ea', { isik: 0.35 }), 1, 0.03, [0, 0.03, 0]).translateX(0).rotateY(0),
    ...[[0.7, 0.44], [0.46, 0.27]].map(([r1]) => { const m = dondur(halka(boya('#a8f0ff', { isik: 0.8 }), r1, 0.014, [0.05, 0.05, 0]), 1.5708); m.scale.y = 0.72; return m; }),
    ...[[-0.42, 0.2, 0.22], [0.38, -0.3, 0.18], [0.5, 0.3, 0.14]].map(([x, z, s]) => kure(boya('#59c04a', { cila: 0.4 }), s, [x, 0.06, z], [1, 0.12, 1])),
    kure(boya('#ff8fc0', { isik: 0.2 }), 0.09, [-0.42, 0.12, 0.2], [1, 0.8, 1]),
  ] },
  kulube: { r: 1.3, uret: () => [
    yontu(boya('#ffe2b0', { alt: '#c98f5f', arasi: [0, 0.9] }), [cubuk([0, 0.3, 0], [0, 0.95, 0], 0.72, 0.6)], { h: 0.13 }),
    yontu(boya('#ff6a4d', { cila: 0.3, alt: '#a92a45', arasi: [0.95, 2.3] }), [cubuk([0, 1.25, 0], [0.08, 2.25, 0], 0.85, 0.06), top(0.95, [0, 1.2, 0], [1, 0.25, 1])], { k: 0.12, h: 0.13 }),
    kutu(boya('#9a5230'), [0.42, 0.62, 0.12], [0, 0.42, 0.68], 0.12), kure(boya('#ffd65a', { isik: 0.9 }), 0.15, [0.42, 0.85, 0.52], [1, 1, 0.5]), kure(boya('#ffd02e', { cila: 1 }), 0.035, [0.13, 0.42, 0.76]),
  ] },

  disli: { r: 0.55, uret: (c) => {
    const b = boya(['#ffb04a', '#5fa8dc', '#f0705a'][c], { cila: 0.9, alt: ['#c05a24', '#2a4f94', '#96283f'][c], arasi: [0, 0.3] });
    return [
      yontu(b, [cubuk([0, 0.12, 0], [0, 0.16, 0], 0.1), kose([0.76, 0.2, 0.76], [0, 0.13, 0], 0.09), kose([0.76, 0.2, 0.76], [0, 0.13, 0], 0.09, [0, 0.785, 0]), ...Array.from({ length: 8 }, (_, i) => { const a = i * 0.785 + 0.39; return kose([0.2, 0.2, 0.18], [Math.cos(a) * 0.5, 0.13, Math.sin(a) * 0.5], 0.05, [0, -a, 0]); }), eksi(cubuk([0, 0.27, 0], [0, 0.4, 0], 0.22))], { k: 0.03, h: 0.07 }),
      silindir(boya('#33203f'), 0.13, 0.08, [0, 0.22, 0]), kure(boya('#ffe08a', { cila: 1 }), 0.07, [0, 0.26, 0], [1, 0.6, 1]),
    ];
  } },
  varil: { r: 0.5, uret: (c) => [
    yontu(boya(['#e35a48', '#3f8fcb', '#46a878'][c], { cila: 0.6, alt: ['#7f1f3f', '#1f3f80', '#17594f'][c], arasi: [0, 0.85] }), [cubuk([0, 0.36, 0], [0, 0.56, 0], 0.38, 0.38), kose([0.6, 0.84, 0.6], [0, 0.43, 0], 0.28)], { k: 0.05, h: 0.09 }),
    ...[0.16, 0.43, 0.7].map((y) => dondur(halka(boya('#ffbe5a', { cila: 1 }), 0.375, 0.038, [0, y, 0]), 1.5708)),
    silindir(boya('#4a2c50'), 0.27, 0.05, [0, 0.86, 0]), kure(boya('#ffbe5a', { cila: 1 }), 0.06, [0.12, 0.89, 0.06]),
  ] },
  firin: { r: 1.05, uret: () => [
    yontu(boya('#ef6a52', { cila: 0.7, alt: '#7a1f42', arasi: [0, 1.5] }), [cubuk([0, 0.55, 0], [0, 1, 0], 0.68, 0.6), eksi(top(0.32, [0, 0.55, 0.66], [1, 0.9, 0.6]))], { k: 0.08, h: 0.11 }),
    ...[0.32, 0.95].map((y) => dondur(halka(boya('#ffbe5a', { cila: 1 }), 0.665, 0.06, [0, y, 0]), 1.5708)),
    kure(boya('#ff8a1c', { isik: 1 }), 0.27, [0, 0.55, 0.5], [1, 0.9, 0.5]), kure(boya('#ffef8a', { isik: 1 }), 0.14, [0, 0.5, 0.6], [1.2, 0.8, 0.4]),
    ...[-0.13, 0, 0.13].map((x) => kapsul(boya('#33203f'), 0.022, 0.4, [x, 0.55, 0.67])),
    yontu(boya('#ffa445', { cila: 0.9, alt: '#b3502a', arasi: [1.4, 2.5] }), [...kivrim([[0.1, 1.5, -0.1], [0.12, 2, -0.12], [0.35, 2.3, -0.12]], 0.17, 0.15)], { h: 0.09 }),
    dondur(silindir(boya('#33203f'), 0.21, 0.1, [0.4, 2.36, -0.12]), 0, 0, -0.75),
  ] },
  boru: { r: 0.55, uret: (c) => {
    const b = boya(c ? '#5fa8dc' : '#ffa445', { cila: 0.95, alt: c ? '#2a4f94' : '#b3502a', arasi: [0, 1.3] });
    return [
      yontu(b, kivrim([[-0.4, 0, 0], [-0.4, 0.8, 0], [-0.3, 1.1, 0], [0, 1.24, 0], [0.3, 1.1, 0], [0.4, 0.8, 0], [0.4, 0, 0]], 0.18), { k: 0.05, h: 0.085 }),
      ...[-0.4, 0.4].flatMap((x) => [0.1, 0.62].map((y) => dondur(halka(boya('#6a3a58', { cila: 0.8 }), 0.19, 0.055, [x, y, 0]), 1.5708))),
      dondur(halka(boya('#ff4b42', { cila: 0.7 }), 0.17, 0.036, [0, 1.24, 0.24]), 0.1), kure(boya('#ffbe5a', { cila: 1 }), 0.06, [0, 1.24, 0.24]),
    ];
  } },
  fener: { r: 0.3, uret: () => [
    silindir(boya('#4a2c50', { cila: 0.5 }), 0.2, 0.12, [0, 0.06, 0], 0.16), kure(boya('#ffdf6a', { isik: 1 }), 0.17, [0, 0.28, 0], [1, 1.15, 1]),
    ...Array.from({ length: 4 }, (_, i) => kapsul(boya('#4a2c50'), 0.022, 0.32, [Math.cos(i * 1.57 + 0.78) * 0.17, 0.28, Math.sin(i * 1.57 + 0.78) * 0.17])),
    silindir(boya('#ffbe5a', { cila: 1 }), 0.21, 0.09, [0, 0.5, 0], 0.09), halka(boya('#4a2c50'), 0.07, 0.022, [0, 0.6, 0]),
  ] },
  kulce: { r: 0.6, uret: () => [[-0.22, 0.1, 0], [0.22, 0.1, 0.03], [0, 0.29, 0.01]].map(([x, y, z], i) => yontu(boya('#ffc24a', { cila: 1, alt: '#c0662a', arasi: [y - 0.1, y + 0.1] }), [kose([0.38, 0.17, 0.62], [x, y, z], 0.05, [0, i * 0.12, 0])], { h: 0.07 })) },
  ray: { r: 0.2, uret: () => [
    ...[-0.9, -0.45, 0, 0.45, 0.9].map((x) => kutu(boya('#8a4a3a'), [0.17, 0.08, 1], [x, 0.04, 0], 0.03)),
    ...[-0.32, 0.32].map((z) => kutu(boya('#b9a6d0', { cila: 1 }), [2.35, 0.1, 0.08], [0, 0.12, z], 0.03)),
  ] },
  vagon: { r: 0.8, uret: () => [
    yontu(boya('#4f93d0', { cila: 0.8, alt: '#203c7c', arasi: [0.2, 0.85] }), [kose([1.15, 0.6, 0.8], [0, 0.55, 0], 0.14), eksi(kose([0.9, 0.5, 0.56], [0, 0.88, 0], 0.1))], { k: 0.04, h: 0.085 }),
    kutu(boya('#ffbe5a', { cila: 1 }), [1.2, 0.1, 0.1], [0, 0.4, 0.4], 0.04),
    ...[-0.36, 0.36].flatMap((x) => [-0.38, 0.38].map((z) => dondur(silindir(boya('#4a3a60', { cila: 0.7 }), 0.19, 0.1, [x, 0.24, z]), 1.5708))),
    ...[[-0.25, 0.8, 0.08], [0.12, 0.84, -0.08], [0.33, 0.78, 0.12], [-0.05, 0.78, 0.16]].map(([x, y, z], i) => yontu(boya(i % 2 ? '#3a2b55' : '#54417a', { cila: 0.7 }), [kose([0.32, 0.27, 0.28], [x, y, z], 0.08, [i, i * 2, 0.3])], { h: 0.08 })),
    kure(boya('#ff8a1c', { isik: 1 }), 0.1, [0.02, 0.93, 0.06]), kure(boya('#ffd04a', { isik: 1 }), 0.07, [-0.33, 0.93, 0.02]),
  ] },
};
const CESIT = 3;

// Dekor modeli: modelOlustur('dekor', 'agac', 1)
export const dekor = (ad, cesit = 0) => ({ nesne: grup(kaynak(`dekor.${ad}.${cesit}`, () => kabaCiz(() => DEKOR[ad].uret(cesit % CESIT)))) });
export const dekorGolgesi = (ad) => DEKOR[ad].r;
