// Yanardağ: anahtardan kapıya kaçış lavdan önce biter mi? Düşmansız ve gayzersiz, en kısa yoldan koşan deneme oyuncusu.
import { MODLAR } from '../src/ayarlar.js';
import { Dunya } from '../src/oyun/dunya.js';
import { KOYLER } from '../src/veri/koyler.js';

const koy = KOYLER.find((k) => k.lav);
for (const mod of Object.keys(MODLAR)) for (const gecikme of [0, 3, 6]) {
  const d = new Dunya(koy, { mod, rastgele: () => 0.5 });
  for (const g of [...d.gecitler]) if (g.tur !== 'muhur' && !(g.tur === 'barikat' && g.z < 10)) d.gecitAc(g);
  d.boss.can = 0; d.boss.durum = 'yok'; d.anahtar.durum = 'aktif';
  d.lav.kur(4); d.lav.z = d.lav.katlar[4];
  Object.assign(d.oyuncu, { x: d.anahtar.x, z: d.anahtar.z });
  let t = 0, enYakin = Infinity, can = d.oyuncu.can;
  for (; t < 60 && d.durum === 'oynaniyor' && d.oyuncu.can === can; t += 1 / 60) {
    d.dusmanlar = []; d.yuvalar = []; d.gayzerler.liste = [];
    const o = d.oyuncu, engel = [...d.gecitler, ...d.engeller].filter((g) => g.tur !== 'muhur').find((g) => Math.hypot(g.x - o.x, g.z - o.z) < 1.25);
    let yon = null;
    if (d.uyandi && t > gecikme) {
      if (d.bombalar.length || d.patlamalar.length) { const b = d.bombalar[0] ?? d.patlamalar[0], u = Math.hypot(o.x - b.x, o.z - b.z); if (u < 3) { const n = d.zemin.uzakliklar(d.zemin.hucre(d.anahtar.x, d.anahtar.z)); yon = git(d, n); } }
      else if (engel) d.bombaBirak();
      else yon = git(d, d.zemin.uzakliklar(d.zemin.hucre(d.kapi.x, d.kapi.z)));
    }
    d.adim(1 / 60, yon);
    if (d.uyandi) enYakin = Math.min(enYakin, d.lav.z - o.z);
  }
  console.log(`${mod}, ${gecikme} sn oyalanınca: ${d.durum === 'kazandi' ? 'kaçtı' : 'yakalandı'}, ${t.toFixed(1)} sn, lav en yakın ${enYakin.toFixed(1)} adım`);
}
function git(d, uz) {
  const o = d.oyuncu, z = d.zemin, h = z.hucreYeri(0);
  let en = Infinity, hedef = null;
  z.daireHucreleri(o.x, o.z, 1, (n) => { if (uz[n] < en && z.gorus(o.x, o.z, z.hucreYeri(n).x, z.hucreYeri(n).z, 0.25)) { en = uz[n]; hedef = z.hucreYeri(n); } });
  if (!hedef) return null;
  const u = Math.hypot(hedef.x - o.x, hedef.z - o.z) || 1;
  return h && [(hedef.x - o.x) / u, (hedef.z - o.z) / u];
}
