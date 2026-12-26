import { elSallama } from './elSallama.js';
import { CAM } from './malzeme.js';
import { boya, dondur, goz, grup, hale, halka, kapsul, kaynak, kure, kutu, silindir, yontu } from './sekiller.js';
import { cubuk, eksi, kivrim, kose, top } from './yontma.js';

const yumusak = (simdi, hedef, dt, hiz = 14) => simdi + (hedef - simdi) * Math.min(1, dt * hiz);
// Ara sıra göz kırpma: 1 açık, 0.1 kapalı
const kirp = (t) => (t % 3.4 < 0.13 ? 0.1 : 1);
const aynala = (uret) => [uret(-1), uret(1)];

// Fitilli başlıklı küçük mucit: koca kafa, koca eldivenler, uçuşan atkı
export function oyuncu() {
  const ten = boya('#ffc997', { alt: '#f59a72', arasi: [-0.3, 0.12] });
  const sari = boya('#ffd02b', { cila: 0.55, alt: '#f79a12', arasi: [-0.2, 0.32] });
  const turuncu = boya('#ff8a1c', { cila: 0.4 });
  const pirinc = boya('#ffc65a', { cila: 1 });
  const tulum = boya('#19c1b8', { alt: '#0b7f92', arasi: [0.12, 0.5] });
  const kirmizi = boya('#ff4a3d', { cila: 0.4, alt: '#c9243f', arasi: [0, 0.2] });
  const krem = boya('#fff4dc', { alt: '#f0c79a', arasi: [-0.13, 0.08] });
  const deri = boya('#9a5230', { cila: 0.3 });
  const koyu = boya('#3a2140');
  const sac = boya('#e0642a', { cila: 0.2, alt: '#a83a2a', arasi: [0.05, 0.3] });

  const bot = () => kaynak('oyuncu.bot', () => [
    yontu(kirmizi, [top(0.135, [0, 0.11, 0.1], [1, 0.8, 1.15]), cubuk([0, 0.1, -0.05], [0, 0.23, -0.04], 0.115, 0.1)], { h: 0.034 }),
    kutu(koyu, [0.27, 0.06, 0.4], [0, 0.03, 0.04], 0.028),
    dondur(halka(krem, 0.1, 0.035, [0, 0.24, -0.04]), Math.PI / 2),
    kutu(pirinc, [0.09, 0.06, 0.03], [0, 0.17, 0.12], 0.015),
  ]);
  const eldiven = (yon) => kaynak(`oyuncu.el${yon}`, () => [
    yontu(krem, [
      top(0.135, [0, 0, 0.02], [1, 0.95, 1.05]), cubuk([-yon * 0.08, 0.03, 0.05], [-yon * 0.12, 0.09, 0.13], 0.05, 0.042),
      ...[-0.07, 0, 0.07].map((x) => top(0.055, [x, -0.02, 0.13])),
    ], { k: 0.045, h: 0.03 }),
    dondur(halka(turuncu, 0.088, 0.045, [yon * 0.02, 0.06, -0.1]), 0.5),
  ]);
  const [solAyak, sagAyak] = aynala((y) => { const g = grup(bot()); g.position.x = y * 0.14; return g; });
  const [solEl, sagEl] = aynala((y) => grup(eldiven(y)));

  const beden = kaynak('oyuncu.beden', () => [
    yontu(tulum, [top(0.24, [0, 0.33, 0], [1, 0.88, 0.92]), cubuk([0, 0.38, 0], [0, 0.52, 0], 0.17, 0.13), ...aynala((y) => cubuk([y * 0.11, 0.26, 0], [y * 0.14, 0.17, 0.01], 0.12, 0.1))], { h: 0.04 }),
    dondur(halka(deri, 0.225, 0.04, [0, 0.31, 0]), Math.PI / 2),
    kutu(pirinc, [0.13, 0.11, 0.05], [0, 0.31, 0.235], 0.03),
    kutu(deri, [0.06, 0.05, 0.03], [0, 0.31, 0.262], 0.01),
    ...aynala((y) => dondur(kutu(deri, [0.055, 0.24, 0.04], [y * 0.1, 0.44, 0.185], 0.018), -0.35, 0, y * 0.12)),
    // Sırt çantası ve yedek fitiller
    yontu(deri, [kose([0.34, 0.3, 0.17], [0, 0.42, -0.26], 0.08), top(0.12, [0, 0.35, -0.33], [1.1, 0.8, 0.6])], { h: 0.045 }),
    kutu(pirinc, [0.08, 0.07, 0.04], [0, 0.42, -0.36], 0.02),
    ...aynala((y) => dondur(kapsul(kirmizi, 0.045, 0.14, [y * 0.11, 0.6, -0.26]), 0, 0, y * -0.2)),
  ]);
  const atki = kaynak('oyuncu.atki', () => [
    yontu(kirmizi, [...kivrim(Array.from({ length: 9 }, (_, i) => [Math.sin(i * 0.785) * 0.185, 0.575 + Math.sin(i * 1.57) * 0.012, Math.cos(i * 0.785) * 0.17]), 0.07)], { h: 0.04 }),
  ]);
  const uclar = grup(kaynak('oyuncu.atkiUcu', () => [
    yontu(boya('#ff4a3d', { alt: '#c9243f', arasi: [-0.3, 0] }), [
      ...kivrim([[0, 0, 0], [0.05, -0.08, -0.1], [0.07, -0.19, -0.17]], 0.055, 0.075), ...kivrim([[0, 0, 0], [-0.06, -0.04, -0.12], [-0.1, -0.11, -0.23]], 0.055, 0.07),
    ], { k: 0.04, h: 0.036 }),
  ]));
  uclar.position.set(-0.12, 0.57, -0.14);

  const kafa = grup(kaynak('oyuncu.kafa', () => [
    yontu(ten, [
      top(0.335, [0, -0.03, 0.07], [1.1, 0.94, 0.95]), ...aynala((y) => top(0.13, [y * 0.19, -0.14, 0.24])),
      top(0.06, [0, -0.07, 0.4], [1.15, 0.9, 1]), top(0.12, [0, -0.23, 0.22]),
    ], { k: 0.07, h: 0.036 }),
    // Alna düşen saçlar
    yontu(sac, [[-0.2, 0.1, 0.05], [-0.08, 0.13, 0.1], [0.05, 0.12, 0.04], [0.17, 0.1, 0.08]].map(([x, y, s]) => kivrim([[x * 0.8, 0.26, 0.22], [x, y + 0.08, 0.34], [x + s, y, 0.365]], 0.075, 0.02)), { k: 0.05, h: 0.034 }),
    // Başlık: yüzü açıkta bırakır
    yontu(sari, [top(0.42, [0, 0.09, -0.07], [1.04, 0.97, 1]), eksi(top(0.4, [0, -0.17, 0.3], [1.03, 0.95, 1]))], { k: 0.03, h: 0.036 }),
    yontu(turuncu, kivrim(Array.from({ length: 11 }, (_, i) => { const a = (i / 10 - 0.5) * 3.5; return [Math.sin(a) * 0.41, 0.17 + Math.cos(a) * 0.045, -0.04 + Math.cos(a) * 0.34]; }), 0.045), { h: 0.036, k: 0.03 }),
    yontu(turuncu, kivrim([[0, 0.29, 0.29], [0, 0.44, 0.13], [0, 0.505, -0.08], [0, 0.43, -0.32], [0, 0.25, -0.45]], 0.05, 0.045), { h: 0.036, k: 0.03 }),
    ...aynala((y) => dondur(silindir(turuncu, 0.125, 0.09, [y * 0.44, 0.02, -0.03], 0.105), 0, 0, -y * 1.57)),
    ...aynala((y) => kure(pirinc, 0.06, [y * 0.49, 0.02, -0.03], [0.6, 1, 1])),
    // Başlığa kaldırılmış gözlük
    ...aynala((y) => grup(dondur(halka(pirinc, 0.1, 0.034, [y * 0.135, 0.32, 0.25]), -0.72, y * 0.28))),
    ...aynala((y) => dondur(kure(boya('#59d8ff', { cila: 1, isik: 0.35 }), 0.095, [y * 0.135, 0.315, 0.245], [1, 1, 0.35]), -0.72, y * 0.28)),
    kutu(pirinc, [0.08, 0.04, 0.05], [0, 0.33, 0.28], 0.018),
    // Kaş, yanak, gülen ağız
    ...aynala((y) => dondur(kapsul(sac, 0.026, 0.1, [y * 0.15, 0.115, 0.375]), 0.1, 0, 1.57 - y * 0.24)),
    ...aynala((y) => kure(boya('#ff7f72', { isik: 0.25 }), 0.062, [y * 0.255, -0.125, 0.315], [1, 0.7, 0.4])),
    kure(boya('#7a1f3a'), 0.085, [0, -0.17, 0.352], [1.15, 0.62, 0.35]),
    kure(boya('#ffffff', { isik: 0.4 }), 0.06, [0, -0.142, 0.368], [1.2, 0.36, 0.4]),
    // Tepedeki fitil yuvası
    silindir(pirinc, 0.085, 0.09, [0, 0.52, -0.08], 0.065),
    yontu(boya('#fff0cf', { alt: '#c99a6a', arasi: [0.55, 0.72] }), kivrim([[0, 0.54, -0.08], [0.03, 0.62, -0.09], [0.0, 0.7, -0.07]], 0.036, 0.03), { h: 0.028 }),
  ]));
  const gozler = grup(kaynak('oyuncu.goz', () => aynala((y) => goz(y * 0.135, 0.005, 0.345, 0.092, '#3a7be0', { yan: -y * 0.08 }))));
  const kor = grup(kaynak('oyuncu.kor', () => [
    kure(boya('#ff7a1a', { isik: 1 }), 0.075, [0, 0, 0], [1, 1.25, 1]), kure(boya('#ffef8a', { isik: 1 }), 0.045, [0, -0.01, 0.045]),
  ]), hale('#ff9a3d', 0.55, [0, 0, 0.05], -0.6));
  kor.position.set(0, 0.76, -0.06);
  kafa.add(gozler, kor);
  kafa.position.y = 0.82;
  const govde = grup(beden, atki, uclar, solEl, sagEl, kafa);
  const kalkan = kaynak('oyuncu.kalkan', () => [kure(boya('#4fd2ff'), 0.74, [0, 0.62, 0])], CAM, 0);
  const nesne = grup(solAyak, sagAyak, govde, kalkan);

  let faz = 0;
  return {
    nesne,
    guncelle({ animasyon, hiz = 1, kalkanli }, dt, t) {
      kalkan.visible = Boolean(kalkanli);
      if (kalkanli) kalkan.scale.setScalar(1 + Math.sin(t * 4) * 0.025);
      const yuru = animasyon === 'yuru';
      if (yuru) faz += dt * 13 * hiz;
      const s = yuru ? Math.sin(faz) : 0;
      solAyak.position.z = yumusak(solAyak.position.z, s * 0.18, dt, 30);
      sagAyak.position.z = yumusak(sagAyak.position.z, -s * 0.18, dt, 30);
      solAyak.position.y = Math.max(0, s) * 0.11;
      sagAyak.position.y = Math.max(0, -s) * 0.11;
      solAyak.rotation.x = s * 0.35;
      sagAyak.rotation.x = -s * 0.35;
      solEl.position.set(-0.37, 0.37 + Math.abs(s) * 0.06, 0.1 - s * 0.2);
      sagEl.position.set(0.37, 0.37 + Math.abs(s) * 0.06, 0.1 + s * 0.2);
      govde.position.y = yuru ? Math.abs(Math.cos(faz)) * 0.06 : Math.sin(t * 3) * 0.012;
      // Zıplarken hafif ezilip uzama
      govde.scale.y = yuru ? 1 + Math.cos(faz * 2) * 0.035 : 1 + Math.sin(t * 3) * 0.014;
      // Yüzü yukarıdaki kameraya dönük dursun
      kafa.rotation.set(-0.34, 0, s * 0.07);
      uclar.rotation.x = yumusak(uclar.rotation.x, yuru ? 0.75 + Math.sin(faz * 1.7) * 0.22 : Math.sin(t * 2) * 0.06, dt, 12);
      gozler.scale.y = kirp(t);
      kor.scale.setScalar(1 + Math.sin(t * 17) * 0.13);
      const bayil = animasyon === 'bayil';
      nesne.rotation.x = yumusak(nesne.rotation.x, bayil ? -1.35 : 0, dt, bayil ? 10 : 100);
    },
  };
}

