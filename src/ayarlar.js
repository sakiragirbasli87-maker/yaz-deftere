// Zorluk modları. Normal, aşağıdaki sayıların kendisidir; öbürleri onları bu kadar katına çıkarır.
// Her modda bomba 1 ile başlar, köyler sırayla açılır ve ilerledikçe zorlaşır.
export const MODLAR = {
  // can: baştaki can, hiz: düşman hızı, menzil: kovalayanın fark ettiği uzaklık, kalabalik: aynı anda en çok düşman, yuva: yuvanın çabukluğu,
  // boss: saldırı sıklığı, lav: lavın yükselme hızı, koruma: can kaybından sonraki dokunulmazlık, guc: sandıktan güçlendirme çıkması
  // seyrelt: üç ve daha çok düşmanlı mahallede bir düşman eksilir, migferli: baştaki her kaçıncı düşman tencerelidir (0: hiçbiri)
  kolay: { ad: 'Kolay', soz: '5 can. Düşmanlar az ve yavaş.', can: 5, hiz: 0.8, menzil: 0.7, kalabalik: 0.7, yuva: 0.65, boss: 0.78, lav: 0.65, koruma: 1.6, guc: 1.5, seyrelt: true, migferli: 0 },
  normal: { ad: 'Normal', soz: '3 can. Oyunun asıl hâli.', can: 3, hiz: 1, menzil: 1, kalabalik: 1, yuva: 1, boss: 1, lav: 1, koruma: 1, guc: 1, seyrelt: false, migferli: 0 },
  zor: { ad: 'Zor', soz: '3 can. Düşmanlar hızlı ve kalabalık.', can: 3, hiz: 1.15, menzil: 1.3, kalabalik: 1.3, yuva: 1.35, boss: 1.15, lav: 1.18, koruma: 0.8, guc: 0.8, seyrelt: false, migferli: 3 },
};

