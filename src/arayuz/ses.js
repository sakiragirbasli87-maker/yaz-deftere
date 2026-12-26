// Bütün sesler ve müzik tarayıcıda üretilir; ses dosyası yoktur.
import { sesAcik, sesAyarla } from './kayit.js';

const SEVIYE = { efekt: 0.8, muzik: 0.34 };
let ctx;
let kanal; // { efekt, muzik }
let parazit; // Patlama ve fitil için beyaz gürültü

// Tarayıcılar sesi ancak ilk dokunuştan sonra açar.
function uyandir() {
  if (!ctx) {
    const Ses = window.AudioContext ?? window.webkitAudioContext;
    if (!Ses) return;
    ctx = new Ses();
    const sinir = ctx.createDynamicsCompressor(); // Üst üste patlamalar cızırdamasın
    sinir.threshold.value = -14;
    sinir.ratio.value = 8;
    sinir.connect(ctx.destination);
    kanal = {};
    for (const tur of ['efekt', 'muzik']) {
      kanal[tur] = ctx.createGain();
      kanal[tur].gain.value = sesAcik(tur) ? SEVIYE[tur] : 0;
      kanal[tur].connect(sinir);
    }
    parazit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const v = parazit.getChannelData(0);
    for (let i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1;
  }
  if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
}
for (const tur of ['pointerdown', 'pointerup', 'keydown']) addEventListener(tur, uyandir, { capture: true });
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) ctx.suspend(); else ctx.resume().catch(() => {});
});

function zarf(t, guc, sure, atak, hedef) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(guc, t + atak);
  g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
  g.connect(hedef);
  return g;
}
// Tek nota. kay: sesin süre sonunda varacağı frekans
function ton(f, sure, { tip = 'triangle', guc = 0.3, kay, gecikme = 0, atak = 0.006, hedef = kanal.efekt, an = ctx.currentTime } = {}) {
  const t = an + gecikme;
  const o = ctx.createOscillator();
  o.type = tip;
  o.frequency.setValueAtTime(f, t);
  if (kay) o.frequency.exponentialRampToValueAtTime(kay, t + sure);
  o.connect(zarf(t, guc, sure, atak, hedef));
  o.start(t);
  o.stop(t + sure + 0.02);
}
// Süzülmüş gürültü: f0'dan f1'e kapanan süzgeç
function hisirti(sure, f0, f1, { guc = 0.4, tip = 'lowpass', gecikme = 0, atak = 0.004, hedef = kanal.efekt, an = ctx.currentTime } = {}) {
  const t = an + gecikme;
  const k = ctx.createBufferSource();
  k.buffer = parazit;
  k.loop = true;
  const s = ctx.createBiquadFilter();
  s.type = tip;
  s.frequency.setValueAtTime(f0, t);
  s.frequency.exponentialRampToValueAtTime(f1, t + sure);
  k.connect(s).connect(zarf(t, guc, sure, atak, hedef));
  k.start(t, Math.random() * 0.5);
  k.stop(t + sure + 0.02);
}
const dizi = (notalar, ara, sure, ayar) => notalar.forEach((f, i) => ton(f, sure, { ...ayar, gecikme: i * ara }));

