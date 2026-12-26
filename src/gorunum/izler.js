// Patlamanın ardında kalanlar: bir anlık ışık ve yerde yavaşça solan is lekesi
import { AdditiveBlending, CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { rastgeleUret } from '../modeller/boyama.js';
import { PARLAK } from '../modeller/malzeme.js';

const IS_SAYISI = 10, IS_SURESI = 7, PARLAMA = 0.32;
let isDokusu;

function isCiz() {
  const t = document.createElement('canvas'), r = rastgeleUret(77);
  t.width = t.height = 128;
  const c = t.getContext('2d');
  const leke = (x, y, cap, a) => {
    const g = c.createRadialGradient(x, y, 0, x, y, cap);
    g.addColorStop(0, `rgba(40,18,38,${a})`);
    g.addColorStop(1, 'rgba(40,18,38,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  };
  leke(64, 64, 44, 0.75);
  for (let i = 0; i < 16; i++) { // Dışa savrulan dil dil is
    const a = (i / 16) * Math.PI * 2 + r() * 0.3, u = 26 + r() * 16;
    for (let k = 0; k < 4; k++) leke(64 + Math.cos(a) * (u + k * 4), 64 + Math.sin(a) * (u + k * 4), 9 - k * 1.7, 0.4);
  }
  return new CanvasTexture(t);
}

export function izlerOlustur() {
  const grup = new Group(), geo = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const havuz = Array.from({ length: IS_SAYISI }, (_, i) => {
    const m = new Mesh(geo, new MeshBasicMaterial({ map: isDokusu ??= isCiz(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.visible = false;
    m.position.y = 0.012 + i * 0.001;
    grup.add(m);
    return { m, sure: 0 };
  });
  const isik = Array.from({ length: 5 }, () => {
    const m = new Mesh(geo, new MeshBasicMaterial({ map: PARLAK('#ffffff').map, color: '#ffb35a', transparent: true, blending: AdditiveBlending, depthWrite: false }));
    m.visible = false;
    m.position.y = 0.06;
    grup.add(m);
    return { m, sure: 0 };
  });
  let sira = 0;
  return {
    grup,
    // yerde: su ya da uçurum üstünde is kalmaz
    patladi(x, z, yerde) {
      const p = isik[sira % isik.length];
      p.sure = PARLAMA;
      p.m.position.set(x, p.m.position.y, z);
      if (yerde) {
        const q = havuz[sira % IS_SAYISI];
        q.sure = IS_SURESI;
        q.m.position.set(x, q.m.position.y, z);
        q.m.rotation.y = sira * 2.1;
        q.m.scale.setScalar(2);
      }
      sira++;
    },
    guncelle(dt) {
      for (const q of havuz) {
        if (q.sure <= 0) { q.m.visible = false; continue; }
        q.sure -= dt;
        q.m.visible = q.sure < IS_SURESI - 0.12;
        q.m.material.opacity = Math.max(0, Math.min(1, q.sure / 3)) * 0.8;
      }
      for (const p of isik) {
        p.sure -= dt;
        if (!(p.m.visible = p.sure > 0)) continue;
        const k = p.sure / PARLAMA;
        p.m.scale.setScalar(3 + (1 - k) * 3);
        p.m.material.opacity = k * 0.8;
      }
    },
  };
}
