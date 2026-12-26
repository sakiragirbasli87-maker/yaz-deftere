// Köylerin küçük canlıları: kelebekler, geçen kuşlar ve yerdeki gölgeleri, geceleri ateşböcekleri. Yalnızca süs; hiçbir şeyi göstermez.
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, Euler, Group, InstancedMesh, Matrix4, MeshBasicMaterial,
  Points, PointsMaterial, Quaternion, Shape, ShapeGeometry, Vector3,
} from 'three';
import { rastgeleUret } from '../modeller/boyama.js';
import { PARLAK } from '../modeller/malzeme.js';

const matris = new Matrix4(), govde = new Matrix4(), kanat = new Matrix4();
const yer = new Vector3(), donme = new Quaternion(), olcek = new Vector3(), aci = new Euler();

// Kanatlar x ekseninde açılır, baş +Z'ye bakar
const yassi = (cizgi) => { const s = new Shape(); cizgi(s); return new ShapeGeometry(s, 5).rotateX(Math.PI / 2); };
const KELEBEK = () => yassi((s) => {
  s.moveTo(0, -0.05);
  s.bezierCurveTo(0.06, 0.2, 0.3, 0.26, 0.27, 0.1);
  s.bezierCurveTo(0.26, 0.02, 0.16, 0, 0.12, -0.01);
  s.bezierCurveTo(0.24, -0.04, 0.2, -0.2, 0.1, -0.18);
  s.bezierCurveTo(0.04, -0.17, 0.01, -0.1, 0, -0.05);
});
const KUS = () => yassi((s) => {
  s.moveTo(0, 0.2);
  s.quadraticCurveTo(0.24, 0.26, 0.42, 0.1);
  s.quadraticCurveTo(0.62, 0.02, 0.86, -0.14);
  s.quadraticCurveTo(0.5, -0.06, 0.3, -0.08);
  s.quadraticCurveTo(0.12, -0.08, 0.06, -0.3);
  s.lineTo(0, -0.34);
});

// Bir çift kanadı çizer. acik: kanadın kalkıklığı (radyan)
function kanatlar(mesh, i, acik) {
  for (const s of [0, 1]) {
    kanat.makeRotationZ(s ? -acik : acik);
    if (s) kanat.multiply(matris.makeScale(-1, 1, 1));
    mesh.setMatrixAt(i * 2 + s, matris.multiplyMatrices(govde, kanat));
  }
}
const kur = (x, y, z, yon, boy) => govde.compose(yer.set(x, y, z), donme.setFromEuler(aci.set(0, yon, 0)), olcek.setScalar(boy));