// Anahtarlar oyun olaylarının adlarıdır (src/oyun/dunya.js, boss.js)
const EFEKT = {
  dugme: () => ton(520, 0.09, { guc: 0.2, kay: 780 }),
  bombaBirakildi() { ton(190, 0.13, { tip: 'sine', guc: 0.5, kay: 95 }); hisirti(0.5, 5200, 3400, { guc: 0.07, tip: 'bandpass', gecikme: 0.05 }); },
  patladi() { hisirti(0.62, 2600, 90, { guc: 0.75 }); ton(125, 0.5, { tip: 'sine', guc: 0.8, kay: 34 }); },
  blokKirildi: () => [0, 0.05, 0.11].forEach((g, i) => { hisirti(0.09, 1700 - i * 300, 500, { guc: 0.3, tip: 'bandpass', gecikme: g }); ton(260 - i * 45, 0.07, { tip: 'square', guc: 0.06, gecikme: g }); }),
  tutustu: () => { hisirti(1.6, 900, 2600, { guc: 0.34, tip: 'bandpass', atak: 0.25 }); [0.1, 0.32, 0.5, 0.78, 1.05].forEach((g) => hisirti(0.05, 5200, 2600, { guc: 0.2, gecikme: g })); },
  samanKorudu: () => { hisirti(0.3, 2600, 900, { guc: 0.28, tip: 'bandpass' }); ton(300, 0.14, { guc: 0.12, kay: 210 }); },
  dusmanZipladi: () => ton(260, 0.22, { guc: 0.07, kay: 620, tip: 'sine' }),
  migferUctu: () => { [1180, 1767, 2489].forEach((f, i) => ton(f, 0.4 - i * 0.08, { guc: 0.13, tip: 'sine' })); hisirti(0.08, 3000, 1800, { guc: 0.2, tip: 'bandpass' }); },
  bombaTekme: () => { ton(220, 0.12, { tip: 'square', guc: 0.1, kay: 520 }); hisirti(0.25, 900, 2400, { guc: 0.12, tip: 'bandpass' }); },
  mangalYandi: () => { hisirti(0.7, 700, 2600, { guc: 0.3, tip: 'bandpass', atak: 0.05 }); ton(392, 0.3, { guc: 0.14, kay: 784 }); },
  gecitKapali: () => dizi([196, 165], 0.09, 0.12, { tip: 'square', guc: 0.07 }),
  gecitAcildi: () => { hisirti(0.6, 300, 120, { guc: 0.4 }); ton(110, 0.5, { tip: 'sawtooth', guc: 0.08, kay: 70 }); },
  hazineCikti: () => dizi([659, 784, 988, 1319], 0.1, 0.3, { guc: 0.2, tip: 'sine' }),
  hazineAcildi: () => dizi([523, 587, 659, 698, 784, 1047], 0.11, 0.5, { guc: 0.24 }),
  mahalleAcildi: () => { hisirti(1.1, 400, 3200, { guc: 0.2, tip: 'bandpass', atak: 0.3 }); dizi([523, 659, 784, 1047, 1319], 0.09, 0.4, { guc: 0.2, tip: 'sine' }); },
  yuvaYikildi: () => { hisirti(0.5, 1500, 120, { guc: 0.6 }); dizi([330, 247, 165], 0.08, 0.2, { tip: 'square', guc: 0.1 }); dizi([523, 784], 0.1, 0.25, { guc: 0.2, gecikme: 0 }); },
  yuvadanCikti: () => ton(150, 0.22, { tip: 'sawtooth', guc: 0.12, kay: 420 }),
  gelgitUyari: () => { hisirti(2.6, 260, 1100, { guc: 0.3, tip: 'bandpass', atak: 1.2 }); dizi([311, 311, 311], 0.32, 0.14, { guc: 0.13, tip: 'sine' }); },
  gelgitDondu: () => hisirti(1.5, 1500, 260, { guc: 0.42, atak: 0.08 }),
  kampanaCaldi: () => [[880, 1.8, 0.3], [1318, 1.3, 0.16], [2093, 0.8, 0.09]].forEach(([f, s, guc]) => { ton(f, s, { guc, tip: 'sine' }); ton(f, s, { guc: guc * 0.7, tip: 'sine', gecikme: 0.42 }); }),
  islandi: () => { hisirti(0.7, 2400, 300, { guc: 0.6 }); ton(420, 0.35, { tip: 'sine', guc: 0.2, kay: 120 }); },
  dusmanBoguldu: () => { hisirti(0.5, 2000, 300, { guc: 0.35 }); ton(500, 0.3, { tip: 'square', guc: 0.07, kay: 140 }); },
  bombaSondu: () => hisirti(0.8, 6000, 1200, { guc: 0.24, tip: 'bandpass' }),
  bombaYuzdu: () => { hisirti(0.3, 1800, 500, { guc: 0.3 }); ton(300, 0.16, { tip: 'sine', guc: 0.2, kay: 520 }); },
  ruzgarDondu: () => hisirti(1.1, 500, 1500, { guc: 0.1, tip: 'bandpass', atak: 0.4 }),
  dusmanYenildi: () => { ton(620, 0.28, { tip: 'square', guc: 0.12, kay: 130 }); ton(980, 0.12, { guc: 0.2, gecikme: 0.22, kay: 1500 }); },
  gucAlindi: () => dizi([523, 659, 784, 1047], 0.06, 0.18, { guc: 0.24 }),
  anahtarAlindi: () => dizi([784, 988, 1175, 1568, 1976], 0.08, 0.42, { guc: 0.24, tip: 'sine' }),
  anahtarZincirli: () => dizi([310, 235], 0.09, 0.12, { tip: 'square', guc: 0.09 }),
  kapiKilitli: () => dizi([210, 160], 0.1, 0.12, { tip: 'square', guc: 0.1 }),
  kalkanKirildi: () => { dizi([1760, 1320, 990], 0.05, 0.25, { guc: 0.18, tip: 'sine' }); hisirti(0.25, 7000, 3000, { guc: 0.16, tip: 'highpass' }); },
  canKaybi: () => dizi([440, 349, 262, 175], 0.11, 0.2, { tip: 'sawtooth', guc: 0.13 }),
  oyuncuDondu: () => dizi([392, 587], 0.09, 0.18, { guc: 0.2 }),
  bossUyandi: () => { ton(70, 0.9, { tip: 'sawtooth', guc: 0.35, kay: 130, atak: 0.1 }); hisirti(0.8, 300, 900, { guc: 0.25, atak: 0.2 }); },
  bossUyari: () => dizi([392, 415, 392, 415, 466, 494], 0.12, 0.1, { tip: 'square', guc: 0.1 }),
  bossVurdu: () => { ton(90, 0.55, { tip: 'sine', guc: 0.9, kay: 30 }); hisirti(0.5, 1300, 70, { guc: 0.7 }); },
  bossHasar: () => { ton(330, 0.22, { tip: 'sawtooth', guc: 0.2, kay: 90 }); ton(1240, 0.3, { tip: 'sine', guc: 0.22, kay: 1180 }); },
  bossYenildi: () => { [0, 0.22, 0.44, 0.7].forEach((g) => hisirti(0.4, 2200, 90, { guc: 0.55, gecikme: g })); ton(300, 1.1, { tip: 'sawtooth', guc: 0.2, kay: 40 }); },
  zincirKirildi: () => { [2400, 3100, 1900, 2700].forEach((f, i) => ton(f, 0.16, { tip: 'square', guc: 0.05, gecikme: i * 0.05 })); dizi([659, 880, 1319], 0.12, 0.4, { guc: 0.22, gecikme: 0 }); },
  vagonYuklendi: () => { ton(240, 0.16, { tip: 'square', guc: 0.12, kay: 150 }); dizi([1200, 1500], 0.07, 0.12, { guc: 0.1, tip: 'sine' }); },
  vagonGecti: ({ yakin }) => [0, 0.09].forEach((g) => { hisirti(0.06, 1500, 700, { guc: 0.05 + yakin * 0.2, tip: 'bandpass', gecikme: g }); ton(130, 0.05, { tip: 'square', guc: 0.02 + yakin * 0.06, gecikme: g }); }),
  dusmanEzildi: () => { ton(180, 0.2, { tip: 'square', guc: 0.14, kay: 60 }); hisirti(0.15, 1800, 500, { guc: 0.3 }); ton(980, 0.12, { guc: 0.16, gecikme: 0.18, kay: 1500 }); },
  ezildi: () => { hisirti(0.3, 1400, 200, { guc: 0.6 }); ton(140, 0.3, { tip: 'sawtooth', guc: 0.25, kay: 50 }); },
  funyelendi: () => { ton(900, 0.05, { tip: 'square', guc: 0.14 }); hisirti(0.1, 4000, 2000, { guc: 0.2, tip: 'bandpass' }); },
  bossCarpti: () => { ton(80, 0.6, { tip: 'sine', guc: 0.9, kay: 32 }); [1180, 1767].forEach((f) => ton(f, 0.5, { guc: 0.14, tip: 'sine' })); hisirti(0.4, 1600, 120, { guc: 0.6 }); },
  bossKorundu: () => [1560, 2210].forEach((f) => ton(f, 0.3, { guc: 0.14, tip: 'sine' })),
  fenerYandi: () => { dizi([784, 1175, 1568], 0.07, 0.35, { guc: 0.16, tip: 'sine' }); hisirti(0.4, 1200, 3600, { guc: 0.12, tip: 'bandpass' }); },
  fenerlerSondu: () => { [0, 0.42].forEach((g) => { ton(2350, 0.36, { guc: 0.16, tip: 'sine', kay: 2500, gecikme: 0.5 + g }); ton(2410, 0.36, { guc: 0.12, tip: 'sine', kay: 2290, gecikme: 0.5 + g }); }); hisirti(0.8, 3000, 200, { guc: 0.2 }); },
  zipzipladi: () => { ton(180, 0.34, { tip: 'sine', guc: 0.4, kay: 640 }); ton(270, 0.2, { tip: 'triangle', guc: 0.14, kay: 820, gecikme: 0.04 }); },
  gayzerUyari: () => { hisirti(1.2, 180, 520, { guc: 0.22, atak: 0.5 }); [0.1, 0.4, 0.65, 0.85].forEach((g) => ton(110 + g * 60, 0.09, { tip: 'sine', guc: 0.2, kay: 190, gecikme: g })); },
  gayzerFiskirdi: () => { hisirti(0.7, 3200, 300, { guc: 0.45 }); ton(120, 0.4, { tip: 'sine', guc: 0.35, kay: 46 }); },
  katDegisti: () => { ton(58, 1.8, { tip: 'sawtooth', guc: 0.26, kay: 40, atak: 0.3 }); hisirti(1.9, 160, 620, { guc: 0.4, atak: 0.6 }); dizi([392, 392, 392], 0.3, 0.14, { guc: 0.13, tip: 'square' }); },
  lavYakti: () => { hisirti(0.8, 5200, 500, { guc: 0.5 }); ton(200, 0.4, { tip: 'sawtooth', guc: 0.18, kay: 60 }); },
  lavYuttu: () => hisirti(0.6, 4200, 700, { guc: 0.18, tip: 'bandpass' }),
  kazandi: () => { dizi([523, 659, 784, 1047, 784, 1047, 1319], 0.12, 0.35, { guc: 0.26 }); dizi([262, 330, 392], 0.24, 0.5, { guc: 0.2, tip: 'sine' }); },
  kaybetti: () => dizi([392, 370, 349, 262], 0.2, 0.42, { guc: 0.24 }),
};
const EN_AZ_ARA = { kapiKilitli: 1.1, anahtarZincirli: 1.1, gecitKapali: 1.4, patladi: 0.05, tutustu: 1.2, blokKirildi: 0.05, vagonGecti: 0.2, lavYuttu: 0.25, gayzerUyari: 0.6, gayzerFiskirdi: 0.3, zipzipladi: 0.1, bossKorundu: 0.4 }; // saniye
const sonCalinan = {};

