import './stil.css';
import { KOYLER } from './veri/koyler.js';
import { Dunya } from './oyun/dunya.js';
import { modelleriHazirla } from './modeller/index.js';
import { depodanGetir, depoyaYaz } from './modeller/depo.js';
import { ciziciOlustur, Sahne } from './gorunum/sahne.js';
import { kontrolOlustur } from './arayuz/kontrol.js';
import { gostergeOlustur } from './arayuz/gosterge.js';
import { menuOlustur } from './arayuz/menu.js';
import { KOY_HIKAYESI, YAKALANDI } from './veri/hikaye.js';
import { anlikAl } from './oyun/anlik.js';
import { anlikOku, anlikYaz, bitir, kesifOku, kesifYaz, modOku, yereYaz } from './arayuz/kayit.js';
import { ogreticiOlustur } from './arayuz/ogretici.js';
import bahce from './veri/bahce.js';
import { cal, muzik, muzikKis, sesDurumu } from './arayuz/ses.js';

const bul = (id) => document.getElementById(id);
const yukleniyor = bul('yukleniyor');
const EN_BUYUK_ADIM = 1 / 30; // Kurallar daha büyük adımla işlemez; yavaş kare parçalara bölünür
const EN_UZUN_KARE = 0.15; // Daha uzun takılmada (sekme değişimi vb.) oyun ileri sıçramaz

const cizici = ciziciOlustur(bul('tuval'));
const gosterge = gostergeOlustur();
const menu = menuOlustur({ bolumler: KOYLER, bolumAc, bahceAc, bahcedenCik, kaydet, simdiki: () => dunya.bolum, dunya: () => dunya });
const ogretici = ogreticiOlustur();
const kontrol = kontrolOlustur({
  joystickAlani: bul('joystickAlani'),
  joystick: bul('joystick'),
  topuz: bul('topuz'),
  bombaButonu: bul('bombaButonu'),
  bombaBas: () => dunya?.bombaBirak(),
});

let dunya;
let sahne;
let sonZaman = 0;
let oyunAlani;
let oynandi = false; // Son kayıttan beri oyun ilerledi mi?
let kayitSuresi = 0;
const KAYIT_ARASI = 4; // Oyun bu kadar saniyede bir kendiliğinden kaydedilir

function basla(bolum) {
  sahne?.birak();
  dunya = new Dunya(bolum, { ilerleme: kesifOku(bolum), anlik: anlikOku(bolum), mod: bolum.ogretici ? 'normal' : modOku() });
  sahne = new Sahne(cizici, dunya);
  oynandi = false;
  kayitSuresi = 0;
  kontrol.sifirla();
  gosterge.guncelle(dunya); // Üst çubuğun yüksekliği boss çubuğuna bağlı, önce o yazılır
  ogretici.kur(dunya); // Görev çubuğu da yüksekliğe katılır
  boyutlandir();
  muzik(bolum.tema, dunya.uyandi);
}

// Kaldığın yeri saklar. Bahçede ve biten oyunda bir şey yapmaz.
function otoKaydet() {
  if (!dunya || !oynandi || dunya.bolum.ogretici || dunya.durum !== 'oynaniyor') return;
  oynandi = false;
  kayitSuresi = 0;
  const an = anlikAl(dunya);
  if (!an) kesifYaz(dunya.bolum, dunya.ozet(true)); // Son can da gitti: sayfa kapansa da geri gelmez
  anlikYaz(dunya.bolum, an);
}
function kaydet(n) {
  const an = !dunya.bolum.ogretici && anlikAl(dunya);
  return Boolean(an) && yereYaz(n, dunya.bolum, an, { acik: dunya.mahalle.acik.size, toplam: dunya.mahalle.sayi - dunya.gecitler.filter((g) => g.tur === 'catlak').length });
}

// Yeni diyarın modelleri ilk açılışta yontulur; o sırada yazı görünsün diye bir kare beklenir.
async function bolumAc(bolum) {
  const kalinan = anlikOku(bolum);
  gosterge.mesajGizle();
  if (bolum !== dunya?.bolum) {
    yukleniyor.hidden = false;
    await Promise.all([depodanGetir(bolum), new Promise((r) => { setTimeout(r, 40); })]);
  }
  basla(bolum);
  yukleniyor.hidden = true;
  setTimeout(() => { if (dunya.bolum === bolum) depoyaYaz(bolum); }, 3000); // Hesaplananlar bir sonraki açılış için saklanır
  if (menu.acik() || bolum.ogretici) return;
  if (kalinan) gosterge.mesajGoster('Kaldığın yerden devam!', 2600);
  else if (kesifOku(bolum)) gosterge.mesajGoster('Açtığın geçitler açık duruyor. Kaldığın yerden keşfe devam!', 3500);
  else gosterge.konus([{ ...KOY_HIKAYESI[bolum.no].acilis, sure: 3600 }, { soz: bolum.ipucu, sure: 3800 }]);
}

