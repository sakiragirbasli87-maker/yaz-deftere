// İkinci tur adaylar: ayağı yere basan hikâyelerin insan kahramanları. Oyun bunları kullanmaz.
import { boya, dondur, grup, halka, kapsul, kaynak, koni, kure, kutu, silindir, yontu } from '../../src/modeller/sekiller.js';
import { cubuk, eksi, kivrim, kose, top } from '../../src/modeller/yontma.js';
import { aynala, canlandir, gulus, kocaGoz, yumusak } from './adaylar.js';

const ayaklar = (ad, renk, taban, konc) => aynala(() => grup(kaynak(`${ad}.ayak`, () => [
  yontu(renk, [top(0.118, [0, 0.095, 0.065], [1, 0.8, 1.28]), cubuk([0, 0.1, -0.02], [0, 0.24, -0.02], 0.1, 0.092)], { h: 0.03 }),
  yontu(taban, [top(0.122, [0, 0.03, 0.065], [1.02, 0.28, 1.3])], { h: 0.028 }),
  dondur(halka(konc, 0.09, 0.027, [0, 0.23, -0.02]), Math.PI / 2),
])));
const eller = (ad, ten, kol, manset) => aynala((y) => grup(kaynak(`${ad}.el${y}`, () => [
  yontu(ten, [top(0.084, [0, -0.02, 0.02]), cubuk([-y * 0.045, 0.02, 0.04], [-y * 0.075, 0.055, 0.075], 0.031, 0.027)], { k: 0.035, h: 0.024 }),
  yontu(kol, [cubuk([-y * 0.11, 0.16, -0.05], [-y * 0.012, 0.05, -0.012], 0.08, 0.092)], { h: 0.03 }),
  dondur(halka(manset, 0.079, 0.024, [0, 0.035, 0]), 1.3, 0, y * 0.45),
])));
const yuz = (ten) => yontu(ten, [top(0.325, [0, -0.05, 0.03], [1.07, 0.95, 0.96]), ...aynala((y) => top(0.115, [y * 0.19, -0.15, 0.19])), top(0.044, [0, -0.1, 0.35]), ...aynala((y) => top(0.075, [y * 0.345, -0.07, 0.02], [0.6, 1, 0.9]))], { k: 0.07, h: 0.032 });
const yanaklar = (renk) => aynala((y) => kure(boya(renk, { isik: 0.25 }), 0.055, [y * 0.235, -0.145, 0.262], [1.05, 0.68, 0.4]));
const kaslar = (b, egim = 0.2, yuk = 0.082) => aynala((y) => dondur(kapsul(b, 0.021, 0.075, [y * 0.15, yuk, 0.325]), 0, 0, 1.57 - y * egim));
const cerceve = (b, y, r, kalin, n = 10) => yontu(b, kivrim(Array.from({ length: n + 1 }, (_, i) => [Math.sin((i / n) * 6.283) * r, y, Math.cos((i / n) * 6.283) * r * 0.92]), kalin), { h: 0.03 });

