// Ana menü, bölüm seçimi, nasıl oynanır, duraklatma ve bölüm sonu pencereleri.
// Düğmeler nereye gideceğini data-git ile söyler: bir pencere adı ya da EYLEM'lerden biri.
import { AYAR, MODLAR } from '../ayarlar.js';
import { OLCEK } from '../veri/koyler.js';
import { Zemin } from '../oyun/zemin.js';
import { GIRIS, KISILER } from '../veri/hikaye.js';
import { kayitlarOlustur } from './kayitlar.js';
import { anlikOku, bittiMi, hikayeGoruldu, hikayeGorulduMu, kesifOku, kesifYaz, modOku, modYaz, ogreticiAcilsinMi, ogreticiAyarla, sesAcik, sonKoy, yerdenYukle } from './kayit.js';
import { cal, sesDegistir } from './ses.js';

const bul = (id) => document.getElementById(id);
const PENCERELER = ['menu', 'secim', 'nasil', 'ayarlar', 'ogretici', 'duraklat', 'kayitlar', 'sonuc', 'hikaye'];
// Mini haritadaki renkler: Zemin.tur() adlarıyla
const RENK = {
  degirmen: { disi: '#58a845', yol: '#f0d090', tarla: '#eeb02c' },
  liman: { disi: '#7cc65a', yol: '#f6dca4', tarla: '#b4c050', deniz: '#2f9fd4', iskele: '#d9995c', alcak: '#7fb8a8', tekne: '#5fc4e6' },
  maden: { disi: '#d08a58', yol: '#ffe0b0', deniz: '#4a2444', iskele: '#c98050' },
  mantar: { disi: '#3f806c', yol: '#e0ccd4', tarla: '#90a070', deniz: '#2c4a6e', iskele: '#a87a6c' },
  yanardag: { disi: '#5a3450', yol: '#d8c0c4', deniz: '#d9481c', iskele: '#8f7090' },
};

// Rayları çizer. b: tuval, B: bir pikselin kapladığı yer
function raylariCiz(b, zemin, B, acikMi = () => true) {
  b.fillStyle = '#6a3a70';
  for (const { ray } of zemin.raylar) for (let s = 0; s < ray.boy; s += B * 0.8) {
    const { x, z } = ray.yer(s);
    if (acikMi(x, z)) b.fillRect(Math.round(x / B) - 1, Math.round(z / B) - 1, 2, 2);
  }
}

const haritalar = new Map();
function miniHarita(koy) {
  if (haritalar.has(koy)) return haritalar.get(koy);
  const c = document.createElement('canvas');
  const B = 0.14; // Bir pikselin kapladığı yer
  const zemin = new Zemin(koy);
  c.width = Math.round(zemin.en / B);
  c.height = Math.round(zemin.boy / B);
  const b = c.getContext('2d');
  const renk = RENK[koy.tema];
  for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) {
    b.fillStyle = renk[zemin.tur(i * B, j * B)];
    b.fillRect(i, j, 1, 1);
  }
  raylariCiz(b, zemin, B);
  const benek = (yerler, r, stil) => {
    b.fillStyle = stil;
    for (const [x, y] of yerler) { b.beginPath(); b.arc((x * OLCEK) / B, (y * OLCEK) / B, r, 0, 7); b.fill(); }
  };
  benek(koy.evler.map(([, x, y]) => [x, y]), 5.5, '#e2553f');
  if (koy.degirmen) benek([koy.degirmen], 7, '#fff3d8');
  benek((koy.susler ?? []).filter(([ad]) => ad === 'denizFeneri').map(([, x, y]) => [x, y]), 7, '#ff5a45');
  if (koy.boss) benek([koy.boss.alan], 9, '#ff5a3a');
  benek([koy.anahtar], 5, '#ffd21f');
  benek([koy.kapi], 5, '#8a35e0');
  benek([koy.baslangic], 5, '#1467ff');
  haritalar.set(koy, c);
  return c;
}