// Öğretici bahçesi. Bitince ya da atlanınca bitince() çağrılır.
let bahcedenSonra = null;
function bahceAc(bitince) {
  bahcedenSonra = bitince;
  return bolumAc(bahce);
}
function bahcedenCik() {
  if (!dunya.bolum.ogretici || !bahcedenSonra) return;
  const is = bahcedenSonra;
  bahcedenSonra = null; // İki kez basılırsa bir kez çalışır
  is();
}

// Arenaya, üst çubuk ile kontroller arasında kalan boşluk ayrılır.
function boyutlandir() {
  const W = innerWidth;
  const H = innerHeight;
  const ust = bul('ust').getBoundingClientRect().bottom + 6;
  document.documentElement.style.setProperty('--ust-alt', `${ust}px`);
  const kontroller = bul('kontroller');
  const dokunmatik = getComputedStyle(kontroller).display !== 'none';
  const alan = { x: 8, y: ust, en: W - 16, boy: H - ust - 8 };
  if (dokunmatik && H >= W) alan.boy = kontroller.getBoundingClientRect().top - ust;
  else if (dokunmatik) {
    const yan = bul('joystick').getBoundingClientRect().right + 8;
    alan.x = yan;
    alan.en = W - yan * 2;
  }
  // Minyatür bulanıklığı köyün üstünde ve altında kalır, oynanan yere değmez
  document.documentElement.style.setProperty('--bulanik-ust', `${ust + 4}px`);
  document.documentElement.style.setProperty('--bulanik-alt', `${H - alan.y - alan.boy - 4}px`);
  oyunAlani = alan;
  sahne.boyutlandir(W, H, alan);
}

const MESAJLAR = {
  kapiKilitli: 'Kapı kilitli. Anahtar köyün öbür ucunda!',
  anahtarAlindi: 'Anahtar sende! Köy uyandı, girişteki kapıya koş!',
  kalkanKirildi: 'Kalkan seni korudu!',
  tutustu: 'Başaklar tutuştu! Rüzgârın önünden çekil.',
  anahtarZincirli: 'Anahtar zincirli. Önce buradaki düşmanları yen!',
  islandi: 'Suya kapıldın! Yol kızarınca hemen çık.',
  kampanaCaldi: 'Kampana çaldı, sular dönüyor!',
  zincirKirildi: 'Zincir kırıldı! Anahtarı al.',
  ezildi: 'Vagon ezdi! Traversler kızarınca raydan çekil.',
  bossKorundu: 'Zırhı sağlam! Duvara ya da vagona çarpınca sersemler, o zaman bombala.',
  katDegisti: 'Aşağısı lava batıyor! Geri dönüş yok, hep yukarı!',
  lavYakti: 'Lav yetişti! Biraz geri çekildi, acele et.',
  hazineCikti: 'Mahalle temizlendi, hazine ortaya çıktı!',
};
// Temaya göre değişen sözler
const TEMA_SOZU = {
  liman: { tutustu: 'Sazlar tutuştu! Rüzgârın önünden çekil.', saman: 'Sazın içindeki düşmanın bir canı fazla. Bir kez daha vur!' },
  mantar: { tutustu: 'Sazlar tutuştu! Rüzgârın önünden çekil.', saman: 'Sazın içindeki düşmanın bir canı fazla. Bir kez daha vur!', anahtarAlindi: 'Anahtar sende! Bekçi uyanıp fenerleri söndürdü. Karanlıkta girişteki kapıya koş!' },
  yanardag: { anahtarAlindi: 'Anahtar sende! Yanardağ patladı, mühürlü kapıdan yukarı kaç!', kapiKilitli: 'Kapı kilitli. Anahtar Fitilhan\'da!', bossKorundu: 'Mumu sert! Saldırısı bitince alevi söner, sersemler. O zaman bombala.' },
};
const GECIT_IPUCU = {
  barikat: 'Barikat bombayla yıkılır.',
  catlak: 'Bu kayalar çatlak görünüyor…',
  kilit: 'Kilitli. Küçük anahtar gerek: bir mahalleyi düşmandan ve yuvadan temizle.',
  surgu: 'Sürgü öbür tarafta.',
  muhur: 'Fitilhan\'ın mührü. Anahtarı alınca kırılır.',
  kaya: 'Bu kaya çok sert. Bomban buna yetmiyor.',
};
const MANGAL_IPUCU = {
  yak: ({ kalan }) => `Bu kapı ${kalan} mangal yanınca açılır. Mangalın yanında bomba patlat!`,
  cizme: ({ yer }) => `Kalan mangala bomba yetişmiyor. Önce ${yer} mahallesindeki sandıktan Tekme Çizmesi'ni al!`,
  samandira: ({ yer }) => `Kalan mangal denizin ortasında. Önce ${yer} mahallesindeki sandıktan Can Simidi'ni al!`,
  yuzdur: () => 'Mangal suyun ortasında. Kıyıya bomba bırak, ona doğru it: suda yüzüp gitsin!',
  vagon: () => 'Mangala yol yok ama ray geçiyor. Vagon gelirken rayın yanına bomba bırak, bombayı o taşısın!',
  funye: ({ yer }) => `Vagon oraya varmadan bomba patlıyor. Önce ${yer} mahallesindeki sandıktan Fünye'yi al!`,
  funyele: () => 'Bombayı vagona yükle, vagon mangalın yanından geçerken düğmeye bir daha bas!',
  zipzip: () => 'Bu mangala düz yol yok. Bombayı turkuaz zıpzıp mantara doğru it, mangala o fırlatsın!',
  lav: () => 'Bu mangalı ancak lav yakar. Lav yükselip ona değene kadar yukarıda dayan!',
  tekme: () => 'Mangal dar yolun ucunda. Yolun ağzına bomba bırak, geri çekil, üstüne yürü: kayıp gitsin!',
};
const HAZINE = {
  cizme: 'Tekme Çizmesi! Bombaya doğru yürü, kayıp gitsin.',
  kayaKiran: 'Kaya Kıran! Bombaların artık mor kayaları da parçalar.',
  samandira: 'Can Simidi! Suya ittiğin bomba yüzer.',
  funye: 'Fünye! Vagondaki bomba artık sen düğmeye basınca patlar.',
  kucukAnahtar: 'Küçük anahtar! Kilitli geçidi açar.',
  can: 'Bir can kazandın!',
  bomba: 'Bir bomba daha taşıyabilirsin!',
  menzil: 'Bombaların daha uzağa patlıyor!',
};

