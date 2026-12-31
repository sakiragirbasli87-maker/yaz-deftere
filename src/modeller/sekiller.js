// Modellerin paylaştığı yapı taşları.
import {
  BoxGeometry, BufferAttribute, CapsuleGeometry, Color, ConeGeometry, CylinderGeometry, Group, Matrix4, Mesh, PlaneGeometry, SphereGeometry, TorusGeometry, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BOYALI, dokuluMalzeme, PARLAK } from './malzeme.js';
import { hazirModel, modelKullanildi } from './depo.js';
import { birlestir, elipsoit, koseGolgesi, yuvarlakKutu, yuzey } from './yontma.js';

const kok = (a, b, c = 0) => Math.sqrt(a * a + b * b + c * c);

// Boya: renk + cila (0-1, parlak yüzey) + isik (0-1, kendi ışığı).
// alt ve arasi: [y0, y1] verilirse renk aşağıda `alt`tan yukarıda `renk`e döner.
export const boya = (renk, { cila = 0, isik = 0, alt, arasi } = {}) => ({ renk, cila, isik, alt, arasi });

// Uzaktaki dekorlar daha az üçgenle çizilir.
let kaba = false;
export function kabaCiz(uret) {
  kaba = true;
  try { return uret(); } finally { kaba = false; }
}

const onbellek = new Map();
let siradakiKimlik = 0;
const kimlikler = new WeakMap();
const kimlik = (Tur) => {
  if (!kimlikler.has(Tur)) kimlikler.set(Tur, ++siradakiKimlik);
  return kimlikler.get(Tur);
};
const sakla = (anahtar, uret) => {
  if (!onbellek.has(anahtar)) onbellek.set(anahtar, uret());
  return onbellek.get(anahtar);
};

function boyala(g, b) {
  const p = g.attributes.position;
  const ust = new Color(b.renk);
  const alt = b.alt && new Color(b.alt);
  const c = new Color();
  const renkler = new Float32Array(p.count * 3);
  const ozel = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    c.copy(ust);
    if (alt) {
      const t = Math.min(1, Math.max(0, (p.getY(i) - b.arasi[0]) / (b.arasi[1] - b.arasi[0])));
      c.lerpColors(alt, ust, t * t * (3 - 2 * t));
    }
    renkler.set([c.r, c.g, c.b], i * 3);
    ozel.set([b.isik, b.cila], i * 2);
  }
  g.setAttribute('color', new BufferAttribute(renkler, 3));
  g.setAttribute('ozel', new BufferAttribute(ozel, 2));
  return g;
}

// Şekli boyanın rengiyle hazırlar. Aynı şekil ve boya aynı geometriyi paylaşır.
function boyaliGeometri(Tur, olculer, b) {
  return sakla(`${kimlik(Tur)}|${olculer}|${Object.values(b)}`, () => {
    let g = new Tur(...olculer);
    g.deleteAttribute('uv');
    if (!g.index) g = mergeVertices(g);
    g.clearGroups();
    return boyala(g, b);
  });
}

function parca(Tur, olculer, b, [x, y, z], uzaklik) {
  const m = new Mesh(boyaliGeometri(Tur, olculer, b), BOYALI);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  m.userData.uzaklik = uzaklik;
  return m;
}

export const kutu = (b, [en, boy, der], konum, yuvarlak = 0.08) => parca(RoundedBoxGeometry, [en, boy, der, 1, yuvarlak], b, konum, yuvarlakKutu(en, boy, der, yuvarlak));
// Köşesi yuvarlatılmamış yalın kutu: yüzlerce kez çizilen parçalar için
export const duz = (b, [en, boy, der], konum) => parca(BoxGeometry, [en, boy, der], b, konum, yuvarlakKutu(en, boy, der, 0.01));
// Küçük küreler ekranda birkaç piksel: üçgeni büyüklüğe göre veriyoruz
const kureBolme = (r) => (kaba ? (r > 0.2 ? [12, 8] : [6, 4]) : r > 0.45 ? [26, 18] : r > 0.24 ? [20, 14] : r > 0.1 ? [12, 9] : r > 0.05 ? [9, 6] : [6, 4]);
export const kure = (b, r, konum, [ex, ey, ez] = [1, 1, 1]) => {
  const m = parca(SphereGeometry, [r, ...kureBolme(r)], b, konum, elipsoit(r, r, r));
  m.scale.set(ex, ey, ez);
  return m;
};
const silindirik = (r1, r2, boy) => (x, y, z) => {
  const q = kok(x, z) - (r1 + (r2 - r1) * Math.min(1, Math.max(0, y / boy + 0.5)));
  const w = Math.abs(y) - boy / 2;
  return Math.min(Math.max(q, w), 0) + kok(Math.max(q, 0), Math.max(w, 0));
};
export const silindir = (b, r, boy, konum, ust = r) => parca(CylinderGeometry, [ust, r, boy, kaba ? 12 : 20], b, konum, silindirik(r, ust, boy));
export const koni = (b, r, boy, konum) => parca(ConeGeometry, [r, boy, kaba ? 9 : 14], b, konum, silindirik(r, 0, boy));
export const kapsul = (b, r, boy, konum) => parca(CapsuleGeometry, kaba ? [r, boy, 3, 8] : [r, boy, 3, 8], b, konum, (x, y, z) => kok(x, y - Math.max(-boy / 2, Math.min(boy / 2, y)), z) - r);
export const halka = (b, r, kalinlik, konum, yay = Math.PI * 2) => parca(TorusGeometry, [r, kalinlik, kaba ? 5 : 6, kaba ? 10 : 18, yay], b, konum, (x, y, z) => (yay < 6 && y < 0 ? 1 : kok(kok(x, y) - r, z) - kalinlik));

