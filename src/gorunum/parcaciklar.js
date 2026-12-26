import { Color, IcosahedronGeometry, InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, Vector3, Euler } from 'three';

const ADET = 220;
const renk = new Color();
const matris = new Matrix4();
const donus = new Quaternion();
const aci = new Euler();
const olcek = new Vector3();

// Kalan ömre göre büyüklük: kıymık küçülür, duman önce şişer
const boyu = (k, duman) => (duman ? Math.sin(Math.sqrt(k) * Math.PI * 0.5) * Math.min(1, (1 - k) * 5 + 0.3) : k);

// Kıymık, kıvılcım, parıltı ve duman topakları için tek havuz
export function parcaciklarOlustur() {
  const mesh = new InstancedMesh(new IcosahedronGeometry(0.6, 1), new MeshBasicMaterial(), ADET);
  mesh.frustumCulled = false;
  const havuz = Array.from({ length: ADET }, () => ({ omur: 0, sure: 1, boy: 0, p: new Vector3(), v: new Vector3() }));
  havuz.forEach((_, i) => {
    mesh.setMatrixAt(i, matris.makeScale(0, 0, 0));
    mesh.setColorAt(i, renk.set('#fff'));
  });
  let sira = 0;
  let canli = false;

  function ekle(x, y, z, r, vy, sure, boy, dumanMi, c) {
    const i = sira;
    sira = (sira + 1) % ADET;
    const a = Math.random() * Math.PI * 2;
    const q = havuz[i];
    q.p.set(x, y, z);
    q.v.set(Math.cos(a) * r, vy, Math.sin(a) * r);
    q.sure = q.omur = sure;
    q.boy = boy;
    q.duman = dumanMi;
    mesh.setColorAt(i, renk.set(c));
    mesh.instanceColor.needsUpdate = true;
    canli = true;
  }

  function sac(x, y, z, renkler, adet, guc = 3) {
    for (let n = 0; n < adet; n++) {
      ekle(x, y, z, Math.random() * guc, 2 + Math.random() * guc, 0.45 + Math.random() * 0.35,
        0.09 + Math.random() * 0.12, false, renkler[n % renkler.length]);
    }
  }

  // Yavaşça yükselip sönen tombul topaklar
  function duman(x, y, z, c, adet, guc = 1.3) {
    for (let n = 0; n < adet; n++) {
      ekle(x, y, z, (0.5 + Math.random() * 0.5) * guc, 0.6 + Math.random() * 0.9, 0.4 + Math.random() * 0.3,
        0.26 + Math.random() * 0.2, true, c);
    }
  }

  // Rüzgârla sürüklenen ince duman
  function tut(x, y, z, c, [rx, rz], boy = 1) {
    ekle(x, y, z, 0.1, 0.75 * boy, 1.1, (0.13 + Math.random() * 0.08) * boy, true, c);
    const { v } = havuz[(sira || ADET) - 1];
    v.x += rx * 0.9;
    v.z += rz * 0.9;
  }

  function guncelle(dt) {
    if (!canli) return;
    canli = false;
    havuz.forEach((q, i) => {
      if (q.omur <= 0) return;
      q.omur -= dt;
      if (q.duman) q.v.multiplyScalar(Math.max(0, 1 - 2.5 * dt));
      else q.v.y -= 12 * dt;
      q.p.addScaledVector(q.v, dt);
      if (q.p.y < 0.05) q.p.y = 0.05;
      donus.setFromEuler(aci.set(q.omur * 9, q.omur * 7, 0));
      mesh.setMatrixAt(i, matris.compose(q.p, donus, olcek.setScalar(q.boy * boyu(Math.max(0, q.omur / q.sure), q.duman))));
      canli = true;
    });
    mesh.instanceMatrix.needsUpdate = true;
  }

  return { mesh, sac, duman, tut, guncelle };
}
