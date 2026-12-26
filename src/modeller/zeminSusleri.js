// Zeminin fırça dokunuşları: geniş sıcak ve serin renk lekeleri, çiçek kümeleri, deniz kabukları, ışıldayan sporlar, kor damarları.
// Hepsi yere boyalıdır; yürümeyi ve bombayı etkilemez.
import { gurultu } from './boyama.js';

const SUS = {
  degirmen: {
    leke: ['255,236,120', '30,120,130', '255,190,90'],
    cicek: { siklik: 0.34, kume: 11, renkler: [['#ff5a4a', '#5a1a2a'], ['#fffaf0', '#ffc22e'], ['#6f8cf5', '#fff2b0'], ['#ffd23d', '#c9701a'], ['#ff9ccb', '#fff2b0']] },
    dokuntu: { siklik: 0.35, renkler: ['#ffb8c8', '#fff0e0', '#ffd06a'] },
  },
  liman: {
    leke: ['255,240,150', '20,130,150', '255,200,140'],
    cicek: { siklik: 0.26, kume: 8, renkler: [['#ff5f7a', '#ffd84a'], ['#fffaf0', '#ffb82e'], ['#ff9a3d', '#8f2a2a'], ['#c98af0', '#fff2b0']] },
    dokuntu: { siklik: 0.2, renkler: ['#ff9ab0', '#fff0e0'] },
    kabuk: 1,
  },
  maden: {
    leke: ['255,200,110', '120,50,130', '255,130,80'],
    damar: { siklik: 0.2, renkler: [['rgba(90,36,60,.5)', 0.07], ['rgba(70,26,56,.75)', 0.03]] },
    isilti: { siklik: 0.12, renkler: ['143,240,255', '255,226,140', '240,170,255'] },
  },
  mantar: {
    leke: ['120,240,190', '50,50,150', '190,120,220'],
    cicek: { siklik: 0.16, kume: 7, renkler: [['#8fe8ff', '#ffffff'], ['#d8a8ff', '#fff2b0'], ['#ffb0d0', '#ffffff']] },
    isilti: { siklik: 0.3, renkler: ['110,255,220', '190,150,255', '255,150,210'] },
    halka: 0.05,
  },
  yanardag: {
    leke: ['255,110,60', '70,20,90', '200,90,120'],
    damar: { siklik: 0.2, renkler: [['rgba(255,80,20,.16)', 0.3], ['rgba(255,90,24,.3)', 0.15], ['#c4300c', 0.07], ['#ff8a24', 0.036], ['#ffe07a', 0.014]] },
    isilti: { siklik: 0.12, renkler: ['255,150,60'] },
  },
};