// Yontulmuş yüzey: hacimler (yontma.js) k yumuşaklığıyla kaynaşır. h: ayrıntı boyu
export function yontu(b, hacimler, { k = 0.08, h = 0.045, puruz } = {}) {
  const duz = hacimler.flat();
  const uzaklik = birlestir(duz, k, puruz);
  const m = new Mesh(boyala(yuzey(uzaklik, duz, h * (kaba ? 1.7 : 1.22)), b), BOYALI);
  m.castShadow = m.receiveShadow = true;
  m.userData.uzaklik = uzaklik;
  return m;
}

export function dondur(nesne, x, y = 0, z = 0) {
  nesne.rotation.set(x, y, z);
  return nesne;
}

export function grup(...parcalar) {
  const g = new Group();
  g.add(...parcalar.flat());
  return g;
}

// Birbirine göre hareket etmeyen parçaları tek çizimlik bir nesneye kaynatır ve köşe gölgelerini işler.
// ad: model içinde benzersiz olmalı; geometri bir kez üretilir ve paylaşılır.
// golge: 0 verilirse köşe gölgesi işlenmez.
export function kaynak(ad, uret, malzeme = BOYALI, golge = 1) {
  const geometri = sakla(`kaynak|${ad}`, () => hazirModel(ad, () => {
    const g = grup(...uret());
    g.updateMatrixWorld(true);
    const parcalar = [];
    g.traverse((n) => {
      if (!n.isMesh) return;
      const yer = n.geometry.clone().applyMatrix4(n.matrixWorld);
      yer.computeBoundingSphere();
      const s = new Vector3().setFromMatrixScale(n.matrixWorld);
      parcalar.push({
        geometri: yer, ters: new Matrix4().copy(n.matrixWorld).invert(), olcek: Math.cbrt(s.x * s.y * s.z),
        uzaklik: n.userData.uzaklik, m: yer.boundingSphere.center, R: yer.boundingSphere.radius,
      });
    });
    if (golge) koseGolgesi(parcalar.filter((p) => p.uzaklik), golge);
    return mergeGeometries(parcalar.map((p) => p.geometri));
  }));
  modelKullanildi(ad, geometri);
  const m = new Mesh(geometri, malzeme);
  m.castShadow = m.receiveShadow = !malzeme.transparent;
  return m;
}

// Dokulu yuvarlak kutu. Dokunun sol yarısı üst yüze, sağ yarısı yanlara gelir.
export function dokuluKutu(doku, [en, boy, der], konum, yuvarlak = 0.1, bolme = 2) {
  const olculer = [en, boy, der, bolme, yuvarlak];
  const g = sakla(`doku|${olculer}`, () => {
    const k = new RoundedBoxGeometry(...olculer);
    const { position: p, uv } = k.attributes;
    k.groups.forEach(({ start, count }, yuz) => {
      for (let i = start; i < start + count; i++) {
        const ust = yuz === 2 || yuz === 3;
        const u = ust ? p.getX(i) / en : (yuz < 2 ? p.getZ(i) / der : p.getX(i) / en);
        const v = ust ? -p.getZ(i) / der : p.getY(i) / boy;
        uv.setXY(i, (ust ? 0.25 : 0.75) + u * 0.494, 0.5 + v * 0.99);
      }
    });
    k.clearGroups();
    return k;
  });
  const m = new Mesh(g, dokuluMalzeme(doku));
  m.position.set(...konum);
  m.castShadow = m.receiveShadow = true;
  return m;
}

// Yumuşak ışık halesi: eğimi kameraya bakan, ışık ekleyen düz yüzey
export function hale(renk, cap, konum, yatik = -1.1) {
  const m = new Mesh(sakla('hale', () => new PlaneGeometry(1, 1)), PARLAK(renk));
  m.scale.setScalar(cap);
  m.position.set(...konum);
  m.rotation.x = yatik;
  m.renderOrder = 3;
  return m;
}

// İri çizgi film gözü: beyaz, renkli iris, gözbebeği ve iki parıltı. yan: bakış kayması
export function goz(x, y, z, r, iris = '#2f8fe0', { beyaz = '#fffaf0', yan = 0, dik = 1.15, isik = 0 } = {}) {
  const on = z + r * 0.42;
  return [
    kure(boya(beyaz, { cila: 0.5, isik: 0.25 }), r, [x, y, z], [0.92, dik, 0.55]),
    kure(boya(iris, { isik: 0.35 + isik }), r * 0.62, [x + yan * r, y - r * 0.05, on], [0.95, 1.1, 0.32]),
    kure(boya('#1c1030', { isik: 0.4 }), r * 0.36, [x + yan * r, y - r * 0.05, on + r * 0.14], [0.95, 1.15, 0.3]),
    kure(boya('#ffffff', { isik: 1 }), r * 0.21, [x + yan * r - r * 0.2, y + r * 0.32, on + r * 0.24], [1, 1, 0.4]),
    kure(boya('#ffffff', { isik: 0.8 }), r * 0.1, [x + yan * r + r * 0.24, y - r * 0.36, on + r * 0.2], [1, 1, 0.4]),
  ];
}