// 1. LEBLEBİ: bakkalın torunu. Kıvırcık saç, kulağında kalem, elinde veresiye defteri.
export function leblebi() {
  const ten = boya('#ffc79a', { alt: '#eb9a74', arasi: [-0.3, 0.1] });
  const sac = boya('#7a3f24', { cila: 0.35, alt: '#4a2320', arasi: [-0.05, 0.42] });
  const onluk = boya('#2f73d8', { cila: 0.2, alt: '#1c479c', arasi: [0.14, 0.46] });
  const krem = boya('#fff3dc', { alt: '#ecd0b0', arasi: [0.2, 0.5] });
  const serit = boya('#e8503f', { cila: 0.2 });
  const [solAyak, sagAyak] = ayaklar('leblebi', boya('#e8503f', { cila: 0.4, alt: '#a82c3c', arasi: [0, 0.24] }), boya('#fff3dc'), boya('#fff3dc'));
  const [solEl, sagEl] = eller('leblebi', ten, krem, serit);
  // Veresiye defteri: kalın, kenarından kâğıt taşan
  const defter = grup(kaynak('leblebi.defter', () => [
    kutu(boya('#a8342f', { cila: 0.35, alt: '#7a1f30', arasi: [-0.2, 0.2] }), [0.3, 0.38, 0.03], [0, 0, 0.047], 0.012), kutu(boya('#a8342f', { cila: 0.35 }), [0.3, 0.38, 0.03], [0, 0, -0.047], 0.012),
    kutu(boya('#a8342f', { cila: 0.35 }), [0.03, 0.38, 0.12], [-0.145, 0, 0], 0.012), kutu(boya('#fff6e0'), [0.265, 0.35, 0.075], [0, 0, 0], 0.01),
    kutu(boya('#ffe3a0'), [0.17, 0.11, 0.012], [0.01, 0.075, 0.066], 0.006), ...[0.095, 0.06].map((y) => kutu(boya('#7a4a3a'), [0.12, 0.012, 0.01], [0.01, y, 0.073], 0.003)),
    dondur(kutu(boya('#ffd64a'), [0.05, 0.11, 0.008], [0.09, 0.2, 0.012], 0.003), 0, 0, -0.2), kutu(boya('#8bd45a'), [0.045, 0.1, 0.008], [0.0, 0.205, -0.014], 0.003),
    kutu(boya('#2e1c47'), [0.02, 0.39, 0.13], [0.115, 0, 0], 0.006),
  ]));
  defter.position.set(-0.03, 0.03, 0.115);
  defter.rotation.set(-0.15, 0.25, 0.12);
  solEl.add(defter);
  const beden = kaynak('leblebi.beden', () => [
    yontu(krem, [cubuk([0, 0.3, 0], [0, 0.5, 0], 0.23, 0.15)], { k: 0.05, h: 0.032 }),
    ...[[0.5, 0.158], [0.435, 0.183]].map(([y, r]) => dondur(halka(serit, r, 0.017, [0, y, 0]), Math.PI / 2)),
    yontu(boya('#4a3a6a'), [cubuk([0, 0.2, 0], [0, 0.27, 0], 0.2, 0.22)], { h: 0.034 }),
    // Bakkal önlüğü: uzun, önde koca cep
    yontu(onluk, [cubuk([0, 0.25, 0.02], [0, 0.44, 0.022], 0.255, 0.172), eksi(kose([1, 1, 0.5], [0, 0.4, -0.27], 0.03)), eksi(kose([1, 0.2, 1], [0, 0.565, 0], 0.03)), eksi(kose([1, 0.2, 1], [0, 0.03, 0], 0.03))], { k: 0.02, h: 0.03 }),
    kutu(boya('#2459b0', { cila: 0.2 }), [0.23, 0.11, 0.035], [0, 0.27, 0.262], 0.03),
    ...[[-0.06, '#ff5c4a'], [0.0, '#ffd64a'], [0.06, '#59c26a']].map(([x, r], i) => dondur(kapsul(boya(r, { cila: 0.4 }), 0.026, 0.08, [x, 0.34 + (i % 2) * 0.016, 0.252]), -0.2, 0, -x * 2)),
    ...aynala((y) => yontu(onluk, kivrim([[y * 0.1, 0.455, 0.15], [y * 0.12, 0.535, 0.03], [y * 0.09, 0.48, -0.13]], 0.026), { h: 0.024 })),
    ...aynala((y) => dondur(yontu(onluk, [top(0.075, [y * 0.075, 0.29, -0.255], [1.1, 0.75, 0.5])], { h: 0.024 }), 0, 0, 0)), kure(onluk, 0.04, [0, 0.29, -0.262]),
  ]);
  const kafa = grup(kaynak('leblebi.kafa', () => [
    yuz(ten),
    // Kıvırcık, tepesi kabarık saç
    yontu(sac, [top(0.36, [0, 0.05, -0.08], [1.04, 0.98, 0.96]), eksi(top(0.36, [0, -0.17, 0.27], [1.08, 1, 1])),
      ...[[-0.25, 0.19, 0.14, 0.1], [-0.15, 0.245, 0.23, 0.105], [0, 0.265, 0.26, 0.115], [0.15, 0.25, 0.22, 0.105], [0.26, 0.19, 0.13, 0.1], [-0.2, 0.36, 0.06, 0.13], [0.02, 0.41, 0.08, 0.15], [0.21, 0.35, 0.04, 0.13], [-0.1, 0.42, -0.1, 0.14], [0.13, 0.42, -0.1, 0.13], [-0.32, 0.12, -0.06, 0.1], [0.33, 0.12, -0.06, 0.1], [-0.31, 0.27, -0.1, 0.11], [0.31, 0.28, -0.1, 0.11], [-0.2, 0.3, -0.29, 0.13], [0.04, 0.33, -0.32, 0.14], [0.23, 0.27, -0.27, 0.13], [-0.26, 0.09, -0.29, 0.13], [-0.05, 0.12, -0.38, 0.14], [0.18, 0.08, -0.34, 0.14], [-0.15, -0.1, -0.36, 0.12], [0.07, -0.12, -0.37, 0.12], [0.27, -0.08, -0.25, 0.11]].map(([x, y, z, r]) => top(r, [x, y, z]))], { k: 0.035, h: 0.03 }),
    // Kulağının arkasındaki kalem
    dondur(grup(silindir(boya('#ffc52e', { cila: 0.5 }), 0.03, 0.27, [0, 0, 0]), silindir(boya('#ff8f8f'), 0.031, 0.05, [0, -0.155, 0]), koni(boya('#ffe3b8'), 0.03, 0.07, [0, 0.17, 0]), koni(boya('#2e1c47'), 0.013, 0.03, [0, 0.198, 0])).translateX(0.395).translateY(0.05).translateZ(0.09), 1.25, 0.12, 0),
    ...kaslar(sac, 0.28, 0.09), ...yanaklar('#ff8468'),
    // Aralık ön dişler
    ...aynala((y) => kutu(boya('#fffaf0', { cila: 0.4 }), [0.034, 0.036, 0.016], [y * 0.0195, -0.212, 0.33], 0.007)),
  ]));
  const gozler = grup(...aynala((y) => kocaGoz(y * 0.135, 0, 0, 0.082, { renk: '#2f1a24', alt: '#7a3f1a', don: y * 0.3 })));
  gozler.position.set(0, -0.03, 0.32);
  const agiz = gulus('leblebi.agiz', boya('#8a2a3f'), 0.074, -0.19, 0.32);
  kafa.add(gozler, agiz);
  kafa.position.y = 0.88;
  const govde = grup(beden, solEl, sagEl, kafa);
  return canlandir({ solAyak, sagAyak, solEl, sagEl, govde, kafa, gozler, agiz, kolAc: 0.34, ayakAcik: 0.12, elYeri: [0.295, 0.34, 0.09] });
}

