// Mantar Köyü'nün evleri, fener ve zıpzıp mantarları, eşyaları ve büyük süsleri
import { boya, dondur, duz, goz, grup, hale, halka, kabaCiz, kapsul, kaynak, kure, kutu, silindir, yontu } from './sekiller.js';
import { cubuk, eksi, kivrim, kose, top } from './yontma.js';

const tek = (ad, uret, kaba = false) => ({ nesne: grup(kaynak(ad, kaba ? () => kabaCiz(uret) : uret)) });
const cevre = (adet, f, bas = 0) => Array.from({ length: adet }, (_, i) => f(bas + (i / adet) * Math.PI * 2, i));
const SAP = boya('#fff0d6', { alt: '#b98a86', arasi: [0, 0.9] });
const AHSAP = boya('#a8683f', { alt: '#4f2c3a', arasi: [0, 1.1] });
const KOYU = boya('#2d1a40', { cila: 0.4 });
const PIRINC = boya('#ffc24a', { cila: 1, isik: 0.12 });
const CAM = boya('#ffe48a', { isik: 1 });
const TURKUAZ = boya('#5ff0d4', { isik: 0.85 });
const YOSUN = boya('#7fc95a', { alt: '#2a6a50', arasi: [0, 0.5] });
// [açık, koyu] şapka renkleri
const SAPKA = [['#ff5f7a', '#a01f55'], ['#ff9a3d', '#b04a24'], ['#b56bff', '#5a2a9f']];
const sapka = ([acik, koyu], r, y, [ex, ey, ez] = [1, 0.7, 1]) => yontu(boya(acik, { cila: 0.85, alt: koyu, arasi: [y - r * 0.15, y + r * 0.5] }), [
  top(r, [0, y, 0], [ex, ey, ez]), eksi(top(r, [0, y - r * ey * 0.62, 0], [ex * 1.04, ey * 0.72, ez * 1.04]))], { k: 0.04, h: Math.max(0.05, r * 0.085) });
// Şapkanın üstündeki benekler: yüzeye oturur
const benek = (r, y, [ex, ey, ez], liste, renk = '#fff6e4') => liste.map(([a, e, s]) => {
  const c = Math.cos(e), k = [Math.sin(a) * c * r * ex, y + Math.sin(e) * r * ey, Math.cos(a) * c * r * ez];
  const m = kure(boya(renk, { isik: 0.25 }), s, k, [1, 1, 0.45]);
  m.rotation.set(-e * 0.9, a, 0, 'YXZ');
  return m;
});
const pencere = (x, y, z, s = 1) => [
  dondur(silindir(AHSAP, 0.18 * s, 0.07, [x, y, z]), Math.PI / 2), dondur(silindir(CAM, 0.135 * s, 0.075, [x, y, z + 0.012]), Math.PI / 2),
  kutu(AHSAP, [0.28 * s, 0.035, 0.04], [x, y, z + 0.045], 0.012), kutu(AHSAP, [0.035, 0.28 * s, 0.04], [x, y, z + 0.045], 0.012),
];

