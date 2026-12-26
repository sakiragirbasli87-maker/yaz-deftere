// Ana karakter adayları. Oyun bunları kullanmaz; seçilen aday src/modeller/karakterler.js içine taşınır.
import { CAM } from '../../src/modeller/malzeme.js';
import { boya, dondur, grup, hale, halka, kapsul, kaynak, kure, kutu, silindir, yontu } from '../../src/modeller/sekiller.js';
import { cubuk, eksi, kivrim, kose, top } from '../../src/modeller/yontma.js';

export const yumusak = (simdi, hedef, dt, hiz = 12) => simdi + (hedef - simdi) * Math.min(1, dt * hiz);
export const aynala = (uret) => [uret(-1), uret(1)];
const kirp = (t) => { const k = t % 3.7; return k < 0.12 || (k > 0.24 && k < 0.34) ? 0.08 : 1; };

// İri, koyu, parlak göz: uzaktan da okunur
export const kocaGoz = (x, y, z, r, { renk = '#2a1636', alt = '#6a3a5a', don = 0 } = {}) => {
  const g = grup(
    kure(boya(renk, { cila: 0.6, isik: 0.35, alt, arasi: [-r * 1.2, r * 0.2] }), r, [0, 0, 0], [0.82, 1.2, 0.42]),
    kure(boya('#ffffff', { isik: 1 }), r * 0.34, [-r * 0.24, r * 0.46, r * 0.36], [1, 1.1, 0.4]),
    kure(boya('#ffffff', { isik: 0.85 }), r * 0.17, [r * 0.28, -r * 0.42, r * 0.36], [1, 1, 0.4]),
  );
  g.position.set(x, y, z);
  g.rotation.y = don;
  return g;
};
// Yukarı kıvrık ağız: yarım halka ve iki ucunda küçük gamze
export const gulus = (ad, b, en, y, z, kalin = 0.016, yay = 2.5) => {
  const g = grup(kaynak(ad, () => [dondur(halka(b, en, kalin, [0, 0, 0], yay), 0, 0, Math.PI + (Math.PI - yay) / 2)], undefined, 0));
  g.position.set(0, y + en * 0.62, z);
  g.userData.en = en;
  return g;
};

// Bütün adayların ortak yürüyüşü ve duyguları. duygu: 'dur' | 'yuru' | 'sevin' | 'uzul'
export function canlandir({ solAyak, sagAyak, solEl, sagEl, govde, kafa, gozler, ek, agiz, kolAc = 0.27, ayakAcik = 0.13, elYeri = [0.33, 0.36, 0.08], adim = 0.17 }) {
  const nesne = grup(solAyak, sagAyak, govde);
  let faz = 0, uzgun = 0, neseli = 0;
  return {
    nesne,
    guncelle({ animasyon }, dt, t) {
      const yuru = animasyon === 'yuru';
      if (yuru) faz += dt * 12;
      const s = yuru ? Math.sin(faz) : 0;
      uzgun = yumusak(uzgun, animasyon === 'uzul' ? 1 : 0, dt, 7);
      neseli = yumusak(neseli, animasyon === 'sevin' ? 1 : 0, dt, 9);
      const zip = neseli * Math.abs(Math.sin(t * 7));
      solAyak.position.set(-ayakAcik, Math.max(0, s) * 0.11 + zip * 0.2, s * adim);
      sagAyak.position.set(ayakAcik, Math.max(0, -s) * 0.11 + zip * 0.2, -s * adim);
      solAyak.rotation.x = s * 0.35; sagAyak.rotation.x = -s * 0.35;
      const [ex, ey, ez] = elYeri;
      for (const [el, y] of [[solEl, -1], [sagEl, 1]]) {
        el.position.set(y * (ex + neseli * kolAc - uzgun * 0.05), ey + Math.abs(s) * 0.05 + neseli * 0.4 - uzgun * 0.06, ez + y * s * 0.19);
        el.rotation.z = y * neseli * 1.75;
      }
      govde.position.y = (yuru ? Math.abs(Math.cos(faz)) * 0.055 : Math.sin(t * 2.6) * 0.01) + zip * 0.24;
      govde.scale.y = 1 + (yuru ? Math.cos(faz * 2) * 0.03 : Math.sin(t * 2.6) * 0.014) - uzgun * 0.05;
      kafa.rotation.set(-0.12 + uzgun * 0.34 - neseli * 0.12, Math.sin(t * 0.8) * 0.08 * (1 - uzgun), s * 0.07 + Math.sin(t * 7) * 0.09 * neseli);
      gozler.scale.y = Math.min(kirp(t), 1 - uzgun * 0.35);
      agiz.rotation.z = uzgun > 0.5 ? Math.PI : 0;
      agiz.children[0].position.y = uzgun > 0.5 ? agiz.userData.en * 1.6 : 0;
      ek?.({ s, yuru, uzgun, neseli, dt, t });
    },
  };
}

