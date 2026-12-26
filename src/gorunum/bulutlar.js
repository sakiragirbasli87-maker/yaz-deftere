// Henüz açılmamış mahalleleri örten pamuk bulutlar. Mahalle açılınca barikattan dışa doğru dağılırlar.
import { Color, Matrix4, Vector3 } from 'three';
import { modelOlustur } from '../modeller/index.js';
import { katmanli, rastgeleUret } from '../modeller/boyama.js';
import { boyaliMalzeme } from '../modeller/malzeme.js';
import { cogalt } from './cogaltma.js';

const ARA = 1.2; // İki topak arası
const TASMA = 5; // Köyün dışında örtülen kuşak
const EN_COK = 420; // Aynı anda ekranda olabilecek topak
const matris = new Matrix4();
const olcek = new Vector3();

export function bulutlarOlustur({ zemin, mahalle, en, boy, mangallar }, [acik, koyu]) {
  const r = rastgeleUret(4711);
  const yollar = [];
  mahalle.hucreler.forEach((m, n) => { if (m >= 0 && (n + Math.floor(n / zemin.sutun)) % 2 === 0) yollar.push({ m, ...zemin.hucreYeri(n) }); });
  const topaklar = [];
  let sira = 0;
  for (let z = -TASMA; z < boy + TASMA; z += ARA * 0.88, sira++) for (let x = -TASMA + (sira % 2) * ARA * 0.5; x < en + TASMA; x += ARA) {
    const t = { x: x + (r() - 0.5) * 0.4, z: z + (r() - 0.5) * 0.35, don: r() * 6.28, faz: r() * 6.28, tam: 0.92 + r() * 0.3, gecik: 0, boy: 0 };
    // En yakın mahalle bulutun sahibidir; öbür mahallelere uzaklığı, kenarda ne kadar küçüleceğini belirler
    const uz = new Array(mahalle.sayi).fill(Infinity);
    for (const y of yollar) {
      const dz = y.z - t.z;
      // Kamera güneyden baktığı için bulut, kuzeyindeki yolu daha çok örter
      const d = Math.hypot(y.x - t.x, dz < 0 ? dz * 0.55 : dz);
      if (d < uz[y.m]) uz[y.m] = d;
    }
    t.mahalle = uz.indexOf(Math.min(...uz));
    t.uz = uz;
    topaklar.push(t);
  }
  // Mangal, mahallesi açılınca bulutun altında kalmaz
  for (const t of topaklar) t.mangal = mangallar.filter((m) => Math.hypot(m.x - t.x, t.z < m.z ? m.z - t.z : (t.z - m.z) * 0.7) < 1.7).map((m) => m.mahalle);
  const hedefBoy = (t) => {
    if (mahalle.acik.has(t.mahalle) || t.mangal.some((m) => mahalle.acik.has(m))) return 0;
    let yakin = Infinity;
    for (const m of mahalle.acik) yakin = Math.min(yakin, t.uz[m]);
    const s = Math.min(1, (yakin - 1.05) / 1.1);
    return s < 0.35 ? 0 : s * t.tam;
  };
  for (const t of topaklar) t.boy = hedefBoy(t);

  const cizim = cogalt(modelOlustur('bulut'), EN_COK);
  const malzeme = boyaliMalzeme(), renk = new Color(), a = new Color(acik), k = new Color(koyu);
  // Bulut denizi tek renk durmasın: köyün iki tonu arasında geniş lekelerle değişir
  for (const t of topaklar) t.renk = renk.lerpColors(a, k, Math.min(1, Math.max(0, (katmanli(t.x * 0.22 + 3, t.z * 0.3 + 8) - 0.32) * 2.6))).clone();
  for (const m of cizim.grup.children) { m.castShadow = m.receiveShadow = false; m.material = malzeme; m.setColorAt(0, renk); }

  return {
    grup: cizim.grup,
    ac(x, z) {
      for (const t of topaklar) t.gecik = Math.hypot(t.x - x, t.z - z) * 0.09;
    },
    guncelle(dt, zaman, gorunur) {
      let i = 0;
      for (const t of topaklar) {
        if (!t.boy) continue;
        if (t.gecik > 0) t.gecik -= dt;
        else {
          const h = hedefBoy(t);
          t.boy = h ? t.boy + (h - t.boy) * Math.min(1, dt * 4) : Math.max(0, t.boy - dt * 1.7);
        }
        if (t.boy < 0.02 || i >= EN_COK || !gorunur(t.x, t.z, 1.6)) continue;
        const cozulme = Math.max(0, 1 - t.boy / t.tam) * (mahalle.acik.has(t.mahalle) ? 1 : 0);
        const s = t.boy * (1 + Math.sin(zaman * 0.9 + t.faz) * 0.035);
        matris.makeRotationY(t.don + cozulme * 1.5).scale(olcek.setScalar(s));
        matris.setPosition(t.x + Math.sin(zaman * 0.35 + t.faz) * 0.07, 0.72 * t.boy + cozulme * 1.3, t.z);
        for (const m of cizim.grup.children) m.setColorAt(i, t.renk);
        cizim.yaz(i++, matris);
      }
      for (const m of cizim.grup.children) m.instanceColor.needsUpdate = true;
      cizim.sayi(i);
      cizim.grup.visible = i > 0;
    },
    // Nokta bulutun altında mı?
    ortulu: (v) => !mahalle.acik.has(v.mahalle),
  };
}
