// Köy haritaları. Oyun kodu bölümleri yalnızca bu dosyadan okur.
//
// Ölçüler çizim kâğıdındadır: x sağa, y aşağı. Kâğıtta 32 birim, oyunda 1 adımdır. Ekrana yaklaşık 320 birim en sığar.
//
// Yürünen yer (dışında kalan her yer kapalıdır, kenarına kendiliğinden çit dizilir):
//   yollar     noktalardan geçen kıvrık yol.  en: yolun genişliği
//   halkalar   [merkez x, merkez y, yarıçap] çevresinde dönen yol
//   meydanlar  [x, y, yarıçap]
//   tarlalar   köşeleri verilen başak tarlası: yürünür ama yavaşlatır ve yanar
// Deniz (yalnız kıyı köylerinde):
//   karalar    kara parçalarının köşeleri; dışı denizdir. Denizdeki yollar iskele olur, alev suyun üstünden geçer
//   alcaklar   sular çekilince yürünen alçak iskeleler, yazılışı yollar gibi
//   tekneler   [[x, y], [x, y]] sular yükselince iki iskeleyi birleştiren tekne
//   kampanalar [x, y] patlama değince sular dönmeye başlar
//   Alçak iskeleye ve tekneye eşya, geçit, düşman konmaz.
//   esyalar    köye başlarken çantada olanlar (önceki köylerde bulunanlar)
// Uçurum (yalnız maden köyünde): ucurum: true ise karaların dışı deniz değil uçurumdur
//   raylar     { hiz, vagon, nokta: [...] } kapalı ray. Vagonlar noktaların yazıldığı yönde döner, önüne geleni ezer, bomba taşır
//   susler     [ad, x, y, dönüş?, boy?] oyunu etkilemeyen büyük süsler
// Gece (yalnız Mantar Köyü'nde): gece: true ise ekran karanlıktır, yalnız ışıklı yerler görünür
//   fenerler   [x, y, 'yanik'?]    fener mantarı; yanında bomba patlayınca yanar. 'yanik' başta yanandır
//   zipzip     [x, y]              zıpzıp mantar; değen bombayı geri fırlatır
// Lav (yalnız Yanardağ Köyü'nde):
//   lav        { katlar, sure }    katlar: her katın alt çizgisi (y), aşağıdan yukarı. sure: katın batması kaç saniye sürer
//   gayzerler  [x, y]              aralıklarla kızarıp fışkıran delik
// Engeller:
//   kirilanlar [tür, x, y, güçlendirme?]   tür: sandik | saman | araba | kasa | fici | ag | moloz | cevher | curuk | mantarcik | kup | bazalt
//   evler      [çeşit, x, y, dönüş?]       yürünen yerin dışına konur
//   agaclar    [x, y, boy?]
// Zindan düzeni:
//   mahalleler [ad, x, y]          odalar, kolaydan zora sırayla (sonrakilerde düşmanlar daha serttir): o noktanın bulunduğu yerin adı (şekli geçitlerden kendiliğinden bulunur)
//   gecitler   [tür, x, y, ek?]    dar yolun ortasına konur, arkasındaki mahalleyi kapatır
//       barikat: bombayla yıkılır     catlak: gizli geçit, bombayla yıkılır     kilit: küçük anahtar ister
//       mangal: ek adlı gruptaki bütün mangallar yanınca açılır
//       surgu: yalnız ek adlı mahalleden açılan kısayol
//       muhur: anahtar alınınca kendiliğinden kırılır
//       kaya: Kaya Kıran bulunana kadar bombaya dayanır
//   mangallar  [grup, x, y, mahalle?, yol?]   patlama ya da tarla yangını yakar.  mahalle: en yakını değilse, göründüğü mahallenin adı
//       yol: 'vagon' bombayı vagon taşır, 'funye' vagon taşır ama Fünye gerekir, 'zipzip' bombayı zıpzıp mantar fırlatır, 'lav' yükselen lav yakar
//   hazineler  [içerik, x, y, 'temizle'?]   cizme | kayaKiran | samandira | funye | kucukAnahtar | can | bir güçlendirme
//       temizle: mahallede düşman ve yuva kalmayınca ortaya çıkar.  anahtarKosulu: 'temizle' anahtar için aynısı
//   Oyuncunun sığmadığı dar yoldan (en: 16) yalnız tekmelenen bomba geçer.
// Düşmanlar: [tip, x, y, 'migfer'?]  gezgin | kovalayan | kacan.  Miğferliyi yenmek iki patlama ister
// boss: { ad, model, can, fitilli?, alan: [x, y, yarıçap] }  fitilli: yere fitil açar, mum damlatır (Fitilhan).  yenilince anahtarın zinciri kırılır
// yuvalar: bombalanana kadar yeni düşman çıkarır.  enCokDusman: köyün başında aynı anda en çok kaç düşman olur, zorlukla artar
// zorlukFarki: köyün düşman hızını, menzilini ve kalabalığını birlikte artırır ya da azaltır, yazılmazsa 0
// yuvaHizi: yuvaların çabukluğu, yazılmazsa 1
// telas: anahtar alınınca kalabalığın ve yuvaların artışı, yazılmazsa köy sırasına göre en çok 2
// geceMenzili: anahtar alınınca düşmanlar Kuruş'u kaç adımdan fark eder, yazılmazsa her yerden
// baskin: anahtar alınınca boşalmış her mahalleye en çok kaç kovalayan döner
//
// Haritayı değiştirdikten sonra çalıştır: npm run koy-kontrol

// 4. ve 5. köy kendi dosyalarındadır: mantar.js, yanardag.js
import mantar from './mantar.js';
import yanardag from './yanardag.js';

export const OLCEK = 1 / 32;

