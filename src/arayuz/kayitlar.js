// Kayıt yerleri penceresi: duraklatınca kaydedilir, her yerden yüklenir.
import { KAYIT_YERI, anlikOku, yerOku } from './kayit.js';

const bul = (id) => document.getElementById(id);
const saat = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

// kaydet(n) ve yukle(bolum, n) düğmeye basılınca çağrılır.
export function kayitlarOlustur({ bolumler, kaydet, yukle }) {
  let kaydedilir = false;
  let sorulan = null; // İkinci dokunuşu bekleyen düğme: üstüne yazmadan önce sorulur

  function dugme(ad, sinif, sor, is) {
    const d = document.createElement('button');
    Object.assign(d, { type: 'button', textContent: ad, className: sinif });
    d.addEventListener('click', () => {
      if (sor && sorulan !== d) {
        ciz.temizle();
        sorulan = d;
        d.textContent = 'Emin misin?';
        d.classList.add('emin');
        bul('kayitUyarisi').textContent = sor;
        return;
      }
      is();
    });
    d.dataset.ad = ad;
    return d;
  }

  function ciz(uyari = '') {
    sorulan = null;
    bul('kayitUyarisi').textContent = uyari || (kaydedilir ? 'Oyun zaten kendiliğinden kaydediliyor. Buraya dönmek istediğin anları koy.' : 'Köydeyken duraklatıp buraya kaydedebilirsin.');
    bul('kayitListesi').replaceChildren(...Array.from({ length: KAYIT_YERI }, (_, i) => {
      const n = i + 1, k = yerOku(n), bolum = k && bolumler.find((b) => b.no === k.no), gecerli = bolum && k.gecerli(bolum);
      const li = document.createElement('li'), yazi = document.createElement('div'), ad = document.createElement('b'), alt = document.createElement('small');
      ad.textContent = bolum ? `${bolum.no}. ${bolum.ad}` : `Kayıt ${n}`;
      alt.textContent = !bolum ? 'Boş' : !gecerli ? 'Köy değişti, bu kayıt açılmıyor' : [saat.format(k.zaman), `${k.acik}/${k.toplam} mahalle`, `${k.an.oyuncu.can} can`].join(' · ');
      yazi.append(ad, alt);
      li.append(yazi);
      if (kaydedilir) li.append(dugme('Kaydet', 'ikincil', k && 'Buradaki eski kaydın üstüne yazılacak.', () => { ciz(kaydet(n) ? `Kayıt ${n} tamam!` : 'Kaydedilemedi. Tarayıcı depolamaya izin vermiyor olabilir.'); }));
      if (gecerli) li.append(dugme('Yükle', '', anlikOku(bolum) && `${bolum.ad}'nde şu an kaldığın yer silinip bu kayda dönülecek.`, () => yukle(bolum, n)));
      return li;
    }));
  }
  ciz.temizle = () => {
    if (!sorulan) return;
    sorulan.textContent = sorulan.dataset.ad;
    sorulan.classList.remove('emin');
    sorulan = null;
  };

  return (oyunda) => {
    kaydedilir = oyunda;
    bul('kayitGeri').dataset.git = oyunda ? 'duraklat' : 'menu';
    bul('kayitGeri').textContent = oyunda ? 'Geri' : 'Ana menü';
    ciz();
  };
}
