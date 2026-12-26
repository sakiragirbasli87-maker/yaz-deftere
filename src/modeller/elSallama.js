import { Quaternion, Vector3 } from 'three';

// Kuruş'un menüdeki selamı. Dosyadaki hareketin üstüne yalnızca sağ kolu ve başı oynatır.
const SURE = 2.6, ARA = 2.4; // Sallama süresi ve iki selam arasındaki dinlenme (saniye)
const GECIKME = 0.35; // Menü açılınca hemen başlamaz, göz önce Kuruş'u bulsun
const HIZ = 11; // Bileğin sağa sola gidip gelme hızı
const UZAMA = 0.45; // Kolu kısa, kafası büyük: selamda kol biraz uzar ki el yüzün yanında görünsün
const Y = new Vector3(0, 1, 0);

export function elSallama(nesne) {
  const kemik = (ad) => nesne.getObjectByName(ad);
  const ust = kemik('ustKolR'), alt = kemik('altKolR'), el = kemik('elR'), kafa = kemik('kafa');
  if (!ust || !alt || !el || !kafa) return null;
  const kemikler = [ust, alt, el, kafa], asil = kemikler.map((k) => k.quaternion.clone());
  const altYer = alt.position.clone(), elYer = el.position.clone();
  const kokQ = new Quaternion(), anaQ = new Quaternion(), fark = new Quaternion(), hedef = new Vector3(), simdi = new Vector3();
  let t = 0, degisti = false;

  // Kemiği, modele göre verilen yöne w oranında çevirir (kemikler kendi +Y yönünde uzar)
  const yonelt = (k, x, y, z, w) => {
    k.parent.getWorldQuaternion(anaQ).invert();
    hedef.set(x, y, z).normalize().applyQuaternion(kokQ).applyQuaternion(anaQ);
    fark.setFromUnitVectors(simdi.copy(Y).applyQuaternion(k.quaternion), hedef);
    k.quaternion.premultiply(anaQ.identity().slerp(fark, w));
    k.updateMatrixWorld(true);
  };

  return {
    // Hareket dosyası kolu her karede yeniden yazmayabilir: kendi değişikliğimizi önce geri al
    once() {
      if (degisti) {
        kemikler.forEach((k, i) => k.quaternion.copy(asil[i]));
        alt.position.copy(altYer);
        el.position.copy(elYer);
      }
      degisti = false;
    },
    sonra(acik, dt) {
      if (!acik) { t = 0; return; }
      t += dt;
      const s = (t - GECIKME) % (SURE + ARA);
      if (s <= 0 || s >= SURE) return;
      const w = yumusakGec(Math.min(s / 0.4, (SURE - s) / 0.45)), salla = Math.sin(s * HIZ) * w;
      kemikler.forEach((k, i) => asil[i].copy(k.quaternion));
      altYer.copy(alt.position);
      elYer.copy(el.position);
      degisti = true;
      alt.position.multiplyScalar(1 + UZAMA * w);
      el.position.multiplyScalar(1 + UZAMA * w);
      nesne.updateWorldMatrix(true, true);
      nesne.getWorldQuaternion(kokQ);
      yonelt(ust, -1, 0.5, 0.3, w);
      yonelt(alt, -0.62 + salla * 0.4, 1, 0.22, w);
      yonelt(el, -0.5 + salla * 0.7, 1, 0.12, w);
      kafa.quaternion.multiply(fark.setFromAxisAngle(simdi.set(0, 0, 1), 0.1 * w + salla * 0.025));
    },
  };
}

const yumusakGec = (k) => { const x = Math.max(0, Math.min(1, k)); return x * x * (3 - 2 * x); };
