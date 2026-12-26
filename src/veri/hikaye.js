// Oyunun hikâyesi: Veresiye Defteri. Bütün sözler burada; değiştirmek için yalnız tırnak içini düzenle.
// Kare: { resim, kim, soz }  resim: public/hikaye/<resim>.webp   kim: KISILER'den biri, yoksa anlatıcı konuşur
// Balon: { kim, soz, sure }   oyun sürerken kısa süre görünür
export const KAHRAMAN = 'Kuruş';

export const KISILER = {
  kahraman: { ad: KAHRAMAN, yuz: 'yuz_kahraman' },
  dede: { ad: 'Nuri Dede', yuz: 'yuz_dede' },
  degirmenci: { ad: 'Değirmenci', yuz: 'yuz_degirmenci' },
  balikci: { ad: 'Balıkçı', yuz: 'yuz_balikci' },
  kazan: { ad: 'Kazanbaş', yuz: 'yuz_kazan' },
  kazim: { ad: 'Kazım Usta', yuz: 'yuz_kazim' },
  bekci: { ad: 'Gece Bekçisi', yuz: 'yuz_bekci' },
  fitilhan: { ad: 'Fitilhan', yuz: 'yuz_fitilhan' },
  fethi: { ad: 'Mumcu Fethi', yuz: 'yuz_fethi' },
};

export const GIRIS = [
  { resim: 'dukkan', soz: `Nuri Dede'nin bakkalı cuma günü kapanıyor. Kasada tek kuruş kalmadı, geriye bir ${KAHRAMAN} kaldı: torunu.` },
  { resim: 'defter', soz: 'Dükkânı kurtaracak para veresiye defterinde yazılı. Beş köyün borcu var ama Dede isteyemiyor.' },
  { resim: 'defter', kim: 'dede', soz: 'Ayıp olur evladım. İsteyemem.' },
  { resim: 'yolda', soz: `${KAHRAMAN} defteri çantasına attı, dükkânda satılmayan torpilleri de aldı, yola çıktı.` },
  { resim: 'saklananlar', soz: 'Ama haber ondan önce vardı. Borçlular hasat şenliğinin sebze kostümlerini giyip saklandı!' },
];

