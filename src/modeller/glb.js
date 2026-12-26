import { AnimationMixer, LoopOnce } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { stilEkle } from './malzeme.js';

const TEK_SEFER = new Set(['bayil', 'uzul']); // Sonunda durup kalan hareketler

// Dokular <img> ile açılır: dosyanın kendi içindeki resmi fetch ile okumaya izin vermeyen sayfalarda da çalışır.
async function yukle(veri) {
  const bayt = Uint8Array.from(atob(veri.slice(veri.indexOf(',') + 1)), (c) => c.charCodeAt(0));
  const eski = globalThis.createImageBitmap;
  globalThis.createImageBitmap = undefined;
  try {
    return await new GLTFLoader().parseAsync(bayt.buffer, '');
  } finally {
    globalThis.createImageBitmap = eski;
  }
}

// GLB dosyasını, koddaki model fonksiyonlarıyla aynı biçimde çalışan bir fonksiyona çevirir.
// veri: dosyanın base64 data: adresi
export async function glbModeli(veri) {
  const { scene, animations } = await yukle(veri);
  scene.traverse((n) => {
    if (!n.isMesh) return;
    if (n.isSkinnedMesh) n.frustumCulled = false; // Sınır kutusu iskeletle birlikte büyümez
    n.castShadow = n.receiveShadow = true;
    // Aynı kenar ışığı ve renk geçişi: GLB'ler koddaki modellerle aynı dünyada dursun
    for (const m of [n.material].flat()) if (m.isMeshStandardMaterial && !m.userData.parla) stilEkle(m);
  });

  return () => {
    const nesne = clone(scene);
    if (!animations.length) return { nesne };
    const karistirici = new AnimationMixer(nesne);
    const klipler = new Map(animations.map((k) => {
      const hareket = karistirici.clipAction(k);
      if (TEK_SEFER.has(k.name)) { hareket.setLoop(LoopOnce); hareket.clampWhenFinished = true; }
      return [k.name, hareket];
    }));
    let calan;
    return {
      nesne,
      guncelle({ animasyon, hiz = 1 }, dt) {
        const yeni = klipler.get(animasyon);
        if (yeni !== calan) {
          calan?.fadeOut(0.15);
          yeni?.reset().fadeIn(0.15).play();
          calan = yeni;
        }
        karistirici.update(dt * (animasyon === 'yuru' ? hiz : 1));
      },
    };
  };
}
