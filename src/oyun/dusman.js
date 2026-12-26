// Düşmanların aklı. Hepsi aynı gizli yol ağını kullanır, farkları hedef seçimindedir.
import { AYAR } from '../ayarlar.js';

export function dusmanOlustur(id, tip, x, z, migfer = false) {
  return { id, tip, x, z, yon: [0, 1], hareketli: false, hedef: null, dusun: 0, kovaliyor: false, kaciyor: false, cikis: 0, migfer, sersem: 0, korunma: 0, samanCani: true, sikisma: 0, ziplama: null, takilma: 0 };
}

const uzaklik = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// Kendi mahallesinde rastgele bir yere yürür; varınca ya da yolu kapanınca yenisini seçer.
// Kovalarken uzaklaştıysa önce evine döner: mahallesini temizleyen oyuncu onu başka yerde aramasın.
function gez(d, dunya) {
  const { zemin, rastgele } = dunya;
  if (d.gezi && uzaklik(d, d.gezi) > 0.5 && d.geziSurum === dunya.yolSurumu) {
    const y = zemin.ileri(d, d.geziYolu, dunya.kapali, AYAR.dusmanBoyu);
    if (y) return y; // Yolu kesildiyse aşağıda yeni yer seçer
  }
  const ben = zemin.hucre(d.x, d.z, dunya.kapali);
  const { hucreler } = dunya.mahalle;
  // Açılmış geçidin üstü kimsenin değildir: yanında kendi mahallesi varsa evde sayılır
  let evde = hucreler[ben] === d.mahalle;
  if (hucreler[ben] < 0) zemin.daireHucreleri(d.x, d.z, 1.6, (n) => { evde ||= hucreler[n] === d.mahalle; });
  const u = zemin.uzakliklar(ben, dunya.kapali, undefined, evde ? 7 : Infinity);
  const adaylar = [], yakin = [];
  let ev = -1;
  for (let n = 0; n < u.length; n++) {
    if (!evde && hucreler[n] === d.mahalle && u[n] < (u[ev] ?? Infinity)) ev = n;
    if (evde && hucreler[n] !== d.mahalle) continue;
    if (u[n] > 1.5 && u[n] < 7) adaylar.push(n);
    else if (u[n] > 0.3 && u[n] < 7) yakin.push(n);
  }
  if (ev >= 0) adaylar.splice(0, Infinity, ...Array(6).fill(ev));
  d.sikisik = adaylar.length < 6;
  if (!adaylar.length) adaylar.push(...yakin); // Dar yerde de volta atar
  if (!adaylar.length) return null;
  const secilen = adaylar[Math.floor(rastgele() * adaylar.length)];
  d.gezi = zemin.hucreYeri(secilen);
  d.geziSurum = dunya.yolSurumu;
  d.geziYolu = zemin.uzakliklar(secilen, dunya.kapali, dunya.tehlike, ev >= 0 ? Infinity : 16);
  return zemin.ileri(d, d.geziYolu, dunya.kapali, AYAR.dusmanBoyu);
}

// Kutuların arasında kalan düşman, bekledikten sonra en yakın açıklığa atlar. Duvarın ve kapalı geçidin üstünden atlamaz.
function atla(d, dunya) {
  const { zemin, kapali } = dunya;
  const ic = zemin.uzakliklar(zemin.hucre(d.x, d.z, kapali), kapali, undefined, 7);
  const adaylar = [];
  zemin.daireHucreleri(d.x, d.z, AYAR.ziplama.menzil, (n) => {
    if (!zemin.acik[n] || kapali[n] || ic[n] < Infinity) return;
    const y = zemin.hucreYeri(n), u = uzaklik(y, d);
    if (uzaklik(y, dunya.oyuncu) > 1.8 && zemin.gorus(d.x, d.z, y.x, y.z, 0.05) && !dunya.gecitler.some((g) => araUzaklik(g, d, y) < g.r)) adaylar.push({ n, u, y });
  });
  // Yandaki başka bir cebe değil, önü açık yere atlar
  const dar = new Set(), yeter = Math.min(14, 2 * ic.reduce((t, u) => t + (u < Infinity), 0));
  for (const { n, y } of adaylar.sort((a, b) => a.u - b.u)) {
    if (dar.has(n)) continue;
    const cevre = [];
    zemin.uzakliklar(n, kapali, undefined, 3).forEach((u, m) => { if (u < Infinity) cevre.push(m); });
    if (cevre.length >= yeter) return y;
    for (const m of cevre) dar.add(m);
  }
  return null;
}
// Noktanın a-b doğru parçasına uzaklığı
function araUzaklik(p, a, b) {
  const x = b.x - a.x, z = b.z - a.z;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.z - a.z) * z) / (x * x + z * z || 1)));
  return Math.hypot(a.x + x * t - p.x, a.z + z * t - p.z);
}

