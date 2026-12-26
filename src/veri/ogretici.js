// İlk oyunda açılan kısa öğretici. gorsel: public/ogretici/<gorsel>.webp, araclar/ogretici/ içindeki araçla oyundan çekilir.
// tus: resmin üstünde gösterilen kumanda ('cubuk' ya da 'dugme'). klavye: klavyeyle oynayana gösterilen söz.
export const OGRETICI = [
  { gorsel: 'yuru', tus: 'cubuk', baslik: 'Yürü', soz: 'Sol alttaki çubuğu gitmek istediğin yöne it.', klavye: 'Yön tuşlarıyla ya da W, A, S, D ile yürü.' },
  { gorsel: 'bomba', tus: 'dugme', baslik: 'Bomba bırak, kaç!', soz: 'Sağ alttaki düğmeye bas ve hemen uzaklaş. Bomba 2,5 saniyede patlar, sandıkları kırar.', klavye: 'Boşluk tuşuna bas ve hemen uzaklaş. Bomba 2,5 saniyede patlar, sandıkları kırar.' },
  { gorsel: 'yol', baslik: 'Yolu aç', soz: 'Köyün çoğu bulutun altında. Barikatı bombala: bulut dağılır, yeni mahalle açılır.' },
  { gorsel: 'dusman', baslik: 'Sebzelere değme!', soz: 'Kostümlü komşulara değersen bir canın gider. Yanlarına bomba bırak, kostümleri dağılsın.' },
  { gorsel: 'anahtar', baslik: 'Anahtarı bul, kapıya koş', soz: 'Köyde saklı anahtarı al, mor kapıdan çık. Dikkat: anahtarı alınca bütün köy peşine düşer!' },
];