// Dosyadan gelen oyuncu modeline kalkan balonunu ekler, yüzünü duruma göre değiştirir
export const kalkanli = (uret) => () => {
  const m = uret();
  const kalkan = kaynak('oyuncu.kalkan', () => [kure(boya('#4fd2ff'), 0.74, [0, 0.62, 0])], CAM, 0);
  const yuzler = []; // Dosyadaki "üzgün" yüz: 0 gülüyor, 1 üzgün
  m.nesne.traverse((n) => n.morphTargetInfluences && yuzler.push(n.morphTargetInfluences));
  let uzgun = 0;
  const selam = elSallama(m.nesne);
  return {
    nesne: grup(m.nesne, kalkan),
    guncelle(durum, dt, t) {
      uzgun = yumusak(uzgun, ['bayil', 'uzul'].includes(durum.animasyon) ? 1 : 0, dt, 9);
      for (const y of yuzler) y[0] = uzgun;
      kalkan.visible = Boolean(durum.kalkanli);
      if (kalkan.visible) kalkan.scale.setScalar(1 + Math.sin(t * 4) * 0.025);
      selam?.once();
      m.guncelle?.(durum, dt, t);
      selam?.sonra(durum.elSalla, dt);
    },
  };
};

// Somurtkan turp: rastgele gezer
export function gezgin() {
  const govdeBoya = boya('#ff4a8d', { cila: 0.5, alt: '#ffe9ec', arasi: [0.12, 0.42] });
  const koyuPembe = boya('#e0357f', { cila: 0.35 });
  const krem = boya('#ffe3e6', { alt: '#e9a9bd', arasi: [0, 0.12] });
  const yaprak = (i) => boya(i % 2 ? '#7bdc45' : '#4cc43c', { cila: 0.25, alt: '#1f8a3c', arasi: [-0.05, 0.3] });
  const koyu = boya('#4a1236');

  const ayak = () => kaynak('gezgin.ayak', () => [yontu(krem, [top(0.12, [0, 0.09, 0.04], [1, 0.75, 1.3]), top(0.05, [-0.06, 0.06, 0.17]), top(0.05, [0.06, 0.06, 0.17])], { k: 0.04, h: 0.034 })]);
  const [solAyak, sagAyak] = aynala((y) => { const g = grup(ayak()); g.position.x = y * 0.17; return g; });
  const tutam = grup(kaynak('gezgin.tutam', () => [[-1.05, 0.05], [-0.5, -0.1], [0, 0.08], [0.5, -0.1], [1.05, 0.05]].map(([a, z], i) => yontu(yaprak(i), [
    ...kivrim([[0, 0, 0], [Math.sin(a) * 0.13, 0.13, z * 0.6], [Math.sin(a) * 0.3, 0.27 - Math.abs(a) * 0.09, z]], 0.035, 0.05),
    top(0.12, [Math.sin(a) * 0.34, 0.31 - Math.abs(a) * 0.14, z], [0.62, 1.15, 0.34], [0, 0, -a * 1.1]),
  ], { k: 0.05, h: 0.034 }))));
  tutam.position.set(0, 0.76, -0.04);
  const govde = grup(
    kaynak('gezgin.govde', () => [
      yontu(govdeBoya, [
        top(0.4, [0, 0.46, 0], [1.05, 0.9, 1]), top(0.2, [0, 0.72, -0.02], [1.3, 0.5, 1.2]), ...kivrim([[0, 0.2, -0.1], [0.04, 0.12, -0.24], [0, 0.13, -0.38]], 0.1, 0.02),
        // Yanaklar
        ...aynala((y) => top(0.12, [y * 0.25, 0.34, 0.25])),
        ...aynala((y) => cubuk([y * 0.36, 0.42, 0.05], [y * 0.47, 0.33, 0.12], 0.075, 0.065)),
      ], { k: 0.07, h: 0.036 }),
      // Aşağı kıvrık ağız ve tek diş
      dondur(halka(koyu, 0.085, 0.024, [0, 0.29, 0.4], Math.PI), 0.1),
      kutu(boya('#ffffff', { isik: 0.3 }), [0.05, 0.06, 0.03], [0.045, 0.345, 0.415], 0.012),
    ]),
    tutam,
  );
  const gozler = grup(kaynak('gezgin.goz', () => aynala((y) => goz(y * 0.15, 0, 0, 0.135, '#8a3ff0', { yan: -y * 0.1, dik: 1 }))));
  gozler.position.set(0, 0.55, 0.335);
  const kapaklar = kaynak('gezgin.kapak', () => aynala((y) => dondur(kure(koyuPembe, 0.152, [y * 0.153, 0.625, 0.325], [1.02, 0.55, 0.72]), 0.25, 0, -y * 0.3)));
  govde.add(gozler, kapaklar);

  return {
    nesne: grup(solAyak, sagAyak, govde),
    guncelle({ animasyon }, dt, t) {
      const s = animasyon === 'yuru' ? Math.sin(t * 9) : 0;
      govde.rotation.set(-0.16, 0, s * 0.14);
      govde.position.y = Math.abs(s) * 0.06;
      govde.scale.y = 1 + Math.sin(t * 9 * 2) * 0.03;
      tutam.rotation.z = -s * 0.28;
      gozler.scale.y = kirp(t);
      solAyak.position.y = Math.max(0, s) * 0.12;
      sagAyak.position.y = Math.max(0, -s) * 0.12;
    },
  };
}

