// Havada süzülen polen, toz, spor ve kıvılcım. Yalnızca süs; köyü örtmeyecek kadar seyrek.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, NormalBlending, Points, PointsMaterial } from 'three';

const TAVAN = 7;
const PAY = 5; // Arenanın dışına taşan alan (kare)
let nokta;

export function noktaDokusu() {
  if (nokta) return nokta;
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const b = c.getContext('2d');
  const g = b.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.45, 'rgba(255,255,255,.85)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  b.fillStyle = g;
  b.fillRect(0, 0, 32, 32);
  return (nokta = new CanvasTexture(c));
}

// yon: -1 yağar, 1 yükselir; hiz: 1 kıvılcım, küçüldükçe havada asılı kalır; parlak: ışık gibi eklenir; ustte: gecenin örtüsünün üstünde
export function havaOlustur({ renk, yon, adet, boy, hiz = 1, parlak = yon > 0, ustte = false }, en, derinlik) {
  const yer = new Float32Array(adet * 3);
  for (let i = 0; i < adet; i++) {
    yer.set([Math.random() * (en + PAY * 2) - PAY, Math.random() * TAVAN, Math.random() * (derinlik + PAY * 2) - PAY], i * 3);
  }
  const konum = new BufferAttribute(yer, 3);
  const nesne = new Points(new BufferGeometry().setAttribute('position', konum), new PointsMaterial({
    map: noktaDokusu(), color: renk, size: boy * 2, transparent: true, depthWrite: false,
    blending: parlak ? AdditiveBlending : NormalBlending,
  }));
  nesne.frustumCulled = false;
  if (ustte) nesne.renderOrder = 902;
  return {
    nesne,
    guncelle(dt, t) {
      for (let i = 0; i < adet; i++) {
        yer[i * 3] += Math.sin(t * 0.9 + i) * dt * 0.35;
        let y = yer[i * 3 + 1] + yon * hiz * dt * (0.7 + (i % 5) * 0.16);
        if (y < 0 || y > TAVAN) y = yon > 0 ? 0 : TAVAN;
        yer[i * 3 + 1] = y;
      }
      konum.needsUpdate = true;
    },
  };
}