// Bombanın vuramayacağı en yakın yere koşar.
function kac(d, dunya) {
  const { zemin, kapali, bombaTehlikesi } = dunya;
  const u = zemin.uzakliklar(zemin.hucre(d.x, d.z, kapali), kapali, undefined, 9);
  let en = -1;
  for (let n = 0; n < u.length; n++) if (u[n] < Infinity && !bombaTehlikesi[n] && (en < 0 || u[n] < u[en])) en = n;
  return en < 0 ? null : zemin.ileri(d, zemin.uzakliklar(en, kapali, undefined, 12), kapali, AYAR.dusmanBoyu);
}

// Gelen vagonun önünden en yakın kenara çekilir.
function yoldanCekil(d, { zemin, kapali, rayTehlikesi }, nerede) {
  let en = null, enD = Infinity;
  zemin.daireHucreleri(d.x, d.z, 2, (n) => {
    if (!zemin.acik[n] || kapali[n] || rayTehlikesi.has(n) || n === nerede) return;
    const y = zemin.hucreYeri(n), u = uzaklik(y, d);
    if (u < enD && zemin.gorus(d.x, d.z, y.x, y.z, 0.1)) { enD = u; en = y; }
  });
  return en;
}

function hedefSec(d, dunya) {
  const { zemin, oyuncu: o, kapali } = dunya;
  const hucre = zemin.hucre(d.x, d.z, kapali);
  d.kovaliyor = d.kaciyor = false;
  const tehlikede = hucre >= 0 && dunya.bombaTehlikesi[hucre];
  // Ayağının altını su basmak üzereyse herkes kuru yere koşar
  const nerede = zemin.hucre(d.x, d.z);
  if (dunya.gelgit?.uyari && !zemin.durumlar[dunya.gelgit.yuksek ? 'alcak' : 'yuksek'].acik[nerede]) return kac(d, dunya);
  if (dunya.lav?.lavda(d.x, d.z, -1.1)) return kac(d, dunya);
  if (dunya.rayTehlikesi.has(nerede)) return yoldanCekil(d, dunya, nerede);
  // Biber her bombadan, patlıcan yalnızca patlamak üzere olandan kaçar
  if (tehlikede && (d.tip === 'kacan' || (d.tip === 'kovalayan' && tehlikede === 2))) {
    d.kaciyor = d.tip === 'kacan';
    return kac(d, dunya);
  }
  const kovalar = d.tip === 'kovalayan' || dunya.uyandi;
  const yol = hucre >= 0 ? dunya.oyuncuyaYol[hucre] : Infinity;
  if (kovalar && !(d.oyalan > 0) && o.bayilma <= 0 && yol < (dunya.uyandi ? (dunya.bolum.geceMenzili ?? 99) : (AYAR.kovalamaMenzili + dunya.zorluk(d.mahalle) * AYAR.zorluk.menzil) * dunya.mod.menzil)) {
    d.kovaliyor = true;
    // Kuşatma: her ikinci kovalayan, öndekinin yolundan uzak duran haritayı izler
    const u = d.kanat && yol > 1.8 ? dunya.kusatmaYolu : dunya.oyuncuyaYol;
    if (yol < 1.2 && zemin.gorus(d.x, d.z, o.x, o.z, 0.2)) return { x: o.x, z: o.z };
    return zemin.ileri(d, u, kapali, AYAR.dusmanBoyu);
  }
  return gez(d, dunya);
}