// 2. ÇAKIL: yol ekibinin patlatma çırağı. Büyük gelen baret, turuncu yelek, göğsünde ustasının telsizi.
export function cakil() {
  const ten = boya('#e8a678', { alt: '#c77a58', arasi: [-0.3, 0.1] });
  const sac = boya('#2f2640', { cila: 0.5, alt: '#1c1730', arasi: [-0.3, 0.1] });
  const yelek = boya('#ff7a1f', { cila: 0.2, alt: '#e0501c', arasi: [0.22, 0.5] });
  const parlak = boya('#f4ff8a', { cila: 0.9, isik: 0.35 });
  const gomlek = boya('#4a5f8f', { alt: '#2f3f6a', arasi: [0.2, 0.5] });
  const baret = boya('#fdfdf6', { cila: 0.8, alt: '#cfd6e6', arasi: [0.12, 0.4] });
  const kara = boya('#2e2a3d', { cila: 0.5 });
  const [solAyak, sagAyak] = ayaklar('cakil', boya('#c9853f', { cila: 0.25, alt: '#8a5228', arasi: [0, 0.24] }), kara, boya('#e8c89a'));
  const [solEl, sagEl] = eller('cakil', boya('#ffcf4a', { cila: 0.2, alt: '#e09a2a', arasi: [-0.1, 0.06] }), gomlek, boya('#e0862a'));
  const beden = kaynak('cakil.beden', () => [
    yontu(boya('#3a4670'), [cubuk([0, 0.2, 0], [0, 0.27, 0], 0.2, 0.215)], { h: 0.034 }),
    yontu(gomlek, [cubuk([0, 0.33, 0], [0, 0.53, 0], 0.2, 0.13)], { k: 0.05, h: 0.032 }),
    yontu(yelek, [cubuk([0, 0.29, 0], [0, 0.49, 0], 0.245, 0.17), eksi(kose([0.09, 1, 0.4], [0, 0.6, 0.27], 0.03)), eksi(kose([1, 0.2, 1], [0, 0.075, 0], 0.03))], { k: 0.03, h: 0.03 }),
    dondur(halka(parlak, 0.25, 0.026, [0, 0.27, 0]), Math.PI / 2),
    ...aynala((y) => [1, -1].map((o) => dondur(kutu(parlak, [0.05, 0.25, 0.022], [y * 0.112, 0.385, o * 0.182], 0.01), -o * 0.4, y * o * 0.5, 0))).flat(),
    // Alet kemeri
    dondur(halka(boya('#7a4530', { cila: 0.3 }), 0.232, 0.028, [0, 0.205, 0]), Math.PI / 2), kutu(boya('#8a5236'), [0.1, 0.12, 0.07], [-0.21, 0.17, 0.12], 0.025), dondur(kapsul(boya('#d9534a', { cila: 0.5 }), 0.022, 0.1, [-0.2, 0.25, 0.13]), 0, 0, 0.15),
    // Sırtında makaralı fünye kablosu
    dondur(grup(silindir(boya('#e23f3a', { cila: 0.3 }), 0.1, 0.15, [0, 0, 0]), silindir(boya('#ffd23a', { cila: 0.4 }), 0.15, 0.03, [0, 0.085, 0]), silindir(boya('#ffd23a', { cila: 0.4 }), 0.15, 0.03, [0, -0.085, 0]), ...[-0.045, 0, 0.045].map((h) => dondur(halka(boya('#b82a34'), 0.1, 0.014, [0, h, 0]), Math.PI / 2))).translateY(0.41).translateZ(-0.29), 0, 0, Math.PI / 2),
  ]);
  // Telsiz: göğüs cebinde, ustası konuşunca ışığı yanar
  const telsiz = grup(kaynak('cakil.telsiz', () => [
    kutu(kara, [0.11, 0.17, 0.065], [0, 0, 0], 0.02), ...[0.035, 0.012, -0.011].map((y) => kutu(boya('#6a6680'), [0.07, 0.01, 0.01], [0, y, 0.034], 0.003)), kapsul(kara, 0.014, 0.16, [0.036, 0.15, 0]), kure(boya('#e23f3a'), 0.02, [0.036, 0.24, 0]), kutu(boya('#ffcf4a'), [0.06, 0.03, 0.012], [0, -0.045, 0.034], 0.006),
  ]));
  const lamba = grup(kaynak('cakil.lamba', () => [kure(boya('#6dff7a', { isik: 1 }), 0.018, [0, 0, 0])], undefined, 0));
  lamba.position.set(-0.03, 0.095, 0.02);
  telsiz.add(lamba);
  telsiz.position.set(0.105, 0.42, 0.21);
  telsiz.rotation.set(-0.22, 0.2, -0.08);
  const orgu = grup(kaynak('cakil.orgu', () => [
    yontu(sac, [top(0.085, [0, 0, 0]), top(0.08, [0.02, -0.11, 0.015]), top(0.072, [0.03, -0.21, 0.03]), top(0.06, [0.03, -0.3, 0.04])], { k: 0.02, h: 0.026 }),
    dondur(halka(boya('#ff7a1f'), 0.045, 0.022, [0.03, -0.355, 0.045]), Math.PI / 2), yontu(sac, [cubuk([0.03, -0.36, 0.045], [0.035, -0.45, 0.06], 0.045, 0.02)], { h: 0.024 }),
  ]));
  orgu.position.set(0.29, -0.13, 0.0);
  const kafa = grup(orgu, kaynak('cakil.kafa', () => [
    yuz(ten),
    yontu(sac, [top(0.37, [0, 0.02, -0.075], [1.03, 0.98, 0.98]), eksi(top(0.36, [0, -0.17, 0.27], [1.06, 1, 1])), ...kivrim([[-0.02, 0.2, 0.29], [-0.14, 0.12, 0.315], [-0.27, 0.0, 0.25]], 0.07, 0.03), ...kivrim([[0.04, 0.2, 0.29], [0.16, 0.13, 0.3], [0.28, 0.02, 0.22]], 0.065, 0.03)], { k: 0.04, h: 0.03 }),
    // Büyük gelen baret
    dondur(grup(
      yontu(baret, [top(0.385, [0, 0.2, -0.03], [1.05, 0.86, 1.08]), eksi(kose([1.4, 0.6, 1.4], [0, -0.1, 0], 0.03))], { k: 0.03, h: 0.034 }),
      kure(baret, 0.44, [0, 0.205, 0.02], [1, 0.07, 1.07]),
      ...[-0.12, 0, 0.12].map((x) => { const sirt = dondur(halka(baret, 0.412 - Math.abs(x) * 0.16, 0.028, [x, 0.2, -0.03], Math.PI), 0, Math.PI / 2); sirt.scale.y = 0.81; return sirt; }),
      // Ön yüzünde çıkartma ve çizik
      dondur(kutu(boya('#ff7a1f', { cila: 0.4 }), [0.13, 0.1, 0.02], [0, 0.325, 0.385], 0.02), -0.35), dondur(kutu(boya('#fff3dc'), [0.075, 0.02, 0.022], [0, 0.335, 0.388], 0.006), -0.35),
      dondur(kutu(boya('#f3b0a0'), [0.11, 0.035, 0.015], [-0.235, 0.37, 0.23], 0.012), -0.4, -0.75, 0.6),
    ), -0.05, 0, 0.09),
    ...kaslar(sac, 0.12, 0.085), ...yanaklar('#ff7a5a'),
    // Burnunda yara bandı
    dondur(kutu(boya('#ffe0b8'), [0.1, 0.036, 0.02], [0, -0.075, 0.388], 0.014), 0, 0, -0.12),
  ]));
  const gozler = grup(...aynala((y) => kocaGoz(y * 0.135, 0, 0, 0.08, { renk: '#1f2a3a', alt: '#2f7a5a', don: y * 0.3 })));
  gozler.position.set(0, -0.035, 0.32);
  const agiz = gulus('cakil.agiz', boya('#7a2438'), 0.066, -0.2, 0.32);
  kafa.add(gozler, agiz);
  kafa.position.y = 0.88;
  const govde = grup(beden, telsiz, solEl, sagEl, kafa);
  return canlandir({ solAyak, sagAyak, solEl, sagEl, govde, kafa, gozler, agiz, kolAc: 0.32, ayakAcik: 0.118, elYeri: [0.295, 0.34, 0.08], ek({ s, dt, t }) {
    lamba.visible = t % 1.6 < 0.9;
    orgu.rotation.z = yumusak(orgu.rotation.z, 0.12 + s * 0.22 + Math.sin(t * 2) * 0.03, dt);
  } });
}