// 1. KÖZ: başı bir fener olan küçük alev çocuk. Tepesindeki alev duygusunu ve canını gösterir.
export function koz() {
  const bakir = boya('#f0a04a', { cila: 1, alt: '#b5512c', arasi: [0.2, 0.62] });
  const bakirDuz = boya('#e98a3c', { cila: 1 });
  const lacivert = boya('#4a5fd8', { cila: 0.25, alt: '#26307f', arasi: [0.1, 0.55] });
  const lacivertDuz = boya('#3c4dbb', { cila: 0.25 });
  const krem = boya('#fff1d8', { alt: '#e8bd94', arasi: [-0.1, 0.06] });
  const bordo = boya('#8f2f3f', { cila: 0.45, alt: '#5a1c33', arasi: [0, 0.22] });
  const kemik = boya('#ffdf9a', { cila: 0.7 });
  const agizR = boya('#a83218', { isik: 0.3 });

  const [solAyak, sagAyak] = aynala(() => grup(kaynak('koz.ayak', () => [
    yontu(bordo, [top(0.115, [0, 0.085, 0.06], [1, 0.78, 1.25]), cubuk([0, 0.09, -0.02], [0, 0.22, -0.02], 0.095, 0.085)], { h: 0.03 }),
    dondur(halka(krem, 0.082, 0.03, [0, 0.2, -0.02]), Math.PI / 2),
  ])));
  const [solEl, sagEl] = aynala((y) => grup(kaynak(`koz.el${y}`, () => [
    yontu(boya('#ffc04a', { isik: 0.45, alt: '#ff8a2a', arasi: [-0.1, 0.08] }), [top(0.098, [0, -0.02, 0.02]), cubuk([-y * 0.05, 0.02, 0.04], [-y * 0.085, 0.07, 0.08], 0.036, 0.03)], { k: 0.04, h: 0.026 }),
    yontu(lacivertDuz, [cubuk([-y * 0.09, 0.14, -0.05], [-y * 0.01, 0.055, -0.015], 0.085, 0.1)], { h: 0.032 }),
    dondur(halka(krem, 0.088, 0.03, [0, 0.045, -0.01]), 1.3, 0, y * 0.45),
  ])));
  const beden = kaynak('koz.beden', () => [
    yontu(lacivert, [cubuk([0, 0.27, 0], [0, 0.5, 0], 0.255, 0.16), eksi(kose([1, 0.2, 1], [0, 0.06, 0], 0.03))], { k: 0.05, h: 0.034 }),
    dondur(halka(krem, 0.247, 0.04, [0, 0.19, 0]), Math.PI / 2),
    yontu(boya('#33409f'), [cubuk([0, 0.22, 0.262], [0, 0.46, 0.185], 0.018)], { h: 0.02 }),
    ...[0.27, 0.39].map((y) => dondur(kapsul(kemik, 0.024, 0.085, [0, y, 0.262 - (y - 0.27) * 0.32]), 0, 0, Math.PI / 2)),
    // Sırtında yedek çıra demeti
    ...[-0.08, 0, 0.08].map((x, i) => dondur(kapsul(boya(['#c98a52', '#a8653a', '#d9a066'][i]), 0.04, 0.3, [x, 0.43 + (i % 2) * 0.03, -0.24]), 0.12, 0, x * 1.6)),
    dondur(kutu(bordo, [0.3, 0.05, 0.12], [0, 0.42, -0.235], 0.02), 0.12),
  ]);
  const atki = kaynak('koz.atki', () => [yontu(boya('#ff5a4a', { cila: 0.2, alt: '#c92a44', arasi: [0.46, 0.6] }), kivrim(Array.from({ length: 9 }, (_, i) => [Math.sin(i * 0.785) * 0.175, 0.535 + Math.sin(i * 1.57) * 0.01, Math.cos(i * 0.785) * 0.165]), 0.068), { h: 0.034 })]);
  const uclar = grup(kaynak('koz.uclar', () => [yontu(boya('#ff5a4a', { alt: '#c92a44', arasi: [-0.32, 0] }), [...kivrim([[0, 0, 0], [0.04, -0.1, -0.09], [0.06, -0.24, -0.13]], 0.05, 0.075)], { k: 0.04, h: 0.032 })]));
  uclar.position.set(0.1, 0.53, -0.14);

  const kafa = grup(
    // Bakır taban ve çatı: başın üstünde şapka gibi durur
    kaynak('koz.fener', () => [
      silindir(bakirDuz, 0.25, 0.07, [0, -0.36, 0], 0.32), dondur(halka(bakirDuz, 0.325, 0.035, [0, -0.315, 0]), Math.PI / 2),
      yontu(bakir, [cubuk([0, 0.27, -0.03], [0, 0.45, -0.03], 0.33, 0.12), eksi(kose([1.2, 0.4, 1.2], [0, 0.02, 0], 0.04))], { k: 0.03, h: 0.034 }),
      dondur(halka(bakirDuz, 0.395, 0.045, [0, 0.215, -0.02]), Math.PI / 2),
      silindir(bakirDuz, 0.115, 0.1, [0, 0.555, -0.03], 0.135), dondur(halka(boya('#b5512c', { cila: 0.8 }), 0.12, 0.022, [0, 0.52, -0.03]), Math.PI / 2),
      ...aynala((y) => yontu(bakirDuz, [...kivrim([[y * 0.4, 0.2, -0.05], [y * 0.44, -0.03, -0.06], [y * 0.345, -0.3, -0.04]], 0.03, 0.03)], { h: 0.026 })),
      ...aynala((y) => kure(boya('#ffd98a', { cila: 1 }), 0.05, [y * 0.44, 0, -0.05])),
    ]),
    // Alevden yüz
    kaynak('koz.yuz', () => [
      yontu(boya('#ffd84f', { isik: 0.62, alt: '#ff8f2e', arasi: [-0.32, 0.08] }), [top(0.355, [0, -0.06, 0], [1.04, 0.93, 0.98]), ...aynala((y) => top(0.12, [y * 0.2, -0.17, 0.2]))], { k: 0.08, h: 0.034 }),
      ...aynala((y) => kure(boya('#ff6a3a', { isik: 0.6 }), 0.058, [y * 0.235, -0.155, 0.262], [1.1, 0.72, 0.4])),
      ...aynala((y) => dondur(kapsul(boya('#b5512c', { isik: 0.3 }), 0.018, 0.06, [y * 0.145, 0.125, 0.29]), -0.3, 0, 1.57 - y * 0.2)),
    ], undefined, 0.35),
  );
  const cam = kaynak('koz.cam', () => [kure(boya('#fff6d8', { cila: 1 }), 0.425, [0, -0.055, 0], [1, 0.95, 1])], CAM, 0);
  const isik = hale('#ffb03a', 1.5, [0, -0.05, -0.12], -0.15);
  const gozler = grup(...aynala((y) => kocaGoz(y * 0.135, 0, 0, 0.082, { renk: '#4a1c22', alt: '#a8421c', don: y * 0.32 })));
  gozler.position.set(0, -0.03, 0.332);
  // Bacadan çıkan alev tutamı
  const tutam = grup(kaynak('koz.tutam', () => [
    yontu(boya('#ffb52e', { isik: 1, alt: '#ff6a1c', arasi: [0, 0.26] }), [...kivrim([[0, 0, 0], [0.03, 0.13, 0], [-0.03, 0.31, 0]], 0.1, 0.012), ...kivrim([[0.05, 0, 0], [0.1, 0.1, 0], [0.09, 0.18, 0]], 0.055, 0.01), ...kivrim([[-0.05, 0, 0], [-0.1, 0.08, 0], [-0.11, 0.15, 0]], 0.055, 0.01)], { k: 0.05, h: 0.026 }),
    yontu(boya('#fff2a0', { isik: 1 }), kivrim([[0, 0.01, 0.06], [0.015, 0.09, 0.07], [0, 0.17, 0.05]], 0.05, 0.01), { h: 0.022 }),
  ], undefined, 0), hale('#ff9a2e', 0.75, [0, 0.12, 0], -0.2));
  tutam.position.set(0, 0.59, -0.03);
  const agiz = gulus('koz.agiz', agizR, 0.066, -0.178, 0.338);
  kafa.add(gozler, agiz, isik, tutam, cam);
  cam.visible = false; // Cam yüzü soldurmasın diye kapalı
  kafa.position.y = 0.94;
  const govde = grup(beden, atki, uclar, solEl, sagEl, kafa);
  let boy = 1;
  return canlandir({ solAyak, sagAyak, solEl, sagEl, govde, kafa, gozler, agiz, elYeri: [0.3, 0.34, 0.09], ek({ yuru, uzgun, neseli, dt, t, s }) {
    boy = yumusak(boy, 1 - uzgun * 0.62 + neseli * 0.5, dt, 8);
    tutam.scale.set(boy * (1 + Math.sin(t * 17) * 0.07), boy * (1 + Math.sin(t * 21 + 1) * 0.12), boy);
    tutam.rotation.set(yuru ? -0.45 : 0, 0, Math.sin(t * 5) * 0.1 - s * 0.15);
    isik.scale.setScalar((1.3 + Math.sin(t * 6) * 0.05) * (0.55 + boy * 0.45));
    uclar.rotation.x = yumusak(uclar.rotation.x, yuru ? 0.75 + Math.sin(t * 20) * 0.15 : Math.sin(t * 2) * 0.05, dt);
  } });
}