// Mantar ev. cesit 0-2: şapka rengi ve ek parça
export function mantarEv(cesit) {
  const olcu = [1.28, 0.66, 1.12], y = 1.12;
  const govde = kaynak(`mantarEv${cesit}`, () => [
    yontu(SAP, [cubuk([0, 0.05, 0], [0, 1.1, 0], 0.78, 0.6), top(0.86, [0, 0.02, 0], [1.04, 0.22, 0.96])], { k: 0.12, h: 0.1 }),
    sapka(SAPKA[cesit], 1.02, y, olcu),
    ...benek(1.02, y, olcu, [[0, 0.95, 0.19], [0.75, 0.6, 0.15], [-0.8, 0.68, 0.17], [0.15, 0.36, 0.13], [1.5, 0.42, 0.14], [-1.5, 0.34, 0.12], [-0.45, 0.3, 0.09], [2.7, 0.6, 0.16]]),
    // Yuvarlak kapı ve basamağı
    dondur(silindir(AHSAP, 0.32, 0.1, [0, 0.38, 0.68]), Math.PI / 2), dondur(silindir(boya(['#3f9fb0', '#5fa04a', '#e2853f'][cesit], { alt: '#2b3350', arasi: [-0.3, 0.4] }), 0.26, 0.12, [0, 0.38, 0.69]), Math.PI / 2),
    kure(PIRINC, 0.036, [0.13, 0.38, 0.77]), yontu(boya('#a79bc0', { alt: '#5f5480', arasi: [0, 0.15] }), [kose([0.6, 0.12, 0.34], [0, 0.04, 0.86], 0.05)], { h: 0.06 }),
    ...pencere(-0.47, 0.66, 0.5, 0.85).map((m) => dondur(m, m.rotation.x, m.rotation.y, m.rotation.z)), ...pencere(0.47, 0.66, 0.5, 0.85),
    // Şapkadan çıkan eğri baca
    yontu(boya('#8f7a9f', { alt: '#4a3a68', arasi: [1.3, 2.2] }), kivrim([[0.48, 1.4, -0.14], [0.5, 1.85, -0.14], [0.42, 2.05, -0.14]], 0.12, 0.13), { h: 0.06 }),
    ...(cesit === 1 ? [yontu(AHSAP, [cubuk([1, 0, 0.4], [1, 0.42, 0.4], 0.2, 0.18)], { h: 0.06 }), dondur(halka(PIRINC, 0.2, 0.025, [1, 0.26, 0.4]), Math.PI / 2)]
      : [yontu(boya(SAPKA[(cesit + 1) % 3][0], { cila: 0.8, alt: SAPKA[(cesit + 1) % 3][1], arasi: [0.2, 0.42] }), [top(0.27, [1, 0.3, 0.42], [1, 0.66, 1])], { h: 0.06 }), yontu(SAP, [cubuk([1, 0, 0.42], [1, 0.26, 0.42], 0.11, 0.08)], { h: 0.05 })]),
  ]);
  return { nesne: grup(govde, hale('#ffcf6a', 1.1, [0, 0.62, 0.95])) };
}

// Fener mantarı: sönükken soluk mavi, yanınca şapkası ışır
export function fenerMantari() {
  const sap = kaynak('fener.sap', () => [
    yontu(boya('#e6ecff', { alt: '#6a6fae', arasi: [0, 0.6] }), [cubuk([0, 0, 0], [0.02, 0.62, 0], 0.17, 0.1), top(0.24, [0, 0, 0], [1.1, 0.35, 1.1])], { k: 0.06, h: 0.05 }),
    dondur(halka(boya('#aeb8e8', { alt: '#5f5a9a', arasi: [0.3, 0.5] }), 0.14, 0.035, [0.01, 0.42, 0]), Math.PI / 2),
  ]);
  const ciz = (ad, b, nokta) => kaynak(ad, () => [
    yontu(b, [top(0.36, [0.02, 0.68, 0], [1, 0.78, 1]), eksi(top(0.36, [0.02, 0.48, 0], [1.05, 0.6, 1.05]))], { k: 0.03, h: 0.05 }),
    ...cevre(6, (a) => kure(nokta, 0.045, [0.02 + Math.sin(a) * 0.3, 0.6, Math.cos(a) * 0.3])), kure(nokta, 0.07, [0.02, 0.95, 0.04], [1, 0.5, 1]),
  ]);
  const sonuk = ciz('fener.sonuk', boya('#7f8cc8', { cila: 0.6, alt: '#3d3f7a', arasi: [0.5, 0.95] }), boya('#a9b4e6'));
  const yanik = ciz('fener.yanik', boya('#ffe27a', { isik: 0.92, alt: '#ff9a3d', arasi: [0.5, 0.9] }), boya('#fffbe0', { isik: 1 }));
  const isik = hale('#ffcf5a', 2, [0.02, 0.66, 0.25]);
  const nesne = grup(sap, sonuk, yanik, isik);
  let boy = 0;
  return {
    nesne,
    guncelle({ yaniyor }, dt, t) {
      sonuk.visible = !yaniyor;
      yanik.visible = isik.visible = yaniyor;
      boy += ((yaniyor ? 1 : 0) - boy) * Math.min(1, dt * 7);
      nesne.scale.setScalar(1 + Math.sin(boy * Math.PI) * 0.35 + boy * 0.08);
      isik.scale.setScalar(1.9 + Math.sin(t * 3 + nesne.id) * 0.16);
    },
  };
}