// 3. İBİK: ninesinin diktiği horoz kostümüyle yarışa giren çocuk. Kuyruğu eski perdeden.
export function ibik() {
  const ten = boya('#ffc79a', { alt: '#ec9a78', arasi: [-0.3, 0.1] });
  const tuy = boya('#fff6e2', { alt: '#f0cfa0', arasi: [-0.35, 0.25] });
  const tuyB = boya('#fff6e2', { alt: '#f0cfa0', arasi: [0.15, 0.5] });
  const kirmizi = boya('#f0403a', { cila: 0.35, alt: '#b8243f', arasi: [0.25, 0.6] });
  const turuncu = boya('#ffab2e', { cila: 0.35, alt: '#e87a22', arasi: [0, 0.24] });
  const dikis = boya('#c2785a');
  const [solAyak, sagAyak] = aynala(() => grup(kaynak('ibik.ayak', () => [
    yontu(turuncu, [top(0.1, [0, 0.07, 0.03], [1, 0.75, 1]), ...[-0.085, 0, 0.085].map((x) => cubuk([x * 0.4, 0.05, 0.06], [x, 0.04, 0.2], 0.05, 0.042)), cubuk([0, 0.08, -0.02], [0, 0.22, -0.02], 0.07, 0.07)], { k: 0.025, h: 0.028 }),
    dondur(halka(boya('#fff6e2'), 0.085, 0.035, [0, 0.215, -0.02]), Math.PI / 2),
  ])));
  const [solEl, sagEl] = aynala((y) => grup(kaynak(`ibik.el${y}`, () => [
    yontu(ten, [top(0.08, [0, -0.035, 0.03]), cubuk([-y * 0.045, 0.005, 0.05], [-y * 0.07, 0.04, 0.085], 0.03, 0.026)], { k: 0.035, h: 0.024 }),
    // Kanat kol: ucu üç tüylü
    yontu(tuyB, [cubuk([-y * 0.11, 0.17, -0.05], [y * 0.01, 0.045, -0.02], 0.085, 0.1), ...[0, 1, 2].map((i) => cubuk([y * 0.02, 0.09 - i * 0.02, -0.04 - i * 0.03], [y * (0.13 - i * 0.03), 0.02 - i * 0.055, -0.08 - i * 0.03], 0.05, 0.028))], { k: 0.025, h: 0.028 }),
    dondur(halka(kirmizi, 0.08, 0.02, [0, 0.015, 0.01]), 1.3, 0, y * 0.35),
  ])));
  const beden = kaynak('ibik.beden', () => [
    yontu(tuyB, [cubuk([0, 0.31, 0], [0, 0.48, 0], 0.255, 0.18), ...Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * 6.283; return top(0.066, [Math.sin(a) * 0.215, 0.165, Math.cos(a) * 0.215], [1, 1.3, 1]); })], { k: 0.045, h: 0.032 }),
    // Sarı göğüs yaması ve yarış numarası
    kutu(boya('#fffdf5'), [0.19, 0.15, 0.03], [0, 0.35, 0.235], 0.02),
    kutu(boya('#2e1c47'), [0.02, 0.085, 0.014], [-0.04, 0.35, 0.252], 0.005), ...[0.387, 0.35, 0.313].map((y) => kutu(boya('#2e1c47'), [0.05, 0.016, 0.014], [0.025, y, 0.252], 0.004)), kutu(boya('#2e1c47'), [0.016, 0.085, 0.014], [0.045, 0.35, 0.252], 0.004), kutu(boya('#2e1c47'), [0.016, 0.045, 0.014], [0.005, 0.369, 0.252], 0.004),
    ...aynala((y) => kure(boya('#ffd64a', { cila: 1 }), 0.014, [y * 0.08, 0.41, 0.255])),
    // Yamalar
    dondur(kutu(boya('#7ac4e8'), [0.1, 0.09, 0.03], [-0.2, 0.26, 0.135], 0.02), 0, -0.95, 0.15),
    ...[-0.03, 0.01, 0.05].map((d) => dondur(kapsul(dikis, 0.006, 0.02, [-0.17 - d * 0.6, 0.312, 0.168 - d * 0.8]), 0.2, 0, 0)),
    // Fular
    cerceve(kirmizi, 0.525, 0.175, 0.055),
    // Perdeden kuyruk: çiçekli, rengârenk
    ...[[-0.13, '#5ab0e0', 0.0], [-0.065, '#f0403a', 0.07], [0, '#ffb02e', 0.1], [0.065, '#59b86a', 0.07], [0.13, '#8a62d0', 0.0]].map(([x, r, y]) => yontu(boya(r, { cila: 0.15 }), kivrim([[x * 0.3, 0.3, -0.2], [x * 0.9, 0.44 + y, -0.36], [x * 1.7, 0.5 + y, -0.46], [x * 2.1, 0.41 + y, -0.54]], 0.045, 0.06), { h: 0.028 })),
  ]);
  const ibikler = grup(kaynak('ibik.tepe', () => [yontu(kirmizi, [top(0.095, [0, 0.0, 0.15], [0.62, 1.05, 1]), top(0.125, [0, 0.055, 0.0], [0.58, 1.2, 1]), top(0.1, [0, 0.0, -0.15], [0.62, 1.1, 1]), cubuk([0, -0.07, 0.17], [0, -0.07, -0.18], 0.06)], { k: 0.035, h: 0.028 })]));
  ibikler.position.set(0, 0.4, -0.02);
  const kafa = grup(ibikler, kaynak('ibik.kafa', () => [
    yuz(ten),
    // Kapüşon: yüzü çevreleyen horoz başı
    yontu(tuy, [top(0.42, [0, 0.01, -0.06], [1.02, 1, 0.96]), eksi(top(0.33, [0, -0.09, 0.27], [1.05, 1.02, 1.1]))], { k: 0.04, h: 0.034 }),
    ...aynala((y) => yontu(tuy, [top(0.08, [y * 0.31, -0.29, 0.06]), top(0.07, [y * 0.2, -0.345, 0.12]), top(0.075, [y * 0.36, -0.2, -0.04])], { k: 0.03, h: 0.028 })),
    // Alnına inen gaga ve düğme gözler (biri ötekinden büyük)
    yontu(boya('#ffab2e', { cila: 0.4, alt: '#e87a22', arasi: [0.16, 0.3] }), [cubuk([0, 0.27, 0.28], [0, 0.205, 0.5], 0.095, 0.022), top(0.1, [0, 0.27, 0.29], [1.25, 0.7, 0.8])], { k: 0.04, h: 0.026 }),
    ...[[-1, 0.062], [1, 0.05]].flatMap(([y, r]) => [dondur(silindir(boya('#2e1c47', { cila: 0.9 }), r, 0.03, [y * 0.2, 0.325, 0.215]), 0.95, y * 0.5, 0), ...[-1, 1].map((d) => kure(boya('#ffffff', { isik: 0.6 }), 0.011, [y * 0.2 + d * 0.016, 0.34, 0.236]))]),
    // Kâkül
    yontu(boya('#c8622a', { cila: 0.4, alt: '#8f3a22', arasi: [0.02, 0.2] }), [...kivrim([[-0.13, 0.18, 0.25], [-0.06, 0.13, 0.315], [0.04, 0.115, 0.32]], 0.055, 0.02), ...kivrim([[0.03, 0.19, 0.26], [0.1, 0.14, 0.3], [0.17, 0.09, 0.27]], 0.05, 0.02)], { k: 0.03, h: 0.026 }),
    ...kaslar(boya('#a04a24'), 0.05, 0.06), ...yanaklar('#ff7a62'),
    ...aynala((y) => [[0.165, -0.1], [0.21, -0.085], [0.2, -0.12]].map(([x, b]) => kure(boya('#d0704a'), 0.0115, [y * x, b, 0.318 - x * 0.13]))).flat(),
    // Çenesine bağlanan sakal
    kutu(boya('#fffaf0', { cila: 0.4 }), [0.04, 0.032, 0.016], [0.02, -0.212, 0.328], 0.007),
  ]));
  const gozler = grup(...aynala((y) => kocaGoz(y * 0.13, 0, 0, 0.08, { renk: '#25304a', alt: '#3a7ab0', don: y * 0.28 })));
  gozler.position.set(0, -0.045, 0.325);
  const agiz = gulus('ibik.agiz', boya('#8a2a3f'), 0.07, -0.19, 0.32);
  kafa.add(gozler, agiz);
  kafa.position.y = 0.9;
  const govde = grup(beden, solEl, sagEl, kafa);
  return canlandir({ solAyak, sagAyak, solEl, sagEl, govde, kafa, gozler, agiz, kolAc: 0.32, ayakAcik: 0.125, elYeri: [0.315, 0.35, 0.07], ek({ s, neseli, t }) {
    ibikler.rotation.z = s * 0.16 + Math.sin(t * 9) * 0.12 * neseli;
  } });
}