// Köy numarasına göre. acilis: köye girince.  son: kapıdan çıkınca.  boss: uyanınca, ilk vuruşta, yenilince
export const KOY_HIKAYESI = {
  1: {
    acilis: { kim: 'kahraman', soz: 'Değirmenci kırk çuval borçlu. Yine unla ödemesin de!' },
    son: [
      { resim: 'degirmen_son', kim: 'kahraman', soz: 'Şey… Kırk çuval… Yani acelesi yok aslında…' },
      { resim: 'degirmen_son', soz: `${KAHRAMAN} hesabı kafadan yapar ama para isterken dili dolanır. Kalemi de kulağından düştü.` },
      { resim: 'degirmen_son', kim: 'degirmenci', soz: 'Al kalemini. Unla ödeyecektim ama olmaz böyle. Cuma günü parayla dükkândayım!' },
    ],
  },
  2: {
    acilis: { kim: 'kahraman', soz: 'Balıkçı on bir yıldır “yarın öderim” diyor. İşte o yarın geldi!' },
    son: [
      { resim: 'liman_son', kim: 'balikci', soz: 'Yarın öderim demiştim, değil mi?' },
      { resim: 'liman_son', kim: 'kahraman', soz: 'On bir yıl önce.' },
      { resim: 'liman_son', kim: 'balikci', soz: 'Bu sefer yarın demiyorum. Cuma diyorum!' },
    ],
  },
  3: {
    acilis: { kim: 'kahraman', soz: '2.140 ekmek! Defterin en kabarık sayfası bu köyün.' },
    boss: {
      uyandi: { kim: 'kazan', soz: 'Kazım Usta evde yok! Ben kazanım!', sure: 2800 },
      hasar: { kim: 'kazan', soz: 'Dur, çorba taşıyor! Yani… ben kazanım!', sure: 2400 },
      yenildi: { kim: 'kazim', soz: 'Tamam, tamam! Benim, Kazım!', sure: 2000 },
      sahne: [
        { resim: 'kazim_sir', kim: 'kahraman', soz: 'Kazım Usta, 2.140 ekmeği tek başına mı yedin?' },
        { resim: 'kazim_sir', kim: 'kazim', soz: 'Maden iki kış kapalı kaldı. Madencilere her gün bedava çorba verdim. Ekmek de dedenin defterinden.' },
        { resim: 'kazim_sir', kim: 'kazim', soz: 'Ödeyemeyince utandım, kazana saklandım. Al anahtarı, cuma günü ben de geliyorum.' },
      ],
    },
    son: [
      { resim: 'maden_son', kim: 'kazim', soz: 'Maden yine açık, herkesin cebi para gördü. Cuma günü çorbalar benden!' },
      { resim: 'maden_son', kim: 'kahraman', soz: 'Ekmekler de bizden. Ama bu sefer peşin!' },
    ],
  },
  4: {
    acilis: { kim: 'kahraman', soz: 'Gece bekçisi borcunu inkâr etmiyor. Sadece uyanmıyor!' },
    son: [
      { resim: 'mantar_son', kim: 'bekci', soz: 'Uyumuyordum! Gözlerimi dinlendiriyordum.' },
      { resim: 'mantar_son', kim: 'kahraman', soz: 'Defterde 312 kahve yazıyor. Hepsi sizin.' },
      { resim: 'mantar_son', kim: 'bekci', soz: 'Demek ki hiçbiri işe yaramamış! Olsun, borç borçtur. Cuma günü kapıda ilk ben varım. Uyanabilirsem.' },
    ],
  },
  5: {
    acilis: { kim: 'kahraman', soz: 'Son sayfa: bir çift okul ayakkabısı. Ama borçlunun adı karalanmış…' },
    boss: {
      uyandi: { kim: 'fitilhan', soz: 'Veresiye yok! Selam bile peşin!', sure: 2800 },
      hasar: { kim: 'fitilhan', soz: 'Mumum! O defteri bana ver, hemen!', sure: 2400 },
      yenildi: { kim: 'fethi', soz: 'Tacım eridi… Tamam. Ben Fethi. Mumcu Fethi.', sure: 2000 },
      sahne: [
        { resim: 'fethi_sir', kim: 'kahraman', soz: 'Karalanan ad seninki. Bir çift okul ayakkabısı…' },
        { resim: 'fethi_sir', kim: 'fethi', soz: 'Çocuktum, babamın parası yetmemişti. Deden “sonra ödersin” deyip deftere yazdı.' },
        { resim: 'fethi_sir', kim: 'fethi', soz: 'Hanı aldım, adımı değiştirdim, tacımı kendi mumumdan döktüm. O sayfa yine de aklımdan çıkmadı.' },
        { resim: 'fethi_sir', kim: 'kahraman', soz: 'Ayakkabılar rahat mıydı bari?' },
        { resim: 'fethi_sir', kim: 'fethi', soz: 'Üç kış giydim… Yer mi sallanıyor? Yanardağ! Al anahtarı, mühürlü kapıdan yukarı koş!' },
      ],
    },
    son: [
      { resim: 'son_sayfa', soz: `${KAHRAMAN} o gece defterin en son sayfasını açtı. Dedesinin el yazısıydı.` },
      { resim: 'son_sayfa', kim: 'dede', soz: '“Bu borçların hepsini yıllar önce sildim. Defteri, kim zor günde, unutmayayım diye saklıyorum.”' },
      { resim: 'kuyruk', soz: 'Cuma sabahı dükkânın önünde beş köylük kuyruk vardı. Herkesin elinde parası, hem de peşin!' },
      { resim: 'kuyruk', kim: 'bekci', soz: 'İlk ben geldim! Dün geceden beri burada uyuyorum.' },
      { resim: 'kuyruk', kim: 'fethi', soz: 'Bir çift okul ayakkabısı. Selam da benden, bu sefer bedava!' },
      { resim: 'kapanis', kim: 'dede', soz: 'Dükkân kapanmıyor evladım. Getir defteri, temiz bir sayfa açalım.' },
      { resim: 'kapanis', kim: 'kahraman', soz: 'Yaz deftere Dede: Beş köy, borcu yok. Teşekkürü var!' },
    ],
  },
};

// Kostümü dağılan komşunun ilk sözü, sebzesine göre
export const YAKALANDI = {
  gezgin: 'Turp değilim ben! Tamam, cuma öderim!',
  kovalayan: 'Seni korkutup kaçıracaktım… Borcum neydi?',
  kacan: 'Yakalandım! Cüzdanım evde, vallahi cuma!',
};