// Zıpzıp mantar: bombayı geri fırlatan yaylı şapka
export function zipzip() {
  const alt = kaynak('zipzip.alt', () => [
    yontu(boya('#f4eaff', { alt: '#7f5fae', arasi: [0, 0.4] }), [cubuk([0, 0, 0], [0, 0.34, 0], 0.32, 0.24), top(0.4, [0, 0, 0], [1.05, 0.3, 1.05])], { k: 0.07, h: 0.06 }),
    ...[0.14, 0.25, 0.36].map((y, i) => dondur(halka(TURKUAZ, 0.31 - i * 0.025, 0.035, [0, y, 0]), Math.PI / 2)),
  ]);
  const ust = grup(kaynak('zipzip.ust', () => [
    yontu(boya('#3fe0c8', { cila: 1, isik: 0.18, alt: '#1a6f9a', arasi: [-0.1, 0.32] }), [top(0.52, [0, 0.04, 0], [1, 0.62, 1]), eksi(top(0.52, [0, -0.2, 0], [1.05, 0.5, 1.05]))], { k: 0.05, h: 0.055 }),
    ...benek(0.52, 0.04, [1, 0.62, 1], [[0, 1.2, 0.12], [1.1, 0.75, 0.09], [-1.1, 0.7, 0.1], [2.4, 0.7, 0.1], [-2.3, 0.75, 0.09]], '#eafff8'),
    ...[-1, 1].flatMap((y) => goz(y * 0.16, 0.05, 0.46, 0.085, '#7a3fd0')), kapsul(KOYU, 0.018, 0.07, [0, -0.06, 0.51]),
  ]));
  ust.position.y = 0.44;
  const nesne = grup(alt, ust, hale('#3fe0c8', 1.5, [0, 0.2, 0.3]));
  nesne.scale.setScalar(1.15);
  let yay = 0;
  return {
    nesne,
    zipla() { yay = 1; },
    guncelle(d, dt, t) {
      yay = Math.max(0, yay - dt * 1.8);
      const s = Math.sin(yay * 20) * yay * 0.42 + Math.sin(t * 2.4 + nesne.id) * 0.025;
      ust.scale.set(1 - s * 0.5, 1 + s, 1 - s * 0.5);
      ust.position.y = 0.44 + s * 0.22;
    },
  };
}