// Öfkeli patlıcan: oyuncuyu fark edince öne eğilip koşar, kaşları çatılır.
export function kovalayan() {
  const mor = boya('#7d3cf0', { cila: 0.9, alt: '#3d1590', arasi: [0.1, 0.75] });
  const koyuMor = boya('#5a25b8', { cila: 0.5, alt: '#34127a', arasi: [-0.12, 0.1] });
  const sap = boya('#7bd63c', { cila: 0.3, alt: '#2f8f3a', arasi: [0.68, 1] });
  const koyu = boya('#1f0f38');
  const dis = boya('#fff6d8', { isik: 0.25 });

  const ayak = () => kaynak('kovalayan.ayak', () => [yontu(koyuMor, [top(0.12, [0, 0.1, 0.09], [1, 0.8, 1.2]), cubuk([0, 0.1, -0.04], [0, 0.24, -0.02], 0.1, 0.085)], { h: 0.036 }), kutu(koyu, [0.24, 0.05, 0.34], [0, 0.025, 0.05], 0.022)]);
  const [solAyak, sagAyak] = aynala((y) => { const g = grup(ayak()); g.position.x = y * 0.16; return g; });
  const [solEl, sagEl] = aynala((y) => grup(kaynak(`kovalayan.yumruk${y}`, () => [
    yontu(koyuMor, [top(0.13, [0, 0, 0]), ...[-0.075, 0, 0.075].map((x) => top(0.055, [x, 0.02, 0.11])), top(0.05, [-y * 0.11, 0.05, 0.05])], { k: 0.035, h: 0.032 }),
    dondur(halka(boya('#fff0d8', { alt: '#d9b8a0', arasi: [-0.1, 0.1] }), 0.095, 0.035, [0, 0.03, -0.09]), 0.3),
  ])));
  const kaslar = grup(kaynak('kovalayan.kaslar', () => aynala((y) => yontu(koyu, [cubuk([y * 0.04, 0.7, 0.37], [y * 0.27, 0.85, 0.27], 0.05, 0.036)], { h: 0.032 }))));
  const govde = grup(
    kaynak('kovalayan.govde', () => [
      yontu(mor, [
        top(0.375, [0, 0.4, 0], [1.03, 0.9, 1]), cubuk([0, 0.5, 0], [0, 0.82, -0.02], 0.31, 0.25), ...aynala((y) => top(0.11, [y * 0.23, 0.46, 0.25])),
        eksi(top(0.15, [0, 0.4, 0.4], [1.2, 0.62, 0.7])),
      ], { k: 0.08, h: 0.036 }),
      // Ağız boşluğu, sivri dişler
      kure(boya('#3b0a2a'), 0.15, [0, 0.4, 0.31], [1.15, 0.6, 0.4]),
      ...[-0.1, -0.035, 0.035, 0.1].map((x, i) => yontu(dis, [cubuk([x, 0.47, 0.365], [x, 0.43 - (i % 3 ? 0 : 0.02), 0.38], 0.032, 0.012)], { h: 0.024 })),
      ...[-0.07, 0.07].map((x) => yontu(dis, [cubuk([x, 0.32, 0.36], [x, 0.37, 0.38], 0.032, 0.012)], { h: 0.024 })),
      // Yıldız biçimli çanak yaprağı ve kıvrık sap
      yontu(sap, [
        top(0.27, [0, 0.96, -0.02], [1, 0.45, 1]),
        ...Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + 0.52; const u = (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r - 0.02]; return kivrim([u(0.15, 1), u(0.29, 0.9), u(0.35, 0.72 + (i % 2) * 0.05)], 0.085, 0.022); }),
        ...kivrim([[0, 1.03, -0.02], [0.02, 1.16, -0.04], [0.1, 1.24, -0.03]], 0.07, 0.06),
      ], { k: 0.05, h: 0.036 }),
      // Yanaktaki yara bandı
      dondur(kutu(boya('#ffd0a0'), [0.15, 0.055, 0.025], [0.27, 0.53, 0.27], 0.012), -0.1, 0.72, 0.5),
      dondur(kutu(boya('#ffd0a0'), [0.055, 0.15, 0.025], [0.27, 0.53, 0.27], 0.012), -0.1, 0.72, 0.5),
    ]),
    kaynak('kovalayan.goz', () => aynala((y) => goz(y * 0.125, 0.655, 0.26, 0.105, '#ff3030', { beyaz: '#fff2b8', yan: -y * 0.18, dik: 1.05, isik: 0.35 }))),
    kaslar, solEl, sagEl,
  );

  return {
    nesne: grup(solAyak, sagAyak, govde),
    guncelle({ animasyon, kovaliyor }, dt, t) {
      const s = animasyon === 'yuru' ? Math.sin(t * (kovaliyor ? 19 : 11)) : 0;
      govde.rotation.x = yumusak(govde.rotation.x, kovaliyor ? 0.06 : -0.2, dt);
      govde.rotation.z = s * 0.06;
      govde.position.y = Math.abs(s) * 0.06;
      kaslar.position.y = yumusak(kaslar.position.y, kovaliyor ? 0 : 0.06, dt);
      solEl.position.set(-0.4, 0.45 + (kovaliyor ? 0.12 : 0), 0.12 - s * 0.18);
      sagEl.position.set(0.4, 0.45 + (kovaliyor ? 0.12 : 0), 0.12 + s * 0.18);
      solAyak.position.z = s * 0.18;
      sagAyak.position.z = -s * 0.18;
    },
  };
}