// 2. PIRIL: havai fişek ustasının torunu. Dedesinin koca kasketi, önlüğü, iki kabarık topuzu.
export function piril() {
  const ten = boya('#f7b98a', { alt: '#e08a68', arasi: [-0.3, 0.1] });
  const sac = boya('#5a2f4a', { cila: 0.45, alt: '#351a35', arasi: [-0.2, 0.25] });
  const kasket = boya('#ffbf2e', { cila: 0.3, alt: '#e8842a', arasi: [0.12, 0.42] });
  const kasketDuz = boya('#f29a24', { cila: 0.3 });
  const kazak = boya('#ff5c7c', { alt: '#d12f62', arasi: [0.2, 0.52] });
  const kazakDuz = boya('#f04a72');
  const onluk = boya('#2fa7a0', { cila: 0.2, alt: '#176a7a', arasi: [0.14, 0.46] });
  const cizme = boya('#6a4a9a', { cila: 0.5, alt: '#3c2a68', arasi: [0, 0.24] });
  const altin = boya('#ffd64a', { cila: 1 });
  const krem = boya('#fff3dc');

  const [solAyak, sagAyak] = aynala(() => grup(kaynak('piril.ayak', () => [
    yontu(cizme, [top(0.115, [0, 0.085, 0.07], [1, 0.8, 1.25]), cubuk([0, 0.09, -0.02], [0, 0.25, -0.02], 0.1, 0.095)], { h: 0.03 }),
    dondur(halka(krem, 0.092, 0.027, [0, 0.235, -0.02]), Math.PI / 2),
  ])));
  const [solEl, sagEl] = aynala((y) => grup(kaynak(`piril.el${y}`, () => [
    yontu(ten, [top(0.082, [0, -0.02, 0.02]), cubuk([-y * 0.045, 0.02, 0.04], [-y * 0.075, 0.055, 0.075], 0.03, 0.026)], { k: 0.035, h: 0.024 }),
    yontu(kazakDuz, [cubuk([-y * 0.11, 0.16, -0.05], [-y * 0.012, 0.05, -0.012], 0.078, 0.092)], { h: 0.03 }),
    dondur(halka(krem, 0.078, 0.024, [0, 0.035, 0]), 1.3, 0, y * 0.45),
  ])));
  const beden = kaynak('piril.beden', () => [
    yontu(kazak, [cubuk([0, 0.29, 0], [0, 0.5, 0], 0.215, 0.145)], { k: 0.05, h: 0.034 }),
    // Önlük: önü kaplar, askıları omuzdan geçer
    yontu(onluk, [cubuk([0, 0.27, 0.015], [0, 0.44, 0.02], 0.235, 0.165), eksi(kose([1, 1, 0.5], [0, 0.4, -0.27], 0.03)), eksi(kose([1, 0.2, 1], [0, 0.58, 0], 0.03)), eksi(kose([1, 0.2, 1], [0, 0.05, 0], 0.03))], { k: 0.02, h: 0.03 }),
    kutu(boya('#1f8088'), [0.2, 0.1, 0.03], [0, 0.29, 0.245], 0.03),
    // Cebindeki fişekler
    ...[[-0.055, '#ff5c4a'], [0.005, '#ffd64a'], [0.06, '#8a5fe0']].map(([x, r], i) => grup(dondur(kapsul(boya(r, { cila: 0.4 }), 0.026, 0.09, [x, 0.355 + (i % 2) * 0.018, 0.232]), -0.25, 0, -x * 2))),
    ...aynala((y) => kure(altin, 0.026, [y * 0.105, 0.46, 0.15])),
    ...aynala((y) => yontu(onluk, kivrim([[y * 0.1, 0.45, 0.14], [y * 0.125, 0.53, 0.03], [y * 0.1, 0.48, -0.13]], 0.028), { h: 0.024 })),
    // Sırtında koca bir şenlik roketi
    dondur(grup(
      silindir(boya('#ff5c4a', { cila: 0.5 }), 0.085, 0.36, [0, 0, 0]), yontu(boya('#ffd64a', { cila: 0.6 }), [cubuk([0, 0.18, 0], [0, 0.32, 0], 0.095, 0.015)], { h: 0.026 }),
      ...[-0.09, 0.05].map((y) => dondur(halka(krem, 0.086, 0.018, [0, y, 0]), Math.PI / 2)), kapsul(boya('#c98a52'), 0.018, 0.3, [0.05, -0.28, -0.05]),
    ).translateX(0.02).translateY(0.5).translateZ(-0.27), 0.1, 0, -0.5),
  ]);

  const kafa = grup(kaynak('piril.kafa', () => [
    yontu(ten, [top(0.325, [0, -0.05, 0.03], [1.07, 0.95, 0.96]), ...aynala((y) => top(0.115, [y * 0.19, -0.15, 0.19])), top(0.042, [0, -0.1, 0.35]), ...aynala((y) => top(0.07, [y * 0.34, -0.07, 0.02], [0.6, 1, 0.9]))], { k: 0.07, h: 0.032 }),
    // Saç: arkayı sarar, alnına düşer, yanlarda iki kabarık topuz
    yontu(sac, [top(0.375, [0, 0.03, -0.07], [1.03, 0.98, 0.98]), eksi(top(0.36, [0, -0.17, 0.27], [1.06, 1, 1])), ...kivrim([[-0.24, 0.2, 0.2], [-0.12, 0.12, 0.315], [0.04, 0.1, 0.325]], 0.075, 0.03), ...kivrim([[0.24, 0.2, 0.19], [0.19, 0.12, 0.27], [0.12, 0.085, 0.3]], 0.07, 0.025)], { k: 0.04, h: 0.032 }),
    ...aynala((y) => yontu(sac, [top(0.165, [y * 0.44, -0.02, -0.1]), top(0.1, [y * 0.52, 0.09, -0.08]), top(0.1, [y * 0.55, -0.06, -0.06]), top(0.1, [y * 0.46, -0.13, -0.05]), top(0.09, [y * 0.45, 0.02, 0.03])], { k: 0.05, h: 0.03 })),
    ...aynala((y) => dondur(halka(boya('#ff5c7c', { cila: 0.3 }), 0.075, 0.032, [y * 0.335, 0.03, -0.09]), 0, 1.57)),
    // Dedesinden kalma kasket: iri ve hafif yana yatık
    dondur(grup(
      yontu(kasket, [top(0.36, [0, 0.27, -0.06], [1.12, 0.52, 1.06]), top(0.2, [0.1, 0.36, -0.12], [1.3, 0.6, 1.1])], { k: 0.09, h: 0.036 }),
      yontu(kasketDuz, [top(0.25, [0, 0.185, 0.28], [1.2, 0.17, 0.8], [0.28, 0, 0])], { k: 0.03, h: 0.028 }),
      dondur(halka(boya('#8a4a2a'), 0.355, 0.032, [0, 0.19, -0.04]), Math.PI / 2 + 0.08), kure(kasketDuz, 0.05, [0.03, 0.47, -0.08], [1, 0.6, 1]),
      // Yıldız rozet
      ...[0, 1].map((i) => dondur(kutu(altin, [0.085, 0.085, 0.03], [-0.13, 0.285, 0.29], 0.015), -0.5, -0.35, (i * Math.PI) / 4)),
    ), 0, 0, -0.1),
    // Kaş, yanak, çil, çarpık gülüş
    ...aynala((y) => dondur(kapsul(sac, 0.019, 0.07, [y * 0.15, 0.075, 0.325]), 0, 0, 1.57 - y * 0.22)),
    ...aynala((y) => kure(boya('#ff7a6a', { isik: 0.25 }), 0.055, [y * 0.235, -0.145, 0.262], [1.05, 0.68, 0.4])),
    ...aynala((y) => [[0.17, -0.105], [0.215, -0.09], [0.2, -0.125]].map(([x, b]) => kure(boya('#b8583f'), 0.0115, [y * x, b, 0.315 - x * 0.13]))).flat(),
  ]));
  const gozler = grup(...aynala((y) => kocaGoz(y * 0.135, 0, 0, 0.08, { renk: '#2f1a3a', alt: '#8a4a2a', don: y * 0.3 })));
  gozler.position.set(0, -0.035, 0.32);
  const agiz = gulus('piril.agiz', boya('#8a2a3f'), 0.07, -0.19, 0.318);
  kafa.add(gozler, agiz);
  kafa.position.y = 0.88;
  const govde = grup(beden, solEl, sagEl, kafa);
  return canlandir({ solAyak, sagAyak, solEl, sagEl, govde, kafa, gozler, agiz, kolAc: 0.34, ayakAcik: 0.115, elYeri: [0.285, 0.34, 0.08] });
}

