import { AYAR } from '../ayarlar.js';
import { KISILER } from '../veri/hikaye.js';

const bul = (id) => document.getElementById(id);

// Üst bilgi çubuğu ve kısa mesajlar
export function gostergeOlustur() {
  const canlar = bul('canlar');
  const kalp = canlar.innerHTML;
  const mesaj = bul('mesaj');
  const [mesajYuzu, mesajYazisi] = mesaj.children;
  let mesajZamani;
  let bekleyen = []; // Sırası gelince görünecek sözler
  // kim verilirse yanında yüzü görünür
  function yaz(metin, sure, kim) {
    if (mesajYazisi.textContent !== metin) mesajYazisi.textContent = metin;
    mesajYuzu.hidden = !kim;
    if (kim) mesajYuzu.src = `./hikaye/${KISILER[kim].yuz}.webp`;
    mesaj.classList.toggle('konusma', Boolean(kim));
    mesaj.classList.add('acik');
    clearTimeout(mesajZamani);
    mesajZamani = setTimeout(() => {
      const s = bekleyen.shift();
      if (s) yaz(s.soz, s.sure, s.kim); else mesaj.classList.remove('acik');
    }, sure);
  }
  let onceki = '';
  const ok = bul('yonOku');

  // Suların durumu: dolan kuşak dönmesine kalan süredir
  const gg = bul('gelgit');
  let ggOnceki = '';
  // Yanardağda aynı gösterge lavın bulunulan katı ne kadar yuttuğunu gösterir
  function lavGoster(lav, o) {
    const yakin = lav.hizli || lav.z - o.z < 5, oran = lav.kalan, ozet = `lav${yakin}${Math.round(oran * 40)}`;
    if (ozet === ggOnceki) return;
    ggOnceki = ozet;
    gg.hidden = false;
    gg.classList.add('lav');
    gg.classList.toggle('uyari', yakin);
    gg.style.setProperty('--oran', oran);
    gg.setAttribute('aria-label', `Lav yükseliyor${yakin ? ', çok yakın' : ''}`);
  }
  function gelgitGoster(g) {
    const oran = g ? Math.max(0, Math.min(1, g.sure / (g.uyari ? g.uyariSuresi : AYAR.gelgit.sure))) : 0;
    const ozet = g ? [g.yuksek, g.uyari, Math.round(oran * 30)].join() : 'yok';
    if (ozet === ggOnceki) return;
    ggOnceki = ozet;
    gg.hidden = !g;
    gg.classList.remove('lav', 'uyari');
    if (!g) return;
    gg.classList.toggle('yuksek', g.yuksek);
    gg.classList.toggle('uyari', g.uyari);
    gg.style.setProperty('--oran', oran);
    gg.setAttribute('aria-label', `Sular ${g.yuksek ? 'yüksek' : 'alçak'}${g.uyari ? ', dönüyor' : ''}`);
  }

  return {
    guncelle({ oyuncu: o, anahtar, bolum, boss, gelgit, lav, mahalle, patlatilabilir, mod }) {
      const dugme = bul('bombaButonu'), hazir = Boolean(patlatilabilir);
      if (dugme.classList.contains('patlat') !== hazir) {
        dugme.classList.toggle('patlat', hazir);
        dugme.setAttribute('aria-label', hazir ? 'Vagondaki bombayı patlat' : 'Bomba bırak');
      }
      const bossGorunur = Boolean(boss) && mahalle.acik.has(mahalle.bul(boss.alan.x, boss.alan.z)); // Yeri açılmadan çubuğu çıkmaz
      if (lav) lavGoster(lav, o); else gelgitGoster(gelgit);
      const alindi = anahtar.durum === 'alindi';
      const ozet = [bolum.no, mod.can, o.can, alindi, o.menzil, o.hiz, o.bomba, o.kalkan, o.cizme, o.kayaKiran, o.samandira, o.kucukAnahtar, o.funye, bossGorunur, boss?.can].join();
      if (ozet === onceki) return; // DOM'a yalnızca değişince dokun
      onceki = ozet;

      bul('bolumAdi').textContent = bolum.ogretici ? bolum.ad : `${bolum.no}. ${bolum.ad}`;
      if (canlar.children.length !== mod.can) canlar.innerHTML = kalp.repeat(mod.can);
      canlar.classList.toggle('cok', mod.can > 3);
      [...canlar.children].forEach((k, i) => k.classList.toggle('bos', i >= o.can));
      canlar.setAttribute('aria-label', `Can: ${o.can}`);
      bul('anahtarSimgesi').classList.toggle('alindi', alindi);
      bul('anahtarSimgesi').setAttribute('aria-label', alindi ? 'Anahtar alındı' : 'Anahtar alınmadı');
      for (const tip of ['menzil', 'hiz', 'bomba']) {
        bul(tip).textContent = o[tip];
        bul(tip).parentElement.classList.toggle('dolu', o[tip] >= AYAR[tip].enCok);
      }
      bul('kalkan').textContent = o.kalkan ? 1 : 0;
      bul('kalkan').parentElement.classList.toggle('dolu', o.kalkan);

      bul('canta').hidden = !o.cizme && !o.kayaKiran && !o.samandira && !o.funye && !o.kucukAnahtar;
      bul('funyeSimgesi').hidden = !o.funye;
      bul('samandiraSimgesi').hidden = !o.samandira;
      bul('cizmeSimgesi').hidden = !o.cizme;
      bul('kayaKiranSimgesi').hidden = !o.kayaKiran;
      bul('kucukAnahtarSimgesi').hidden = !o.kucukAnahtar;

      const cubuk = bul('bossCani');
      if (cubuk.hidden === bossGorunur) {
        cubuk.hidden = !bossGorunur;
        dispatchEvent(new Event('resize')); // Üst çubuğun boyu değişti, sahne yeniden sığar
      }
      if (bossGorunur) {
        cubuk.setAttribute('aria-label', `${boss.ad} canı: ${boss.can} / ${boss.enCokCan}`);
        bul('bossAdi').textContent = boss.can > 0 ? boss.ad : `${boss.ad} yenildi!`;
        bul('bossDilimleri').replaceChildren(...Array.from({ length: boss.enCokCan }, (_, i) => {
          const d = document.createElement('i');
          d.classList.toggle('bos', i >= boss.can);
          return d;
        }));
      }
    },

    // Hedef ekranın dışındaysa oyun alanının kenarında onu gösteren ok
    okGoster(hedef, ekranYeri, alan) {
      const [px, py] = hedef ? ekranYeri(hedef.x, hedef.z) : [0, 0];
      const PAY = 30;
      const x = Math.min(alan.x + alan.en - PAY, Math.max(alan.x + PAY, px));
      let y = Math.min(alan.y + alan.boy - PAY, Math.max(alan.y + PAY, py));
      // Mesajın ya da ipucunun altında kalmasın
      for (const e of [mesaj.classList.contains('acik') && mesaj, bul('klavye')]) {
        const k = e && hedef ? e.getBoundingClientRect() : null;
        if (!k?.width || x < k.left - PAY || x > k.right + PAY || y < k.top - PAY || y > k.bottom + PAY) continue;
        y = k.top > innerHeight / 2 ? k.top - PAY : k.bottom + PAY;
      }
      ok.hidden = !hedef || Math.hypot(px - x, py - y) < 6;
      if (ok.hidden) return;
      ok.dataset.tur = hedef.tur;
      ok.style.transform = `translate(${x}px, ${y}px)`;
      ok.style.setProperty('--aci', `${Math.atan2(py - y, px - x)}rad`);
    },

    mesajGoster(metin, sure = 2200) { yaz(metin, sure); },
    // Sözler sırayla görünür: [{ kim, soz, sure }]. Araya giren oyun mesajı sırayı bozmaz.
    konus([ilk, ...gerisi]) {
      bekleyen = gerisi.map((s) => ({ sure: 3000, ...s }));
      yaz(ilk.soz, ilk.sure ?? 3000, ilk.kim);
    },

    mesajGizle() {
      bekleyen = [];
      clearTimeout(mesajZamani);
      mesaj.classList.remove('acik');
    },
  };
}