export function yasamOlustur({ zemin, mahalle, en, boy, bolum }, { kelebek, kus, atesbocegi }) {
  const grup = new Group(), r = rastgeleUret(bolum.no * 131), isler = [];
  const sec = (renkler) => renkler[Math.floor(r() * renkler.length)];
  // Yolun dışında, karada rastgele yerler
  const yerler = (adet) => {
    const l = [];
    for (let i = 0; i < adet * 30 && l.length < adet; i++) {
      const x = r() * en, z = r() * boy;
      if (zemin.alan(x, z) < -0.2 && zemin.kiyi(x, z) > 0.5) l.push({ x, z, faz: r() * 6.28, hiz: 0.7 + r() * 0.6, mahalle: mahalle.bul(x, z) });
    }
    return l;
  };
  const suru = (geo, malzeme, adet) => {
    const m = new InstancedMesh(geo, malzeme, adet * 2);
    m.frustumCulled = false;
    grup.add(m);
    return m;
  };

  if (kelebek) {
    const liste = yerler(kelebek.adet), renk = new Color();
    const mesh = suru(KELEBEK(), new MeshBasicMaterial({ side: DoubleSide }), liste.length);
    for (const k of liste) k.renk = sec(kelebek.renkler);
    mesh.setColorAt(0, renk.set('#fff'));
    isler.push((dt, t, izleyen) => {
      let i = 0;
      for (const k of liste) {
        const a = t * 0.42 * k.hiz + k.faz;
        const yeri = (b) => [k.x + Math.sin(b) * 1.1 + Math.sin(b * 2.7) * 0.4, k.z + Math.cos(b * 1.3) * 0.9 + Math.sin(b * 3.1) * 0.3];
        const [x, z] = yeri(a);
        if (!mahalle.acik.has(k.mahalle) || !izleyen.gorunur(x, z)) continue;
        const [x2, z2] = yeri(a + 0.05), sus = Math.sin(a * 1.9) > 0.55; // Ara ara kanat çırpmadan süzülür
        kur(x, 0.95 + Math.sin(a * 5) * 0.22, z, Math.atan2(x2 - x, z2 - z), 0.95);
        kanatlar(mesh, i, sus ? 0.25 : 0.35 + Math.sin(t * 17 + k.faz) * 0.8);
        mesh.setColorAt(i * 2, renk.set(k.renk));
        mesh.setColorAt(i * 2 + 1, renk);
        i++;
      }
      mesh.count = i * 2;
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    });
  }

  if (kus) {
    const geo = KUS(), GEC = 26; // Bir geçişte alınan yol
    const mesh = suru(geo, new MeshBasicMaterial({ color: kus.renk, side: DoubleSide }), kus.adet);
    const golge = suru(geo, new MeshBasicMaterial({ color: '#1c1440', transparent: true, opacity: 0.2, depthWrite: false, side: DoubleSide }), kus.adet);
    let sure = 1.5, ucuyor = false, x0 = 0, z0 = 0, yon = 1;
    isler.push((dt, t, izleyen) => {
      sure -= dt;
      if (sure < -GEC / 3.2) { sure = 5 + Math.random() * 9; ucuyor = false; }
      if (sure < 0 && !ucuyor) { // Yeni geçiş: ekranın bir yanından öbürüne, V dizilişinde
        ucuyor = true;
        yon = Math.random() < 0.5 ? 1 : -1;
        x0 = izleyen.hedef.x - yon * GEC / 2;
        z0 = izleyen.hedef.z - 3 + Math.random() * 5;
      }
      mesh.visible = golge.visible = sure < 0;
      if (sure >= 0) return;
      const u = -sure * 3.2;
      for (let i = 0; i < kus.adet; i++) {
        const sira = Math.ceil(i / 2), x = x0 + yon * (u - sira * 0.95), z = z0 + (i % 2 ? 1 : -1) * sira * 0.7 + Math.sin(u * 0.25) * 1.6 - u * 0.12;
        const cirp = Math.sin(t * 6 + i * 1.3) * (Math.sin(t * 0.9 + i) > -0.2 ? 0.45 : 0.08);
        kur(x, 3.2 + Math.sin(t + i) * 0.12, z, yon * Math.PI / 2, 0.62);
        kanatlar(mesh, i, 0.12 + cirp);
        kur(x + 1.3, 0.09, z - 0.75, yon * Math.PI / 2, 0.6);
        kanatlar(golge, i, 0);
      }
      mesh.instanceMatrix.needsUpdate = golge.instanceMatrix.needsUpdate = true;
    });
  }

  if (atesbocegi) {
    const liste = yerler(atesbocegi.adet);
    const konum = new BufferAttribute(new Float32Array(liste.length * 3), 3), renk = new BufferAttribute(new Float32Array(liste.length * 3), 3);
    const m = new Points(
      new BufferGeometry().setAttribute('position', konum).setAttribute('color', renk),
      new PointsMaterial({ map: PARLAK('#ffffff').map, size: 1.9, vertexColors: true, transparent: true, depthTest: false, depthWrite: false, blending: AdditiveBlending }),
    );
    m.frustumCulled = false;
    m.renderOrder = 902; // Gecenin örtüsünün üstünde
    grup.add(m);
    for (const k of liste) k.renk = new Color(sec(atesbocegi.renkler));
    isler.push((dt, t, izleyen) => {
      liste.forEach((k, i) => {
        const a = t * 0.3 * k.hiz + k.faz;
        const yan = mahalle.acik.has(k.mahalle) && izleyen.gorunur(k.x, k.z, 1.5) ? Math.max(0, Math.sin(t * 1.1 * k.hiz + k.faz * 3)) ** 2 : 0; // Yanıp söner
        konum.setXYZ(i, k.x + Math.sin(a) * 0.9 + Math.sin(a * 3.3) * 0.25, 0.7 + Math.sin(a * 2.3) * 0.35, k.z + Math.cos(a * 1.4) * 0.8);
        renk.setXYZ(i, k.renk.r * yan, k.renk.g * yan, k.renk.b * yan);
      });
      konum.needsUpdate = renk.needsUpdate = true;
    });
  }
  return { grup, guncelle(dt, t, izleyen) { for (const is of isler) is(dt, t, izleyen); } };
}