// Duraklatınca görünen harita: yalnız açılan mahalleler çizilir, gerisi buluttur.
const HARITA_ADIMI = 0.1;
const sahipler = new WeakMap(); // Bölüm başına bir kez: pikselin ait olduğu mahalle
function kesifHaritasi(dunya) {
  const { zemin, mahalle, bolum } = dunya;
  const c = bul('harita').querySelector('canvas'), b = c.getContext('2d');
  const W = c.width = Math.round(dunya.en / HARITA_ADIMI), H = c.height = Math.round(dunya.boy / HARITA_ADIMI);
  const K = 4; // Mahalle sınırı bu kadar pikselde bir aranır
  if (!sahipler.has(dunya)) {
    const s = new Int16Array(Math.ceil(W / K) * Math.ceil(H / K));
    for (let n = 0; n < s.length; n++) s[n] = mahalle.bul((n % Math.ceil(W / K) + 0.5) * K * HARITA_ADIMI, (Math.floor(n / Math.ceil(W / K)) + 0.5) * K * HARITA_ADIMI);
    sahipler.set(dunya, s);
  }
  const sahip = sahipler.get(dunya), renk = RENK[bolum.tema];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = i * HARITA_ADIMI, z = j * HARITA_ADIMI;
    const acik = mahalle.acik.has(sahip[Math.floor(j / K) * Math.ceil(W / K) + Math.floor(i / K)]);
    b.fillStyle = dunya.lav?.lavda(x, z) ? '#ff7a1c' : !acik ? '#dfe7fa' : renk[zemin.tur(x, z)];
    b.fillRect(i, j, 1, 1);
  }
  raylariCiz(b, zemin, HARITA_ADIMI, (x, z) => mahalle.acik.has(sahip[Math.floor(z / HARITA_ADIMI / K) * Math.ceil(W / K) + Math.floor(x / HARITA_ADIMI / K)]));
  const isaret = (v, stil, r) => {
    b.beginPath(); b.arc(v.x / HARITA_ADIMI, v.z / HARITA_ADIMI, r, 0, 7);
    b.fillStyle = stil; b.fill(); b.lineWidth = 2; b.strokeStyle = '#2e1c47'; b.stroke();
  };
  const gorulen = (v) => mahalle.acik.has(mahalle.bul(v.x, v.z));
  if (bolum.degirmen && gorulen({ x: bolum.degirmen[0] * OLCEK, z: bolum.degirmen[1] * OLCEK })) isaret({ x: bolum.degirmen[0] * OLCEK, z: bolum.degirmen[1] * OLCEK }, '#ff6a4d', 11);
  const GECIT = { barikat: '#c98450', kilit: '#4c8fe0', mangal: '#ff7a2c', surgu: '#5fb050', kaya: '#7463d6', muhur: '#c9344a' };
  for (const g of dunya.gecitler) if (GECIT[g.tur] && [...mahalle.yanlar.get(g.id)].some((m) => mahalle.acik.has(m))) isaret(g, GECIT[g.tur], 6);
  for (const m of dunya.mangallar) if (!m.yaniyor && mahalle.acik.has(m.mahalle)) isaret(m, '#ffb03a', 5);
  for (const f of dunya.fenerler) if (f.yaniyor && gorulen(f)) isaret(f, '#ffe27a', 3.5);
  for (const k of dunya.kampanalar) if (gorulen(k)) isaret(k, '#55c5e8', 5);
  for (const h of dunya.hazineler) if (!h.gizli && !h.acik && gorulen(h)) isaret(h, '#ffffff', 5);
  for (const y of dunya.yuvalar) if (gorulen(y)) isaret(y, '#9a6a86', 6);
  if (dunya.anahtar.durum !== 'alindi' && gorulen(dunya.anahtar)) isaret(dunya.anahtar, '#ffd21f', 7);
  if (dunya.boss?.can > 0 && gorulen(dunya.boss)) isaret(dunya.boss, '#ff3a2c', 10);
  isaret(dunya.kapi, '#a653f0', 7);
  isaret(dunya.oyuncu, '#ffffff', 8);
  isaret(dunya.oyuncu, '#1467ff', 5);
  // Gizli mahalle sayıya, ancak bulununca katılır
  const gizli = dunya.gecitler.filter((g) => g.tur === 'catlak').length;
  bul('haritaYazisi').textContent = `${mahalle.acik.size} / ${mahalle.sayi - gizli} mahalle açık`;
}