// ---- Kırılanlar
export const curuk = () => tek('curuk', () => [
  yontu(boya('#a8704a', { alt: '#4a2c40', arasi: [0, 0.6] }), [cubuk([-0.42, 0.28, 0], [0.42, 0.28, 0], 0.29, 0.27), cubuk([0.1, 0.4, 0.08], [0.24, 0.68, 0.16], 0.1, 0.07), eksi(cubuk([0.4, 0.28, 0], [0.8, 0.28, 0], 0.19, 0.21)), eksi(top(0.12, [-0.1, 0.44, 0.24]))], { k: 0.03, h: 0.065 }),
  dondur(silindir(boya('#e8b988'), 0.23, 0.05, [-0.68, 0.28, 0]), 0, 0, Math.PI / 2), dondur(halka(boya('#b0704a'), 0.13, 0.016, [-0.71, 0.28, 0]), 0, Math.PI / 2),
  yontu(YOSUN, [top(0.2, [-0.2, 0.54, 0], [1.4, 0.35, 0.9])], { h: 0.06 }), ...[[0.02, 0.6, 0.1, 0.09], [0.14, 0.55, -0.12, 0.07]].flatMap(([x, y, z, s]) => [kure(boya('#ff9a3d', { cila: 0.8 }), s, [x, y + s, z], [1, 0.65, 1]), kapsul(SAP, s * 0.35, s, [x, y + s * 0.3, z])]),
]);
export const mantarcik = (c = 0) => tek(`mantarcik${c}`, () => [[0, 0, 1], [0.34, 0.14, 0.66], [-0.3, 0.2, 0.56]].flatMap(([x, z, s], i) => {
  const u = grup(yontu(SAP, [cubuk([0, 0, 0], [0, 0.36, 0], 0.17, 0.12)], { h: 0.06 }), sapka(SAPKA[(c + (i > 1)) % 3], 0.4, 0.42, [1, 0.72, 1]), ...benek(0.4, 0.42, [1, 0.72, 1], [[0, 0.9, 0.07], [1, 0.5, 0.06], [-0.9, 0.55, 0.065], [0.2, 0.25, 0.045]]));
  u.position.set(x, 0, z); u.scale.setScalar(s);
  return [u];
}));

// ---- Yol kenarları: ekseni x boyunca, boyu 1
export const kutukCit = () => tek('kutukCit', () => [
  yontu(boya('#a8704a', { alt: '#54304a', arasi: [0, 0.36] }), [cubuk([-0.5, 0.15, 0], [0.5, 0.15, 0.02], 0.15, 0.13), cubuk([-0.2, 0.2, 0.04], [-0.28, 0.4, 0.08], 0.06, 0.035)], { k: 0.02, h: 0.075 }),
  yontu(YOSUN, [top(0.15, [0.16, 0.27, 0], [1.4, 0.35, 0.8])], { h: 0.06 }),
], true);
export const mantarCit = () => tek('mantarCit', () => [[-0.36, 0.05, 0.72, 0], [0.02, -0.03, 1, 1], [0.38, 0.04, 0.8, 2]].flatMap(([x, z, s, c]) => {
  const u = grup(yontu(SAP, [cubuk([0, 0, 0], [0, 0.2, 0], 0.09, 0.065)], { h: 0.055 }), yontu(boya(SAPKA[c][0], { cila: 0.8, alt: SAPKA[c][1], arasi: [0.16, 0.36] }), [top(0.21, [0, 0.24, 0], [1, 0.66, 1])], { h: 0.06 }), kure(boya('#fff6e4', { isik: 0.2 }), 0.045, [0.03, 0.36, 0.08], [1, 0.6, 1]));
  u.position.set(x, 0, z); u.scale.setScalar(s);
  return [u];
}), true);
export const sazCit = () => tek('sazCit', () => [
  yontu(boya('#5fae7a', { alt: '#1f5560', arasi: [0, 0.5] }), Array.from({ length: 9 }, (_, i) => { const x = (i / 8 - 0.5) * 0.96; return cubuk([x, 0, (i % 2) * 0.08 - 0.04], [x + ((i * 7) % 5 - 2) * 0.03, 0.36 + ((i * 5) % 4) * 0.07, (i % 3) * 0.05 - 0.05], 0.05, 0.018); }), { k: 0.015, h: 0.05 }),
  ...[-0.28, 0.14].map((x, i) => kapsul(boya('#a8603f', { alt: '#5a3040', arasi: [-0.1, 0.1] }), 0.045, 0.13, [x, 0.56 + i * 0.06, 0])),
], true);
// Bataklık köprüsünün kenarı: iple bağlı kütükler
export const kutukIskele = () => tek('kutukIskele', () => [
  dondur(kapsul(boya('#8f5f48', { alt: '#4a2c40', arasi: [-0.08, 0.1] }), 0.1, 0.82, [0, 0.05, 0]), 0, 0, Math.PI / 2),
  duz(boya('#6f4644', { alt: '#2a1f40', arasi: [-0.5, 0.2] }), [0.14, 0.8, 0.14], [0.02, -0.26, 0.03]), dondur(halka(boya('#e8cf9a'), 0.105, 0.022, [0.02, 0.05, 0]), 0, Math.PI / 2),
], true);

