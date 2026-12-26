// Uçurum: karaların kenarından inen kaya duvarlar ve dipte ağır ağır akan sis
import { BufferAttribute, BufferGeometry, Color, DataTexture, Group, LinearFilter, Mesh, MeshLambertMaterial, PlaneGeometry, ShaderMaterial, Vector4 } from 'three';
import { katmanli } from '../modeller/boyama.js';

const DIP = -4.6; // Sisin yüksekliği
const TASMA = 60;
const ADIM = 0.42; // Duvar dilimlerinin eni
// Kaya katmanları: [y, dışarı taşma, renk]
const KATMAN = [[0, 0, '#ffc890'], [-0.16, 0.06, '#f0a870'], [-0.3, 0.02, '#a85c50'], [-0.85, 0.16, '#d98a62'], [-1, 0.06, '#8f4a4c'], [-1.7, 0.26, '#b86a58'], [-1.9, 0.14, '#743848'], [-2.9, 0.34, '#8f4a54'], [-4.7, 0.5, '#4a2444']];

function duvarlar(zemin, en, boy, kaya) {
  const konum = [], renk = [], sira = [], c = new Color();
  for (const cizgi of zemin.kenar(ADIM, zemin.kara)) {
    const n = cizgi.length, kapali = Math.hypot(cizgi[0].x - cizgi[n - 1].x, cizgi[0].z - cizgi[n - 1].z) < ADIM * 2.5;
    const noktalar = cizgi.map((p) => ({ ...p, yon: zemin.icYon(p.x, p.z, zemin.kara) }));
    if (!kapali) { // Haritanın dışına taşan uçurum ekranın ötesine uzar
      const uza = ({ x, z, yon }) => ({ x: x < 0.5 ? x - 40 : x > en - 0.5 ? x + 40 : x, z: z < 0.5 ? z - 40 : z > boy - 0.5 ? z + 40 : z, yon });
      noktalar.unshift(uza(noktalar[0]));
      noktalar.push(uza(noktalar.at(-1)));
    } else noktalar.push(noktalar[0]);
    const bas = konum.length / 3;
    for (const { x, z, yon: [gx, gz] } of noktalar) KATMAN.forEach(([y, tas, ilk], k) => {
      const r = kaya?.[k] ?? ilk;
      const g = k ? katmanli(x * 0.9 + k * 3.1, z * 0.9 + 7) - 0.5 : 0, disari = tas + (k > 1 ? g * 0.55 : 0);
      konum.push(x - gx * disari, y + (k > 1 && k < 8 ? g * 0.3 : 0), z - gz * disari);
      c.set(r).multiplyScalar(0.92 + (katmanli(x * 1.7 + 20, z * 1.7 + k) - 0.5) * 0.5);
      renk.push(c.r, c.g, c.b);
    });
    const K = KATMAN.length;
    for (let i = 0; i < noktalar.length - 1; i++) for (let k = 0; k < K - 1; k++) {
      const a = bas + i * K + k, b = a + K;
      sira.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(konum), 3));
  g.setAttribute('color', new BufferAttribute(new Float32Array(renk), 3));
  g.setIndex(sira);
  g.computeVertexNormals();
  return new Mesh(g, new MeshLambertMaterial({ vertexColors: true, side: 2 }));
}

const sisMalzemesi = (alan, cizelge, { koyu, acik, isik }) => new ShaderMaterial({
  uniforms: { zaman: { value: 0 }, alan: { value: new Vector4(alan.x, alan.z, alan.en, alan.boy) }, cizelge: { value: cizelge }, koyu: { value: new Color(koyu) }, acik: { value: new Color(acik) }, isik: { value: new Color(isik) } },
  vertexShader: 'varying vec2 vYer; void main() { vec4 y = modelMatrix * vec4(position, 1.0); vYer = y.xz; gl_Position = projectionMatrix * viewMatrix * y; }',
  fragmentShader: /* glsl */`
    uniform float zaman;
    uniform vec4 alan;
    uniform sampler2D cizelge;
    uniform vec3 koyu, acik, isik;
    varying vec2 vYer;
    float bulut(vec2 p, float t) {
      p += vec2(sin(p.y * 0.9 + t), sin(p.x * 0.7 - t * 0.7)) * 0.6;
      return sin(p.x * 1.1 + t * 0.5) * sin(p.y * 1.5 - t * 0.4);
    }
    void main() {
      float uz = (0.5 - texture2D(cizelge, (vYer - alan.xy) / alan.zw).r) * 4.0;
      float s = bulut(vYer * 0.55, zaman * 0.35) * 0.6 + bulut(vYer * 1.3 + 5.0, zaman * 0.5) * 0.4;
      vec3 renk = mix(koyu, acik, smoothstep(-0.35, 0.75, s));
      renk = mix(renk, isik, smoothstep(0.52, 0.9, s) * 0.45);
      renk = mix(koyu * 0.55, renk, smoothstep(-0.2, 1.3, uz)); // Duvarın dibi karanlıktır
      gl_FragColor = vec4(renk, 1.0);
      #include <colorspace_fragment>
    }`,
});

export function ucurumOlustur({ zemin, en, boy }, tema) {
  const grup = new Group();
  const veri = new Uint8Array(zemin.kara.length * 4);
  zemin.kara.forEach((v, n) => { veri[n * 4] = Math.round((0.5 + Math.max(-2, Math.min(2, v)) / 4) * 255); veri[n * 4 + 3] = 255; });
  const cizelge = new DataTexture(veri, zemin.gen, zemin.yuk);
  cizelge.minFilter = cizelge.magFilter = LinearFilter;
  cizelge.needsUpdate = true;
  const malzeme = sisMalzemesi({ x: -1, z: -1, en: en + 2, boy: boy + 2 }, cizelge, tema.ucurum);
  const sis = new Mesh(new PlaneGeometry(en + TASMA, boy + TASMA).rotateX(-Math.PI / 2), malzeme);
  sis.position.set(en / 2, DIP, boy / 2);
  grup.add(sis, duvarlar(zemin, en, boy, tema.ucurum.kaya));
  return { grup, y: DIP, guncelle(dt, t) { malzeme.uniforms.zaman.value = t; } };
}
