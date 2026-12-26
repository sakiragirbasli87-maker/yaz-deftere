// Öğreticinin oynandığı küçük bahçe. Yazılışı köylerle aynıdır (koyler.js), Bölümler'de görünmez, ilerleme saklamaz.
export default {
  no: 0,
  ad: 'Deneme Bahçesi',
  ogretici: true, // Can bitmez, bitince yeniden dolar
  tema: 'degirmen',
  zorlukFarki: -2.7, // Turp ağır yürür: dibine bırakılan bombadan kaçamaz
  telas: 0,
  en: 480,
  boy: 640,
  baslangic: [130, 520],
  kapi: [72, 436],
  anahtar: [150, 176],
  anahtarKosulu: 'temizle',
  mahalleler: [['Giriş', 130, 520], ['Bostan', 300, 190]],
  meydanlar: [[130, 520, 58], [72, 440, 32], [366, 470, 54], [310, 190, 84], [152, 178, 44]],
  yollar: [
    { en: 46, nokta: [[130, 520], [92, 484], [72, 440]] },
    { en: 46, nokta: [[130, 520], [246, 540], [366, 470]] },
    { en: 46, nokta: [[366, 470], [380, 370], [340, 280], [310, 190]] },
    { en: 46, nokta: [[310, 190], [230, 160], [152, 178]] },
  ],
  kirilanlar: [['sandik', 246, 538]], // Yolu tek başına kapatır
  gecitler: [['barikat', 378, 356]],
  dusmanlar: [['gezgin', 300, 170]],
  enCokDusman: 1,
  evler: [[0, 220, 400, 0.08], [1, 250, 630, -0.05], [2, 60, 290, 0.1], [1, 460, 250, -0.15], [0, 200, 60, 0.05], [2, 440, 620, -0.1]],
  agaclar: [
    [160, 430, 0.8], [300, 420, 0.8], [290, 340, 0.8], [180, 330, 0.9], [120, 260, 0.8], [260, 290, 0.75], [450, 400, 0.9], [20, 540, 0.9],
    [30, 610, 1], [150, 620, 0.9], [340, 590, 0.9], [440, 540, 0.9], [60, 130, 0.9], [110, 70, 0.9], [320, 60, 1], [420, 90, 1], [430, 170, 0.8], [20, 380, 0.9], [20, 210, 1],
  ],
  sozler: {
    kapiKilitli: 'Kapı kilitli. Önce anahtarı bul!',
    anahtarZincirli: 'Anahtar zincirli. Önce turpu yen!',
    zincirKirildi: 'Zincir kırıldı!',
    anahtarAlindi: '',
    canKaybi: 'Bir can gitti! Merak etme, burada canın bitmez.',
  },
};

// Sıradaki iş, bahçenin durumundan bulunur; oyuncu sırayı bozsa da doğru iş gösterilir.
// parlat: o işte yanıp sönen kumanda. bomba: yerde bomba varken görünen söz.
export const GOREVLER = [
  { bitti: (d, yol) => yol > 3, parlat: 'cubuk', soz: 'Sol alttaki çubuğu it, yürü.', klavye: 'Yön tuşlarıyla ya da W, A, S, D ile yürü.' },
  { bitti: (d) => !d.engeller.length, parlat: 'dugme', soz: 'Sandık yolu kapatıyor. Yanına git, bomba düğmesine bas!', klavye: 'Sandık yolu kapatıyor. Yanına git, Boşluk tuşuna bas!', bomba: 'Şimdi kaç! Bomba 2,5 saniyede patlar.' },
  { bitti: (d) => !d.gecitler.length, parlat: 'dugme', soz: 'Yukarıda bir barikat var. Onu da patlat, bulut dağılsın.', bomba: 'Geri çekil, barikat yıkılıyor!' },
  { bitti: (d) => !d.dusmanlar.length, parlat: 'dugme', soz: 'Turpa değme, canın gider! Yoluna bomba bırak.', bomba: 'Uzaklaş, turp bombaya yaklaşsın.' },
  { bitti: (d) => d.anahtar.durum === 'alindi', soz: 'Turp yenildi, anahtarın zinciri kırıldı. Anahtarı al!' },
  { bitti: (d) => d.durum === 'kazandi', soz: 'Şimdi başladığın yere dön, mor kapıdan çık!' },
];