export function zeminiSusle(c, r, tur, zemin, { x0, z0, en, boy, siklik }) {
  const s = SUS[tur], alan = en * boy, px = (x) => (x - x0) * siklik, pz = (z) => (z - z0) * siklik;
  const sec = (l) => l[Math.floor(r() * l.length)];
  const disarida = (x, z, pay = 0.2) => zemin.alan(x, z, zemin.sabit) < -pay && zemin.kiyi(x, z) > pay + 0.1;
  const dagit = (adet, is) => { for (let i = 0; i < adet; i++) is(x0 + r() * en, z0 + r() * boy); };
  const yuvarlak = (x, y, rx, ry, renk, don = 0) => { c.fillStyle = renk; c.beginPath(); c.ellipse(x, y, rx, ry, don, 0, 7); c.fill(); };
  const isikli = (x, y, cap, renk, guc) => {
    const g = c.createRadialGradient(x, y, 0, x, y, cap);
    g.addColorStop(0, `rgba(${renk},${guc})`);
    g.addColorStop(1, `rgba(${renk},0)`);
    c.fillStyle = g;
    c.fillRect(x - cap, y - cap, cap * 2, cap * 2);
  };

  // Suluboya gibi geniş lekeler
  dagit(alan * 0.075, (x, z) => isikli(px(x), pz(z), (1.4 + r() * 2.6) * siklik, sec(s.leke), 0.1 + r() * 0.12));
  if (siklik < 12) return;

  const cicek = (x, z, b, [yaprak, orta]) => {
    const X = px(x), Z = pz(z), u = b * siklik;
    yuvarlak(X + u * 0.25, Z + u * 0.45, u * 1.3, u * 0.9, 'rgba(24,50,70,.26)');
    const d = r() * 6.28;
    for (let k = 0; k < 5; k++) { const a = d + k * 1.2566; yuvarlak(X + Math.cos(a) * u * 0.62, Z + Math.sin(a) * u * 0.55, u * 0.56, u * 0.46, yaprak, a); }
    yuvarlak(X - u * 0.3, Z - u * 0.35, u * 0.3, u * 0.2, 'rgba(255,255,255,.35)');
    yuvarlak(X, Z, u * 0.36, u * 0.32, orta);
  };
  if (s.cicek) dagit(alan * s.cicek.siklik, (x, z) => {
    if (!disarida(x, z, 0.35)) return;
    const renk = sec(s.cicek.renkler), ikinci = sec(s.cicek.renkler), n = 3 + Math.floor(r() * s.cicek.kume);
    for (let i = 0; i < n; i++) {
      const a = r() * 6.28, u = Math.sqrt(r()) * (0.25 + n * 0.055), X = x + Math.cos(a) * u, Z = z + Math.sin(a) * u * 0.8;
      if (disarida(X, Z)) cicek(X, Z, 0.06 + r() * 0.045, r() < 0.8 ? renk : ikinci);
    }
  });
  // Rüzgârın yola savurduğu taç yaprakları
  if (s.dokuntu) dagit(alan * s.dokuntu.siklik, (x, z) => {
    if (zemin.kiyi(x, z) < 0.4) return;
    const b = (0.025 + r() * 0.025) * siklik;
    yuvarlak(px(x) + 1, pz(z) + 1.5, b, b * 0.55, 'rgba(60,30,50,.25)', r() * 3);
    yuvarlak(px(x), pz(z), b, b * 0.55, sec(s.dokuntu.renkler), r() * 3);
  });
  if (s.kabuk) dagit(alan * s.kabuk, (x, z) => {
    const kiyida = zemin.kiyi(x, z);
    if (kiyida < 0.22 || kiyida > 1.1 || zemin.alan(x, z, zemin.sabit) > -0.05) return;
    const X = px(x), Z = pz(z), u = (0.05 + r() * 0.05) * siklik, d = r() * 6.28;
    if (r() < 0.3) { // Denizyıldızı
      for (const [k, renk] of [[1.25, 'rgba(90,50,50,.3)'], [1, sec(['#ff7a5c', '#ff9ab0', '#ffb84a'])]]) {
        c.fillStyle = renk;
        c.beginPath();
        for (let i = 0; i < 10; i++) { const a = d + i * 0.6283, q = (i % 2 ? 0.55 : 1.45) * u * k; c.lineTo(X + Math.cos(a) * q, Z + Math.sin(a) * q + (k > 1 ? 1.5 : 0)); }
        c.fill();
      }
    } else { // Tarak kabuğu
      yuvarlak(X + 1, Z + 2, u * 1.05, u * 0.8, 'rgba(90,50,50,.3)', d);
      yuvarlak(X, Z, u, u * 0.78, sec(['#fff4e6', '#ffd0c4', '#e8d8ff']), d);
      c.strokeStyle = 'rgba(190,120,110,.55)';
      c.lineWidth = Math.max(1, u * 0.1);
      for (const k of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(X - Math.cos(d) * u * 0.8, Z - Math.sin(d) * u * 0.8); c.lineTo(X + Math.cos(d + k) * u * 0.75, Z + Math.sin(d + k) * u * 0.75); c.stroke(); }
    }
  });
  // Kayanın çatlakları: kıvrılarak ilerler, yola varmadan biter
  if (s.damar) {
    const cizgiler = [];
    const yuru = (x, z, yon, kalan, dal) => {
      const l = [[x, z]], ana = yon; // Ana yönünden çok sapmaz, kırık kırık gider
      while (kalan-- > 0) {
        yon = ana + (gurultu(x * 1.6 + 11, z * 1.6) - 0.5) * 1.5 + (r() - 0.5) * 1.5;
        x += Math.cos(yon) * 0.16;
        z += Math.sin(yon) * 0.16;
        if (!disarida(x, z, 0.3)) break;
        l.push([x, z]);
        if (dal && r() < 0.16) yuru(x, z, yon + (r() < 0.5 ? 0.9 : -0.9), 4 + r() * 8, false);
      }
      if (l.length > 3) cizgiler.push({ l, k: dal ? 1 : 0.6 });
    };
    dagit(alan * s.damar.siklik, (x, z) => { if (disarida(x, z, 0.4)) yuru(x, z, r() * 6.28, 10 + r() * 22, true); });
    c.lineCap = c.lineJoin = 'round';
    for (const [renk, kalin] of s.damar.renkler) {
      c.strokeStyle = renk;
      for (const { l, k } of cizgiler) for (let i = 1; i < l.length; i += 3) { // Uca doğru incelir
        const parca = l.slice(i - 1, i + 3);
        c.lineWidth = Math.max(0.6, kalin * siklik * k * (1 - (i / l.length) * 0.65));
        c.beginPath();
        parca.forEach(([x, z], n) => (n ? c.lineTo(px(x), pz(z)) : c.moveTo(px(x), pz(z))));
        c.stroke();
      }
    }
  }
  // Işıldayan noktalar
  if (s.isilti) dagit(alan * s.isilti.siklik, (x, z) => {
    if (!disarida(x, z)) return;
    const renk = sec(s.isilti.renkler), n = 1 + Math.floor(r() * 4);
    for (let i = 0; i < n; i++) {
      const X = px(x + (r() - 0.5) * 0.6), Z = pz(z + (r() - 0.5) * 0.5), u = (0.018 + r() * 0.025) * siklik;
      isikli(X, Z, u * 5, renk, 0.4);
      yuvarlak(X, Z, u, u * 0.85, `rgba(${renk},.95)`);
      yuvarlak(X, Z, u * 0.5, u * 0.45, '#fff');
    }
  });
  // Peri halkası: çember olmuş minik mantarlar
  if (s.halka) dagit(alan * s.halka, (x, z) => {
    if (!disarida(x, z, 0.9)) return;
    const cap = 0.5 + r() * 0.35, n = Math.round(cap * 17), renk = sec(['#ff8fb0', '#8fe8ff', '#ffe0a0']);
    isikli(px(x), pz(z), cap * siklik * 1.2, '120,255,210', 0.22);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283, X = px(x + Math.cos(a) * cap), Z = pz(z + Math.sin(a) * cap * 0.86), u = (0.04 + r() * 0.03) * siklik;
      yuvarlak(X + u * 0.3, Z + u * 0.8, u * 1.1, u * 0.7, 'rgba(16,20,60,.4)');
      yuvarlak(X, Z + u * 0.6, u * 0.35, u * 0.6, '#f4ecd8');
      yuvarlak(X, Z, u, u * 0.72, renk);
      yuvarlak(X - u * 0.3, Z - u * 0.25, u * 0.26, u * 0.2, '#fff');
    }
  });
}