export function dusmanGuncelle(d, dunya, dt) {
  if (d.cikis > 0) { d.cikis -= dt; return; } // Yuvadan çıkıyor
  if (d.korunma > 0) d.korunma -= dt;
  if (d.ziplama) {
    const z = d.ziplama;
    z.t = Math.min(1, z.t + dt / AYAR.ziplama.sure);
    d.x = z.a.x + (z.b.x - z.a.x) * z.t;
    d.z = z.a.z + (z.b.z - z.a.z) * z.t;
    d.hareketli = true;
    if (z.t >= 1) d.ziplama = d.hedef = d.gezi = null;
    return;
  }
  if (d.sersem > 0) { d.sersem -= dt; d.hareketli = false; return; }
  d.dusun -= dt;
  if (d.dusun <= 0 || !d.hedef || uzaklik(d, d.hedef) < 0.12) {
    d.dusun = 0.16 + dunya.rastgele() * 0.08;
    d.hedef = hedefSec(d, dunya);
  }
  d.hareketli = false;
  d.sikisma = d.sikisik && !d.kovaliyor ? d.sikisma + dt : 0;
  if (d.sikisma > AYAR.ziplama.bekle) {
    d.sikisma = 0;
    const b = atla(d, dunya);
    if (b) {
      d.ziplama = { a: { x: d.x, z: d.z }, b, t: 0 };
      d.yon = [(b.x - d.x) / uzaklik(b, d), (b.z - d.z) / uzaklik(b, d)];
      d.sikisik = false;
      dunya.olay('dusmanZipladi', { x: d.x, z: d.z });
      return;
    }
  }
  if (!d.hedef) return;
  const u = uzaklik(d, d.hedef);
  if (u < 0.02) return;
  if (dunya.rayTehlikesi.size && (!d.kovaliyor || dunya.uyandi)) {
    // Vagon geçene kadar rayın kenarında bekler. Gözü oyuncudan başkasını görmeyen kovalayan beklemez
    const { zemin, rayTehlikesi } = dunya, k = Math.min(u, 0.4) / u;
    if (!rayTehlikesi.has(zemin.hucre(d.x, d.z)) && rayTehlikesi.has(zemin.hucre(d.x + (d.hedef.x - d.x) * k, d.z + (d.hedef.z - d.z) * k))) return;
  }
  const hiz = Math.min(AYAR.dusmanHizi.enCok * dunya.mod.hiz, AYAR.dusmanHizi.sinir, AYAR.dusmanHizi[d.tip] * dunya.mod.hiz * (1 + dunya.zorluk(d.mahalle) * AYAR.zorluk.hiz) * (d.kaciyor ? AYAR.kacisHizi : 1) * (dunya.uyandi ? AYAR.uyanisHizi : 1));
  const yol = Math.min(u, hiz * dt);
  d.yon = [(d.hedef.x - d.x) / u, (d.hedef.z - d.z) / u];
  const once = { x: d.x, z: d.z };
  d.x += d.yon[0] * yol;
  d.z += d.yon[1] * yol;
  // Üst üste binmesinler
  for (const b of dunya.dusmanlar) {
    if (b === d || Math.abs(b.x - d.x) >= 0.55 || Math.abs(b.z - d.z) >= 0.55) continue;
    const m = uzaklik(b, d);
    if (m && m < 0.55) { d.x += ((d.x - b.x) / m) * (0.55 - m) * 0.3; d.z += ((d.z - b.z) / m) * (0.55 - m) * 0.3; }
  }
  dunya.carpis(d, AYAR.dusmanBoyu);
  d.hareketli = uzaklik(once, d) > 0.002;
  // Yürümek isteyip ilerleyemiyorsa başka yere yönelir
  d.takilma = uzaklik(once, d) < yol * 0.35 ? d.takilma + dt : Math.max(0, d.takilma - dt * 2);
  if (d.takilma > 0.6) {
    d.takilma = 0;
    d.oyalan = 1.5;
    d.gezi = d.hedef = null;
  }
  if (d.oyalan > 0) d.oyalan -= dt;
}