// olay: sesin şiddetini değiştiren ayrıntılar (vagonun yakınlığı gibi)
export function cal(ad, olay = {}) {
  if (!ctx || ctx.state !== 'running' || !sesAcik('efekt') || !EFEKT[ad]) return;
  const t = ctx.currentTime;
  if (t - (sonCalinan[ad] ?? -9) < (EN_AZ_ARA[ad] ?? 0)) return;
  sonCalinan[ad] = t;
  EFEKT[ad](olay);
}

// MÜZİK: aynı ezgi, her diyarda başka dizi, ton ve hızla çalınır.
const DIYAR = {
  degirmen: { kok: 60, dizi: [0, 2, 4, 5, 7, 9, 11], hiz: 112, calgi: 'triangle' },
  liman: { kok: 62, dizi: [0, 2, 4, 5, 7, 9, 10], hiz: 122, calgi: 'triangle' },
  maden: { kok: 57, dizi: [0, 2, 3, 5, 7, 9, 10], hiz: 116, calgi: 'square' },
  col: { kok: 62, dizi: [0, 1, 4, 5, 7, 8, 10], hiz: 104, calgi: 'square' },
  atolye: { kok: 57, dizi: [0, 2, 3, 5, 7, 9, 10], hiz: 118, calgi: 'square' },
  mantar: { kok: 59, dizi: [0, 2, 3, 6, 7, 9, 10], hiz: 100, calgi: 'sine' },
  yanardag: { kok: 55, dizi: [0, 2, 3, 5, 7, 8, 11], hiz: 128, calgi: 'sawtooth' },
};
const _ = null;
// Dizi basamakları, sekizlik notalar; dört ölçülük iki bölüm
const EZGI = [
  [0, _, 2, 4, _, 2, 4, _, 5, _, 4, 2, _, _, 1, _, 1, _, 3, 5, _, 3, 5, _, 4, _, 2, 1, 0, _, _, _],
  [7, _, 6, 4, _, 4, 5, _, 6, 5, 4, _, 2, _, _, _, 3, _, 5, 4, _, 2, 3, _, 1, _, 2, 1, 0, _, _, _],
  [0, _, 2, 4, _, 2, 4, _, 5, _, 7, 5, _, _, 4, _, 3, 4, 5, _, 3, _, 1, _, 2, _, 1, _, 0, _, _, _],
];
const AKOR = [0, 5, 3, 4]; // Her ölçünün bas basamağı
let calan = null; // { tema, boss }
let kisik = false;
let adim = 0;
let sonraki = 0;
const frekans = ({ kok, dizi: d }, basamak, oktav = 0) => {
  const i = ((basamak % 7) + 7) % 7;
  return 440 * 2 ** ((kok - 69 + d[i] + 12 * (Math.floor(basamak / 7) + oktav)) / 12);
};