// ---- Büyük süsler
export const devMantar = () => tek('devMantar', () => {
  const o = [1.15, 0.62, 1.15];
  return [
    yontu(SAP, [...kivrim([[0, 0, 0], [0.06, 0.6, 0], [0, 1.22, -0.04]], 0.3, 0.2), top(0.36, [0, 0, 0], [1.15, 0.35, 1.1])], { k: 0.08, h: 0.085 }),
    dondur(halka(boya('#fff6e4', { alt: '#c99a94', arasi: [0.8, 1] }), 0.24, 0.07, [0.03, 0.92, 0]), Math.PI / 2 - 0.1),
    sapka(SAPKA[2], 0.86, 1.28, o), ...benek(0.86, 1.28, o, [[0.1, 1.05, 0.16], [0.9, 0.6, 0.13], [-0.75, 0.68, 0.14], [0.2, 0.42, 0.1], [2.4, 0.7, 0.14], [-1.8, 0.4, 0.1]], '#7ff5dd'),
    ...[[0.42, 0.2, 0.5], [-0.38, 0.28, 0.4]].flatMap(([x, z, s], i) => [kapsul(SAP, 0.06 * s * 2, 0.16 * s * 2, [x, 0.15 * s * 2, z]), kure(boya(SAPKA[i][0], { cila: 0.8 }), 0.2 * s * 2, [x, 0.33 * s * 2, z], [1, 0.62, 1])]),
  ];
}, true);
export function kurbaga() {
  const nesne = grup(kaynak('kurbaga', () => [
    yontu(boya('#6fd06a', { cila: 0.8, alt: '#1f6a5a', arasi: [0, 0.34] }), [top(0.25, [0, 0.17, 0], [1.05, 0.78, 1]), ...[-1, 1].flatMap((y) => [top(0.085, [y * 0.12, 0.35, 0.1]), top(0.13, [y * 0.23, 0.08, -0.06], [0.8, 0.7, 1.2]), top(0.06, [y * 0.17, 0.03, 0.22], [1.3, 0.5, 1.3])])], { k: 0.04, h: 0.045 }),
    yontu(boya('#eaffc0'), [top(0.17, [0, 0.13, 0.13], [1, 0.75, 0.8])], { h: 0.05 }),
    ...[-1, 1].flatMap((y) => goz(y * 0.12, 0.37, 0.15, 0.06, '#ffb02a')), dondur(halka(KOYU, 0.1, 0.012, [0, 0.27, 0.235], Math.PI), Math.PI),
  ]));
  let bekle = 1 + Math.random() * 5;
  return { nesne, guncelle(d, dt, t) { bekle -= dt; if (bekle < -0.5) bekle = 2 + Math.random() * 6; const u = bekle < 0 ? Math.sin((-bekle / 0.5) * Math.PI) : 0; nesne.position.y = u * 0.42; nesne.scale.set(1, 1 + u * 0.18 + Math.sin(t * 4 + nesne.id) * 0.02, 1); } };
}
// Bekçi kulübesi: içinde bekçi horul horul uyur
export function bekciKulubesi() {
  const govde = kaynak('bekciKulubesi', () => [
    yontu(boya('#8f6aa8', { alt: '#4a2f68', arasi: [0, 1.2] }), [kose([1.15, 1.3, 0.95], [0, 0.65, 0], 0.09), eksi(kose([0.78, 0.86, 0.8], [0, 0.72, 0.34], 0.14))], { k: 0.03, h: 0.085 }),
    ...[-0.52, 0.52].map((x) => kutu(AHSAP, [0.13, 1.3, 0.13], [x, 0.65, 0.46], 0.04)), kutu(AHSAP, [1.2, 0.13, 0.22], [0, 0.32, 0.5], 0.05),
    yontu(boya('#ff9a3d', { cila: 0.7, alt: '#a8402c', arasi: [1.25, 1.95] }), [top(0.98, [0, 1.3, -0.12], [1, 0.62, 0.72]), eksi(kose([2.4, 0.8, 2.4], [0, 0.88, 0], 0.05))], { k: 0.04, h: 0.085 }), ...benek(0.98, 1.3, [1, 0.62, 0.72], [[0.2, 0.9, 0.15], [-0.7, 0.55, 0.13], [0.95, 0.5, 0.12], [0.1, 0.35, 0.08]]).map((b) => { b.position.z -= 0.12; return b; }),
    kapsul(KOYU, 0.022, 0.2, [0.62, 1.12, 0.52]), kure(CAM, 0.1, [0.62, 0.92, 0.52], [1, 1.2, 1]), silindir(KOYU, 0.09, 0.05, [0.62, 1.04, 0.52]),
  ]);
  // Uyuyan bekçi: çizgili gece başlığı yana düşmüş, bıyığı pervaza yatmış
  const bekci = grup(kaynak('bekciUyuyan', () => [
    yontu(boya('#3f5fa8', { alt: '#22305f', arasi: [0.3, 0.7] }), [top(0.34, [0, 0.5, 0.2], [1.05, 0.8, 0.8])], { h: 0.06 }), kure(boya('#ffcf9f', { cila: 0.3 }), 0.23, [0.02, 0.78, 0.36], [1, 0.95, 0.95]), kure(boya('#ff9a80'), 0.075, [0.02, 0.76, 0.58]),
    ...[-0.09, 0.13].map((x) => kutu(KOYU, [0.085, 0.022, 0.03], [x, 0.835, 0.565], 0.01)),
    yontu(boya('#c9c4d8', { alt: '#8d88a0', arasi: [0.6, 0.72] }), [-1, 1].flatMap((y) => kivrim([[0.02, 0.69, 0.56], [0.02 + y * 0.13, 0.65, 0.55], [0.02 + y * 0.24, 0.7, 0.48]], 0.06, 0.025)), { h: 0.036 }),
    yontu(boya('#4f7fd0', { cila: 0.2 }), [top(0.235, [0.02, 0.93, 0.35], [1, 0.72, 1]), ...kivrim([[0.06, 1.03, 0.4], [0.24, 1.06, 0.5], [0.33, 0.9, 0.58]], 0.15, 0.05)], { k: 0.04, h: 0.045 }),
    dondur(halka(boya('#fff4dc'), 0.215, 0.045, [0.02, 0.9, 0.36]), Math.PI / 2 - 0.12), kure(boya('#fff4dc'), 0.075, [0.34, 0.82, 0.6]), kure(PIRINC, 0.055, [0.02, 0.98, 0.575], [1, 1, 0.5]),
  ]));
  // Uykudan yükselen Z harfleri
  const z = [0, 1, 2].map(() => grup(kaynak('bekci.z', () => [kutu(boya('#cfe6ff', { isik: 1 }), [0.2, 0.05, 0.04], [0, 0.09, 0], 0.012), kutu(boya('#cfe6ff', { isik: 1 }), [0.2, 0.05, 0.04], [0, -0.09, 0], 0.012), dondur(kutu(boya('#cfe6ff', { isik: 1 }), [0.23, 0.05, 0.04], [0, 0, 0], 0.012), 0, 0, 0.78)], undefined, 0)));
  const nesne = grup(govde, hale('#ffcf6a', 1.4, [0.62, 0.92, 0.7]), ...z, bekci);
  return {
    nesne,
    guncelle(d, dt, t) {
      const uyaniyor = nesne.userData.uyandi;
      bekci.position.z = 0.34;
      bekci.position.y = uyaniyor ? 0.06 + Math.abs(Math.sin(t * 9)) * 0.05 : Math.sin(t * 1.6) * 0.012;
      z.forEach((m, i) => { const f = (t * 0.32 + i / 3) % 1; m.visible = !uyaniyor; m.position.set(0.3 + f * 0.5 + Math.sin(f * 7) * 0.08, 1.05 + f * 1.3, 0.75); m.scale.setScalar(Math.sin(f * Math.PI) * (0.7 + f * 0.7) + 0.001); });
    },
  };
}
export const kovukAgac = () => tek('kovukAgac', () => [
  yontu(boya('#9a6a5a', { alt: '#3a2448', arasi: [0, 1.9] }), [...kivrim([[0, 0, 0], [0.05, 0.9, 0], [-0.08, 1.7, 0]], 0.62, 0.4), ...cevre(6, (a) => cubuk([Math.sin(a) * 0.3, 0.25, Math.cos(a) * 0.3], [Math.sin(a) * 0.95, 0, Math.cos(a) * 0.8], 0.2, 0.07)), cubuk([0.1, 1.4, 0], [0.75, 1.95, 0.1], 0.18, 0.07), cubuk([-0.1, 1.5, 0], [-0.7, 2.1, 0], 0.17, 0.07), eksi(top(0.32, [0, 0.62, 0.5], [0.85, 1.25, 0.8]))], { k: 0.1, h: 0.095, puruz: (x, y, z) => Math.sin(Math.atan2(x, z) * 9 + y * 2) * 0.02 }),
  kure(boya('#2a1636'), 0.3, [0, 0.62, 0.34], [0.8, 1.2, 0.3]), kure(boya('#ffe48a', { isik: 1 }), 0.06, [-0.09, 0.7, 0.45]), kure(boya('#ffe48a', { isik: 1 }), 0.06, [0.09, 0.7, 0.45]),
  yontu(boya('#4f9f7a', { cila: 0.4, alt: '#1c4a5a', arasi: [1.7, 2.7] }), [top(0.62, [-0.05, 2.2, 0], [1.1, 0.7, 1]), top(0.4, [0.72, 2.05, 0.1], [1, 0.75, 1]), top(0.4, [-0.75, 2.2, 0], [1, 0.75, 1])], { k: 0.06, h: 0.11 }),
  ...[[0.56, 1.1, 0.2, 0], [-0.55, 1.35, 0.15, 1], [0.5, 0.7, 0.3, 1]].map(([x, y, z, c]) => kure(boya(SAPKA[c][0], { cila: 0.8, isik: 0.15 }), 0.2, [x, y, z], [1.1, 0.4, 1])),
], true);
export function mantarKazan() {
  const kopuk = grup(kaynak('mantarKazan.kopuk', () => [[-0.2, 0.1, 0.1], [0.16, 0.14, 0.12], [0.02, -0.16, 0.09]].map(([x, z, r]) => kure(boya('#c8ffd8', { isik: 0.8 }), r, [x, 0, z]))));
  const govde = kaynak('mantarKazan', () => [
    yontu(boya('#5a4f88', { cila: 0.9, alt: '#241a48', arasi: [0.2, 1] }), [top(0.62, [0, 0.6, 0], [1, 0.85, 1]), eksi(top(0.52, [0, 0.98, 0], [1, 0.75, 1]))], { k: 0.04, h: 0.075 }),
    dondur(halka(PIRINC, 0.55, 0.06, [0, 0.92, 0]), Math.PI / 2), silindir(boya('#7fe05a', { isik: 0.7 }), 0.5, 0.05, [0, 0.86, 0]),
    ...cevre(3, (a) => cubukAyak(a)), ...cevre(5, (a, i) => dondur(kapsul(boya(i % 2 ? '#8f5038' : '#a8653f'), 0.07, 0.4, [Math.sin(a) * 0.3, 0.07, Math.cos(a) * 0.3]), Math.PI / 2, 0, a)), kure(boya('#ff8a1c', { isik: 1 }), 0.2, [0, 0.12, 0.12], [1.3, 0.7, 1]),
    dondur(kapsul(boya('#c98a5a'), 0.045, 0.9, [0.3, 1.2, 0]), 0, 0, -0.45),
  ]);
  return { nesne: grup(govde, kopuk, hale('#a8ff7a', 1.5, [0, 0.95, 0.3])), guncelle(d, dt, t) { kopuk.position.y = 0.88 + Math.sin(t * 5) * 0.03; kopuk.rotation.y = t * 0.8; }, duman: 1.4 };
}
const cubukAyak = (a) => yontu(KOYU, [cubuk([Math.sin(a) * 0.45, 0.3, Math.cos(a) * 0.45], [Math.sin(a) * 0.56, 0, Math.cos(a) * 0.56], 0.08, 0.06)], { h: 0.05 });

