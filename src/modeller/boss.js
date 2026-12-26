import { boyaliMalzeme } from './malzeme.js';
import { boya, dondur, goz, grup, hale, halka, kapsul, kaynak, koni, kure, kutu, silindir, yontu } from './sekiller.js';
import { cubuk, eksi, kivrim, kose, top } from './yontma.js';

const yaklas = (simdi, hedef, dt, hiz) => simdi + (hedef - simdi) * Math.min(1, dt * hiz);
const aynala = (uret) => [uret(-1), uret(1)];
const cevre = (adet, uret, kayma = 0) => Array.from({ length: adet }, (_, i) => uret((i / adet) * Math.PI * 2 + kayma, i));

// Sersemleyen boss'un başında dönen yıldızlar
function yildizHalkasi(y) {
  const g = grup(kaynak('boss.yildizlar', () => cevre(4, (a) => [0, 1].map((j) => dondur(kutu(boya('#ffe14a', { isik: 0.8 }), [0.2, 0.2, 0.08], [Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62], 0.03), 0, 0, j * Math.PI / 4))).flat()));
  g.position.y = y;
  return g;
}

// Kazanbaş: maden lokantasının aşçısı Kazım Usta, çorba kazanından yaptığı arabanın içinde saklanıyor.
// Uyarırken kazan kızarır, kapağı zıplar. Sersemleyince kapak kalkar, altından ustanın kendisi çıkar.
export function kazanbas() {
  const malzeme = boyaliMalzeme(); // Kızarma ve hasar parlaması için kendi malzemesi
  const emaye = boya('#3d97d6', { cila: 0.9, alt: '#1c3f7d', arasi: [0.25, 1.05] });
  const kapakEmaye = boya('#55b2e8', { cila: 0.9, alt: '#2a67ad', arasi: [0, 0.22] });
  const bakir = boya('#ffab4a', { cila: 1, alt: '#d9682a', arasi: [-0.1, 0.12] });
  const bakirDuz = boya('#ff9c3c', { cila: 1 });
  const koyu = boya('#33224a', { cila: 0.6 });
  const demir = boya('#5a4a78', { cila: 0.8, alt: '#2c1f45', arasi: [-0.25, 0.15] });
  const tahta = boya('#c9803c', { cila: 0.25, alt: '#8a4a24', arasi: [-0.3, 0.3] });
  const kor = boya('#ff7a14', { isik: 1 });
  const sicak = boya('#ffe66a', { isik: 1 });
  const krem = boya('#fff1d2', { cila: 0.4 });
  const beyaz = boya('#fffaf0', { cila: 0.2, alt: '#e6cfd0', arasi: [-0.05, 0.3] });
  const corba = boya('#ff9a2e', { cila: 0.9, isik: 0.35 });
  const kirmizi = boya('#f0453a', { cila: 0.35, alt: '#a8203c', arasi: [-0.25, 0.15] });
  const ten = boya('#ffc091', { alt: '#ee8f68', arasi: [-0.3, 0.1] });
  const biyik = boya('#4a2c2a', { cila: 0.35 });

  // Araba tekerleği: tahta çember, dört kol, bakır göbek
  const teker = () => kaynak('kazanbas.teker', () => [
    dondur(halka(tahta, 0.29, 0.075, [0, 0, 0]), 0, Math.PI / 2),
    dondur(halka(demir, 0.355, 0.032, [0, 0, 0]), 0, Math.PI / 2),
    ...[0, 1, 2].map((i) => dondur(kutu(tahta, [0.07, 0.56, 0.075], [0, 0, 0], 0.025), (i * Math.PI) / 3)),
    kure(bakirDuz, 0.1, [0, 0, 0], [0.9, 1, 1]),
  ], malzeme);
  const [solTeker, sagTeker] = aynala((y) => { const g = grup(teker()); g.position.set(y * 0.66, 0.37, 0.02); return g; });

  // Puanlı fırın eldivenleri: solunda kepçe, sağında tahta kaşık
  const eldiven = (yon) => kaynak(`kazanbas.el${yon}`, () => [
    yontu(krem, kivrim([[-yon * 0.3, 0.36, -0.12], [-yon * 0.12, 0.3, -0.12], [-yon * 0.02, 0.14, -0.06]], 0.09, 0.1), { h: 0.05 }),
    dondur(halka(krem, 0.17, 0.06, [0, 0.13, -0.04]), 1.25),
    yontu(kirmizi, [top(0.245, [0, -0.02, 0.05], [1, 0.95, 1.08]), cubuk([-yon * 0.16, 0.03, 0.06], [-yon * 0.23, 0.13, 0.2], 0.09, 0.075)], { k: 0.06, h: 0.045 }),
    ...[[0.05, 0.19, 0.12], [-0.1, 0.17, 0.13], [0.12, 0.05, 0.24], [-0.03, 0.06, 0.29], [0.01, -0.14, 0.24], [-0.14, -0.06, 0.22]].map(([x, y, z]) => kure(krem, 0.032, [x, y, z])),
    ...(yon < 0
      ? [dondur(kapsul(demir, 0.04, 0.62, [0, 0.28, 0.2]), 0.35), yontu(demir, [top(0.19, [0, 0.66, 0.36], [1, 0.8, 1]), eksi(top(0.13, [0, 0.77, 0.4], [1, 0.9, 1]))], { k: 0.02, h: 0.036 }), kure(corba, 0.14, [0, 0.71, 0.38], [1, 0.45, 1])]
      : [dondur(kapsul(tahta, 0.045, 0.6, [0, 0.27, 0.2]), 0.35), yontu(tahta, [top(0.17, [0, 0.66, 0.35], [0.85, 1.15, 0.45], [0.35, 0, 0])], { h: 0.045 })]),
  ], malzeme);
  const [solEl, sagEl] = aynala((y) => grup(eldiven(y)));

  const govdeKaynak = kaynak('kazanbas.govde', () => [
    // Emaye kazan: göbek, kalın ağız, altında ocak yuvası
    yontu(emaye, [
      top(0.7, [0, 0.76, 0], [1, 0.9, 1]), cubuk([0, 1.1, 0], [0, 1.24, 0], 0.52, 0.5),
      ...aynala((y) => top(0.2, [y * 0.36, 0.62, 0.47])), eksi(kose([0.76, 0.32, 0.3], [0, 0.46, 0.64], 0.12)),
    ], { k: 0.1, h: 0.052 }),
    dondur(halka(bakirDuz, 0.685, 0.07, [0, 0.73, 0]), Math.PI / 2),
    ...cevre(14, (a) => (Math.cos(a) > 0.86 ? null : kure(krem, 0.048, [Math.sin(a) * 0.75, 0.73, Math.cos(a) * 0.75])), 0.22).filter(Boolean),
    dondur(halka(krem, 0.52, 0.06, [0, 1.25, 0]), Math.PI / 2),
    // Ocak: kor, çerçeve ve diş gibi duran ızgara
    kutu(boya('#4a1230'), [0.7, 0.26, 0.1], [0, 0.45, 0.5], 0.05),
    kutu(kor, [0.6, 0.19, 0.06], [0, 0.44, 0.55], 0.03),
    kutu(sicak, [0.42, 0.08, 0.05], [0, 0.4, 0.575], 0.025),
    yontu(bakirDuz, kivrim([[-0.36, 0.45, 0.6], [-0.33, 0.6, 0.62], [0, 0.625, 0.69], [0.33, 0.6, 0.62], [0.36, 0.45, 0.6], [0.32, 0.31, 0.6], [0, 0.285, 0.65], [-0.32, 0.31, 0.6], [-0.36, 0.45, 0.6]], 0.05), { k: 0.04, h: 0.045 }),
    ...[-0.24, -0.08, 0.08, 0.24].map((x) => kutu(krem, [0.12, 0.12, 0.06], [x, 0.54, 0.665], 0.03)),
    // Kendisi boyamış: kızgın kazan suratı
    ...aynala((y) => goz(y * 0.225, 0.95, 0.545, 0.175, '#ff9a1a', { beyaz: '#fff0c0', yan: -y * 0.14, dik: 1, isik: 0.5 })),
    ...aynala((y) => yontu(koyu, [cubuk([y * 0.07, 1.075, 0.69], [y * 0.44, 1.27, 0.5], 0.075, 0.05)], { h: 0.045 })),
    // Kulplar, dingil, omuza atılmış mutfak bezi
    ...aynala((y) => dondur(halka(bakirDuz, 0.13, 0.045, [y * 0.68, 1.04, -0.02]), 0, 0, 0)),
    dondur(kapsul(demir, 0.06, 1.25, [0, 0.37, 0.02]), 0, 0, Math.PI / 2),
    yontu(beyaz, [kose([0.34, 0.12, 0.34], [0.5, 1.22, 0.26], 0.05, [0.3, 0.5, -0.45]), kose([0.3, 0.38, 0.12], [0.52, 1.05, 0.46], 0.05, [-0.25, 0.75, 0])], { k: 0.06, h: 0.042 }),
    dondur(kutu(kirmizi, [0.31, 0.045, 0.085], [0.53, 0.94, 0.5], 0.015), -0.25, 0.75, 0),
    // Arkada baca ve ekmek sepeti
    yontu(demir, kivrim([[-0.34, 0.95, -0.55], [-0.44, 1.25, -0.52], [-0.46, 1.55, -0.42]], 0.11, 0.1), { h: 0.05 }),
    silindir(bakirDuz, 0.13, 0.1, [-0.465, 1.6, -0.41], 0.155), silindir(kor, 0.105, 0.03, [-0.465, 1.65, -0.41]),
    silindir(tahta, 0.21, 0.36, [0.34, 1.02, -0.62], 0.26), dondur(halka(krem, 0.25, 0.035, [0.34, 1.2, -0.62]), Math.PI / 2),
    ...[[0.26, -0.3, -0.62], [0.36, 0.05, -0.7], [0.44, 0.35, -0.58]].map(([x, d, z]) => dondur(yontu(boya('#f0a850', { cila: 0.3, alt: '#c06a2a', arasi: [-0.2, 0.25] }), [top(0.1, [0, 0, 0], [1, 2.9, 1])], { h: 0.045 }), 0, 0, -d * 0.5).translateX(x).translateY(1.38).translateZ(z)),
    // Kapak kalkınca görünen çorba
    silindir(demir, 0.5, 0.1, [0, 1.23, 0]),
    silindir(corba, 0.46, 0.05, [0, 1.28, 0]),
    ...[[-0.3, 0.2], [0.33, 0.14], [0.02, 0.38], [-0.16, -0.33], [0.24, -0.27]].map(([x, z], i) => kure(boya(['#ffd23f', '#6cc34a', '#fff1d2'][i % 3], { cila: 0.6 }), 0.06, [x, 1.31, z], [1, 0.6, 1])),
  ], malzeme);

  // Kapak: tutacağı yerine aşçı külahı
  const KAPAK_Y = 1.32;
  const kapak = grup(kaynak('kazanbas.kapak', () => [
    silindir(bakir, 0.6, 0.12, [0, 0, 0], 0.55),
    yontu(kapakEmaye, [top(0.5, [0, 0.03, 0], [1, 0.46, 1])], { h: 0.052 }),
    ...cevre(8, (a) => kure(krem, 0.036, [Math.sin(a) * 0.57, 0.05, Math.cos(a) * 0.57])),
    silindir(beyaz, 0.245, 0.24, [0, 0.33, 0], 0.255), dondur(halka(kirmizi, 0.25, 0.03, [0, 0.26, 0]), Math.PI / 2),
    yontu(beyaz, [top(0.24, [0, 0.55, 0], [1.05, 0.7, 1.05]), ...cevre(6, (a, i) => top(0.17, [Math.sin(a) * 0.21, 0.56 + (i % 2) * 0.03, Math.cos(a) * 0.21]))], { k: 0.05, h: 0.042 }),
  ], malzeme));

  // Kazım Usta: sersemleyince çorbanın içinden çıkar
  const usta = grup(kaynak('kazanbas.usta', () => [
    yontu(beyaz, [cubuk([0, -0.5, 0], [0, -0.28, 0], 0.36, 0.26)], { h: 0.05 }),
    yontu(kirmizi, cevre(9, (a) => top(0.075, [Math.sin(a) * 0.23, -0.27, Math.cos(a) * 0.21])), { k: 0.05, h: 0.045 }),
    yontu(ten, [top(0.34, [0, 0.03, 0], [1.08, 0.98, 0.95]), ...aynala((y) => top(0.14, [y * 0.19, -0.1, 0.2])), ...aynala((y) => top(0.085, [y * 0.37, 0.02, 0], [0.6, 1, 0.8])), top(0.1, [0, -0.02, 0.34], [1.15, 0.95, 1])], { k: 0.07, h: 0.04 }),
    ...aynala((y) => goz(y * 0.13, 0.1, 0.275, 0.09, '#6a3b22', { yan: -y * 0.1 })),
    ...aynala((y) => dondur(kapsul(biyik, 0.034, 0.1, [y * 0.15, 0.245, 0.29]), 0.1, 0, 1.57 + y * 0.35)),
    ...aynala((y) => yontu(biyik, kivrim([[y * 0.03, -0.11, 0.35], [y * 0.16, -0.15, 0.35], [y * 0.28, -0.12, 0.28], [y * 0.33, -0.03, 0.24]], 0.075, 0.025), { k: 0.04, h: 0.036 })),
    ...aynala((y) => kure(boya('#ff7f72', { isik: 0.2 }), 0.07, [y * 0.245, -0.03, 0.245], [1, 0.75, 0.4])),
    kure(boya('#7a1f3a'), 0.06, [0, -0.215, 0.29], [1.1, 0.8, 0.4]),
  ], malzeme));
  const yildizlar = yildizHalkasi(2.75);
  const agizIsigi = hale('#ff7a1f', 1.25, [0, 0.45, 0.78], -0.5);
  const govde = grup(govdeKaynak, usta, kapak, solEl, sagEl, agizIsigi);
  const nesne = grup(solTeker, sagTeker, govde, yildizlar);

  let faz = 0;
  let kizgin = 0;
  let elY = 0.5;
  let cikti = 0; // 0: usta içeride, 1: kafası dışarıda
  return {
    nesne,
    // animasyon: dur | yuru | uyari | vurus | sersem | yenildi   oran: durumun geçen kısmı (0-1)
    guncelle({ animasyon, oran = 0, hasarli }, dt, t) {
      const yuru = animasyon === 'yuru';
      const uyari = animasyon === 'uyari';
      const vurus = animasyon === 'vurus';
      const disari = animasyon === 'sersem' || animasyon === 'yenildi';
      if (yuru) faz += dt * 7;
      const s = yuru ? Math.sin(faz) : 0;
      const don = (yuru ? 3.4 : vurus ? 20 : uyari ? -2.5 : 0) * dt; // Geri çekilip hızlanır
      solTeker.rotation.x += don;
      sagTeker.rotation.x += don;

      kizgin = yaklas(kizgin, uyari ? 1 : 0, dt, uyari ? 4 : 8);
      if (hasarli && Math.sin(t * 40) > 0) malzeme.userData.parla('#ffffff', 0.65);
      else malzeme.userData.parla('#ff3a12', kizgin * (0.5 + Math.sin(t * 24) * 0.13));

      // Uyarı: şişip titrer, kollar kalkar. Vuruş: yere çöker. Sersem: yana yatar.
      const en = uyari ? 1 + oran * 0.17 : vurus ? 1.24 : 1;
      const boy = uyari ? 1 + oran * 0.12 : vurus ? 0.66 : 1 + Math.sin(yuru ? faz * 2 : t * 3) * 0.025;
      govde.scale.x = govde.scale.z = yaklas(govde.scale.x, en, dt, 22);
      govde.scale.y = yaklas(govde.scale.y, boy, dt, 22);
      govde.position.x = uyari ? Math.sin(t * 55) * 0.05 * oran : 0;
      govde.rotation.z = animasyon === 'sersem' ? Math.sin(t * 4) * 0.12 : s * 0.06;
      agizIsigi.scale.setScalar(1.15 + Math.sin(t * 9) * 0.1 + kizgin * 1.1);

      cikti = yaklas(cikti, disari ? 1 : 0, dt, disari ? 13 : 18);
      usta.visible = cikti > 0.03;
      usta.position.y = 0.95 + cikti * 0.72;
      usta.rotation.set(-0.2 * cikti, 0, disari ? Math.sin(t * 5) * 0.16 : 0);
      kapak.position.y = KAPAK_Y + cikti * 0.66 + (uyari ? Math.abs(Math.sin(t * 17)) * 0.42 * (0.4 + oran) : vurus ? 0.4 : Math.max(0, Math.sin(faz * 2)) * 0.03);
      kapak.position.z = -cikti * 0.16;
      kapak.rotation.set(-0.42 * cikti, 0, uyari ? Math.sin(t * 21) * 0.22 : disari ? Math.sin(t * 5 + 0.6) * 0.14 : 0);

      elY = yaklas(elY, uyari ? 1.25 : vurus ? 0.12 : 0.5, dt, uyari ? 9 : 26);
      solEl.position.set(-0.98, elY + s * 0.05, 0.2 - s * 0.12);
      sagEl.position.set(0.98, elY - s * 0.05, 0.2 + s * 0.12);
      yildizlar.visible = animasyon === 'sersem';
      yildizlar.rotation.y = t * 4;

      if (animasyon === 'yenildi') {
        nesne.rotation.z = Math.sin(t * 40) * 0.1 * (1 - oran);
        nesne.scale.setScalar(Math.max(0.01, 1 + Math.sin(oran * Math.PI) * 0.25 - oran ** 4));
      }
    },
  };
}