// Ödlek biber: bombayı görünce kollarını savurarak kaçar.
export function kacan() {
  const yesil = boya('#b4f04a', { cila: 0.85, alt: '#1f9a50', arasi: [0.15, 0.85] });
  const acik = boya('#d9ff8a', { cila: 0.4, alt: '#59c24a', arasi: [-0.1, 0.1] });
  const sapRengi = boya('#3fae3f', { cila: 0.3, alt: '#14663a', arasi: [0.85, 1.2] });
  const koyu = boya('#17402c');
  const ter = boya('#a8ecff', { cila: 1, isik: 0.5, alt: '#3fb2ff', arasi: [-0.07, 0.08] });

  const ayak = () => kaynak('kacan.ayak', () => [yontu(boya('#ff7b3a', { cila: 0.4, alt: '#c93a2e', arasi: [0, 0.16] }), [top(0.11, [0, 0.08, 0.06], [1, 0.75, 1.4]), cubuk([0, 0.1, -0.02], [0, 0.22, -0.02], 0.06, 0.05)], { h: 0.034 })]);
  const [solAyak, sagAyak] = aynala((y) => { const g = grup(ayak()); g.position.x = y * 0.13; return g; });
  // Kolun başı omuzda: tek dönüşle ağza götürülür ya da havada savrulur
  const [solKol, sagKol] = aynala((y) => { const g = grup(kaynak('kacan.kol', () => [
    yontu(acik, [cubuk([0, 0, 0], [0, -0.24, 0.03], 0.055, 0.05), top(0.1, [0, -0.32, 0.04]), ...[-0.055, 0, 0.055].map((x) => cubuk([x, -0.36, 0.05], [x * 1.4, -0.45, 0.06], 0.035, 0.028))], { k: 0.03, h: 0.03 }),
  ])); g.position.set(y * 0.33, 0.52, 0.06); return g; });
  const gozler = grup(kaynak('kacan.goz', () => aynala((y) => goz(y * 0.145, 0, 0, 0.15, '#ff9a1a', { yan: y * 0.02, dik: 1.12 }))));
  gozler.position.set(0, 0.68, 0.29);
  const damlalar = grup(kaynak('kacan.ter', () => aynala((y) => yontu(ter, [top(0.06, [y * 0.42, 0, 0.1]), cubuk([y * 0.42, 0.02, 0.1], [y * 0.4, 0.13, 0.08], 0.045, 0.01)], { h: 0.026 }))));
  const govde = grup(
    kaynak('kacan.govde', () => [
      yontu(yesil, [
        // Üç omuzlu dolma biber: yukarısı geniş, aşağısı dar
        ...[0.5, 2.6, 4.7].map((a) => cubuk([Math.sin(a) * 0.12, 0.72, Math.cos(a) * 0.12], [Math.sin(a) * 0.06, 0.3, Math.cos(a) * 0.06], 0.25, 0.16)),
        cubuk([0, 0.72, 0.03], [0, 0.32, 0.02], 0.29, 0.19),
      ], { k: 0.05, h: 0.036 }),
      yontu(sapRengi, [top(0.2, [0, 0.96, 0], [1, 0.4, 1]), ...Array.from({ length: 5 }, (_, i) => { const a = i * 1.257; return cubuk([Math.sin(a) * 0.12, 0.97, Math.cos(a) * 0.12], [Math.sin(a) * 0.25, 0.92, Math.cos(a) * 0.25], 0.06, 0.03); }), ...kivrim([[0, 1, 0], [-0.02, 1.13, 0], [-0.1, 1.21, 0.03]], 0.065, 0.055)], { k: 0.05, h: 0.034 }),
      // Titreyen ağız ve havaya kalkmış kaşlar
      kure(koyu, 0.075, [0, 0.445, 0.255], [1.25, 0.8, 0.4]), kutu(boya('#ffffff', { isik: 0.3 }), [0.1, 0.03, 0.03], [0, 0.48, 0.28], 0.012),
      ...aynala((y) => dondur(kapsul(koyu, 0.022, 0.1, [y * 0.19, 0.9, 0.26]), -0.4, 0, 1.57 + y * 0.45)),
    ]),
    gozler, damlalar, solKol, sagKol,
  );

  let korku = 0;
  return {
    nesne: grup(solAyak, sagAyak, govde),
    guncelle({ animasyon, kaciyor }, dt, t) {
      korku = yumusak(korku, kaciyor ? 1 : 0, dt, 10);
      const s = animasyon === 'yuru' ? Math.sin(t * (kaciyor ? 24 : 12)) : 0;
      govde.position.set(korku * Math.sin(t * 60) * 0.012, Math.abs(s) * 0.07, 0);
      govde.rotation.set(-0.2 + korku * 0.18, 0, s * 0.09);
      govde.scale.y = 1 + Math.sin(t * 7) * 0.012 + korku * 0.05;
      gozler.scale.set(1 + korku * 0.12, (1 + korku * 0.16) * kirp(t), 1);
      damlalar.visible = korku > 0.2;
      damlalar.position.y = 0.78 + ((t * 1.9) % 1) * 0.22;
      damlalar.scale.setScalar(Math.max(0.01, korku * (1 - ((t * 1.9) % 1) * 0.6)));
      // Sakinken eller ağızda, korkunca havada
      for (const [kol, y] of [[solKol, -1], [sagKol, 1]]) {
        kol.rotation.x = -1.15 * (1 - korku) - Math.PI * 0.92 * korku;
        kol.rotation.z = -y * 0.75 * (1 - korku) + korku * (-y * 0.35 + Math.sin(t * 22 + y) * 0.38);
      }
      solAyak.position.set(-0.13, Math.max(0, s) * 0.13, s * 0.15);
      sagAyak.position.set(0.13, Math.max(0, -s) * 0.13, -s * 0.15);
    },
  };
}

