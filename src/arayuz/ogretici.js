// Öğretici kartları. ac(bitince): kartları baştan gösterir; bitince ya da atlanınca kutunun durumu saklanır, bitince() çağrılır.
import { OGRETICI } from '../veri/ogretici.js';
import { ogreticiAyarla } from './kayit.js';
import { cal } from './ses.js';

const bul = (id) => document.getElementById(id);
const klavyeli = matchMedia('(hover: hover) and (pointer: fine)');
const durgun = matchMedia('(prefers-reduced-motion: reduce)');
const resimYolu = ({ gorsel }) => `./ogretici/${gorsel}${durgun.matches ? '_sabit' : ''}.webp`;

export function ogreticiOlustur({ pencereAc, kapat }) {
  let acik = null; // { n, bitince }

  function goster() {
    const kart = OGRETICI[acik.n], son = acik.n === OGRETICI.length - 1;
    bul('ogreticiResim').src = resimYolu(kart);
    bul('ogreticiBaslik').textContent = kart.baslik;
    bul('ogreticiSoz').textContent = (klavyeli.matches && kart.klavye) || kart.soz;
    bul('ogretici').dataset.tus = kart.tus ?? '';
    bul('ogreticiNoktalar').replaceChildren(...OGRETICI.map((_, i) => {
      const d = document.createElement('i');
      d.classList.toggle('dolu', i <= acik.n);
      return d;
    }));
    bul('ogreticiGeri').textContent = acik.n ? 'Geri' : 'Atla';
    bul('ogreticiDevam').textContent = son ? acik.sonDugme : 'Devam';
    if (!son) new Image().src = resimYolu(OGRETICI[acik.n + 1]); // Beklemeden açılsın
  }
  function bitir() {
    if (!acik) return;
    const { bitince } = acik;
    acik = null;
    ogreticiAyarla(!bul('ogreticiGosterme').checked);
    kapat();
    bul('ogreticiResim').removeAttribute('src'); // Görünmeyen resim oynamasın
    bitince();
  }
  bul('ogreticiDevam').addEventListener('click', () => {
    if (!acik) return;
    cal('dugme');
    if (++acik.n < OGRETICI.length) goster(); else bitir();
  });
  bul('ogreticiGeri').addEventListener('click', () => {
    if (!acik) return;
    cal('dugme');
    if (!acik.n) { bitir(); return; }
    acik.n--;
    goster();
  });

  return {
    ac(bitince, sonDugme) {
      acik = { n: 0, bitince, sonDugme };
      bul('ogreticiGosterme').checked = true;
      goster();
      pencereAc('ogretici');
    },
    bitir,
  };
}
