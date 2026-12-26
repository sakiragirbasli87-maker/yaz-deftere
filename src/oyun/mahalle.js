// Köyün mahalleleri, yani zindanın odaları. Geçitlerin ayırdığı her parça bir mahalledir;
// şekli ayrıca yazılmaz, yollardan bulunur. Baştaki mahalle açıktır, geçit açılınca arkasındaki de açılır.

export class Mahalleler {
  constructor(zemin, gecitler, baslangic, adlar = []) {
    this.zemin = zemin;
    const kapali = new Uint8Array(zemin.acik.length);
    for (const b of gecitler) zemin.daireHucreleri(b.x, b.z, b.r + 0.2, (n) => { kapali[n] = 1; });
    this.hucreler = new Int16Array(zemin.acik.length).fill(-1);
    this.sayi = 0;
    for (let n = 0; n < kapali.length; n++) {
      if (!zemin.acik[n] || kapali[n] || this.hucreler[n] !== -1) continue;
      const sira = [n];
      this.hucreler[n] = this.sayi;
      for (const m of sira) zemin.komsular(m, kapali, (k) => { if (this.hucreler[k] === -1) { this.hucreler[k] = this.sayi; sira.push(k); } });
      if (sira.length < 14) for (const m of sira) this.hucreler[m] = -2; // Dar yolun ucundaki cep, mahalle değil
      else this.sayi++;
    }
    this.yanlar = new Map(gecitler.map((b) => {
      const yan = new Set();
      zemin.daireHucreleri(b.x, b.z, b.r + 0.75, (n) => { if (this.hucreler[n] >= 0) yan.add(this.hucreler[n]); });
      return [b.id, yan];
    }));
    this.adlar = [];
    for (const { ad, x, z } of adlar) this.adlar[this.bul(x, z)] = ad;
    this.acilan = new Set();
    this.acik = new Set([this.bul(baslangic.x, baslangic.z)]);
  }

  // Noktaya en yakın mahalle
  bul(x, z) {
    let en = -1, enD = Infinity;
    const { hucreler, zemin } = this;
    for (let n = 0; n < hucreler.length; n++) {
      if (hucreler[n] < 0) continue;
      const y = zemin.hucreYeri(n), d = (y.x - x) ** 2 + (y.z - z) ** 2;
      if (d < enD) { enD = d; en = hucreler[n]; }
    }
    return en;
  }

  // Noktanın yürünebilen en yakın yere uzaklığı
  uzaklik(x, z) {
    let en = Infinity;
    this.hucreler.forEach((m, n) => { if (m >= 0) { const y = this.zemin.hucreYeri(n); en = Math.min(en, Math.hypot(y.x - x, y.z - z)); } });
    return en;
  }

  no(ad) {
    return this.adlar.indexOf(ad);
  }

  // Geçit açıldı: yeni açılan mahalleleri verir.
  gecitAc(id) {
    this.acilan.add(id);
    const yeni = [];
    for (let degisti = true; degisti;) {
      degisti = false;
      for (const b of this.acilan) {
        const yan = [...this.yanlar.get(b)];
        if (!yan.some((m) => this.acik.has(m))) continue;
        for (const m of yan) if (!this.acik.has(m)) { this.acik.add(m); yeni.push(m); degisti = true; }
      }
    }
    return yeni;
  }
}