// Oynanış sayıları. Uzunluk birimi adım (yaklaşık bir karakter boyu), süre birimi saniye.
export const AYAR = {
  bolumKilidi: true, // Bir bölüm, önceki bitirilince açılır. false: hepsi açık
  denemeKoyu: 0, // Bu köy, önceki bitmeden de Bölümler'den açılabilir. 0: kapalı

  bombaSuresi: 2.5,
  alevSuresi: 0.5,
  patlamaBoyu: { ilk: 1.75, artis: 0.45 }, // Yarıçap: ilk + (menzil - 1) x artis

  kaymaHizi: 6, // Tekmelenen bomba

  oyuncuHizi: 3.1,
  oyuncuBoyu: 0.3, // Yarıçap
  hizArtisi: 0.1, // Her Hız güçlendirmesinde
  menzil: { ilk: 1, enCok: 5 },
  hiz: { ilk: 0, enCok: 4 },
  bomba: { ilk: 1, enCok: 4 },

  bayilmaSuresi: 0.9, // Can kaybından başlangıca dönene kadar
  korumaSuresi: 1.5, // Can kaybından ya da kalkan kırıldıktan sonraki dokunulmazlık (kahraman yanıp söner)

  dogusUzakligi: { dusman: 5.5, yuva: 3.5, bomba: 3.5 }, // Can kaybından sonra Kuruş bunlardan en az bu kadar adım uzakta doğar
  izKaybi: 1.5, // Kuruş dönünce kovalayanlar bu kadar süre onun izini bulamaz

  dusmanBoyu: 0.28,
  dusmanHizi: { gezgin: 1.55, kovalayan: 1.75, kacan: 1.85, enCok: 2.8, sinir: 2.95 }, // Zorluk 0 iken; enCok aşılmaz (modun katı sayılır, sınır hiçbir modda geçilmez: oyuncu hep daha hızlıdır)
  kacisHizi: 1.4, // Kaçan, tehlikedeyken bu kadar kat hızlanır
  kovalamaMenzili: 4, // Kovalayan, bu kadar yoldan uzaktaki oyuncuyu fark etmez
  temasMesafesi: 0.8, // Düşmanla gövdeler ekranda birbirine değdiği an can gider
  bossTemasi: 0.42, // Boss'un yarıçapına eklenir

  // Oyun ilerledikçe zorlaşır. Zorluk köyün girişinde (köy no - 1) x koyBasina, son mahallede en az 1 fazlasıdır.
  // Aşağıdakiler zorluğun her 1 puanında eklenir.
  zorluk: { koyBasina: 0.3, egim: 0.2, hiz: 0.4, menzil: 7, yuva: 1.8, dusman: 7, mahallede: 4 }, // egim: sonraki köylerde artış daha diktir
  migfer: { esik: 0.4, sersem: 0.9 }, // Yuvadan miğferli düşman bu zorluktan sonra çıkar; tenceresi uçan kısa süre donakalır

  saman: { koruma: 2.6, sersem: 1.4 }, // Başakların içindeki düşmanın bir canı fazladır; vurulunca sersemler ve bu kadar süre korunur
  ziplama: { bekle: 1.2, menzil: 3.2, sure: 0.55 }, // Kutuların arasında sıkışan düşman üstlerinden atlar

  gelgit: {
    sure: 20, enKisa: 15, // Sular kaç saniyede bir döner; köyün sonuna doğru kısalır
    uyari: 5, kampana: 3.2, // Dönmeden önceki uyarı; kampanayla dönerken daha kısadır
    yuzmeHizi: 4, // Şamandıralı bombanın sudaki hızı
  },

  vagon: {
    ezme: 0.66, toplama: 0.6, // Bu yakınlıktakini ezer, bombayı alır
    yanindan: 1.25, // Oyuncu bu yakınlıkta bomba bırakırsa doğrudan vagona koyar
    uyanis: 1.35, // Anahtar alınınca vagonlar bu kadar kat hızlanır
    funyeSuresi: 14, // Fünyeli bomba vagonda en çok bu kadar bekler
  },

  zipzip: { it: 0.3, hiz: 8.5, nisan: 0.55 }, // Dibine bırakılan bomba bu kadar bekleyip fırlar; seken bombanın hızı; yakılacak mangala doğru sekme payı (kosinüs)

  lav: {
    ilk: 22, bekle: 9, nefes: 3, // İlk katta, her yeni katta ve can alıp çekilince lav bu kadar bekler
    yetisme: 1.5, // Geride kalan katı yutma hızı
    kacis: 0.72, // Anahtar alınınca lavın hızı (saniyede adım)
  },
  gayzer: { ara: 5.2, uyari: 1.35, fiskirma: 0.55, boy: 0.95 }, // Bekleme, kızarma, fışkırma süresi ve yarıçapı

  boss: {
    boy: 0.78, hiz: 1.35, ofkeHizi: 0.5, // Canı azaldıkça hızlanır
    saldiriArasi: 2.6, uyari: { hucum: 1.05, dalga: 1, kor: 1.15, fitil: 1.2 }, vurusSuresi: 0.4, hucumHizi: 8.5,
    dalgaBoyu: 2.5, korBoyu: 0.85, korAdedi: 6,
    sersem: { hucum: 3.4, dalga: 2.8, vagon: 3.4, fitil: 3.8 }, vagonArasi: 7, // Sersemken bomba işler
    koruma: 0.8, yardim: 1, yenilme: 1.8,
    fitilEni: 0.42, fitilKolu: 5, tekrar: 0.85, // Fitilhan'ın çevreye açtığı fitiller: yarı eni, kol sayısı, ikinci turun uyarısı
    mumSuresi: 2.8, // Damlayan mumun yerde yanması
  },

  yuva: { ara: 15, ilk: 15, uyari: 1.2, mahallede: 4, enCok: 10, taban: 3, basina: 3, enHizli: 2.5 }, // enHizli: aralık en çok bu kadar kısalır (15 / 2.5 = 6 saniye). taban + yuva sayısı x basina: tek yuva 6, iki yuva 9 düşmanda bekler. Yeni düşman aralığı, ilk düşman, çıkmadan önceki titreme, bir mahallede en çok kaç düşman (zorlukla enCok'a kadar artar)
  uyanisHizi: 1.04, // Anahtar alınınca köy uyanır: herkes kovalar ve bu kadar kat hızlanır

  yangin: {
    tarlaYavasligi: 0.72, // Başakta yürüyüş hızı
    sure: 1.7, // Bir öbek başağın yanması
    ara: 0.25, // Kaç saniyede bir komşuya sıçramayı dener
    olasilik: 0.1,
    ruzgar: 0.42, // Rüzgâr yönünde eklenen olasılık
    ruzgarSuresi: 11, // Rüzgâr bu kadar sürede bir döner
    balya: 0.7, // Tutuşan saman balyasının patlayana kadar yanması
  },

  // Kırılan sandıktan güçlendirme çıkma olasılığı ve türlerin ağırlığı (can yalnız eksikken çıkar)
  gucOlasiligi: 0.3,
  gucAgirligi: { menzil: 3, hiz: 2, bomba: 3, kalkan: 1, can: 2 },
};
