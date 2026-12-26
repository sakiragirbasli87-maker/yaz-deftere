import { PerspectiveCamera, Vector3 } from 'three';

const EGIM = 60 * (Math.PI / 180); // Yatayla açı: büyüdükçe daha tepeden bakar
const GORUS_EN = 9.6; // Dar ekranda yan yana görünen adım
const GORUS_BOY = 10.5; // Geniş ekranda alt alta görünen adım
const TASMA = 1.1; // Köyün kenarından bu kadar dışarısı görünebilir

// Oyuncuyu izleyen sabit açılı kamera.
export function kameraOlustur({ en, boy }) {
  const kamera = new PerspectiveCamera(30, 1, 1, 90);
  const bakis = new Vector3(0, Math.sin(EGIM), Math.cos(EGIM));
  const v = new Vector3();
  const hedef = { x: 0, z: 0 };
  let uzaklik = 20;
  let gorunen = { x0: -5, x1: 5, z0: -5, z1: 5 }; // Hedefe göre, ekranın tamamında görünen yer
  let oynanan = gorunen; // Hedefe göre, arayüzün örtmediği yer
  let boyut = [1, 1];

  const yerlestir = (x, z) => {
    kamera.position.set(x, 0, z).addScaledVector(bakis, uzaklik);
    kamera.lookAt(x, 0, z);
    kamera.updateMatrixWorld();
  };
  // Ekrandaki noktanın altındaki zemin
  const zemindeki = (px, py) => {
    v.set((px / boyut[0]) * 2 - 1, 1 - (py / boyut[1]) * 2, 0.5).unproject(kamera).sub(kamera.position);
    const t = -kamera.position.y / v.y;
    return [kamera.position.x + v.x * t, kamera.position.z + v.z * t];
  };

  // alan: { x, y, en, boy } — arayüzün boş bıraktığı yer (piksel). Oyuncu bunun ortasında durur.
  function sigdir(W, H, alan) {
    boyut = [W, H];
    kamera.aspect = W / H;
    kamera.setViewOffset(W, H, W / 2 - (alan.x + alan.en / 2), H / 2 - (alan.y + alan.boy / 2), W, H);
    const piksel = Math.min(alan.en / GORUS_EN, alan.boy / (GORUS_BOY * Math.sin(EGIM))); // 1 adımın boyu
    uzaklik = H / (2 * Math.tan((kamera.fov * Math.PI) / 360) * piksel);
    yerlestir(0, 0);
    const kutu = (x0, y0, x1, y1) => {
      const k = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map((p) => zemindeki(...p));
      return { x0: Math.min(...k.map((p) => p[0])), x1: Math.max(...k.map((p) => p[0])), z0: k[0][1], z1: k[2][1] };
    };
    gorunen = kutu(0, 0, W, H);
    oynanan = kutu(alan.x, alan.y, alan.x + alan.en, alan.y + alan.boy);
    yerlestir(hedef.x, hedef.z); // Ölçüm köşede yapıldı, kamera yerine döner
  }

  const sinirla = (v2, a, b, uzun) => (a > uzun - b ? uzun / 2 : Math.min(uzun - b, Math.max(a, v2)));
  // Köyün dışına taşmadan hedefe kayar; hemen: bölüm başlarken
  function izle(x, z, dt, hemen) {
    const hx = sinirla(x, -oynanan.x0 - TASMA, oynanan.x1 - TASMA, en);
    const hz = sinirla(z, -oynanan.z0 - TASMA, oynanan.z1 - TASMA, boy);
    const k = hemen ? 1 : 1 - Math.exp(-dt * 5);
    hedef.x += (hx - hedef.x) * k;
    hedef.z += (hz - hedef.z) * k;
    yerlestir(hedef.x, hedef.z);
  }

  return {
    kamera, hedef, sigdir, izle,
    gorunur: (x, z, pay = 1) => x > hedef.x + gorunen.x0 - pay && x < hedef.x + gorunen.x1 + pay && z > hedef.z + gorunen.z0 - pay && z < hedef.z + gorunen.z1 + pay,
    menzil: () => gorunen,
    // Noktanın ekrandaki yeri (piksel)
    ekranYeri: (x, z) => { v.set(x, 0.4, z).project(kamera); return [((v.x + 1) / 2) * boyut[0], ((1 - v.y) / 2) * boyut[1]]; },
  };
}