const ilkYangin = new WeakSet(), ilkMigfer = new WeakSet(), ilkSaman = new WeakSet();
const ilkVurus = new WeakSet(); // Boss'un ilk vuruştaki sözü bir kez söylenir
const yakalanan = new Set(); // Her sebzenin sözü bir kez duyulur
const gelgitUyarisi = new WeakMap(); // Köy başına kaç kez yazıyla uyarıldı
// Yeni bir hüner ilk birkaç kullanımda yazıyla anlatılır
const OGRET = { vagon: 'Bomba vagonda! Geçtiği yerde patlayacak.', funyeli: 'Bomba vagonda! Düğmeye basınca patlar.', fener: 'Fener mantarı yandı! Artık hep aydınlatır.', zipzip: 'Zıpzıp mantar bombayı geri fırlattı! Dikkat et.' };
const ogretilen = {};
function ogret(ad, enCok) {
  ogretilen[ad] = (ogretilen[ad] ?? 0) + 1;
  if (ogretilen[ad] <= enCok) gosterge.mesajGoster(OGRET[ad], 2600);
}

// Boss yenilince gerçek yüzü anlatılır. Açık bir pencere varsa kapanması beklenir.
let bekleyenSahne = null;
function sahneyiAc() {
  const { oynanan, zaman, kareler } = bekleyenSahne;
  if (dunya !== oynanan || dunya.durum !== 'oynaniyor') { bekleyenSahne = null; return; }
  if (performance.now() < zaman || menu.acik()) return;
  bekleyenSahne = null;
  kontrol.sifirla();
  gosterge.mesajGizle();
  menu.hikayeAc(kareler, () => gosterge.mesajGoster(MESAJLAR.zincirKirildi, 3200));
}

