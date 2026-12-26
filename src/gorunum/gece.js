// Mantar Köyü'nün gecesi: görüntünün üstüne serilen karanlık örtü. Fener, bomba, alev ve kahraman çevresini açar;
// karanlıkta kalan düşmanın yalnız gözleri parlar.
import {
  AdditiveBlending, BufferGeometry, CircleGeometry, Color, CustomBlending, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial,
  OneFactor, PlaneGeometry, Quaternion, ShaderMaterial, SrcAlphaFactor, Vector3, Vector4, ZeroFactor,
} from 'three';
import { AYAR } from '../ayarlar.js';
import { OLCEK } from '../veri/koyler.js';

const ISIK = 24; // Aynı anda hesaba katılan ışık
const GOZE = 0.42; // Örtünün dokuması: ışık köşelerde hesaplanır, telefonu yormaz
const EN_COK_GOZ = 24;
const ORTU = 0.45; // Örtünün yüksekliği
const RENK = { fener: '#ffc25a', ates: '#ff8a3a', bomba: '#ff7a3a', kahraman: '#fff0c8', serin: '#5fe8d8', altin: '#ffd84a', mor: '#b88aff' };

export function geceOlustur(dunya) {
  const grup = new Group();
  const isiklar = Array.from({ length: ISIK }, () => new Vector4());
  const renkler = Array.from({ length: ISIK }, () => new Color(0, 0, 0));
  const malzeme = new ShaderMaterial({
    uniforms: { isik: { value: isiklar }, renk: { value: renkler }, adet: { value: 0 }, karanlik: { value: 0.13 } },
    vertexShader: /* glsl */`
      uniform vec4 isik[${ISIK}]; // x, z, yarıçap, güç
      uniform vec3 renk[${ISIK}];
      uniform int adet;
      varying vec4 vIsik;
      void main() {
        vec4 y = modelMatrix * vec4(position, 1.0);
        float t = 0.0;
        vec3 k = vec3(0.0);
        for (int i = 0; i < ${ISIK}; i++) {
          if (i >= adet) break;
          float d = distance(y.xz, isik[i].xy) / isik[i].z;
          float g = (1.0 - smoothstep(0.18, 1.0, d)) * isik[i].w;
          t += g;
          k += renk[i] * g;
        }
        vIsik = vec4(k / max(t, 1.0), t);
        gl_Position = projectionMatrix * viewMatrix * y;
      }`,
    fragmentShader: /* glsl */`
      uniform float karanlik;
      varying vec4 vIsik;
      void main() {
        float a = min(vIsik.w, 1.0);
        gl_FragColor = vec4(vec3(0.018, 0.03, 0.1) * (1.0 - a) + vIsik.rgb * 0.06, mix(karanlik, 1.0, a)); // rgb eklenir, a altındakini çarpar
      }`,
    transparent: true, depthTest: false, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: SrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
  });
  const ortu = new Mesh(new BufferGeometry(), malzeme);
  ortu.frustumCulled = false;
  ortu.renderOrder = 900;
  grup.add(ortu);
  let olcu = '';
  const dokuma = ({ x0, x1, z0, z1 }) => {
    const en = Math.ceil((x1 - x0 + 4) / GOZE), boy = Math.ceil((z1 - z0 + 5) / GOZE), ad = `${en},${boy}`;
    if (ad === olcu) return;
    olcu = ad;
    ortu.geometry.dispose();
    ortu.geometry = new PlaneGeometry(en * GOZE, boy * GOZE, en, boy).rotateX(-Math.PI / 2);
  };

  // Parlayan gözler
  const goz = (geo, saydam) => {
    const m = new InstancedMesh(geo, new MeshBasicMaterial({ transparent: true, opacity: saydam, depthTest: false, depthWrite: false, blending: AdditiveBlending }), EN_COK_GOZ * 2);
    m.frustumCulled = false;
    m.renderOrder = 901;
    m.setColorAt(0, new Color('#fff'));
    grup.add(m);
    return m;
  };
  const gozler = [goz(new CircleGeometry(0.062, 12), 1), goz(new CircleGeometry(0.17, 16), 0.28)];
  const matris = new Matrix4(), yer = new Vector3(), don = new Quaternion(), boy = new Vector3(1, 1, 1);
  const sari = new Color('#ffe04a'), kirmizi = new Color('#ff3a2a'), ton = new Color();
  let flas = 0;
  // Evlerin kapı ışığı, bekçinin feneri, kazanın ateşi
  const evler = [...dunya.bolum.evler.map(([, x, y]) => ({ x: x * OLCEK, z: y * OLCEK + 1, r: 2 })), ...(dunya.bolum.susler ?? []).filter(([ad]) => ad === 'bekciKulubesi' || ad === 'mantarKazan').map(([, x, y]) => ({ x: x * OLCEK + 0.2, z: y * OLCEK + 0.4, r: 2.4 }))];

  return {
    grup,
    parla() { flas = 1; }, // Patlama bütün görüntüyü kısa süre aydınlatır
    guncelle(dt, t, izleyen, genis) {
      flas = Math.max(0, flas - dt * 2.6);
      malzeme.uniforms.karanlik.value = 0.13 + flas * 0.2;
      const { hedef } = izleyen, o = dunya.oyuncu, aday = [];
      const g = izleyen.menzil();
      dokuma(genis ? { x0: -16, x1: 16, z0: -16, z1: 8 } : g);
      const mx = hedef.x + (genis ? 0 : (g.x0 + g.x1) / 2), mz = hedef.z + (genis ? -4 : (g.z0 + g.z1) / 2);
      ortu.position.set(Math.round(mx / GOZE) * GOZE, ORTU, Math.round(mz / GOZE) * GOZE);
      const ekle = (v, r, guc, renk) => { if (izleyen.gorunur(v.x, v.z, r)) aday.push({ x: v.x, z: v.z, r, guc, renk, u: Math.hypot(v.x - o.x, v.z - o.z) }); };
      const acik = (v) => dunya.mahalle.acik.has(v.mahalle ?? -1) || v.mahalle === undefined;
      const titre = (n) => 1 + Math.sin(t * 9 + n * 2.1) * 0.03 + Math.sin(t * 23 + n) * 0.015;
      ekle(o, genis ? 5 : 3.3 * titre(0), 1, RENK.kahraman);
      dunya.patlamalar.forEach((p) => ekle(p, 6.5, 1.3 * Math.min(1, (p.sure / AYAR.alevSuresi) * 2), RENK.ates));
      dunya.bombalar.forEach((b) => ekle(b, 2.6 + Math.sin(t * 14) * 0.25, 0.85, RENK.bomba));
      dunya.fenerler.forEach((f, i) => f.yaniyor && ekle(f, 4.1 * titre(i), 1, RENK.fener));
      dunya.mangallar.forEach((m, i) => (m.yaniyor ? ekle(m, 3.9 * titre(i + 5), 1, RENK.ates) : acik(m) && ekle(m, 1.1 + Math.sin(t * 3) * 0.12, 0.5, RENK.ates)));
      dunya.zipziplar.forEach((z) => ekle(z, 1.5, 0.6, RENK.serin));
      dunya.gucler.forEach((k) => ekle(k, 1.2, 0.7, RENK.altin));
      for (const h of dunya.hazineler) if (!h.gizli && !h.acik && acik(h)) ekle(h, 1.3, 0.55, RENK.altin);
      if (dunya.anahtar.durum !== 'alindi') ekle(dunya.anahtar, 2.1, 0.85, RENK.altin);
      ekle(dunya.kapi, dunya.kapi.acik ? 3.2 : 1.8, dunya.kapi.acik ? 1 : 0.6, RENK.mor);
      for (const e of evler) ekle(e, e.r, 0.7, RENK.fener);
      dunya.tarla.yananlar.forEach((y) => ekle(y, 1.9, 0.6, RENK.ates));
      aday.sort((a, b) => a.u - b.u);
      const n = Math.min(ISIK, aday.length);
      for (let i = 0; i < n; i++) { const a = aday[i]; isiklar[i].set(a.x, a.z, a.r, a.guc); renkler[i].set(a.renk).convertLinearToSRGB(); }
      malzeme.uniforms.adet.value = n;

      let k = 0;
      for (const d of dunya.dusmanlar) {
        if (k >= EN_COK_GOZ * 2 - 1) break;
        if (dunya.uykuda(d) || !izleyen.gorunur(d.x, d.z)) continue;
        let isik = 0;
        for (let i = 0; i < n; i++) { const a = aday[i], u = Math.min(1, Math.max(0, (Math.hypot(d.x - a.x, d.z - a.z) / a.r - 0.18) / 0.82)); isik += (1 - u * u * (3 - 2 * u)) * a.guc; }
        const guc = Math.max(0, 1 - isik * 1.3);
        const kirpma = Math.sin(t * 1.7 + d.id * 3.3) > 0.985 ? 0.08 : 1;
        if (guc < 0.05) continue;
        const [yx, yz] = d.yon, u = Math.hypot(yx, yz) || 1;
        ton.copy(d.kovaliyor ? kirmizi : sari).multiplyScalar(guc);
        for (const s of [-1, 1]) {
          yer.set(d.x + (yx / u) * 0.2 + s * (0.1 + Math.abs(yz / u) * 0.05), d.ziplama ? 1.4 : 0.9, d.z + (yz / u) * 0.1); // Gözler ekranda hep yan yana durur
          // Arkası dönükse gözü görünmez, yalnız hafif ışıltısı kalır
          const arka = yz / u < -0.5 ? 0.35 : 1;
          matris.compose(yer, don.copy(izleyen.kamera.quaternion), boy.set(arka, 1.25 * kirpma * arka, 1));
          for (const m of gozler) { m.setMatrixAt(k, matris); m.setColorAt(k, ton); }
          k++;
        }
      }
      for (const m of gozler) { m.count = k; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
    },
  };
}