// 3. KESTANE: miyop köstebek postacı. Koca kazıcı elleri, kalın gözlüğü, mektup dolu çantası.
export function kestane() {
  const kurk = boya('#b07c74', { cila: 0.15, alt: '#774a58', arasi: [0.05, 0.6] });
  const kurkKafa = boya('#b88279', { cila: 0.15, alt: '#8a5a64', arasi: [-0.35, 0.15] });
  const krem = boya('#ffe9cc', { alt: '#e8b896', arasi: [0.1, 0.5] });
  const kremKafa = boya('#ffe9cc', { alt: '#edc0a0', arasi: [-0.3, 0] });
  const pembe = boya('#ff9a94', { cila: 0.35, alt: '#e86a78', arasi: [-0.12, 0.1] });
  const mavi = boya('#2f7fe8', { cila: 0.35, alt: '#1c4aa8', arasi: [0.14, 0.42] });
  const maviDuz = boya('#2560c4', { cila: 0.35 });
  const kirmizi = boya('#f0483a', { cila: 0.3, alt: '#b8283f', arasi: [0.15, 0.42] });
  const altin = boya('#ffd64a', { cila: 1 });
  const kemik = boya('#fff6e0', { cila: 0.5 });

  const [solAyak, sagAyak] = aynala(() => grup(kaynak('kestane.ayak', () => [
    yontu(pembe, [top(0.105, [0, 0.07, 0.06], [1.05, 0.7, 1.4]), ...[-0.06, 0, 0.06].map((x) => top(0.04, [x, 0.05, 0.19]))], { k: 0.04, h: 0.028 }),
  ])));
  const [solEl, sagEl] = aynala((y) => grup(kaynak(`kestane.el${y}`, () => [
    yontu(pembe, [top(0.145, [0, -0.03, 0.03], [1.05, 1, 0.72]), ...[-0.1, -0.035, 0.035, 0.1].map((x) => cubuk([x, -0.1, 0.05], [x * 1.25, -0.17, 0.08], 0.04, 0.034))], { k: 0.035, h: 0.028 }),
    ...[-0.1, -0.035, 0.035, 0.1].map((x) => yontu(kemik, [cubuk([x * 1.25, -0.18, 0.085], [x * 1.35, -0.25, 0.115], 0.027, 0.009)], { h: 0.018 })),
    yontu(kurk, [cubuk([-y * 0.1, 0.14, -0.05], [-y * 0.01, 0.05, 0], 0.085, 0.095)], { h: 0.032 }),
  ])));
  const beden = kaynak('kestane.beden', () => [
    yontu(kurk, [top(0.29, [0, 0.33, 0], [1.02, 1, 0.95]), cubuk([0, 0.4, 0], [0, 0.55, 0], 0.22, 0.2), ...kivrim([[0, 0.2, -0.24], [0, 0.19, -0.36]], 0.055, 0.03)], { k: 0.07, h: 0.036 }),
    yontu(krem, [top(0.215, [0, 0.32, 0.115], [1, 1.08, 0.9])], { h: 0.034 }),
    // Çapraz askı, postacı çantası ve taşan mektuplar
    yontu(boya('#8a3a2a'), kivrim([[-0.2, 0.55, 0.1], [-0.06, 0.45, 0.265], [0.12, 0.36, 0.3], [0.24, 0.3, 0.2]], 0.03), { h: 0.026 }),
    dondur(grup(
      yontu(kirmizi, [kose([0.3, 0.23, 0.13], [0, 0.23, 0], 0.045)], { h: 0.03 }), yontu(boya('#d93a35', { cila: 0.3 }), [kose([0.31, 0.12, 0.15], [0, 0.295, 0.004], 0.045)], { h: 0.03 }), kure(altin, 0.032, [0, 0.245, 0.08]),
      dondur(kutu(kemik, [0.17, 0.13, 0.02], [-0.03, 0.38, 0.0], 0.008), 0, 0, 0.18), dondur(kutu(boya('#ffe2ee'), [0.15, 0.12, 0.02], [0.06, 0.37, -0.03], 0.008), 0, 0, -0.22), kure(boya('#f0483a'), 0.02, [-0.04, 0.385, 0.014], [1, 1, 0.4]),
    ).translateX(0.27).translateY(0.02).translateZ(0.2), 0, 0.75, 0),
    // Yaka ve fular
    yontu(maviDuz, kivrim(Array.from({ length: 9 }, (_, i) => [Math.sin(i * 0.785) * 0.2, 0.575, Math.cos(i * 0.785) * 0.185]), 0.052), { h: 0.03 }),
    yontu(maviDuz, [cubuk([0, 0.56, 0.22], [-0.035, 0.46, 0.28], 0.045, 0.055), cubuk([0, 0.56, 0.22], [0.05, 0.475, 0.275], 0.04, 0.05)], { k: 0.03, h: 0.026 }),
  ]);
  const kafa = grup(kaynak('kestane.kafa', () => [
    yontu(kurkKafa, [top(0.335, [0, 0, -0.01], [1.05, 0.95, 0.95]), cubuk([0, -0.08, 0.2], [0, -0.09, 0.3], 0.19, 0.13), ...aynala((y) => top(0.08, [y * 0.31, 0.12, -0.08], [1, 1, 0.7]))], { k: 0.08, h: 0.034 }),
    yontu(kremKafa, [top(0.2, [0, -0.145, 0.235], [1.15, 0.72, 0.9])], { h: 0.03 }),
    // Yıldız burun
    yontu(boya('#ff7f8c', { cila: 0.8, alt: '#e2506e', arasi: [-0.14, 0] }), [top(0.046, [0, -0.115, 0.445]), ...Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2; return cubuk([0, -0.115, 0.43], [Math.sin(a) * 0.056, -0.115 + Math.cos(a) * 0.05, 0.436], 0.024, 0.021); })], { k: 0.014, h: 0.015 }),
    kutu(kemik, [0.056, 0.05, 0.02], [0, -0.258, 0.4], 0.01),
    ...aynala((y) => kure(boya('#ff8a7a', { isik: 0.2 }), 0.05, [y * 0.25, -0.12, 0.255], [1, 0.7, 0.4])),
    // Postacı şapkası
    yontu(mavi, [cubuk([0, 0.27, -0.05], [0, 0.37, -0.07], 0.262, 0.285), eksi(kose([1, 0.3, 1], [0, 0.075, 0], 0.03))], { k: 0.05, h: 0.034 }),
    dondur(halka(altin, 0.272, 0.026, [0, 0.235, -0.045]), Math.PI / 2), yontu(boya('#1c3f94', { cila: 0.8 }), [top(0.215, [0, 0.225, 0.2], [1.15, 0.15, 0.85], [0.16, 0, 0])], { h: 0.026 }),
    kutu(kemik, [0.13, 0.095, 0.03], [0, 0.36, 0.222], 0.015), dondur(kutu(kirmizi, [0.05, 0.05, 0.03], [0, 0.362, 0.229], 0.008), 0, 0, Math.PI / 4),
    // Kalın yuvarlak gözlük
    ...aynala((y) => dondur(halka(boya('#ffc83a', { cila: 1 }), 0.118, 0.024, [y * 0.143, 0.055, 0.335]), -0.05, y * 0.24)),
    ...aynala((y) => dondur(kure(boya('#fdfaf0', { cila: 0.9, isik: 0.35 }), 0.108, [y * 0.143, 0.055, 0.322], [1, 1, 0.34]), -0.05, y * 0.24)),
    kapsul(boya('#ffc83a', { cila: 1 }), 0.02, 0.01, [0, 0.075, 0.352]), ...aynala((y) => dondur(kapsul(kurkKafa, 0.024, 0.07, [y * 0.15, 0.195, 0.31]), 0, 0, 1.57 - y * 0.35)),
  ]));
  const gozler = grup(...aynala((y) => kocaGoz(y * 0.125, 0, 0, 0.06, { renk: '#2a1636', alt: '#5a2f5a', don: y * 0.2 })));
  gozler.position.set(0, 0.052, 0.362);
  const agiz = gulus('kestane.agiz', boya('#6a2438'), 0.066, -0.205, 0.404, 0.015);
  kafa.add(gozler, agiz);
  kafa.position.y = 0.86;
  const govde = grup(beden, solEl, sagEl, kafa);
  return canlandir({ solAyak, sagAyak, solEl, sagEl, govde, kafa, gozler, agiz, ayakAcik: 0.13, adim: 0.13, elYeri: [0.39, 0.4, 0.1] });
}