// Sebze kostümü dağılınca içinden çıkıp kaçan borçlu komşu
export function komsu(cesit = 0) {
  const [gomlek, alt, sac, bas] = [['#f6b8a0', '#4f7a4c', '#c9c2cc', '#8a6a4c'], ['#ffd45a', '#8a5a3a', '#5a3428', '#4c9a8c'], ['#8fd0f0', '#5a4a78', '#a8522a', '#f0a030']][cesit % 3];
  const ten = boya('#ffc091', { alt: '#ee8f68', arasi: [-0.25, 0.1] });
  const [solAyak, sagAyak] = aynala((y) => { const g = grup(kaynak('komsu.ayak', () => [yontu(boya('#5a3a2c'), [top(0.1, [0, 0.07, 0.04], [0.95, 0.7, 1.4])], { h: 0.04 })])); g.position.x = y * 0.12; return g; });
  const ust = grup(kaynak(`komsu.ust${cesit % 3}`, () => [
    yontu(boya(alt), [cubuk([0, 0.2, 0], [0, 0.3, 0], 0.17, 0.18)], { h: 0.045 }),
    yontu(boya(gomlek, { alt: '#d8a890', arasi: [0.2, 0.45] }), [cubuk([0, 0.36, 0], [0, 0.48, 0], 0.18, 0.13)], { h: 0.045 }),
    // Kollar havada: yakalandı!
    ...aynala((y) => yontu(boya(gomlek), [cubuk([y * 0.15, 0.48, 0], [y * 0.3, 0.7, 0.04], 0.06, 0.055)], { h: 0.04 })), ...aynala((y) => kure(ten, 0.075, [y * 0.33, 0.76, 0.05])),
    yontu(ten, [top(0.235, [0, 0.74, 0], [1.05, 1, 0.95]), top(0.06, [0, 0.71, 0.23]), ...aynala((y) => top(0.06, [y * 0.245, 0.73, 0], [0.6, 1, 0.8]))], { k: 0.04, h: 0.038 }),
    ...aynala((y) => goz(y * 0.09, 0.78, 0.195, 0.066, '#4a2c2a', { yan: 0 })),
    kure(boya('#7a1f3a'), 0.055, [0, 0.62, 0.195], [1, 0.9, 0.4]),
    ...(cesit % 3 === 2 ? [] : aynala((y) => yontu(boya(sac), kivrim([[y * 0.02, 0.665, 0.24], [y * 0.1, 0.65, 0.23], [y * 0.16, 0.68, 0.19]], 0.04, 0.015), { h: 0.03 }))),
    yontu(boya(sac), [top(0.24, [0, 0.79, -0.05], [1.04, 0.95, 0.95]), eksi(top(0.24, [0, 0.7, 0.13], [1.1, 1.05, 1]))], { k: 0.03, h: 0.04 }),
    yontu(boya(bas), [top(0.235, [0, 0.9, -0.03], [1, 0.5, 1]), kose([0.3, 0.05, 0.2], [0, 0.88, 0.2], 0.022)], { k: 0.04, h: 0.04 }),
  ]));
  let faz = 0;
  return {
    nesne: grup(solAyak, sagAyak, ust),
    guncelle(_, dt) {
      faz += dt * 24;
      const s = Math.sin(faz);
      solAyak.position.set(-0.12, Math.max(0, s) * 0.14, s * 0.18);
      sagAyak.position.set(0.12, Math.max(0, -s) * 0.14, -s * 0.18);
      ust.position.y = Math.abs(Math.cos(faz)) * 0.06;
      ust.rotation.set(0.1, 0, s * 0.12);
    },
  };
}