// Fitilhan: mumdan dev bir han. Uyarırken tepesindeki alev büyür, sersemleyince söner gibi olur.
export function fitilhan() {
  const malzeme = boyaliMalzeme();
  const mum = boya('#fff3d4', { cila: 0.5, alt: '#e8a878', arasi: [0.9, 1.6] });
  const mumEl = boya('#fff3d4', { cila: 0.5, alt: '#e8a878', arasi: [-0.25, 0.15] });
  const kaftan = boya('#22b8a6', { cila: 0.35, alt: '#0c4a6e', arasi: [0.15, 1.05] });
  const ic = boya('#ff5470', { cila: 0.3, alt: '#a31f4c', arasi: [0.2, 1] });
  const balmumu = boya('#ffc04a', { cila: 0.6, alt: '#e88a2c', arasi: [1.65, 2.05] });
  const altinDuz = boya('#ffc83a', { cila: 1 });
  const koyu = boya('#2a1636', { cila: 0.5 });
  const ip = boya('#7a3b22', { cila: 0.3 });
  const yakut = boya('#ff2f5e', { cila: 1, isik: 0.35 });

  const cizme = () => kaynak('fitilhan.ayak', () => [
    yontu(koyu, [kose([0.32, 0.18, 0.4], [0, 0.12, 0.06], 0.085), cubuk([0, 0.14, -0.02], [0, 0.36, -0.02], 0.14, 0.12)], { h: 0.05 }),
    yontu(altinDuz, kivrim([[0, 0.1, 0.22], [0, 0.12, 0.38], [0, 0.26, 0.42]], 0.09, 0.03), { h: 0.042 }),
  ], malzeme);
  const [solAyak, sagAyak] = aynala((y) => { const g = grup(cizme()); g.position.x = y * 0.27; return g; });

  const el = (yon) => kaynak(`fitilhan.el${yon}`, () => [
    yontu(kaftan, kivrim([[-yon * 0.32, 0.4, -0.12], [-yon * 0.14, 0.32, -0.1], [-yon * 0.02, 0.17, -0.05]], 0.13, 0.17), { h: 0.055 }),
    dondur(halka(altinDuz, 0.165, 0.045, [0, 0.13, -0.04]), 1.25),
    yontu(mumEl, [top(0.2, [0, -0.02, 0.02], [1, 0.95, 1]), ...[-0.12, -0.04, 0.04, 0.12].map((x) => cubuk([x, 0, 0.17], [x, -0.1, 0.2], 0.058, 0.05)), cubuk([-yon * 0.17, 0.02, 0.06], [-yon * 0.12, -0.03, 0.22], 0.06, 0.05), cubuk([yon * 0.1, -0.12, 0], [yon * 0.11, -0.3, 0], 0.05, 0.025)], { k: 0.045, h: 0.042 }),
    kure(yakut, 0.05, [0, 0.13, 0.13]),
  ], malzeme);
  // Asa: ucunda han mührü gibi duran bir bomba
  const asa = kaynak('fitilhan.asa', () => [
    kapsul(ip, 0.05, 1.05, [0, 0.12, 0.05]), ...[-0.3, 0.1, 0.45].map((y) => dondur(halka(altinDuz, 0.055, 0.025, [0, y, 0.05]), 1.5708)),
    kure(boya('#3a2560', { cila: 1, alt: '#150a28', arasi: [0.6, 1.1] }), 0.22, [0, 0.84, 0.05]), dondur(halka(altinDuz, 0.215, 0.032, [0, 0.84, 0.05]), 1.5708),
    ...cevre(4, (a) => koni(altinDuz, 0.05, 0.16, [Math.sin(a) * 0.12, 1.05, 0.05 + Math.cos(a) * 0.12])), kure(boya('#ffd84a', { isik: 1 }), 0.075, [0, 1.09, 0.05]),
  ], malzeme);
  const [solEl, sagEl] = aynala((y) => grup(el(y)));
  sagEl.add(asa);

  const govdeKaynak = kaynak('fitilhan.govde', () => [
    // Çan biçimli kaftan, kürk yakası, önünde bomba düğmeler
    yontu(kaftan, [cubuk([0, 0.44, 0], [0, 0.98, 0], 0.66, 0.46), ...aynala((y) => top(0.24, [y * 0.5, 0.98, -0.02], [1, 0.8, 1])), eksi(kose([2, 0.4, 2], [0, 0.0, 0], 0.05))], { k: 0.09, h: 0.055 }),
    dondur(halka(altinDuz, 0.655, 0.065, [0, 0.27, 0]), 1.5708),
    yontu(ic, [kose([0.36, 0.72, 0.12], [0, 0.62, 0.585], 0.05, [-0.12, 0, 0])], { h: 0.05 }),
    ...aynala((y) => dondur(kutu(altinDuz, [0.06, 0.72, 0.1], [y * 0.2, 0.62, 0.59], 0.025), -0.12, 0, 0)),
    dondur(halka(boya('#8f2f5a', { cila: 0.4 }), 0.615, 0.085, [0, 0.62, 0]), 1.5708),
    kutu(altinDuz, [0.3, 0.22, 0.1], [0, 0.62, 0.69], 0.05), kure(yakut, 0.085, [0, 0.62, 0.74], [1, 0.9, 0.6]),
    ...[0.42, 0.85].map((y) => kure(koyu, 0.05, [0, y, 0.665 - (y - 0.42) * 0.12])),
    yontu(boya('#fff1dc', { alt: '#c79aa0', arasi: [0.95, 1.2] }), cevre(11, (a, i) => top(0.15, [Math.sin(a) * 0.4, 1.09 + (i % 2) * 0.02, Math.cos(a) * 0.38])), { k: 0.05, h: 0.055 }),
    // Pelerin
    yontu(ic, [cubuk([0, 1.02, -0.3], [0, 0.4, -0.62], 0.34, 0.4), eksi(top(0.62, [0, 0.62, -0.02], [1, 1.5, 1]))], { k: 0.06, h: 0.07 }),
    // Eriyen mum kafa
    yontu(mum, [
      cubuk([0, 1.26, 0], [0, 1.66, -0.02], 0.43, 0.38), top(0.1, [0, 1.33, 0.44], [1.1, 0.95, 1]),
      ...[-2.5, -1.9, -1.35, 1.35, 1.9, 2.5, 3.14].map((a, i) => cubuk([Math.sin(a) * 0.4, 1.74, Math.cos(a) * 0.38], [Math.sin(a) * 0.43, 1.6 - (i % 3) * 0.12, Math.cos(a) * 0.41], 0.075, 0.085)), ...aynala((y) => top(0.14, [y * 0.24, 1.3, 0.33])), eksi(top(0.27, [0, 2.06, -0.1], [1, 0.6, 1])),
    ], { k: 0.06, h: 0.05 }),
    // Kızgın yüz
    ...aynala((y) => goz(y * 0.18, 1.48, 0.375, 0.16, '#ff3b2a', { beyaz: '#fff0b8', yan: -y * 0.12, dik: 1.05, isik: 0.5 })),
    ...aynala((y) => yontu(koyu, [cubuk([y * 0.05, 1.6, 0.5], [y * 0.38, 1.77, 0.32], 0.055, 0.035)], { h: 0.04 })),
    kutu(boya('#4a1230'), [0.24, 0.1, 0.05], [0, 1.16, 0.44], 0.03), ...[-0.075, 0, 0.075].map((x) => dondur(koni(boya('#fff6e0', { isik: 0.3 }), 0.034, 0.075, [x, 1.175, 0.47]), Math.PI)),
    // Fitil ipinden burulmuş bıyık ve sakal
    ...aynala((y) => yontu(ip, kivrim([[y * 0.03, 1.265, 0.5], [y * 0.2, 1.2, 0.52], [y * 0.4, 1.22, 0.44], [y * 0.52, 1.36, 0.38]], 0.08, 0.025), { k: 0.04, h: 0.036, puruz: (x) => Math.sin(x * 45) * 0.009 })),
    yontu(ip, kivrim([[0, 1.08, 0.46], [0, 0.94, 0.56], [0.03, 0.8, 0.62]], 0.08, 0.025), { k: 0.04, h: 0.036 }),
    // Taç: kendi mumundan döktü. Uçları kütleşmiş, kenarından akmış, önünde han mührü
    yontu(balmumu, [
      ...cevre(16, (a) => top(0.085, [Math.sin(a) * 0.4, 1.83, Math.cos(a) * 0.36 - 0.1], [1.2, 0.95, 1.2])),
      ...cevre(7, (a, i) => cubuk([Math.sin(a) * 0.41, 1.86, Math.cos(a) * 0.37 - 0.1], [Math.sin(a) * 0.48, 2.06 + (i % 3) * 0.045, Math.cos(a) * 0.44 - 0.1], 0.085, 0.048)),
      ...cevre(9, (a, i) => cubuk([Math.sin(a) * 0.44, 1.82, Math.cos(a) * 0.41 - 0.09], [Math.sin(a) * 0.455, 1.74 - (i * 5 % 4) * 0.045, Math.cos(a) * 0.43 - 0.08], 0.042, 0.05)),
    ], { k: 0.05, h: 0.045 }),
    ...cevre(7, (a, i) => kure(boya('#ffd84a', { isik: 0.8 }), 0.032, [Math.sin(a) * 0.485, 2.1 + (i % 3) * 0.045, Math.cos(a) * 0.445 - 0.1])),
    kure(yakut, 0.095, [0, 1.85, 0.35], [1, 1, 0.45]), kure(boya('#c01c44', { cila: 0.8 }), 0.055, [0, 1.85, 0.385], [1, 1, 0.4]),
    // Erimiş mum ve kalın fitil
    silindir(boya('#ffb03a', { isik: 0.8 }), 0.27, 0.04, [0, 1.91, -0.1]),
    yontu(koyu, kivrim([[0, 1.88, -0.1], [0.03, 2, -0.1], [-0.01, 2.12, -0.1]], 0.055, 0.045), { h: 0.036 }),
  ], malzeme);
  const alevi = grup(kaynak('fitilhan.alev', () => [
    yontu(boya('#ffd23a', { isik: 1, alt: '#ff4f12', arasi: [0, 0.85] }), [...kivrim([[0, 0.12, 0], [0.06, 0.42, 0], [-0.03, 0.88, 0]], 0.24, 0.02), ...cevre(4, (a, i) => kivrim([[Math.sin(a) * 0.13, 0.12, Math.cos(a) * 0.13], [Math.sin(a) * 0.25, 0.36, Math.cos(a) * 0.25], [Math.sin(a) * 0.23, 0.55 + (i % 2) * 0.1, Math.cos(a) * 0.23]], 0.11, 0.015)).flat()], { k: 0.09, h: 0.05 }),
    yontu(boya('#fff8c8', { isik: 1 }), kivrim([[0, 0.12, 0.13], [0.02, 0.3, 0.17], [0, 0.48, 0.13]], 0.13, 0.02), { h: 0.045 }),
  ], undefined, 0), hale('#ff8a2a', 1.7, [0, 0.35, 0.1], -0.6));
  alevi.position.set(0, 2, -0.1);
  const yildizlar = yildizHalkasi(2.25);
  const govde = grup(govdeKaynak, alevi, solEl, sagEl);
  const nesne = grup(solAyak, sagAyak, govde, yildizlar);

  let faz = 0;
  let kizgin = 0;
  let elY = 0.5;
  let alevBoyu = 0.8;
  return {
    nesne,
    guncelle({ animasyon, oran = 0, hasarli }, dt, t) {
      const yuru = animasyon === 'yuru';
      const uyari = animasyon === 'uyari';
      const vurus = animasyon === 'vurus';
      const sersem = animasyon === 'sersem';
      if (yuru) faz += dt * 7;
      const s = yuru ? Math.sin(faz) : 0;
      solAyak.position.set(-0.27, Math.max(0, s) * 0.15, 0.06 + s * 0.12);
      sagAyak.position.set(0.27, Math.max(0, -s) * 0.15, 0.06 - s * 0.12);
      kizgin = yaklas(kizgin, uyari ? 1 : 0, dt, uyari ? 4 : 8);
      if (hasarli && Math.sin(t * 40) > 0) malzeme.userData.parla('#ffffff', 0.65);
      else malzeme.userData.parla('#ff3a12', kizgin * (0.42 + Math.sin(t * 24) * 0.12));

      const en = uyari ? 1 + oran * 0.12 : vurus ? 1.18 : 1;
      const boy = uyari ? 1 + oran * 0.12 : vurus ? 0.72 : 1 + Math.sin(yuru ? faz * 2 : t * 3) * 0.022;
      govde.scale.x = govde.scale.z = yaklas(govde.scale.x, en, dt, 22);
      govde.scale.y = yaklas(govde.scale.y, boy, dt, 22);
      govde.position.x = uyari ? Math.sin(t * 55) * 0.045 * oran : 0;
      govde.rotation.z = sersem ? Math.sin(t * 4) * 0.17 : s * 0.07;
      alevBoyu = yaklas(alevBoyu, uyari ? 1 + oran * 0.9 : vurus ? 1.7 : sersem ? 0.32 : 0.8, dt, 10);
      alevi.scale.set(alevBoyu * (1 + Math.sin(t * 19) * 0.07), alevBoyu * (1 + Math.sin(t * 23 + 1) * 0.11), alevBoyu);
      alevi.rotation.y = t * 1.5;
      elY = yaklas(elY, uyari ? 1.2 : vurus ? 0.3 : 0.5, dt, uyari ? 9 : 26);
      solEl.position.set(-0.8, elY + s * 0.05, 0.16 - s * 0.12);
      sagEl.position.set(0.8, elY - s * 0.05, 0.16 + s * 0.12);
      sagEl.rotation.x = vurus ? 0.5 : uyari ? -0.3 : 0;
      yildizlar.visible = sersem;
      yildizlar.rotation.y = t * 4;
      if (animasyon === 'yenildi') { // Mum gibi erir
        nesne.rotation.z = Math.sin(t * 40) * 0.08 * (1 - oran);
        const e = oran ** 2;
        nesne.scale.set(1 + e * 0.5 - oran ** 8, Math.max(0.01, 1 - e), 1 + e * 0.5 - oran ** 8);
      }
    },
  };
}