export const KOYLER = [
  {
    no: 1,
    ad: 'Değirmen Köyü',
    hazir: true,
    ipucu: 'Barikatı bombala ve köyü keşfet! Kapı burada, anahtar en uzakta.',
    sonuc: 'Değirmenci sözünü verdi. Sırada Liman var: orada sular hiç yerinde durmuyor.',
    tema: 'degirmen',
    en: 1200,
    boy: 960,
    baslangic: [320, 884],
    anahtar: [1105, 868],
    anahtarKosulu: 'temizle',
    kapi: [84, 890],
    mahalleler: [
      ['Köy Girişi', 320, 884], ['Değirmen Meydanı', 350, 608], ['Batı Tarlası', 90, 630],
      ['Saman Avlusu', 540, 690], ['Büyük Tarla', 200, 200], ['Rüzgâr Tepesi', 566, 72], ['Gizli Bahçe', 440, 236],
      ['Kuzey Korusu', 790, 110], ['Balcı Kovuğu', 1050, 92], ['Korkuluk Tarlası', 780, 320], ['Ambar Avlusu', 1080, 204],
      ['Kuyu Meydanı', 1000, 496], ['Elma Bahçesi', 790, 750], ['Arı Kovanlığı', 1110, 700], ['Anahtar Tepesi', 1105, 868],
    ],
    halkalar: [{ yer: [350, 500, 108], en: 54 }, { yer: [1080, 290, 86], en: 50 }, { yer: [1000, 570, 74], en: 48 }, { yer: [790, 830, 80], en: 48 }],
    meydanlar: [[320, 884, 48], [84, 888, 32], [566, 74, 42], [540, 690, 58], [440, 236, 44], [482, 530, 22], [453, 402, 28], [474, 314, 9],
      [790, 110, 50], [1050, 92, 54], [1110, 700, 46], [1105, 868, 44], [1000, 554, 9], [1000, 664, 28], [1190, 628, 9]],
    yollar: [
      // Köy Girişi
      { en: 48, nokta: [[320, 884], [236, 920], [150, 908], [84, 888]] },
      { en: 46, nokta: [[320, 884], [272, 810], [184, 782], [104, 806], [84, 888]] },
      { en: 48, nokta: [[320, 884], [410, 924], [512, 914], [566, 856]] },
      { en: 46, nokta: [[566, 856], [500, 800], [412, 800], [320, 884]] },
      // Köy Girişi'nden çıkan üç yol
      { en: 46, nokta: [[320, 884], [344, 790], [316, 712], [340, 608]] },
      { en: 46, nokta: [[104, 806], [66, 756], [84, 690]] },
      { en: 46, nokta: [[566, 856], [592, 790], [560, 732], [540, 690]] },
      // Batı Tarlası
      { en: 46, nokta: [[120, 606], [200, 594], [262, 578]] },
      { en: 46, nokta: [[60, 580], [46, 500], [60, 430], [58, 370], [44, 290], [54, 210], [110, 190]] },
      { en: 46, nokta: [[48, 494], [110, 466]] },
      // Saman Avlusu
      { en: 46, nokta: [[540, 690], [520, 620], [462, 560]] },
      { en: 46, nokta: [[540, 690], [474, 726]] },
      { en: 46, nokta: [[540, 690], [600, 650], [604, 560], [582, 470], [576, 400]] },
      // Kuzey yolları
      { en: 46, nokta: [[350, 392], [332, 334], [290, 270]] },
      { en: 46, nokta: [[310, 156], [400, 116], [480, 96], [566, 74]] },
      { en: 46, nokta: [[572, 350], [580, 250], [560, 160], [566, 74]] },
      { en: 46, nokta: [[52, 214], [44, 146]] },
      { en: 44, nokta: [[332, 216], [386, 232], [440, 236]] }, // Gizli Bahçe
      { en: 16, nokta: [[455, 396], [474, 314]] }, // Bombanın geçtiği dar yol
      // Kuzey Korusu ve Balcı Kovuğu
      { en: 46, nokta: [[566, 74], [660, 84], [790, 110]] },
      { en: 46, nokta: [[790, 110], [850, 56], [920, 96], [862, 170], [790, 110]] },
      { en: 44, nokta: [[920, 96], [984, 98], [1050, 92]] },
      { en: 46, nokta: [[790, 110], [740, 180], [762, 280]] },
      // Korkuluk Tarlası, Ambar Avlusu ve Saman Avlusu'na kısayol
      { en: 46, nokta: [[880, 310], [950, 300], [1000, 294]] },
      { en: 46, nokta: [[736, 390], [730, 470], [680, 520], [602, 545]] },
      { en: 46, nokta: [[1080, 376], [1070, 440], [1034, 506]] },
      // Kuyu Meydanı, Arı Kovanlığı ve Anahtar Tepesi
      { en: 46, nokta: [[1074, 574], [1120, 608], [1112, 700]] },
      { en: 46, nokta: [[1110, 700], [1118, 785], [1105, 868]] },
      { en: 46, nokta: [[930, 594], [862, 620], [822, 690], [800, 752]] },
      // Elma Bahçesi: girişe ve Anahtar Tepesi'ne
      { en: 46, nokta: [[566, 856], [636, 874], [714, 850]] },
      { en: 46, nokta: [[950, 826], [1020, 856], [1105, 868]] },
      { en: 16, nokta: [[1000, 640], [1000, 554]] },
      { en: 16, nokta: [[1134, 678], [1190, 628]] },
    ],
    tarlalar: [
      [[36, 566], [142, 552], [152, 640], [128, 708], [46, 704]],
      [[96, 136], [318, 116], [344, 214], [282, 290], [108, 278]],
      [[528, 326], [612, 318], [614, 428], [534, 438]],
      [[692, 250], [880, 238], [922, 328], [862, 408], [702, 400]],
      [[862, 770], [964, 758], [974, 856], [880, 884]],
    ],
    dosemeler: [[350, 500, 138], [320, 884, 56], [566, 74, 50], [790, 110, 58], [1000, 570, 106], [1105, 868, 52]], // Taş döşeli yerler [x, y, yarıçap]
    gecitler: [
      ['barikat', 322, 720], // Giriş > Meydan
      ['barikat', 200, 594], // Meydan > Batı Tarlası
      ['mangal', 502, 598, 'meydan'], // Meydan > Saman Avlusu
      ['kilit', 333, 338], // Meydan > Büyük Tarla
      ['mangal', 440, 105, 'tarla'], // Büyük Tarla > Rüzgâr Tepesi
      ['catlak', 386, 232], ['catlak', 984, 98],
      ['surgu', 70, 752, 'Batı Tarlası'], ['surgu', 586, 776, 'Saman Avlusu'], // Girişe dönen kısayollar
      ['surgu', 58, 372, 'Büyük Tarla'], ['surgu', 577, 226, 'Rüzgâr Tepesi'],
      ['kilit', 655, 84], // Rüzgâr Tepesi > Kuzey Korusu
      ['barikat', 742, 190], // Kuzey Korusu > Korkuluk Tarlası
      ['mangal', 950, 300, 'korkuluk'], // Korkuluk Tarlası > Ambar Avlusu
      ['kaya', 1068, 445], // Ambar Avlusu > Kuyu Meydanı
      ['kaya', 638, 874], // Köy Girişi > Elma Bahçesi. Baştan görünür, ancak Kaya Kıran'la açılır
      ['kilit', 1119, 622], // Kuyu Meydanı > Arı Kovanlığı
      ['mangal', 1117, 785, 'kovan'], // Arı Kovanlığı > Anahtar Tepesi
      ['surgu', 700, 508, 'Korkuluk Tarlası'], ['surgu', 848, 636, 'Elma Bahçesi'], ['surgu', 1026, 857, 'Anahtar Tepesi'],
    ],
    mangallar: [
      ['meydan', 490, 530], ['meydan', 474, 314, 'Değirmen Meydanı'],
      ['tarla', 140, 176], ['tarla', 214, 250], ['tarla', 284, 160],
      ['korkuluk', 730, 372], ['korkuluk', 800, 268], ['korkuluk', 872, 348],
      ['kovan', 1000, 554], ['kovan', 1190, 628],
    ],
    hazineler: [
      ['cizme', 88, 634], ['kucukAnahtar', 540, 690, 'temizle'],
      ['can', 442, 208], ['bomba', 468, 244], ['can', 612, 362], ['can', 186, 140],
      ['kucukAnahtar', 566, 72, 'temizle'], ['kayaKiran', 1160, 290, 'temizle'], ['kucukAnahtar', 790, 752, 'temizle'],
      ['bomba', 1050, 56], ['can', 1084, 100], ['can', 712, 268], ['menzil', 946, 780],
    ],
    kirilanlar: [
      // Köy Girişi
      ['sandik', 250, 912, 'menzil'], ['saman', 176, 914], ['sandik', 228, 796], ['sandik', 142, 786, 'bomba'],
      ['sandik', 392, 916], ['saman', 470, 922, 'hiz'], ['sandik', 456, 796], ['sandik', 542, 832],
      // Batı Tarlası
      ['sandik', 48, 536], ['sandik', 62, 520, 'menzil'], ['saman', 60, 432], ['sandik', 166, 598],
      // Değirmen Meydanı
      ['saman', 330, 616], ['sandik', 244, 486, 'bomba'], ['sandik', 236, 510], ['araba', 456, 506, 'kalkan'], ['sandik', 268, 424],
      ['saman', 398, 408], ['sandik', 350, 384], ['sandik', 368, 398], ['sandik', 424, 584], ['saman', 270, 568],
      // Saman Avlusu
      ['saman', 506, 652], ['saman', 542, 732, 'menzil'], ['araba', 578, 660], ['saman', 500, 700], ['sandik', 598, 606], ['sandik', 604, 586],
      ['saman', 590, 510, 'hiz'], ['sandik', 560, 304], ['sandik', 582, 296],
      // Büyük Tarla
      ['sandik', 312, 304, 'menzil'], ['saman', 44, 288], ['sandik', 70, 196], ['araba', 342, 142], ['sandik', 378, 124], ['sandik', 370, 142],
      // Anahtar Tepesi
      ['sandik', 510, 92], ['sandik', 512, 74, 'kalkan'], ['sandik', 566, 128], ['sandik', 548, 122],
      // Kuzey Korusu
      ['sandik', 708, 88], ['saman', 722, 108, 'menzil'], ['sandik', 818, 78], ['sandik', 826, 142, 'hiz'], ['araba', 890, 138], ['sandik', 806, 150], ['sandik', 754, 152],
      // Korkuluk Tarlası
      ['saman', 758, 232], ['araba', 894, 282, 'kalkan'], ['sandik', 726, 440, 'bomba'], ['sandik', 744, 454], ['saman', 704, 330],
      // Ambar Avlusu
      ['sandik', 1010, 340], ['sandik', 1024, 356, 'menzil'], ['araba', 1018, 224], ['saman', 1130, 218], ['sandik', 1078, 400], ['sandik', 1056, 206, 'can'],
      // Kuyu Meydanı
      ['sandik', 1048, 484], ['saman', 940, 524, 'hiz'], ['sandik', 930, 556], ['araba', 948, 628], ['sandik', 1052, 626, 'bomba'], ['sandik', 1066, 608], ['saman', 1072, 540],
      // Elma Bahçesi
      ['saman', 822, 676], ['sandik', 728, 780], ['sandik', 716, 798, 'can'], ['araba', 770, 908], ['sandik', 846, 886, 'menzil'], ['sandik', 860, 868], ['saman', 742, 896], ['sandik', 838, 768],
      // Arı Kovanlığı ve Anahtar Tepesi
      ['saman', 1084, 680], ['sandik', 1090, 728, 'kalkan'], ['sandik', 1072, 850], ['sandik', 1130, 838], ['sandik', 1080, 896],
    ],
    dusmanlar: [
      ['gezgin', 184, 784], ['gezgin', 524, 906],
      ['gezgin', 90, 580], ['gezgin', 110, 680], ['gezgin', 58, 470],
      ['gezgin', 350, 392], ['gezgin', 244, 540],
      ['kovalayan', 602, 640], ['gezgin', 560, 390], ['gezgin', 540, 640],
      ['gezgin', 300, 200], ['gezgin', 210, 250],
      ['kovalayan', 560, 104], ['kovalayan', 530, 88, 'migfer'], ['gezgin', 562, 160],
      ['kovalayan', 850, 60, 'migfer'], ['gezgin', 900, 90], ['gezgin', 860, 168],
      ['kovalayan', 840, 290], ['kovalayan', 780, 380, 'migfer'], ['gezgin', 740, 310], ['kacan', 880, 330],
      ['kovalayan', 1080, 204, 'migfer'], ['kovalayan', 1140, 230], ['gezgin', 1164, 320], ['gezgin', 1110, 372, 'migfer'], ['kacan', 1020, 240],
      ['kovalayan', 1000, 498, 'migfer'], ['kovalayan', 926, 590, 'migfer'], ['gezgin', 1020, 640, 'migfer'],
      ['kovalayan', 720, 860], ['kovalayan', 790, 908, 'migfer'], ['gezgin', 900, 800, 'migfer'], ['kovalayan', 930, 840], ['kacan', 860, 790, 'migfer'],
      ['kovalayan', 1100, 700, 'migfer'], ['kovalayan', 1130, 720, 'migfer'], ['kacan', 1090, 730, 'migfer'], ['gezgin', 1110, 736, 'migfer'],
      ['kovalayan', 1090, 872, 'migfer'], ['kovalayan', 1128, 870, 'migfer'], ['kacan', 1105, 896], ['gezgin', 1060, 868, 'migfer'],
    ],
    yuvalar: [[114, 464], [470, 728], [44, 142], [900, 160], [716, 390], [1144, 368], [936, 640], [728, 902], [1144, 722]],
    enCokDusman: 4,
    evler: [
      [0, 196, 850, 0.08], [1, 462, 860, -0.08], [2, 226, 700, 0.12], [1, 404, 700, -0.1],
      [0, 170, 396, 0.14], [2, 196, 340, -0.06], [1, 436, 170, 0.04], [0, 512, 252, -0.1], [2, 408, 318, 0.08],
      [2, 180, 78, 0.05], [0, 296, 58, -0.06], [1, 420, 40, 0.04], [2, 40, 60, 0.12],
      [1, -14, 640, 0.2], [0, -20, 400, 0.2], [2, -14, 830, 0.15], [1, 664, 640, -0.2], [2, 650, 300, -0.2],
      [0, 700, 20, 0.06], [2, 790, 10, -0.05], [1, 960, 30, 0.06], [2, 960, 180, -0.08], [1, 666, 180, 0.1], [0, 1080, 292, 0.06], [2, 1160, 20, -0.1],
      [1, 960, 400, 0.1], [0, 850, 500, -0.08], [2, 780, 560, 0.1], [1, 660, 700, 0.06], [0, 1190, 470, -0.15], [2, 940, 738, -0.06], [1, 1010, 760, 0.08],
      [0, 1200, 780, -0.2], [1, 1000, 930, 0.05], [2, 640, 930, 0.05], [0, 1210, 180, -0.2],
    ],
    agaclar: [
      [286, 760, 0.8], [252, 744, 0.7], [380, 752, 0.7], [136, 852, 0.7], [254, 862, 0.7], [404, 866, 0.65], [518, 860, 0.7],
      [180, 660, 0.8], [270, 660, 0.7], [440, 652, 0.75], [630, 720, 0.9], [150, 742, 0.75], [470, 768, 0.65],
      [116, 414, 0.75], [106, 350, 0.8], [250, 356, 0.7], [190, 446, 0.7], [560, 556, 0.7],
      [500, 180, 0.8], [510, 330, 0.7], [96, 330, 0.7],
      [4, 110, 1], [500, 24, 1], [620, 30, 1], [630, 170, 0.9], [630, 480, 0.9], [4, 520, 1], [110, 60, 0.9], [240, 84, 0.8], [360, 70, 0.9],
      [20, 948, 1], [300, 958, 0.9], [610, 930, 1], [6, 730, 0.9], [640, 960, 1.1], [650, 600, 0.9],
      // Elma Bahçesi'nin ağaçları
      [770, 810, 0.7], [812, 812, 0.7], [790, 842, 0.75], [768, 858, 0.6], [816, 854, 0.65], [690, 760, 0.8], [740, 700, 0.8], [900, 720, 0.8], [900, 920, 0.8], [840, 940, 0.9],
      [860, 112, 0.8], [680, 140, 0.8], [740, 40, 0.9], [890, 20, 1], [1010, 160, 0.8], [1110, 150, 0.8], [1120, 40, 0.9], [820, 200, 0.8], [900, 210, 0.75],
      [1050, 300, 0.6], [1110, 300, 0.6], [980, 220, 0.75], [990, 380, 0.8], [1130, 440, 0.8], [1180, 420, 0.8], [900, 430, 0.8], [800, 450, 0.8], [660, 440, 0.9],
      [760, 500, 0.8], [900, 540, 0.75], [720, 610, 0.9], [780, 640, 0.8], [900, 680, 0.8], [1150, 560, 0.9], [1052, 712, 0.8], [1180, 860, 1], [1060, 930, 0.9], [1160, 940, 1], [940, 930, 0.9],
    ],
    degirmen: [350, 500],
  },
  {
    no: 2,
    ad: 'Liman Köyü',
    hazir: true,
    ipucu: 'Sular çekilince alçak iskeleler, yükselince tekneler yol olur. Suya kapılma!',
    sonuc: 'Balıkçı cumaya geliyor. Sırada defterin en kabarık sayfası, Maden var.',
    tema: 'liman',
    en: 1440,
    boy: 1120,
    esyalar: ['cizme', 'kayaKiran'],
    baslangic: [300, 980],
    anahtar: [1240, 1078],
    anahtarKosulu: 'temizle',
    kapi: [70, 992],
    mahalleler: [
      ['Sahil Yolu', 300, 980], ['Balık Pazarı', 270, 744], ['Ağ Avlusu', 60, 640], ['Kısa İskele', 560, 1010], ['Çatal İskele', 530, 650],
      ['Kuzey Sokağı', 270, 400], ['Sazlık', 150, 80], ['Gizli Koy', 550, 382], ['Kum Adası', 766, 204], ['Deniz Feneri', 1160, 258],
      ['Tekne Mahallesi', 1040, 420], ['Tersane', 1230, 470], ['Batık Gemi', 820, 700], ['Kırık Rıhtım', 1230, 730], ['Kaptan Adası', 1240, 1066],
    ],
    // Kara parçaları; gerisi denizdir
    karalar: [
      [[-90, -90], [440, -90], [448, 30], [438, 130], [412, 220], [424, 310], [404, 400], [412, 520], [426, 640], [410, 760], [420, 880], [446, 980], [424, 1080], [440, 1230], [-90, 1230]],
      [[680, 196], [700, 134], [760, 108], [826, 130], [856, 196], [838, 262], [776, 296], [706, 268]],
      [[1040, 190], [1062, 104], [1130, 56], [1210, 62], [1274, 120], [1284, 206], [1230, 282], [1150, 306], [1072, 270]],
      [[1130, 1000], [1156, 920], [1230, 886], [1310, 918], [1350, 990], [1326, 1072], [1250, 1116], [1166, 1084]],
    ],
    halkalar: [{ yer: [270, 640, 104], en: 54 }, { yer: [1160, 180, 78], en: 52 }, { yer: [1240, 1000, 68], en: 50 }],
    meydanlar: [[300, 980, 44], [70, 992, 32], [270, 744, 34], [372, 76, 42], [766, 204, 64], [856, 978, 44], [670, 884, 36], [650, 786, 36],
      [560, 388, 44], [720, 566, 32], [1342, 100, 36], [1036, 420, 34], [990, 578, 34], [836, 432, 34], [1230, 470, 36], [1376, 384, 38], [1362, 588, 36],
      [808, 706, 36], [900, 880, 38], [1036, 760, 36], [1384, 778, 42], [1072, 574, 36], [1232, 744, 38], [1240, 1072, 36], [1386, 1000, 44], [820, 62, 32], [602, 422, 38], [1380, 1052, 38], [712, 356, 30]],
    yollar: [
      // Sahil Yolu
      { en: 48, nokta: [[300, 980], [210, 1015], [120, 1006], [70, 992]] },
      { en: 46, nokta: [[300, 980], [262, 900], [170, 865], [90, 890], [70, 992]] },
      { en: 48, nokta: [[300, 980], [370, 1002], [430, 980], [500, 1000], [560, 1010], [620, 1020]] },
      { en: 46, nokta: [[262, 900], [276, 830], [270, 744]] },
      { en: 44, nokta: [[60, 750], [66, 815], [90, 890]] },
      // Balık Pazarı'ndan çıkan yollar
      { en: 44, nokta: [[166, 640], [112, 640], [70, 640]] },
      { en: 46, nokta: [[374, 640], [450, 640], [520, 640]] },
      { en: 46, nokta: [[270, 536], [282, 470], [270, 400]] },
      // Çatal İskele
      { en: 48, nokta: [[560, 548], [556, 600], [520, 640], [540, 704]] },
      { en: 48, nokta: [[668, 540], [720, 566], [742, 624]] },
      { en: 48, nokta: [[596, 780], [650, 786], [684, 716]] },
      // Kısa İskele
      { en: 48, nokta: [[730, 1000], [790, 1010], [856, 990], [930, 990]] },
      { en: 48, nokta: [[600, 900], [670, 884], [744, 896]] },
      // Kuzey Sokağı
      { en: 46, nokta: [[270, 400], [180, 392], [90, 360], [66, 290], [130, 235], [230, 242], [320, 232], [384, 290], [360, 372], [270, 400]] },
      { en: 46, nokta: [[384, 290], [440, 270], [494, 262]] },
      { en: 44, nokta: [[360, 360], [430, 366], [500, 378], [560, 392], [606, 420]] },
      { en: 44, nokta: [[130, 235], [128, 176], [130, 120]] },
      // Sazlık'tan Kum Adası'na
      { en: 46, nokta: [[262, 82], [340, 76], [420, 84], [500, 90], [572, 108], [622, 126], [640, 184]] },
      { en: 48, nokta: [[740, 70], [820, 60], [892, 84], [930, 130], [930, 192]] },
      { en: 48, nokta: [[766, 336], [708, 356], [690, 420]] },
      { en: 46, nokta: [[690, 420], [688, 480], [668, 540]] },
      { en: 46, nokta: [[930, 192], [992, 196], [1080, 190]] },
      // Deniz Feneri
      { en: 48, nokta: [[1342, 100], [1356, 170], [1336, 250]] },
      { en: 46, nokta: [[1116, 246], [1092, 322], [1062, 372]] },
      // Tekne Mahallesi
      { en: 48, nokta: [[1062, 372], [1036, 420], [968, 432]] },
      { en: 48, nokta: [[862, 382], [836, 432], [850, 492]] },
      { en: 48, nokta: [[918, 562], [990, 578], [1070, 562]] },
      { en: 46, nokta: [[1070, 562], [1132, 542], [1196, 528]] },
      { en: 46, nokta: [[918, 562], [902, 622], [886, 684]] },
      // Tersane
      { en: 48, nokta: [[1196, 528], [1230, 470], [1222, 402]] },
      { en: 48, nokta: [[1296, 362], [1376, 384], [1392, 444]] },
      { en: 48, nokta: [[1290, 604], [1362, 588], [1392, 532]] },
      { en: 46, nokta: [[1362, 588], [1352, 652], [1342, 712]] },
      // Batık Gemi
      { en: 48, nokta: [[886, 684], [808, 706], [788, 766]] },
      { en: 48, nokta: [[984, 720], [1036, 760], [1040, 820]] },
      { en: 48, nokta: [[826, 864], [900, 880], [972, 872]] },
      { en: 44, nokta: [[790, 750], [738, 746], [684, 716]] },
      { en: 44, nokta: [[1030, 748], [1100, 745], [1164, 742]] },
      // Kırık Rıhtım
      { en: 48, nokta: [[1342, 712], [1378, 770], [1370, 842]] },
      { en: 48, nokta: [[1164, 742], [1232, 744], [1260, 796]] },
      { en: 46, nokta: [[1260, 796], [1250, 858], [1240, 930]] },
      // Kaptan Adası ve dönüş iskelesi
      { en: 46, nokta: [[1172, 1000], [1080, 1010], [1000, 1000], [930, 990]] },
      { en: 48, nokta: [[1392, 946], [1386, 1000], [1380, 1056]] },
    ],
    // Sular çekilince yürünen alçak iskeleler
    alcaklar: [
      { en: 42, nokta: [[620, 1020], [730, 1000]] },
      { en: 42, nokta: [[560, 556], [668, 540]] },
      { en: 46, nokta: [[640, 184], [704, 204]] },
      { en: 42, nokta: [[826, 220], [930, 192]] },
      { en: 42, nokta: [[1230, 236], [1336, 250]] },
      { en: 42, nokta: [[1036, 420], [1066, 562]] },
      { en: 42, nokta: [[850, 492], [918, 562]] },
      { en: 42, nokta: [[1222, 402], [1296, 362]] },
      { en: 42, nokta: [[1392, 444], [1392, 532]] },
      { en: 42, nokta: [[788, 766], [826, 864]] },
      { en: 42, nokta: [[1232, 744], [1342, 712]] },
      { en: 42, nokta: [[1306, 1000], [1386, 1000]] },
    ],
    // Sular yükselince iki iskeleyi birleştiren tekneler
    tekneler: [
      [[560, 1010], [604, 900]], [[540, 704], [596, 780]], [[742, 624], [684, 716]], [[768, 146], [776, 66]], [[766, 262], [764, 336]],
      [[1236, 160], [1356, 166]], [[968, 432], [840, 432]], [[1196, 528], [1290, 604]], [[886, 684], [984, 720]], [[1040, 820], [972, 872]], [[1260, 796], [1378, 780]],
    ],
    kampanalar: [[1076, 598], [1258, 484], [1406, 784]],
    tarlalar: [
      [[26, 528], [84, 520], [92, 640], [88, 754], [34, 764]],
      [[44, 36], [262, 28], [282, 132], [64, 146]],
    ],
    dosemeler: [[270, 640, 134], [300, 980, 52], [1160, 180, 108]],
    gecitler: [
      ['barikat', 275, 816], // Sahil Yolu > Balık Pazarı
      ['barikat', 116, 640], // Balık Pazarı > Ağ Avlusu
      ['barikat', 456, 987], // Sahil Yolu > Kısa İskele
      ['mangal', 444, 640, 'ag'], // Balık Pazarı > Çatal İskele
      ['kilit', 281, 468], // Balık Pazarı > Kuzey Sokağı
      ['mangal', 128, 178, 'sokak'], // Kuzey Sokağı > Sazlık
      ['catlak', 436, 367], // Kuzey Sokağı > Gizli Koy
      ['kilit', 474, 87], // Sazlık > Kum Adası
      ['mangal', 990, 196, 'kum'], // Kum Adası > Deniz Feneri
      ['kilit', 1092, 322], // Deniz Feneri > Tekne Mahallesi
      ['barikat', 1134, 541], // Tekne Mahallesi > Tersane
      ['mangal', 902, 622, 'tekne'], // Tekne Mahallesi > Batık Gemi
      ['kilit', 1352, 652], // Tersane > Kırık Rıhtım
      ['mangal', 1251, 856, 'kaptan'], // Kırık Rıhtım > Kaptan Adası
      ['surgu', 67, 818, 'Ağ Avlusu'], ['surgu', 688, 478, 'Kum Adası'], ['surgu', 736, 745, 'Batık Gemi'],
      ['surgu', 1100, 745, 'Kırık Rıhtım'], ['surgu', 1040, 1006, 'Kaptan Adası'],
    ],
    mangallar: [
      ['ag', 366, 562], ['ag', 40, 552], ['ag', 78, 700],
      ['sokak', 54, 312], ['sokak', 600, 262, 'Kuzey Sokağı'],
      ['kum', 806, 236], ['kum', 872, 296], ['kum', 664, 56],
      ['tekne', 824, 404], ['tekne', 944, 497],
      ['kaptan', 912, 786], ['kaptan', 1160, 834], ['kaptan', 1386, 842],
    ],
    hazineler: [
      ['kucukAnahtar', 858, 956], ['samandira', 650, 792], ['bomba', 670, 878], ['menzil', 36, 636],
      ['kucukAnahtar', 372, 72, 'temizle'], ['can', 558, 360], ['bomba', 624, 442],
      ['kucukAnahtar', 1160, 268, 'temizle'], ['can', 1344, 86], ['can', 820, 48], ['kucukAnahtar', 1376, 378, 'temizle'],
      ['can', 900, 890], ['kalkan', 1380, 1074],
    ],
    kirilanlar: [
      // Sahil Yolu
      ['fici', 236, 1018, 'menzil'], ['kasa', 160, 1022], ['ag', 188, 882], ['kasa', 120, 866, 'hiz'], ['kasa', 384, 1016], ['fici', 398, 978],
      // Balık Pazarı
      ['kasa', 190, 556], ['kasa', 204, 538, 'bomba'], ['fici', 350, 720], ['ag', 164, 590], ['kasa', 336, 548], ['fici', 180, 722, 'kalkan'], ['kasa', 380, 612], ['kasa', 250, 762],
      // Ağ Avlusu
      ['ag', 78, 590], ['ag', 40, 690, 'hiz'], ['fici', 74, 742],
      // Kısa İskele
      ['fici', 506, 984], ['kasa', 586, 1030], ['kasa', 744, 1016, 'menzil'], ['fici', 636, 878], ['kasa', 726, 878],
      // Çatal İskele
      ['kasa', 546, 612], ['fici', 526, 672], ['kasa', 734, 548, 'hiz'], ['fici', 696, 540], ['kasa', 616, 794], ['kasa', 672, 764],
      // Kuzey Sokağı
      ['kasa', 96, 376], ['fici', 76, 262, 'bomba'], ['ag', 180, 228], ['kasa', 280, 252], ['kasa', 336, 226, 'can'], ['fici', 396, 316], ['ag', 226, 408], ['kasa', 474, 276],
      // Sazlık
      ['ag', 112, 66], ['ag', 236, 108, 'menzil'], ['kasa', 344, 52], ['fici', 400, 102], ['ag', 176, 118],
      // Gizli Koy
      ['kasa', 536, 404], ['kasa', 540, 370],
      // Kum Adası
      ['fici', 596, 126], ['kasa', 726, 168], ['kasa', 812, 178, 'kalkan'], ['ag', 744, 250], ['kasa', 860, 60], ['fici', 922, 116, 'bomba'], ['kasa', 700, 384], ['kasa', 914, 160],
      // Deniz Feneri
      ['kasa', 1092, 136], ['fici', 1106, 120], ['ag', 1222, 124, 'hiz'], ['kasa', 1234, 210], ['kasa', 1100, 238], ['fici', 1366, 190], ['kasa', 1330, 128, 'menzil'],
      // Tekne Mahallesi
      ['kasa', 1068, 392], ['fici', 1004, 442, 'can'], ['kasa', 850, 456], ['fici', 868, 396], ['kasa', 946, 580], ['kasa', 1016, 592, 'kalkan'],
      // Tersane
      ['kasa', 1214, 444], ['fici', 1236, 424, 'menzil'], ['ag', 1334, 364], ['kasa', 1406, 424], ['kasa', 1322, 612], ['fici', 1388, 566, 'bomba'],
      // Batık Gemi
      ['kasa', 846, 682], ['fici', 780, 730, 'can'], ['kasa', 1010, 726], ['kasa', 1054, 796], ['ag', 852, 884], ['kasa', 936, 866, 'hiz'],
      // Kırık Rıhtım
      ['fici', 1366, 734], ['kasa', 1354, 830, 'can'], ['kasa', 1200, 730], ['ag', 1240, 716], ['fici', 1270, 770, 'kalkan'],
      // Kaptan Adası
      ['kasa', 1190, 948], ['fici', 1292, 950, 'can'], ['kasa', 1178, 1030], ['ag', 1284, 1064], ['kasa', 1400, 966],
    ],
    dusmanlar: [
      ['gezgin', 170, 868], ['gezgin', 90, 930],
      ['gezgin', 270, 536], ['gezgin', 170, 660], ['kacan', 366, 680],
      ['gezgin', 60, 600], ['gezgin', 66, 690], ['gezgin', 50, 540],
      ['gezgin', 560, 1006], ['gezgin', 800, 1008], ['gezgin', 700, 890],
      ['kovalayan', 556, 590], ['gezgin', 730, 590], ['gezgin', 620, 780], ['gezgin', 690, 556, 'migfer'],
      ['kovalayan', 180, 392], ['gezgin', 230, 242], ['gezgin', 360, 340, 'migfer'], ['kacan', 440, 270],
      ['kovalayan', 160, 100], ['gezgin', 230, 70, 'migfer'], ['gezgin', 100, 60], ['kovalayan', 340, 90, 'migfer'],
      ['kovalayan', 760, 230, 'migfer'], ['kovalayan', 790, 190], ['gezgin', 880, 80, 'migfer'], ['kacan', 720, 350], ['kovalayan', 620, 130], ['kovalayan', 930, 150],
      ['kovalayan', 1230, 150, 'migfer'], ['kovalayan', 1200, 246], ['gezgin', 1160, 104, 'migfer'], ['kovalayan', 1352, 160], ['kacan', 1090, 210],
      ['kovalayan', 1030, 430, 'migfer'], ['kovalayan', 840, 450, 'migfer'], ['gezgin', 1000, 570, 'migfer'], ['kovalayan', 1050, 570, 'migfer'], ['kovalayan', 990, 432, 'migfer'], ['kovalayan', 850, 410],
      ['kovalayan', 1230, 460, 'migfer'], ['kovalayan', 1226, 420, 'migfer'], ['kovalayan', 1370, 400, 'migfer'], ['kovalayan', 1350, 596, 'migfer'], ['kovalayan', 1384, 550, 'migfer'], ['kacan', 1310, 366, 'migfer'],
      ['kovalayan', 820, 706, 'migfer'], ['kovalayan', 1036, 776, 'migfer'], ['kovalayan', 1016, 750, 'migfer'], ['kovalayan', 890, 868, 'migfer'], ['gezgin', 958, 878, 'migfer'], ['kovalayan', 850, 696, 'migfer'], ['kovalayan', 910, 880],
      ['kovalayan', 1376, 760, 'migfer'], ['kovalayan', 1380, 820, 'migfer'], ['kovalayan', 1230, 756, 'migfer'], ['kovalayan', 1210, 744, 'migfer'], ['kacan', 1184, 744, 'migfer'], ['kovalayan', 1350, 730, 'migfer'],
      ['kovalayan', 1240, 934, 'migfer'], ['kovalayan', 1174, 990, 'migfer'], ['kovalayan', 1210, 1060, 'migfer'], ['kovalayan', 1384, 990, 'migfer'], ['kacan', 1280, 1054, 'migfer'],
    ],
    yuvalar: [[276, 250], [748, 560], [240, 48], [792, 160], [948, 172], [1338, 266], [1366, 116], [1014, 402], [860, 440], [1398, 392], [1384, 604], [790, 694], [1058, 772], [916, 896], [1218, 768], [1396, 742], [1176, 960], [1414, 1000]],
    enCokDusman: 4,
    baskin: 7,
    evler: [
      [0, 180, 938, 0.06], [2, 252, 626, 0], [1, 30, 940, 0.1], [2, 360, 910, -0.1], [0, 190, 800, 0.08], [1, 350, 820, -0.1],
      [1, 128, 740, 0.1], [0, 120, 500, -0.08], [2, 190, 478, 0.06], [0, 360, 466, -0.06], [1, -10, 640, 0.2], [2, -14, 800, 0.2], [0, -20, 480, 0.15],
      [1, 160, 310, 0.05], [2, 250, 314, -0.06], [0, 318, 306, 0.08], [2, 10, 250, 0.15], [1, 0, 380, 0.2], [0, 200, 184, 0.05], [2, 290, 176, -0.08], [1, 370, 170, 0.1],
      [0, 330, 4, 0.05], [2, 180, -14, 0.05], [1, 20, 0, 0.1], [0, 300, 1050, 0.05], [1, 150, 1070, -0.05], [2, 390, 1070, 0.06],
    ],
    agaclar: [
      [330, 660, 0.6], [212, 640, 0.6], [270, 684, 0.55], [220, 780, 0.7], [330, 770, 0.7], [120, 930, 0.7], [230, 960, 0.6], [330, 870, 0.7], [30, 860, 0.8], [410, 930, 0.6],
      [130, 560, 0.7], [140, 460, 0.8], [350, 520, 0.6], [230, 440, 0.6], [330, 430, 0.7], [110, 300, 0.6], [200, 350, 0.6], [310, 346, 0.6], [10, 200, 0.9], [80, 176, 0.7], [190, 150, 0.6],
      [340, 140, 0.7], [410, 180, 0.7], [10, 90, 0.9], [300, 20, 0.7], [410, 20, 0.7], [20, 1060, 0.9], [80, 1060, 0.8], [220, 1080, 0.9], [350, 1100, 0.8],
      [700, 270, 0.6], [840, 170, 0.55], [1060, 100, 0.6], [1262, 250, 0.7], [1210, 990, 0.55], [1266, 1010, 0.6], [1150, 1080, 0.6], [1330, 930, 0.6],
    ],
    // Oyunu etkilemeyen büyük süsler: [ad, x, y, dönüş?, boy?]
    susler: [
      ['denizFeneri', 1160, 180], ['batik', 916, 776, 0.5], ['tezgah', 306, 668, 0.3], ['tezgah', 240, 690, -0.3], ['bayrak', 1240, 990],
      ['kayik', 520, 860, 0.6], ['kayik', 650, 650, -0.8], ['kayik', 616, 488, 0.2], ['kayik', 800, 610, 1.1], ['kayik', 1306, 474, 0.3], ['kayik', 1130, 640, -0.4], ['kayik', 1130, 880, 0.9], ['kayik', 520, 180, 0.4], ['kayik', 1010, 100, -0.6], ['kayik', 690, 950, 0.2],
      ['samandira', 840, 340], ['samandira', 1020, 290], ['samandira', 744, 812], ['samandira', 1300, 660], ['samandira', 500, 780], ['samandira', 640, 330], ['samandira', 1080, 930], ['samandira', 1420, 300],
    ],
  },
  {
    no: 3,
    ad: 'Maden Köyü',
    hazir: true,
    ipucu: 'Vagonların önünde durma, ezerler! Ama yanlarında bomba bırakırsan onu taşırlar.',
    sonuc: 'Defterin en kabarık sayfası da söz verdi. Sırada Mantar Köyü var, orada gece hiç bitmiyor.',
    tema: 'maden',
    en: 1500,
    boy: 1200,
    esyalar: ['cizme', 'kayaKiran'],
    baslangic: [750, 1080],
    anahtar: [770, 200],
    kapi: [880, 1136],
    boss: { ad: 'Kazanbaş', model: 'kazanbas', can: 3, alan: [770, 200, 150] },
    mahalleler: [
      ['Maden Girişi', 750, 1080], ['İşçi Mahallesi', 420, 1156], ['Kömürlük', 140, 1060], ['Vagon Durağı', 1080, 1010], ['Batı Ocağı', 270, 790],
      ['Kazma Avlusu', 520, 610], ['Köprübaşı', 768, 745], ['Gizli Damar', 44, 640], ['Fünyehane', 1400, 1070], ['Elek Evi', 990, 690],
      ['Doğu Ocağı', 1370, 786], ['Kristal Mağara', 190, 230], ['Vinç Avlusu', 490, 215], ['Körük Yolu', 1340, 350], ['Baca Sokağı', 1060, 330], ['Dökümhane', 770, 300],
    ],
    // Üç teras; arası uçurumdur. Uçurumun üstünden geçen yollar tahta köprü olur
    ucurum: true,
    karalar: [
      [[-90, 960], [120, 948], [330, 962], [520, 950], [700, 964], [880, 950], [1060, 962], [1240, 948], [1420, 960], [1590, 950], [1590, 1290], [-90, 1290]],
      [[-90, 520], [120, 508], [330, 520], [520, 506], [610, 545], [624, 700], [600, 846], [480, 868], [250, 856], [60, 870], [-90, 860]],
      [[690, 604], [768, 584], [846, 604], [872, 695], [844, 788], [768, 810], [690, 786], [662, 695]],
      [[930, 545], [1060, 512], [1240, 522], [1420, 508], [1590, 520], [1590, 860], [1400, 872], [1200, 858], [1020, 868], [928, 826], [908, 690]],
      [[-90, -90], [540, -90], [548, 60], [530, 200], [546, 330], [500, 410], [330, 424], [120, 408], [-90, 420]],
      [[620, 70], [770, 14], [920, 70], [954, 200], [920, 340], [770, 390], [620, 340], [586, 200]],
      [[1010, -90], [1590, -90], [1590, 420], [1380, 408], [1180, 422], [1024, 400], [1000, 280], [1012, 100]],
    ],
    halkalar: [{ yer: [420, 1076, 80], en: 54 }, { yer: [270, 690, 100], en: 54 }, { yer: [768, 695, 54], en: 54 }, { yer: [1370, 690, 96], en: 54 }],
    meydanlar: [[750, 1080, 46], [880, 1130, 30], [130, 1062, 44], [1060, 1064, 46], [1400, 1072, 50], [44, 640, 44], [990, 690, 40], [190, 236, 46], [474, 214, 42], [496, 70, 36], [446, 366, 36],
      [1440, 200, 38], [1340, 350, 38], [1060, 330, 40], [1060, 106, 36], [770, 200, 150], [1450, 1140, 32], [80, 1150, 30]],
    yollar: [
      // Maden Girişi
      { en: 48, nokta: [[750, 1080], [820, 1106], [880, 1130]] },
      { en: 46, nokta: [[750, 1080], [692, 1026], [772, 1000], [850, 1030], [820, 1106]] },
      { en: 46, nokta: [[750, 1080], [670, 1086], [590, 1078], [500, 1076]] },
      { en: 46, nokta: [[850, 1030], [905, 1046], [960, 1056], [1050, 1060]] },
      // Kömürlük
      { en: 44, nokta: [[340, 1076], [270, 1074], [200, 1066], [130, 1062]] },
      { en: 44, nokta: [[130, 1062], [90, 1004], [36, 1056], [80, 1150], [160, 1140], [130, 1062]] },
      // Vagon Durağı
      { en: 48, nokta: [[1050, 1060], [1090, 1006], [1170, 1000], [1228, 1050], [1196, 1120], [1120, 1142], [1056, 1110], [1050, 1060]] },
      { en: 44, nokta: [[1228, 1050], [1296, 1058], [1360, 1062], [1400, 1072]] },
      // Fünyehane
      { en: 46, nokta: [[1400, 1072], [1454, 1050], [1470, 1100], [1450, 1140], [1380, 1150], [1364, 1090]] },
      // İşçi Mahallesi > Batı Ocağı köprüsü
      { en: 46, nokta: [[420, 1000], [412, 920], [398, 850], [350, 780]] },
      // Batı Ocağı > Gizli Damar
      { en: 44, nokta: [[176, 690], [112, 672], [44, 640]] },
      { en: 42, nokta: [[44, 640], [40, 720], [70, 780]] },
      // Kazma Avlusu
      { en: 46, nokta: [[370, 690], [420, 692], [476, 690]] },
      { en: 46, nokta: [[476, 690], [510, 612], [572, 632], [580, 740], [530, 806], [470, 770], [476, 690]] },
      { en: 44, nokta: [[580, 690], [640, 692], [716, 695]] },
      // Köprübaşı > Elek Evi
      { en: 44, nokta: [[820, 695], [890, 692], [990, 690]] },
      { en: 46, nokta: [[990, 690], [1006, 606], [1090, 576], [1156, 636], [1150, 744], [1080, 804], [1000, 780], [990, 690]] },
      { en: 46, nokta: [[1150, 690], [1210, 692], [1274, 690]] },
      { en: 44, nokta: [[1400, 1040], [1404, 910], [1390, 786]] },
      // Batı Ocağı > Kristal Mağara
      { en: 46, nokta: [[270, 590], [262, 470], [250, 400], [240, 346]] },
      { en: 46, nokta: [[240, 346], [130, 330], [76, 230], [140, 126], [250, 106], [322, 190], [304, 290], [240, 346]] },
      { en: 44, nokta: [[76, 230], [190, 236], [322, 190]] },
      // Vinç Avlusu
      { en: 44, nokta: [[322, 200], [388, 210], [474, 214]] },
      { en: 46, nokta: [[474, 214], [452, 130], [496, 70]] },
      { en: 46, nokta: [[474, 214], [492, 300], [446, 366], [390, 330]] },
      { en: 44, nokta: [[490, 214], [560, 208], [640, 206]] },
      // Doğu Ocağı > Körük Yolu
      { en: 46, nokta: [[1370, 594], [1366, 470], [1350, 400], [1340, 350]] },
      { en: 46, nokta: [[1340, 350], [1424, 300], [1440, 200], [1370, 116], [1284, 150], [1276, 260], [1340, 350]] },
      // Baca Sokağı
      { en: 44, nokta: [[1280, 210], [1204, 212], [1130, 214]] },
      { en: 46, nokta: [[1130, 214], [1120, 120], [1060, 106], [1046, 214], [1060, 330], [1124, 320], [1130, 214]] },
      { en: 44, nokta: [[1046, 214], [980, 208], [900, 204]] },
      // Köprübaşı'ndan inen kısayol
      { en: 44, nokta: [[768, 750], [764, 876], [762, 1010]] },
    ],
    // Kapalı raylar. hiz: saniyede adım, vagon: üstündeki vagon sayısı
    raylar: [
      { hiz: 3.1, vagon: 1, nokta: [[1010, 1096], [1090, 1086], [1176, 1062], [1268, 990], [1236, 918], [1120, 900], [1010, 912], [968, 1000]] },
      { hiz: 3.3, vagon: 2, nokta: [[320, 584], [420, 622], [540, 664], [636, 628], [662, 560], [676, 498], [714, 472], [750, 500], [758, 570], [776, 648], [806, 740], [700, 836], [560, 826], [430, 790], [320, 752], [214, 700], [220, 600]] },
      { hiz: 3.5, vagon: 2, nokta: [[1030, 640], [1110, 650], [1204, 632], [1300, 640], [1400, 696], [1436, 776], [1360, 838], [1240, 838], [1120, 800], [1026, 750], [990, 690]] },
      { hiz: 3.6, vagon: 2, nokta: [[110, 180], [230, 176], [350, 142], [470, 160], [566, 110], [520, 10], [370, 20], [220, 46], [100, 90]] },
      { hiz: 3.8, vagon: 2, nokta: [[1050, 160], [1180, 146], [1300, 186], [1410, 250], [1494, 180], [1480, 60], [1340, 24], [1180, 24], [1060, 60]] },
      { hiz: 3.5, vagon: 1, nokta: [[866, 200], [838, 268], [770, 296], [702, 268], [674, 200], [702, 132], [770, 104], [838, 132]] },
    ],
    dosemeler: [[750, 1080, 56], [420, 1076, 110], [770, 200, 156], [768, 695, 80]],
    gecitler: [
      ['barikat', 590, 1078], // Maden Girişi > İşçi Mahallesi
      ['barikat', 916, 1048], // Maden Girişi > Vagon Durağı
      ['mangal', 268, 1074, 'komur'], // İşçi Mahallesi > Kömürlük
      ['kilit', 410, 908], // İşçi Mahallesi > Batı Ocağı
      ['mangal', 1300, 1058, 'durak'], // Vagon Durağı > Fünyehane
      ['barikat', 420, 692], // Batı Ocağı > Kazma Avlusu
      ['catlak', 112, 672], // Batı Ocağı > Gizli Damar
      ['mangal', 642, 692, 'kazma'], // Kazma Avlusu > Köprübaşı
      ['kilit', 888, 692], // Köprübaşı > Elek Evi
      ['barikat', 1212, 692], // Elek Evi > Doğu Ocağı
      ['mangal', 262, 468, 'ocak'], // Batı Ocağı > Kristal Mağara
      ['kilit', 388, 210], // Kristal Mağara > Vinç Avlusu
      ['kilit', 1366, 468], // Doğu Ocağı > Körük Yolu
      ['mangal', 1204, 212, 'koruk'], // Körük Yolu > Baca Sokağı
      ['kilit', 980, 208], // Baca Sokağı > Dökümhane
      ['surgu', 1404, 908, 'Doğu Ocağı'], ['surgu', 566, 208, 'Dökümhane'], ['surgu', 764, 878, 'Köprübaşı'],
    ],
    mangallar: [
      ['komur', 336, 1132], ['komur', 494, 1010],
      ['durak', 1130, 1160], ['durak', 1158, 872, 'Vagon Durağı', 'vagon'],
      ['kazma', 592, 764], ['kazma', 723, 446, 'Kazma Avlusu', 'vagon'],
      ['ocak', 176, 612], ['ocak', 1010, 874, 'Vagon Durağı', 'funye'],
      ['koruk', 1424, 330], ['koruk', 1240, 48, 'Körük Yolu', 'funye'],
    ],
    hazineler: [
      ['kucukAnahtar', 78, 1172, 'temizle'], ['menzil', 420, 1172], ['bomba', 1060, 1130],
      ['kucukAnahtar', 530, 786, 'temizle'], ['can', 54, 604], ['bomba', 78, 768],
      ['funye', 1468, 1156, 'temizle'], ['can', 816, 644], ['hiz', 1080, 590],
      ['kucukAnahtar', 1470, 738, 'temizle'], ['kucukAnahtar', 190, 274, 'temizle'], ['can', 78, 298],
      ['kucukAnahtar', 510, 46, 'temizle'], ['can', 394, 316], ['menzil', 1384, 104], ['can', 1048, 360], ['kalkan', 1084, 82],
    ],
    kirilanlar: [
      // Maden Girişi
      ['sandik', 692, 1050, 'menzil'], ['moloz', 790, 1112], ['sandik', 800, 992], ['cevher', 716, 1006],
      // İşçi Mahallesi
      ['sandik', 352, 1034], ['cevher', 488, 1130, 'hiz'], ['sandik', 460, 996], ['moloz', 342, 1100], ['sandik', 380, 1164, 'bomba'],
      // Kömürlük
      ['cevher', 60, 1030], ['moloz', 46, 1100, 'kalkan'], ['cevher', 170, 1100],
      // Vagon Durağı
      ['sandik', 1120, 992, 'menzil'], ['moloz', 1190, 1140], ['cevher', 1202, 1008], ['sandik', 1082, 1152],
      // Batı Ocağı
      ['cevher', 180, 740, 'hiz'], ['moloz', 372, 730], ['sandik', 330, 800], ['cevher', 170, 640], ['sandik', 246, 802, 'can'], ['moloz', 384, 646],
      // Gizli Damar
      ['cevher', 70, 664], ['cevher', 30, 690],
      // Kazma Avlusu
      ['moloz', 488, 726], ['sandik', 556, 610, 'bomba'], ['cevher', 562, 786], ['sandik', 484, 614],
      // Köprübaşı
      ['sandik', 720, 726, 'kalkan'], ['cevher', 832, 672],
      // Fünyehane
      ['moloz', 1390, 1104], ['sandik', 1428, 1036, 'menzil'], ['cevher', 1380, 1040], ['sandik', 1484, 1120],
      // Elek Evi
      ['moloz', 1126, 596], ['sandik', 1166, 730], ['cevher', 1070, 822, 'can'], ['sandik', 1012, 806], ['cevher', 962, 666],
      // Doğu Ocağı
      ['sandik', 1290, 750, 'bomba'], ['moloz', 1310, 600], ['cevher', 1456, 640], ['sandik', 1420, 598, 'kalkan'], ['moloz', 1332, 790],
      // Kristal Mağara
      ['cevher', 86, 266, 'can'], ['cevher', 118, 304], ['moloz', 170, 350], ['cevher', 290, 270], ['sandik', 266, 220, 'hiz'], ['cevher', 168, 104],
      // Vinç Avlusu
      ['sandik', 456, 100, 'kalkan'], ['moloz', 474, 320], ['cevher', 430, 220], ['sandik', 420, 368, 'menzil'],
      // Körük Yolu
      ['moloz', 1388, 306], ['sandik', 1434, 148, 'can'], ['cevher', 1310, 120], ['moloz', 1290, 290], ['sandik', 1330, 384],
      // Baca Sokağı
      ['sandik', 1130, 260, 'kalkan'], ['moloz', 1034, 270], ['cevher', 1128, 110], ['sandik', 1098, 340, 'can'],
      // Dökümhane
      ['cevher', 660, 104, 'can'], ['moloz', 880, 296], ['cevher', 658, 296, 'kalkan'], ['moloz', 880, 104],
    ],
    dusmanlar: [
      ['gezgin', 430, 1000], ['gezgin', 340, 1060], ['kacan', 480, 1160], ['gezgin', 390, 1150],
      ['gezgin', 90, 1010], ['gezgin', 50, 1070], ['kovalayan', 150, 1130],
      ['gezgin', 1090, 1010], ['gezgin', 1190, 1110], ['kovalayan', 1220, 1050], ['kacan', 1110, 1140],
      ['kovalayan', 190, 760], ['gezgin', 270, 590, 'migfer'], ['gezgin', 350, 640], ['kovalayan', 270, 790, 'migfer'], ['gezgin', 180, 680],
      ['kovalayan', 520, 610, 'migfer'], ['gezgin', 580, 710, 'migfer'], ['kovalayan', 480, 760], ['kacan', 540, 640],
      ['kovalayan', 768, 640, 'migfer'], ['gezgin', 820, 700, 'migfer'], ['kovalayan', 740, 740], ['gezgin', 730, 660],
      ['kovalayan', 44, 660, 'migfer'], ['kovalayan', 56, 740],
      ['kovalayan', 1450, 1060, 'migfer'], ['kovalayan', 1470, 1100], ['gezgin', 1400, 1150, 'migfer'], ['kacan', 1370, 1110, 'migfer'],
      ['kovalayan', 1000, 620, 'migfer'], ['kovalayan', 1090, 576, 'migfer'], ['gezgin', 1156, 650, 'migfer'], ['kovalayan', 1090, 800, 'migfer'], ['kovalayan', 1006, 770],
      ['kovalayan', 1280, 690, 'migfer'], ['kovalayan', 1370, 600, 'migfer'], ['kovalayan', 1460, 690, 'migfer'], ['kacan', 1400, 780, 'migfer'], ['kovalayan', 1360, 786, 'migfer'],
      ['kovalayan', 80, 220, 'migfer'], ['kovalayan', 200, 110, 'migfer'], ['kovalayan', 190, 210, 'migfer'], ['gezgin', 310, 180, 'migfer'], ['kovalayan', 240, 340, 'migfer'], ['kovalayan', 130, 330],
      ['kovalayan', 480, 200, 'migfer'], ['kovalayan', 494, 90, 'migfer'], ['kovalayan', 446, 360, 'migfer'], ['kovalayan', 490, 280, 'migfer'], ['kacan', 460, 130, 'migfer'],
      ['kovalayan', 1340, 340, 'migfer'], ['kovalayan', 1430, 280, 'migfer'], ['kovalayan', 1430, 180, 'migfer'], ['kovalayan', 1360, 120, 'migfer'], ['kovalayan', 1280, 180, 'migfer'], ['kacan', 1280, 250, 'migfer'],
      ['kovalayan', 1130, 200, 'migfer'], ['kovalayan', 1060, 120, 'migfer'], ['kovalayan', 1046, 230, 'migfer'], ['kovalayan', 1070, 320, 'migfer'], ['kovalayan', 1120, 300, 'migfer'], ['kacan', 1100, 116, 'migfer'],
      ['kovalayan', 700, 300, 'migfer'], ['kovalayan', 850, 100, 'migfer'],
    ],
    yuvalar: [[196, 788], [448, 758], [768, 724], [20, 610], [1486, 1070], [1116, 758], [958, 712], [1304, 718], [66, 180], [240, 84], [336, 262], [510, 312], [504, 188], [1458, 270], [1292, 230], [1408, 212], [1140, 330], [1026, 186], [640, 270], [904, 140]],
    enCokDusman: 5,
    baskin: 10,
    evler: [
      [3, 420, 1076, 0.05], [4, 560, 1170, -0.06], [3, 250, 1000, 0.1], [4, 620, 1000, -0.1], [3, 640, 1160, 0.06], [4, 236, 1156, 0.06], [3, 960, 1150, -0.05], [3, 1290, 1150, 0.08],
      [4, 290, 676, 0.04], [3, 130, 560, 0.08], [4, 130, 830, -0.08], [3, 526, 720, 0.05], [4, 420, 570, 0.06], [3, 1080, 716, 0.04], [4, 1350, 740, 0.05], [3, 1230, 570, -0.05], [4, 1496, 560, 0.08], [3, 1240, 770, 0.05],
      [4, 20, 340, 0.12], [3, 20, 100, 0.14], [4, 400, 80, 0.06], [4, 370, 260, 0.05], [4, 1230, 330, -0.06], [3, 1220, 90, 0.05], [4, 1560, 320, 0.1], [3, 1088, 216, 0],
    ],
    agaclar: [],
    susler: [
      ['madenAgzi', 610, 1150, 0], ['madenAgzi', 160, 520, 0], ['vinc', 360, 410, 0.4], ['korukBaca', 1200, 390, 0.2], ['korukBaca', 700, 30, -0.2, 0.9], ['korukBaca', 850, 30, 0.2, 0.9], ['vinc', 1330, 990, -0.4],
      ['kristalObegi', 30, 200, 0.3], ['kristalObegi', 250, 270, 1, 0.8], ['kristalObegi', 40, 60, 2, 0.8], ['kristalObegi', 14, 560, 0.5], ['kristalObegi', 380, 270, 0, 0.7],
      ['komurYigini', 190, 1010], ['komurYigini', 20, 1160], ['komurYigini', 1540, 700], ['komurYigini', 940, 560, 0.5, 0.7],
    ],
  },
  mantar,
  yanardag,
];
