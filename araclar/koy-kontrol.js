// Köy haritalarını denetler:  npm run koy-kontrol   (haritayı da görmek için: npm run koy-kontrol -- harita)
// Anahtar, kapı ve yuvalar ulaşılabilir mi? Sandıklar kırılmadan bölüm bitiyor mu? Eşyalar yolun üstünde mi?
import { KOYLER, OLCEK } from '../src/veri/koyler.js';
import { Dunya } from '../src/oyun/dunya.js';
import { Mahalleler } from '../src/oyun/mahalle.js';

let hata = 0;
for (const koy of KOYLER.filter((k) => k.hazir)) {
  const sorun = [];
  const d = new Dunya(koy);
  const { zemin } = d;
  zemin.gelgit('tam'); // Alçak iskeleler ve tekneler birlikte; sırayla açıldıklarında da varılabildiği aşağıda ayrıca denetlenir
  d.yollariYenile();
  const bas = zemin.hucre(d.baslangic.x, d.baslangic.z);
  const acikYol = zemin.uzakliklar(bas);
  const yer = (o) => zemin.hucre(o.x, o.z);
  const adlar = { anahtar: d.anahtar, kapı: d.kapi, ...Object.fromEntries(d.yuvalar.map((y, i) => [`${i + 1}. yuva`, y])), ...Object.fromEntries(d.dusmanlar.map((y, i) => [`${i + 1}. düşman`, y])) };
  for (const [ad, o] of Object.entries(adlar)) if (yer(o) < 0 || acikYol[yer(o)] === Infinity) sorun.push(`${ad} ulaşılamıyor`);
  for (const e of d.engeller) if (zemin.alan(e.x, e.z) < 0.05) sorun.push(`${e.tur} yolun dışında: ${e.x / OLCEK}, ${e.z / OLCEK}`);
  for (const [, x, y] of koy.evler) if (zemin.alan(x * OLCEK, y * OLCEK) > -0.4) sorun.push(`ev yolun üstünde: ${x}, ${y}`);
  const kapaliYol = zemin.uzakliklar(bas, d.kapali);
  for (const y of d.dusmanlar) if (kapaliYol[yer(y)] < 5) sorun.push(`düşman başlangıca çok yakın: ${y.x / OLCEK}, ${y.z / OLCEK}`);
  const m = d.mahalle;
  // Her yuva, menzil güçlendirmesi olmadan bombalanabilmeli
  for (const y of d.yuvalar) {
    let vurulur = false;
    zemin.daireHucreleri(y.x, y.z, 1.6, (n) => {
      const h = zemin.hucreYeri(n);
      vurulur ||= !d.kapali[n] && zemin.alan(h.x, h.z) >= 0.3 && d.etkiAlani({ x: h.x, z: h.z, menzil: 1 }).vurulan.has(y);
    });
    if (!vurulur) sorun.push(`yuva bombalanamıyor: ${y.x / OLCEK}, ${y.z / OLCEK}`);
    if (zemin.alan(y.x, y.z) < -0.2) sorun.push(`yuva yolun dışında: ${y.x / OLCEK}, ${y.z / OLCEK}`);
  }
  // Yanına yürünen her mangal, menzil güçlendirmesi olmadan yakılabilmeli
  for (const y of d.mangallar.filter((k) => !k.uzak && !k.yol)) {
    let yanar = 0;
    zemin.daireHucreleri(y.x, y.z, 1.7, (n) => {
      const h = zemin.hucreYeri(n);
      if (!d.kapali[n] && zemin.alan(h.x, h.z) >= 0.3 && d.etkiAlani({ x: h.x, z: h.z, menzil: 1 }).vurulan.has(y)) yanar++;
    });
    if (yanar < 3) sorun.push(`mangal bombayla yakılamıyor: ${y.x / OLCEK}, ${y.z / OLCEK} (yol dışında ${zemin.alan(y.x, y.z).toFixed(2)})`);
  }
  // Hazine ve mangallar yolu tıkamasın: sandıklar kırılıp geçitler açılınca her hazinenin yanına varılabilmeli
  const kati = new Uint8Array(zemin.acik.length);
  for (const e of [...d.hazineler, ...d.mangallar, ...d.yuvalar, ...d.kampanalar, ...d.fenerler, ...d.zipziplar]) zemin.daireHucreleri(e.x, e.z, e.r + 0.2, (n) => { kati[n] = 1; });
  const sade = zemin.uzakliklar(bas, kati);
  for (const h of [...d.hazineler, ...d.gecitler]) {
    let varilir = false;
    zemin.daireHucreleri(h.x, h.z, h.r + 0.5, (n) => { varilir ||= sade[n] < Infinity; });
    if (!varilir) sorun.push(`yanına varılamıyor: ${h.icerik ?? h.tur} ${h.x / OLCEK}, ${h.z / OLCEK}`);
  }
  // Her mahalle kendi içinde de dolaşılabilmeli: geçitleri kapalıyken bile bir ucundan öbürüne yol olmalı
  const kapaliyken = new Uint8Array(zemin.acik.length); // Yuvalar yıkılabildiği için sayılmaz
  for (const e of [...d.hazineler, ...d.mangallar, ...d.kampanalar, ...d.fenerler, ...d.zipziplar]) zemin.daireHucreleri(e.x, e.z, e.r + 0.2, (n) => { kapaliyken[n] = 1; });
  for (const g of d.gecitler) zemin.daireHucreleri(g.x, g.z, g.r + 0.2, (n) => { kapaliyken[n] = 1; });
  for (let no = 0; no < m.sayi; no++) {
    const icinde = [...m.hucreler].flatMap((v, n) => (v === no && !kapaliyken[n] ? [n] : []));
    const enGenis = icinde.reduce((en, n) => {
      if (en.gorulen.has(n)) return en;
      const u = zemin.uzakliklar(n, kapaliyken);
      const parca = icinde.filter((k) => u[k] < Infinity);
      parca.forEach((k) => en.gorulen.add(k));
      en.parcalar.push(parca);
      return en;
    }, { gorulen: new Set(), parcalar: [] }).parcalar.filter((p) => p.length >= 5);
    if (enGenis.length > 1) sorun.push(`${m.adlar[no] ?? no} ikiye bölünmüş: ${enGenis.map((p) => { const y = zemin.hucreYeri(p[p.length >> 1]); return `${p.length} hücre (${y.x / OLCEK | 0}, ${y.z / OLCEK | 0})`; }).join(' / ')}`);
  }
  if (koy.mahalleler && m.sayi !== koy.mahalleler.length) sorun.push(`${koy.mahalleler.length} mahalle yazılı, geçitler ${m.sayi} parçaya ayırıyor`);
  for (const b of d.gecitler) if (m.yanlar.get(b.id).size !== 2) sorun.push(`geçit iki mahalleyi ayırmıyor: ${b.x / OLCEK}, ${b.z / OLCEK}`);
  // Zindan çözülüyor mu? Eldekilerle açılabilen geçitler sırayla açılır.
  const eldeki = new Set(koy.esyalar), sirasi = [m.adlar[[...m.acik][0]]];
  let kalan = [...d.gecitler], anahtarlar = 0;
  for (let degisti = true; degisti;) {
    degisti = false;
    for (const h of d.hazineler) if (m.acik.has(h.mahalle) && !eldeki.has(h.id)) { eldeki.add(h.id); eldeki.add(h.icerik); anahtarlar += h.icerik === 'kucukAnahtar'; degisti = true; }
    const yakilir = (v) => m.acik.has(v.mahalle) && (!v.uzak || v.yol === 'lav' || eldeki.has(v.yol === 'funye' ? 'funye' : v.yol === 'vagon' || v.yol === 'zipzip' ? 'cizme' : zemin.su(v.x, v.z) ? 'samandira' : 'cizme'));
    const acilir = {
      barikat: () => true, catlak: () => true, kaya: () => eldeki.has('kayaKiran'), kilit: () => anahtarlar > 0, surgu: (g) => m.acik.has(m.no(g.ek)), muhur: () => m.acik.has(d.anahtar.mahalle),
      mangal: (g) => d.mangallar.filter((v) => v.grup === g.ek).every(yakilir),
    };
    const g = kalan.find((v) => [...m.yanlar.get(v.id)].some((y) => m.acik.has(y)) && acilir[v.tur](v));
    if (!g) continue;
    if (g.tur === 'kilit') anahtarlar--;
    kalan = kalan.filter((v) => v !== g);
    for (const y of m.gecitAc(g.id)) sirasi.push(`${m.adlar[y]} (${g.tur})`);
    degisti = true;
  }
  // Küçük anahtarı hangi kilide harcarsa harcasın oyuncu tıkanmamalı. Lavlı köyde alttaki kattan hiçbir şey almadan çıkmış da olabilir
  const katlar = koy.lav?.katlar.map((y) => y * OLCEK);
  const kat = (v) => { if (!katlar) return 0; let k = 0; while (k < katlar.length - 1 && v.z < katlar[k + 1]) k++; return k; };
  const mKat = Array.from({ length: m.sayi }, (_, n) => kat({ z: ortaZ(n) }));
  function ortaZ(n) { let t = 0, s = 0; m.hucreler.forEach((v, i) => { if (v === n) { t += zemin.hucreYeri(i).z; s++; } }); return t / s; }
  const mangalKat = (v) => mKat[v.mahalle];
  const denendi = new Map();
  // acik: girilen mahalleler, acilan: açılan geçitler, anahtar: eldeki küçük anahtar
  const biter = (acikM, acilan, anahtar, alinan) => {
    acikM = new Set(acikM); acilan = new Set(acilan); alinan = new Set(alinan);
    const enUst = () => Math.max(...[...acikM].map((n) => mKat[n]));
    for (let degisti = true; degisti;) {
      degisti = false;
      const u = enUst();
      if (acikM.has(d.anahtar.mahalle)) return true;
      for (const h of d.hazineler) if (h.icerik === 'kucukAnahtar' && acikM.has(h.mahalle) && !alinan.has(h.id) && mKat[h.mahalle] === u) { alinan.add(h.id); anahtar++; degisti = true; }
      for (const g of d.gecitler) {
        if (acilan.has(g.id) || g.tur === 'kilit') continue;
        const yan = [...m.yanlar.get(g.id)];
        if (!yan.some((n) => acikM.has(n) && mKat[n] === u)) continue;
        if (g.tur === 'muhur' || (g.tur === 'surgu' && !acikM.has(m.no(g.ek)))) continue;
        if (g.tur === 'mangal' && !d.mangallar.filter((v) => v.grup === g.ek).every((v) => acikM.has(v.mahalle) && mangalKat(v) === u)) continue;
        const hedef = yan.find((n) => !acikM.has(n));
        if (hedef !== undefined && mKat[hedef] > u) continue; // Üst kata çıkış aşağıda ayrıca denenir
        acilan.add(g.id); yan.forEach((n) => acikM.add(n)); degisti = true;
      }
    }
    const ad = [[...acikM].sort(), [...acilan].sort(), anahtar].join('|');
    if (denendi.has(ad)) return denendi.get(ad);
    denendi.set(ad, true);
    const u = enUst();
    // Buradan yapılabilecek bütün seçimler: her kilit ve üst kata her çıkış. Hepsi sona varmalı, en az biri de olmalı
    const secim = d.gecitler.filter((g) => {
      if (acilan.has(g.id) || g.tur === 'muhur') return false;
      const yan = [...m.yanlar.get(g.id)];
      if (!yan.some((n) => acikM.has(n) && mKat[n] === u)) return false;
      if (g.tur === 'kilit') return anahtar > 0;
      if (g.tur === 'mangal') return d.mangallar.filter((v) => v.grup === g.ek).every((v) => acikM.has(v.mahalle) && mangalKat(v) === u);
      return g.tur !== 'surgu';
    });
    const sonuc = secim.length > 0 && secim.every((g) => {
      const yeni = [...m.yanlar.get(g.id)], yukari = Math.max(...yeni.map((n) => mKat[n])) > u;
      // Üst kata çıkan, alttakileri toplamamış olabilir: en kötüsü denenir
      return biter([...acikM, ...yeni], [...acilan, g.id], yukari ? 0 : anahtar - (g.tur === 'kilit'), alinan);
    });
    denendi.set(ad, sonuc);
    if (!sonuc && !biter.yer) biter.yer = `açık: ${[...acikM].map((n) => m.adlar[n]).join(', ')}; anahtar ${anahtar}`;
    return sonuc;
  };
  if (!biter(new Mahalleler(zemin, d.gecitler, d.baslangic).acik, [], 0, [])) sorun.push(`oyuncu tıkanabilir (${biter.yer})`);
  // Zıpzıp mantarla yakılan mangal: mantarın yanındaki noktalardan itilen bomba sekip varabilmeli
  for (const v of d.mangallar.filter((k) => k.yol === 'zipzip')) {
    let varan = 0;
    for (const z of d.zipziplar) if (Math.hypot(z.x - v.x, z.z - v.z) < 8) zemin.daireHucreleri(z.x, z.z, 2.2, (n) => {
      const y = zemin.hucreYeri(n), u = Math.hypot(z.x - y.x, z.z - y.z);
      if (zemin.alan(y.x, y.z) < 0.3 || u < 1.2 || !zemin.gorus(y.x, y.z, z.x, z.z, 0.05)) return;
      const b = { id: 1, x: y.x, z: y.z, sure: 9, menzil: 1, kayma: [(z.x - y.x) / u, (z.z - y.z) / u] };
      const oy = d.oyuncu; d.oyuncu = { ...oy, samandira: true, cizme: true }; d.bombalar = [b];
      for (let t = 0; t < 180 && b.kayma; t++) d.kaydir(b, 1 / 60);
      d.oyuncu = oy; d.bombalar = [];
      varan += d.etkiAlani(b).vurulan.has(v);
    });
    if (varan < 4) sorun.push(`zıpzıp mangala bomba sekmiyor: ${v.x / OLCEK | 0}, ${v.z / OLCEK | 0} (${varan})`);
    if (!v.uzak) sorun.push(`zıpzıp mangalın yanına yürünüyor: ${v.x / OLCEK | 0}, ${v.z / OLCEK | 0}`);
  }
  d.olaylar = [];
  if (kalan.length) sorun.push(`açılamayan geçit: ${kalan.map((g) => g.tur).join(', ')}`);
  // Raylar: üstünde eşya olmaz, vagonla yakılan mangala bomba yetişir
  if (d.vagonlar.length) {
    const esya = { kırılan: d.engeller, geçit: d.gecitler, hazine: d.hazineler, yuva: d.yuvalar, mangal: d.mangallar, anahtar: [d.anahtar], kapı: [d.kapi], başlangıç: [d.baslangic] };
    for (const [ad, liste] of Object.entries(esya)) for (const e of liste) if (zemin.raya(e.x, e.z) < 0.5 + (e.r ?? 0.3)) sorun.push(`${ad} rayın üstünde: ${e.x / OLCEK | 0}, ${e.z / OLCEK | 0} (${zemin.raya(e.x, e.z).toFixed(2)})`);
    for (const [, x, y] of koy.evler) if (zemin.raya(x * OLCEK, y * OLCEK) < 1.35) sorun.push(`ev rayın üstünde: ${x}, ${y}`);
    for (const [ad, x, y] of koy.susler ?? []) if (zemin.raya(x * OLCEK, y * OLCEK) < 1.1 || zemin.alan(x * OLCEK, y * OLCEK) > -0.4) sorun.push(`${ad} rayın ya da yolun üstünde: ${x}, ${y}`);
    for (const v of d.mangallar.filter((k) => k.yol)) {
      // Bomba konabilecek ray noktalarından patlayınca mangala varan aralık, saniye olarak
      const say = (sure) => zemin.raylar.reduce((t, { ray }) => {
        let n = 0;
        for (let s = 0; s < ray.boy; s += 0.2) {
          const a = ray.yer(s);
          if (zemin.alan(a.x, a.z) < -0.6 || m.bul(a.x, a.z) !== v.mahalle) continue; // Yanından da konur
          const vurur = (k) => d.etkiAlani({ ...ray.yer(s + ray.hiz * k), menzil: 1 }).vurulan.has(v);
          if (sure ? vurur(sure) : Array.from({ length: 40 }, (_, i) => 1 + i * 0.3).some(vurur)) n += 0.2 / ray.hiz;
        }
        return t + n;
      }, 0);
      const sn = say(v.yol === 'vagon' ? 2.5 : 0);
      if (sn < 0.75) sorun.push(`vagon bu mangala bomba yetiştiremiyor: ${v.x / OLCEK}, ${v.z / OLCEK} (${sn.toFixed(2)} sn)`);
      if (v.yol === 'funye' && say(2.5) > 0) sorun.push(`Fünye olmadan da yakılıyor: ${v.x / OLCEK}, ${v.z / OLCEK}`);
      if (!v.uzak) sorun.push(`vagon mangalının yanına yürünüyor: ${v.x / OLCEK}, ${v.z / OLCEK}`);
    }
  }
  if (koy.boss && m.bul(koy.boss.alan[0] * OLCEK, koy.boss.alan[1] * OLCEK) !== d.anahtar.mahalle) sorun.push('boss anahtarın mahallesinde değil');
  if (d.gelgit) {
    // Suyun bastığı yerde eşya olmaz
    const esya = { kırılan: d.engeller, geçit: d.gecitler, hazine: d.hazineler, yuva: d.yuvalar, düşman: d.dusmanlar, kampana: d.kampanalar, anahtar: [d.anahtar], kapı: [d.kapi], başlangıç: [d.baslangic] };
    for (const [ad, liste] of Object.entries(esya)) for (const e of liste) if (!zemin.kuru(e.x, e.z, 0.05)) sorun.push(`${ad} suyun bastığı yerde: ${e.x / OLCEK | 0}, ${e.z / OLCEK | 0}`);
    for (const e of d.engeller) if (zemin.alan(e.x, e.z, zemin.alcakDeger) > 0 || zemin.alan(e.x, e.z, zemin.tekneDeger) > 0) sorun.push(`iskele ya da tekne ağzında ${e.tur}: ${e.x / OLCEK | 0}, ${e.z / OLCEK | 0}`);
    for (const [ad, x, y] of koy.susler ?? []) if (['kayik', 'samandira'].includes(ad)) {
      const a = zemin.alan(x * OLCEK, y * OLCEK), pay = ad === 'kayik' ? 0.8 : 0.4;
      if (a > -pay || zemin.kiyi(x * OLCEK, y * OLCEK) > -pay) sorun.push(`${ad} iskeleye ya da kıyıya biniyor: ${x}, ${y} (${a.toFixed(1)}, kıyı ${zemin.kiyi(x * OLCEK, y * OLCEK).toFixed(1)})`);
    }
    // Sular dönerken yalnız kuru yerde beklenebilir: köyün her kuru yerine, geçitler açıkken, sırayla iki su kullanılarak varılmalı
    const { alcak, yuksek } = zemin.durumlar;
    const kuru = Uint8Array.from(alcak.acik, (v, n) => v && yuksek.acik[n]);
    const varilan = new Set([bas]);
    for (let onceki = 0; onceki !== varilan.size;) {
      onceki = varilan.size;
      for (const ad of ['alcak', 'yuksek']) {
        zemin.gelgit(ad);
        const sira = [...varilan], gorulen = new Set(sira);
        for (const n of sira) zemin.komsular(n, kati, (k) => { if (!gorulen.has(k)) { gorulen.add(k); sira.push(k); } });
        for (const n of gorulen) if (kuru[n]) varilan.add(n);
      }
    }
    zemin.gelgit('tam');
    const kalanlar = new Map();
    m.hucreler.forEach((v, n) => { if (v >= 0 && kuru[n] && !kati[n] && !varilan.has(n)) kalanlar.set(v, [...(kalanlar.get(v) ?? []), n]); });
    for (const [v, l] of kalanlar) if (l.length > 8) { const y = zemin.hucreYeri(l[l.length >> 1]); sorun.push(`${m.adlar[v]}: gelgitle varılamayan yer, ${l.length} hücre (${y.x / OLCEK | 0}, ${y.z / OLCEK | 0})`); }
    // Kuru bir parça, bombadan kaçacak kadar uzun olmalı
    const gezilen = new Set();
    for (let n = 0; n < kuru.length; n++) {
      if (!kuru[n] || gezilen.has(n)) continue;
      const parca = [n]; gezilen.add(n);
      zemin.gelgit('alcak');
      for (const k of parca) zemin.komsular(k, null, (q) => { if (kuru[q] && !gezilen.has(q)) { gezilen.add(q); parca.push(q); } });
      const uz = Math.max(...parca.map((k) => { const a = zemin.hucreYeri(k), b = zemin.hucreYeri(parca[0]); return Math.hypot(a.x - b.x, a.z - b.z); }));
      if (parca.length > 3 && uz < 3) { const y = zemin.hucreYeri(n); sorun.push(`kuru yer çok kısa, bombadan kaçılamaz: ${y.x / OLCEK | 0}, ${y.z / OLCEK | 0}`); }
    }
    zemin.gelgit('tam');
  }
  if (process.argv.includes('harita')) {
    const harf = (x, z) => {
      const yakin = (l, r = 0.45) => l.some((o) => Math.hypot(o.x - x, o.z - z) < r);
      if (yakin([d.baslangic])) return '@'; if (yakin([d.anahtar])) return 'A'; if (yakin([d.kapi])) return 'K';
      if (yakin(d.gecitler, 0.6)) return '#'; if (yakin(d.yuvalar)) return 'Y'; if (yakin(d.mangallar, 0.3)) return 'M'; if (yakin(d.hazineler, 0.4)) return 'H'; if (yakin(d.engeller, 0.3)) return 'x'; if (yakin(d.dusmanlar, 0.3)) return '!';
      const tur = zemin.tur(x, z);
      if (tur === 'alcak') return '~'; if (tur === 'tekne') return '='; if (zemin.raya(x, z) < 0.15) return '+'; if (tur === 'deniz') return '.';
      if (zemin.alan(x, z) >= 0) return zemin.tarlada(x, z) ? '"' : String(m.bul(x, z));
      return koy.evler.some(([, a, b]) => Math.abs(a * OLCEK - x) < 0.9 && Math.abs(b * OLCEK - z) < 0.6) ? 'e' : ' ';
    };
    for (let z = 0.2; z < d.boy; z += 0.4) console.log(Array.from({ length: Math.ceil(d.en / 0.2) }, (_, i) => harf(i * 0.2, z)).join(''));
  }
  console.log(`${koy.no}. ${koy.ad}: ${sorun.length ? sorun.join('; ') : `tamam. Anahtara yol ${acikYol[yer(d.anahtar)].toFixed(0)} adım`}\n   ${sirasi.join(' > ')}`);
  hata += sorun.length;
}
process.exitCode = hata ? 1 : 0;
