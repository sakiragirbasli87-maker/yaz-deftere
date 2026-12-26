// Karakterleri oyunun kendi ışığı ve malzemesiyle gösteren küçük sahne.
import { Color, DirectionalLight, Group, HemisphereLight, PCFShadowMap, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { boya, grup, kaynak, silindir } from '../../src/modeller/sekiller.js';
import { glbModeli } from '../../src/modeller/glb.js';
import { modelOlustur } from '../../src/modeller/index.js';
import { kestane, koz, piril } from './adaylar.js';
import { cakil, ibik, leblebi } from './adaylar2.js';

export const ADAYLAR = {
  koz, piril, kestane, leblebi, cakil, ibik,
  eski: () => modelOlustur('oyuncu'), kazanbas: () => modelOlustur('kazanbas'), fitilhan: () => modelOlustur('fitilhan'),
};
// Blender'dan çıkan GLB'yi listeye ekler. Üzgün ağız ayrı bir biçim anahtarıdır.
export async function glbEkle(ad, yol) {
  if (ADAYLAR[ad]) return;
  const uret = await glbModeli(yol);
  ADAYLAR[ad] = () => {
    const m = uret(), govdeler = [];
    m.nesne.traverse((n) => { if (n.morphTargetInfluences) govdeler.push(n); n.frustumCulled = false; });
    let uzgun = 0;
    return { nesne: m.nesne, guncelle(d, dt, t) {
      m.guncelle?.(d, dt, t);
      uzgun += ((d.animasyon === 'uzul' ? 1 : 0) - uzgun) * Math.min(1, dt * 7);
      for (const g of govdeler) g.morphTargetInfluences[0] = uzgun;
    } };
  };
}
const kursu = (r) => grup(kaynak(`kursu${r}`, () => [
  silindir(boya('#8bd45a', { alt: '#5fb544', arasi: [-0.1, 0.05] }), r, 0.12, [0, -0.06, 0], r * 0.98), silindir(boya('#b9774a', { alt: '#7a4530', arasi: [-0.42, -0.1] }), r * 0.9, 0.34, [0, -0.28, 0], r * 0.98),
]));

export function podyum(tuval, { zemin = true, arka = '#bfe3f0' } = {}) {
  const cizici = new WebGLRenderer({ canvas: tuval, antialias: true, alpha: true });
  cizici.shadowMap.enabled = true;
  cizici.shadowMap.type = PCFShadowMap;
  const sahne = new Scene();
  sahne.background = new Color(arka);
  const gunes = new DirectionalLight('#ffe3a8', 2.75);
  gunes.position.set(-4, 9, 5.5);
  gunes.castShadow = true;
  gunes.shadow.mapSize.set(2048, 2048);
  gunes.shadow.normalBias = 0.02;
  gunes.shadow.radius = 5;
  Object.assign(gunes.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
  sahne.add(new HemisphereLight('#fff1d6', '#9a94d0', 1.95), gunes);
  const kamera = new PerspectiveCamera(26, 1, 0.5, 60);
  const depo = new Map();
  let dizilen = [];
  // liste: [{ ad, x, boy }]
  function diz(liste, uzak, egim = 0.13, bakisY = 0.62) {
    for (const d of dizilen) sahne.remove(d.kok);
    dizilen = liste.map(({ ad, x = 0, boy = 1, r = 0.62 }) => {
      if (!depo.has(ad)) depo.set(ad, ADAYLAR[ad]());
      const model = depo.get(ad), don = new Group(), kok = new Group();
      don.add(model.nesne);
      don.scale.setScalar(boy);
      kok.add(don);
      if (zemin) kok.add(kursu(r));
      kok.position.x = x;
      sahne.add(kok);
      return { ad, model, don, kok, animasyon: 'dur' };
    });
    const en = liste.length > 1 ? Math.max(...liste.map((l) => Math.abs(l.x ?? 0))) + 0.75 : 0.95;
    kamera.userData = { en, uzak, egim, bakisY };
    yerlestir();
  }
  const hedef = new Vector3();
  function yerlestir() {
    const { en = 1, uzak = 5, egim = 0.13, bakisY = 0.6 } = kamera.userData;
    const u = Math.max(uzak, en / (Math.tan((kamera.fov * Math.PI) / 360) * kamera.aspect));
    hedef.set(0, bakisY, 0);
    kamera.position.set(0, bakisY + Math.sin(egim) * u, Math.cos(egim) * u);
    kamera.lookAt(hedef);
    kamera.updateMatrixWorld();
  }
  function boyutla(en, boy, oran = Math.min(2, devicePixelRatio)) {
    cizici.setPixelRatio(oran);
    cizici.setSize(en, boy, false);
    kamera.aspect = en / boy;
    kamera.updateProjectionMatrix();
    yerlestir();
  }
  return {
    arka: (renk) => sahne.background.set(renk),
    cizici, diz, boyutla, kamera, get dizilen() { return dizilen; },
    ciz(dt, t) {
      for (const d of dizilen) d.model.guncelle?.({ animasyon: d.animasyon, hiz: 1, oran: 0.5 }, dt, t);
      cizici.render(sahne, kamera);
    },
  };
}