const UZAKTAN_SESSIZ = new Set(['gayzerUyari', 'gayzerFiskirdi', 'lavYuttu']);
function kare(zaman) {
  if (bekleyenSahne) sahneyiAc();
  const pencere = menu.acik();
  const bekle = Boolean(pencere) || !yukleniyor.hidden; // Pencere açıkken oyun arkada durur
  sahne.yakinCekim = ['menu', 'secim', 'nasil', 'ayarlar'].includes(pencere) || (['hikaye', 'ogretici'].includes(pencere) && sahne.yakinCekim) || (pencere === 'sonuc' && menu.finalMi());
  muzikKis(bekle);
  const dt = Math.min(EN_UZUN_KARE, (zaman - sonZaman) / 1000);
  sonZaman = zaman;
  const parca = Math.ceil(dt / EN_BUYUK_ADIM);
  for (let i = 0; i < parca && !bekle && !sahne.gosteriyor; i++) { dunya.adim(dt / parca, kontrol.yon); oynandi = true; }
  if (bekle || (kayitSuresi += dt) > KAYIT_ARASI) otoKaydet(); // Pencere açılınca hemen, oynarken arada bir
  for (const o of dunya.olaylariAl()) {
    const bossSozu = KOY_HIKAYESI[dunya.bolum.no]?.boss;
    sahne.olay(o);
    if (!(UZAKTAN_SESSIZ.has(o.tur) && !sahne.izleyen.gorunur(o.x, o.z))) cal(o.tur, o);
    if (o.tur === 'bossUyandi') muzik(dunya.bolum.tema, true);
    if (o.tur === 'bossYenildi' || o.tur === 'bossUyudu') muzik(dunya.bolum.tema);
    if (o.tur === 'bossUyandi') gosterge.konus([bossSozu.uyandi, { soz: 'Kızaran yerden kaç, sersemleyince bombala!', sure: 3400 }]);
    if (o.tur === 'bossHasar' && dunya.boss.can > 0 && !ilkVurus.has(dunya)) { ilkVurus.add(dunya); gosterge.konus([bossSozu.hasar]); }
    if (o.tur === 'bossYenildi') {
      gosterge.konus([bossSozu.yenildi]);
      bekleyenSahne = { oynanan: dunya, zaman: performance.now() + 2100, kareler: bossSozu.sahne };
    }
    if (o.tur === 'dusmanYenildi' && YAKALANDI[o.tip] && !yakalanan.has(o.tip)) { yakalanan.add(o.tip); gosterge.mesajGoster(`“${YAKALANDI[o.tip]}”`, 2800); }
    if (o.tur === 'fenerYandi') ogret('fener', 2);
    if (o.tur === 'zipzipladi') ogret('zipzip', 2);
    if (o.tur === 'vagonYuklendi') ogret(o.funyeli ? 'funyeli' : 'vagon', 3);
    if (o.tur === 'anahtarAlindi') muzik(dunya.bolum.tema, true); // Tempo hızlanır
    if (o.tur === 'mahalleAcildi') gosterge.mesajGoster(`${o.ad} açıldı!`);
    if (o.tur === 'yuvaYikildi') gosterge.mesajGoster(o.kalan ? `Yuva yıkıldı! ${o.kalan} yuva kaldı.` : 'Son yuva da yıkıldı! Yeni düşman çıkmayacak.');
    const ipucu = o.tur === 'gecitKapali' && dunya.mangalIpucu(dunya.gecitler.find((g) => g.id === o.id));
    if (ipucu?.hedef) sahne.goster(`${o.id}${ipucu.is}`, ipucu.hedef);
    const batik = o.tur === 'gecitKapali' && o.gecit === 'kilit' && dunya.lav && dunya.hazineler.some((h) => h.icerik === 'kucukAnahtar' && !h.acik && h.z > dunya.oyuncu.z && dunya.lav.lavda(h.x, h.z));
    const metin = batik ? 'Küçük anahtar lavın altında kaldı! Lav sana yetişince geri çekilir, o zaman koş al.' : ipucu ? MANGAL_IPUCU[ipucu.is](ipucu) : o.tur === 'gecitKapali' ? GECIT_IPUCU[o.gecit] : o.tur === 'hazineAcildi' ? HAZINE[o.icerik]
      : o.tur === 'mangalYandi' && o.kalan ? `Mangal yandı! ${o.kalan} mangal kaldı.` : null;
    if (metin) gosterge.mesajGoster(o.tur === 'gecitKapali' && o.gecit === 'kaya' && dunya.oyuncu.kayaKiran ? 'Kaya Kıran hazır. Bombayı bırak!' : metin, ipucu || batik ? 5000 : o.tur === 'hazineAcildi' ? 3600 : 2200);
    const { ogretici: bahcede, sozler } = dunya.bolum;
    if (sozler?.[o.tur]) gosterge.mesajGoster(sozler[o.tur], 2800);
    else if (!bahcede && MESAJLAR[o.tur] && !(o.tur === 'zincirKirildi' && bekleyenSahne) && !(o.tur === 'tutustu' && ilkYangin.has(dunya))) gosterge.mesajGoster(TEMA_SOZU[dunya.bolum.tema]?.[o.tur] ?? MESAJLAR[o.tur]);
    if (o.tur === 'tutustu') ilkYangin.add(dunya); // Bölümde bir kez uyarmak yeter
    if (['gecitAcildi', 'hazineAcildi', 'mangalYandi', 'yuvaYikildi', 'gucAlindi', 'katDegisti', 'bossYenildi', 'kaybetti'].includes(o.tur) && !bahcede && dunya.durum !== 'kazandi') kesifYaz(dunya.bolum, dunya.ozet(dunya.durum === 'kaybetti'));
    if (o.tur === 'kaybetti') anlikYaz(dunya.bolum, null); // Can bitince köye girişten başlanır
    if (o.tur === 'kazandi' && !bahcede) { bitir(dunya.bolum.no); kesifYaz(dunya.bolum, null); }
    if (o.tur === 'samanKorudu' && !ilkSaman.has(dunya)) { ilkSaman.add(dunya); gosterge.mesajGoster(TEMA_SOZU[dunya.bolum.tema]?.saman ?? 'Samanın içindeki düşmanın bir canı fazla. Bir kez daha vur!', 3000); }
    if (o.tur === 'gelgitUyari' && dunya.gezilen.size > 1) {
      const n = gelgitUyarisi.get(dunya) ?? 0;
      gelgitUyarisi.set(dunya, n + 1);
      if (n < 6) gosterge.mesajGoster(o.yukseliyor ? 'Sular yükseliyor! Alçak iskelelerden çık.' : 'Sular çekiliyor! Teknelerden in.', 3000);
    }
    if (o.tur === 'migferUctu' && !ilkMigfer.has(dunya)) { ilkMigfer.add(dunya); gosterge.mesajGoster('Tenceresi uçtu! Bir bomba daha gerek.'); }
    if (o.tur === 'kazandi' || o.tur === 'kaybetti') {
      const biten = dunya;
      gosterge.mesajGizle();
      setTimeout(() => {
        if (dunya !== biten) return;
        if (bahcede) { bahcedenCik(); return; }
        if (o.tur === 'kazandi') menu.hikayeAc(KOY_HIKAYESI[biten.bolum.no].son, () => menu.sonuc(true)); else menu.sonuc(false);
      }, o.tur === 'kazandi' ? 1300 : 700);
    }
  }
  gosterge.guncelle(dunya);
  ogretici.guncelle();
  sahne.guncelle(dt);
  gosterge.okGoster(bekle ? null : dunya.hedef(), sahne.izleyen.ekranYeri, oyunAlani);
  sahne.ciz(dt);
}