// bolumAc(bolum): yükler ve başlatır.  bahceAc(bitince): öğretici bahçesini açar.  bahcedenCik(): onu bitirir.  kaydet(n): oynanan anı n. kayıt yerine yazar.  simdiki(): oynanan bölüm.
export function menuOlustur({ bolumler, bolumAc, bahceAc, bahcedenCik, kaydet, simdiki, dunya }) {
  const acik = () => PENCERELER.find((p) => bul(p).open);
  const kilitli = (i) => !bolumler[i].hazir || (AYAR.bolumKilidi && i > 0 && bolumler[i].no !== AYAR.denemeKoyu && !bittiMi(bolumler[i - 1].no) && !bittiMi(bolumler[i].no) && !kesifOku(bolumler[i]) && !anlikOku(bolumler[i])); // Yarım kalan köy hep açıktır
  // Yarım kalan köy varsa o, yoksa bitmeyen ilk köy
  const yarimKalan = () => bolumler.find((b) => b.no === sonKoy() && anlikOku(b));
  const siradaki = () => yarimKalan() ?? bolumler.find((b) => b.hazir && !bittiMi(b.no)) ?? bolumler[0];
  const kayitlariKur = kayitlarOlustur({ bolumler, kaydet, yukle: (bolum, n) => { yerdenYukle(n, bolum); kapat(); bolumAc(bolum); } });
  const bizKapattik = new WeakSet();

  function kapat() {
    const p = acik();
    if (!p) return;
    bizKapattik.add(bul(p));
    bul(p).close();
  }
  function pencereAc(ad) {
    if (ad === 'menu') {
      bul('oynaYazisi').textContent = yarimKalan() ? 'Devam et' : 'Oyna';
      bul('oynaBolum').textContent = `${siradaki().no}. ${siradaki().ad}`;
    }
    if (ad === 'secim') listele();
    if (ad === 'duraklat') { kesifHaritasi(dunya()); bul('kaydetDugmesi').hidden = Boolean(simdiki().ogretici); }
    kapat();
    bul(ad).showModal();
  }
  // Resimli hikâye penceresi. kareler bitince ya da atlanınca bitince() çağrılır.
  let film = null;
  const resimYolu = (ad) => `./hikaye/${ad}.webp`;
  function kareGoster() {
    const { kareler, n } = film, { resim, kim, soz } = kareler[n], kisi = KISILER[kim];
    const r = bul('hikayeResim'), yuz = document.querySelector('#hikaye .konusan img');
    if (r.dataset.ad !== resim) {
      r.dataset.ad = resim;
      r.src = resimYolu(resim);
      r.getAnimations().forEach((a) => a.cancel());
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) r.animate([{ opacity: 0.2, scale: 1.05 }, { opacity: 1, scale: 1 }], { duration: 420, easing: 'ease-out' });
    }
    yuz.hidden = !kisi;
    if (kisi) yuz.src = resimYolu(kisi.yuz);
    bul('hikayeKim').textContent = kisi?.ad ?? '';
    bul('hikayeSoz').textContent = soz;
    bul('hikayeNoktalar').replaceChildren(...kareler.map((_, i) => {
      const d = document.createElement('i');
      d.classList.toggle('dolu', i <= n);
      return d;
    }));
    bul('hikayeDevam').textContent = n < kareler.length - 1 ? 'Devam' : film.sonDugme;
    bul('hikayeAtla').hidden = n === kareler.length - 1;
    const sonraki = kareler[n + 1];
    if (sonraki) for (const ad of [sonraki.resim, KISILER[sonraki.kim]?.yuz]) if (ad) new Image().src = resimYolu(ad); // Beklemeden açılsın
  }
  function hikayeAc(kareler, bitince, sonDugme = 'Devam') {
    film = { kareler, bitince, sonDugme, n: 0 };
    kareGoster();
    pencereAc('hikaye');
  }
  function hikayeBitir() {
    const { bitince } = film;
    film = null;
    kapat();
    bitince?.();
  }
  bul('hikayeDevam').addEventListener('click', () => {
    if (!film) return;
    cal('dugme');
    if (++film.n < film.kareler.length) kareGoster(); else hikayeBitir();
  });
  bul('hikayeAtla').addEventListener('click', () => { if (film) { cal('dugme'); hikayeBitir(); } });
  // İlk oyunda köyden önce hikâye, ardından öğretici sorusu açılır
  let sorudanSonra = null;
  const once = (is) => {
    const ogret = () => {
      if (!ogreticiAcilsinMi()) { kapat(); is(); return; }
      sorudanSonra = is;
      bul('ogreticiGosterme').checked = true;
      pencereAc('ogretici');
    };
    if (hikayeGorulduMu()) ogret();
    else hikayeAc(GIRIS, () => { hikayeGoruldu(); ogret(); }, ogreticiAcilsinMi() ? 'Devam' : 'Başla!');
  };
  const EYLEM = {
    giris: () => hikayeAc(GIRIS, () => { hikayeGoruldu(); pencereAc('menu'); }, 'Tamam'),
    hikaye: () => film && hikayeBitir(),
    ogretici: () => { kapat(); bahceAc(async () => { await bolumAc(siradaki()); pencereAc('ayarlar'); }); },
    ogreticiBasla: () => { ogreticiAyarla(!bul('ogreticiGosterme').checked); kapat(); bahceAc(sorudanSonra); },
    ogreticiAtla: () => { ogreticiAyarla(!bul('ogreticiGosterme').checked); kapat(); sorudanSonra(); },
    ogreticiCik: bahcedenCik,
    kayitlar: () => { kayitlariKur(false); pencereAc('kayitlar'); },
    kaydet: () => { kayitlariKur(true); pencereAc('kayitlar'); },
    kayittanDon: () => pencereAc(bul('kayitGeri').dataset.git),
    devam: kapat,
    oyna: () => once(() => bolumAc(siradaki())),
    yeniden: () => { kapat(); bolumAc(simdiki()); },
    bastan: () => { kesifYaz(simdiki(), null); EYLEM.yeniden(); },
    sonraki: () => { kapat(); bolumAc(bolumler[bolumler.indexOf(simdiki()) + 1]); },
    bolum: (d) => once(() => bolumAc(bolumler[Number(d.dataset.sira)])),
  };
  // Esc ya da Android geri hareketi
  const ESC = { menu: 'menu', secim: 'menu', nasil: 'menu', ayarlar: 'menu', ogretici: 'ogreticiAtla', duraklat: 'devam', kayitlar: 'kayittanDon', sonuc: 'yeniden', hikaye: 'hikaye' };
  const git = (hedef, dugme) => (EYLEM[hedef] ?? (() => pencereAc(hedef)))(dugme);

  for (const p of PENCERELER) {
    bul(p).addEventListener('close', () => {
      if (!bizKapattik.delete(bul(p))) git(ESC[p]);
    });
  }
  document.addEventListener('click', (e) => {
    const d = e.target.closest('button');
    if (!d) return;
    if (d.dataset.ses) {
      sesDegistir(d.dataset.ses);
      sesDugmeleri();
    }
    if (d.dataset.git || d.dataset.ses) cal('dugme');
    if (d.dataset.git) git(d.dataset.git, d);
  });

  function sesDugmeleri() {
    for (const d of document.querySelectorAll('[data-ses]')) d.setAttribute('aria-pressed', sesAcik(d.dataset.ses));
  }
  sesDugmeleri();

  // Kolay / Normal / Zor
  const modSozu = () => { bul('modSozu').textContent = MODLAR[modOku()].soz; };
  bul('modlar').append(...Object.entries(MODLAR).map(([ad, m]) => {
    const e = document.createElement('label'), g = document.createElement('input'), y = document.createElement('span');
    Object.assign(g, { type: 'radio', name: 'mod', value: ad, checked: ad === modOku() });
    y.textContent = m.ad;
    e.append(g, y);
    return e;
  }));
  bul('modlar').addEventListener('change', (e) => { modYaz(e.target.value); modSozu(); cal('dugme'); });
  modSozu();

  function listele() {
    bul('secimListesi').replaceChildren(...bolumler.map((b, i) => {
      const li = document.createElement('li');
      const d = document.createElement('button');
      Object.assign(d.dataset, { git: 'bolum', sira: i });
      d.disabled = kilitli(i);
      const yazi = document.createElement('span');
      const ad = document.createElement('b');
      ad.textContent = `${b.no}. ${b.ad}`;
      const alt = document.createElement('small');
      alt.textContent = !b.hazir ? 'Hazırlanıyor' : kilitli(i) ? 'Önceki bölümü bitir'
        : [`${b.mahalleler.length} mahalle`, b.boss ? `boss ${b.boss.ad}` : `${b.dusmanlar.length} düşman`, anlikOku(b) || kesifOku(b) ? 'yarım kaldı' : bittiMi(b.no) && 'bitirildi'].filter(Boolean).join(', ');
      yazi.append(ad, alt);
      d.append(b.hazir ? miniHarita(b) : document.createElement('canvas'), yazi);
      d.classList.toggle('bitti', bittiMi(b.no));
      li.append(d);
      return li;
    }));
  }

  // Tarayıcı izin verirse uygulama gibi yükleme düğmesi
  let kurulum;
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    kurulum = e;
    bul('yukle').hidden = false;
  });
  addEventListener('appinstalled', () => { bul('yukle').hidden = true; });
  bul('yukle').addEventListener('click', async () => {
    bul('yukle').hidden = true;
    await kurulum?.prompt();
    kurulum = null;
  });

  return {
    acik,
    finalMi: () => bul('sonuc').classList.contains('final'), // Son köy bitti: Kuruş el sallar
    siradaki,
    ac: pencereAc,
    hikayeAc,
    sonuc(kazandi) {
      const son = !bolumler[bolumler.indexOf(simdiki()) + 1]?.hazir;
      bul('sonucBaslik').textContent = !kazandi ? 'Canların bitti' : son ? 'Defter kapandı!' : `${simdiki().ad} tamam!`;
      bul('sonucMetin').textContent = !kazandi ? 'Keşfettiklerin sende, yıktığın yuvalar yıkık. Ama düşmanlar geri geliyor, bomban 1\'e iniyor, menzilin ve hızın bir seviye düşüyor!' + (modOku() === 'kolay' ? '' : ' Zorlandıysan ana menüden Kolay\'ı seçebilirsin.') : simdiki().sonuc + (son && modOku() !== 'zor' ? ' Bir de Zor\'da denemeye var mısın?' : '');
      bul('sonuc').classList.toggle('final', kazandi && son);
      const birinci = bul('sonucButonu');
      const ileri = kazandi && !son;
      birinci.dataset.git = ileri ? 'sonraki' : 'yeniden';
      birinci.textContent = ileri ? 'Sonraki bölüm' : kazandi ? 'Yeniden oyna' : 'Devam et';
      const tekrar = bul('sonucTekrar');
      tekrar.hidden = kazandi && !ileri;
      tekrar.textContent = kazandi ? 'Yeniden oyna' : 'Baştan başla';
      pencereAc('sonuc');
    },
  };
}