// Yolların dışını dolduran küçük parçalar (cevre.js dekor listesine eklenir)
export const MANTAR_DEKORU = {
  mantarAgac: { r: 0.85, uret: (c) => {
    const o = [1.1, 0.66, 1.1], y = 1.3 + c * 0.12;
    return [
      yontu(SAP, [...kivrim([[0, 0, 0], [0.05 * (c - 1), 0.6, 0], [0, y, 0]], 0.24, 0.17), top(0.3, [0, 0, 0], [1.1, 0.35, 1.1])], { k: 0.06, h: 0.09 }),
      sapka(SAPKA[c], 0.72, y, o), ...benek(0.72, y, o, [[0.1, 1, 0.14], [1, 0.55, 0.11], [-0.8, 0.62, 0.12], [0.2, 0.36, 0.08], [2.5, 0.7, 0.12], [-2, 0.45, 0.1]]),
    ];
  } },
  isilMantar: { r: 0.4, uret: (c) => [[0, 0, 1], [0.24, 0.1, 0.65], [-0.2, 0.14, 0.5]].flatMap(([x, z, s]) => [
    kapsul(boya('#dff6ff', { alt: '#5a7fae', arasi: [-0.1, 0.1] }), 0.05 * s, 0.2 * s, [x, 0.13 * s, z]), kure(boya(['#3fe0c8', '#7fb0ff', '#c88aff'][c], { isik: 0.75 }), 0.15 * s, [x, 0.29 * s, z], [1, 0.62, 1])]) },
  egrelti: { r: 0.45, uret: (c) => [yontu(boya(['#4fa07a', '#5fae6a', '#3f8f86'][c], { alt: '#1c4a58', arasi: [0, 0.45] }), cevre(8, (a, i) => kivrim([[0, 0.04, 0], [Math.sin(a) * 0.24, 0.3 + (i % 2) * 0.08, Math.cos(a) * 0.24], [Math.sin(a) * 0.46, 0.16, Math.cos(a) * 0.46]], 0.06, 0.025), c).flat(), { k: 0.02, h: 0.065 })] },
  yosunTas: { r: 0.4, uret: (c) => [yontu(boya('#8f8ab8', { alt: '#453f70', arasi: [0, 0.4] }), [kose([0.52, 0.36, 0.44], [0, 0.12, 0], 0.13, [0.1, c, 0.1])], { h: 0.075 }), yontu(YOSUN, [top(0.19, [0.03, 0.3, 0], [1.2, 0.35, 1])], { h: 0.06 })] },
};
