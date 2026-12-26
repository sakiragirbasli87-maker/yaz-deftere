import { InstancedMesh, Matrix4, Group } from 'three';

const YOK = new Matrix4().makeScale(0, 0, 0);
const gecici = new Matrix4();

// Bir modeli tek çizim çağrısıyla çok sayıda çizer (parça başına bir InstancedMesh).
// sabit: yerleri hiç değişmeyecekse ekran dışındayken çizilmez
export function cogalt(model, adet, sabit = false) {
  const grup = new Group();
  model.nesne.updateMatrixWorld(true);
  const parcalar = [];
  model.nesne.traverse((n) => {
    if (!n.isMesh) return;
    const m = new InstancedMesh(n.geometry, n.material, adet);
    m.castShadow = n.castShadow;
    m.receiveShadow = n.receiveShadow;
    m.frustumCulled = sabit;
    grup.add(m);
    parcalar.push({ m, yerel: n.matrixWorld.clone() });
  });
  const yaz = (i, matris) => {
    for (const { m, yerel } of parcalar) {
      m.setMatrixAt(i, matris ? gecici.multiplyMatrices(matris, yerel) : YOK);
      m.instanceMatrix.needsUpdate = true;
    }
  };
  const sayi = (n) => { for (const { m } of parcalar) m.count = n; };
  for (let i = 0; i < adet; i++) yaz(i, null);
  return { grup, yaz, sayi, gizle: (i) => yaz(i, null) };
}