function adimCal(an) {
  const d = DIYAR[calan.tema];
  const olcu = Math.floor(adim / 8) % 4;
  const ic = adim % 8;
  const ayar = { an, hedef: kanal.muzik };
  const nota = EZGI[Math.floor(adim / 32) % EZGI.length][adim % 32];
  const yumusat = d.calgi === 'square' || d.calgi === 'sawtooth' ? 0.4 : 1;
  if (nota !== _) ton(frekans(d, nota, 1), 0.3, { ...ayar, tip: d.calgi, guc: 0.26 * yumusat, atak: 0.012 });
  const bas = AKOR[olcu];
  if (ic % 4 === 0 || (calan.boss && ic % 2 === 0)) ton(frekans(d, bas, -1), 0.34, { ...ayar, guc: 0.42, atak: 0.01 });
  if (ic % 2 === 1) ton(frekans(d, bas + [2, 4, 2, 4][ic >> 1]), 0.16, { ...ayar, tip: 'sine', guc: 0.16 });
  if (ic % 4 === 0) ton(110, 0.13, { ...ayar, tip: 'sine', guc: 0.5, kay: 45 });
  if (ic % 4 === 2) hisirti(0.1, 5000, 2200, { ...ayar, guc: calan.boss ? 0.2 : 0.12, tip: 'highpass' });
  if (calan.boss) hisirti(0.04, 9000, 7000, { ...ayar, guc: 0.09, tip: 'highpass' });
}
setInterval(() => {
  if (!ctx || ctx.state !== 'running' || !calan || !sesAcik('muzik')) return;
  const simdi = ctx.currentTime;
  if (sonraki < simdi - 0.3) sonraki = simdi + 0.05; // Uykudan dönünce biriken notaları atla
  while (sonraki < simdi + 0.35) {
    adimCal(sonraki);
    adim += 1;
    sonraki += 30 / (DIYAR[calan.tema].hiz * (calan.boss ? 1.18 : 1));
  }
}, 100);

const seviyele = (tur) => {
  if (!ctx) return;
  const oran = tur === 'muzik' && kisik ? 0.45 : 1;
  kanal[tur].gain.setTargetAtTime(sesAcik(tur) ? SEVIYE[tur] * oran : 0, ctx.currentTime, 0.05);
};
export function muzik(tema, boss = false) {
  if (calan?.tema !== tema) adim = 0;
  calan = { tema, boss };
}
export function muzikKis(deger) {
  if (kisik === deger) return;
  kisik = deger;
  seviyele('muzik');
}
export function sesDegistir(tur) {
  sesAyarla(tur, !sesAcik(tur));
  seviyele(tur);
}
export const sesDurumu = () => ({ durum: ctx?.state ?? 'yok', calan, adim });
