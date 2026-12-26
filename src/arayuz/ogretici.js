// Yaptırarak öğreten bahçenin görev çubuğu. Oyuncu işi gerçekten yapınca sıradaki göreve geçilir.
import { GOREVLER } from '../veri/bahce.js';
import { cal } from './ses.js';

const bul = (id) => document.getElementById(id);
const klavyeli = matchMedia('(hover: hover) and (pointer: fine)');

export function ogreticiOlustur() {
  const cubuk = bul('gorev'), soz = bul('gorevSozu');
  let dunya = null, sira = 0, yol = 0, onceki = null, metin = '';

  return {
    // Köy değişince çağrılır; bahçe değilse çubuk gizlenir
    kur(yeni) {
      dunya = yeni.bolum.ogretici ? yeni : null;
      cubuk.hidden = !dunya;
      sira = yol = 0;
      onceki = null;
      metin = '';
      delete document.body.dataset.parlat;
      this.guncelle();
    },
    guncelle() {
      if (!dunya) return;
      const { x, z, bayilma } = dunya.oyuncu;
      if (onceki && !bayilma) yol += Math.min(0.5, Math.hypot(x - onceki.x, z - onceki.z)); // Can kaybından sonraki sıçrama yürüyüş sayılmaz
      onceki = { x, z };
      const eski = sira;
      while (sira < GOREVLER.length && GOREVLER[sira].bitti(dunya, yol)) sira++;
      if (sira > eski) {
        if (sira < GOREVLER.length) cal('gucAlindi');
        cubuk.getAnimations().forEach((a) => a.cancel());
        cubuk.animate([{ background: '#1c8a4e', scale: 1.04 }, { background: '#1c8a4e', scale: 1, offset: 0.5 }, {}], 900);
      }
      const g = GOREVLER[sira], bombali = dunya.bombalar.length > 0;
      const yeni = !g ? 'Harika, hazırsın!' : (bombali && g.bomba) || (klavyeli.matches && g.klavye) || g.soz;
      if (yeni !== metin) {
        metin = yeni;
        soz.textContent = yeni;
        bul('gorevSayisi').textContent = `${Math.min(sira + 1, GOREVLER.length)}/${GOREVLER.length}`;
      }
      const parlat = (!bombali && g?.parlat) || '';
      if ((document.body.dataset.parlat ?? '') !== parlat) document.body.dataset.parlat = parlat;
    },
  };
}
