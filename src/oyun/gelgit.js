// Gelgit: deniz bir yükselir, bir çekilir. Alçakken alçak iskeleler, yüksekken yüzen tekneler yürünür.
// Hangi yerin ne zaman açık olduğunu Zemin bilir (src/oyun/zemin.js); burada yalnız saat tutulur.
import { AYAR } from '../ayarlar.js';

const A = AYAR.gelgit;

export class Gelgit {
  constructor() {
    this.yuksek = false;
    this.sure = A.sure; // Dönmesine kalan
    this.uyari = false; // Su dönmeye başladı
    this.uyariSuresi = A.uyari;
  }

  // hizli: 0-1, köy ilerledikçe sular daha sık döner. Döndüğü anda true verir.
  adim(dt, hizli, olay) {
    this.sure -= dt;
    if (!this.uyari && this.sure <= A.uyari) this.basla(A.uyari, olay);
    if (this.sure > 0) return false;
    this.yuksek = !this.yuksek;
    this.uyari = false;
    this.sure = A.sure - (A.sure - A.enKisa) * Math.min(1, hizli);
    olay('gelgitDondu', { yuksek: this.yuksek });
    return true;
  }

  basla(sure, olay) {
    this.uyari = true;
    this.uyariSuresi = this.sure = sure;
    olay('gelgitUyari', { yukseliyor: !this.yuksek });
  }

  // Kampana çalınca sular hemen dönmeye başlar.
  cevir(olay) {
    if (this.uyari) return false;
    this.basla(A.kampana, olay);
    return true;
  }

  // Görünen su seviyesi, 0: çekilmiş 1: yükselmiş. Uyarı sırasında yarıya kadar gelir.
  get seviye() {
    const yol = this.uyari ? 0.5 * (1 - Math.max(0, this.sure) / this.uyariSuresi) : 0;
    return this.yuksek ? 1 - yol : yol;
  }

  get ad() {
    return this.yuksek ? 'yuksek' : 'alcak';
  }
}