const duraklat = () => {
  if (menu.acik() || !yukleniyor.hidden || dunya.durum !== 'oynaniyor') return;
  kontrol.sifirla();
  otoKaydet();
  menu.ac('duraklat');
};
addEventListener('keydown', (e) => {
  if (e.code !== 'KeyP' && e.code !== 'Escape') return;
  if (menu.acik()) return; // Pencerelerde Esc'yi tarayıcı işler
  e.preventDefault();
  duraklat();
});
document.addEventListener('visibilitychange', () => { if (document.hidden && dunya) duraklat(); });
addEventListener('pagehide', otoKaydet);
addEventListener('resize', () => dunya && boyutlandir());

await modelleriHazirla();
await bolumAc(menu.siradaki());
menu.ac('menu');
cizici.setAnimationLoop(kare); // Sekme gizlenince tarayıcı döngüyü durdurur, oyun da durur

// iPhone'da yükleme düğmesi yoktur, yolu "Nasıl oynanır?" anlatır
bul('iosYukle').hidden = !/iPhone|iPad/.test(navigator.userAgent) || matchMedia('(display-mode: standalone)').matches;
// Çevrimdışı oynama. Başka bir sayfanın içine gömülüyken ya da geliştirirken kapalıdır.
if (import.meta.env.PROD && 'serviceWorker' in navigator && window === window.top) navigator.serviceWorker.register('./sw.js').catch(() => {});

// Otomatik deneme için; yayın sürümünde bulunmaz
if (import.meta.env.DEV) window.oyun = { get dunya() { return dunya; }, get sahne() { return sahne; }, cizici, modelleriHazirla, basla, bolumAc, menu, cal, sesDurumu, KOYLER };