// Vuruştan önce yerde yanan işaret. Rengin yanında ünlem biçimi de tehlikeyi anlatır.
export function uyariIsareti() {
  const isaret = kaynak('uyariIsareti', () => [
    kutu(boya('#ffd23d', { isik: 1 }), [0.98, 0.04, 0.98], [0, 0.02, 0], 0.02),
    kutu(boya('#c2102f', { isik: 1 }), [0.88, 0.05, 0.88], [0, 0.03, 0], 0.02),
    kutu(boya('#ff2f45', { isik: 1 }), [0.78, 0.05, 0.78], [0, 0.04, 0], 0.02),
    yontu(boya('#fff6cf', { isik: 1 }), [cubuk([0, 0.075, -0.24], [0, 0.075, 0.05], 0.105, 0.06)], { h: 0.045 }),
    kure(boya('#fff6cf', { isik: 1 }), 0.09, [0, 0.075, 0.23]),
  ], undefined, 0);
  isaret.castShadow = false;
  return { nesne: grup(isaret) };
}

// Vuruşta yerden fışkıran kor
export function sokDalgasi() {
  const diken = kaynak('sokDalgasi', () => [
    yontu(boya('#ffb02a', { isik: 0.95, alt: '#ff3d14', arasi: [0, 0.85] }), [
      ...kivrim([[0, 0, 0], [0.05, 0.42, 0], [-0.03, 0.98, 0.02]], 0.24, 0.02),
      ...cevre(5, (a, i) => kivrim([[Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2], [Math.sin(a) * 0.32, 0.26, Math.cos(a) * 0.32], [Math.sin(a) * 0.3, 0.5 + (i % 2) * 0.14, Math.cos(a) * 0.3]], 0.13, 0.015)).flat(),
    ], { k: 0.09, h: 0.055 }),
    kure(boya('#fff2a0', { isik: 1 }), 0.17, [0, 0.3, 0.17], [0.9, 1.5, 0.8]),
  ], undefined, 0);
  diken.castShadow = false;
  return { nesne: grup(diken, hale('#ff6a1f', 1.7, [0, 0.12, 0], -Math.PI / 2)) };
}
