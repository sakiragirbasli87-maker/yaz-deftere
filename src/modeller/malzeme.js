// Oyunun ortak görünümü: oyuncak maket. Pürüzsüz parlak plastik, yumuşak geniş parlama, ince kenar ışığı.
import { AdditiveBlending, CanvasTexture, Color, MeshBasicMaterial, MeshLambertMaterial, ShaderMaterial } from 'three';

// Köşe verisi `ozel`: x = kendi ışığı (0-1), y = cila (0-1). Verisi olmayan geometride ikisi de 0 sayılır.
const KOSE_BASI = /* glsl */`
attribute vec2 ozel;
varying vec2 vOzel;
varying float vYukseklik;
`;
const KOSE = /* glsl */`
vOzel = ozel;
vec4 stilKonum = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  stilKonum = instanceMatrix * stilKonum;
#endif
vYukseklik = (modelMatrix * stilKonum).y;
`;
const PARCA_BASI = /* glsl */`
uniform vec3 uKenar;
uniform vec4 uParla; // rgb + oran
varying vec2 vOzel;
varying float vYukseklik;
`;
const PARCA = /* glsl */`
{
  vec3 bakis = normalize(vViewPosition);
  vec3 dunyaNormali = inverseTransformDirection(normal, viewMatrix);
  // Tabana doğru serin ve koyu, tepeye doğru sıcak ve açık
  outgoingLight *= mix(vec3(0.76, 0.70, 0.84), vec3(1.05, 1.04, 1.0), smoothstep(-0.05, 0.75, vYukseklik));
  float cila = max(vOzel.y, 0.3); // Her yüzey biraz plastik parlar
  // Cilalı yüzeyde gökyüzü yansıması: üstte açık, ufukta koyu bant
  vec3 yansiyan = inverseTransformDirection(reflect(-bakis, normal), viewMatrix);
  float gok = smoothstep(0.35, 0.95, yansiyan.y) - 0.55 * smoothstep(0.35, 0.05, abs(yansiyan.y - 0.05));
  outgoingLight *= 1.0 + gok * cila * 0.42;
  // Stüdyo ışığı gibi: geniş yumuşak bir leke, ortasında küçük parlak nokta
  vec3 isikYonu = normalize((viewMatrix * vec4(-0.45, 0.85, 0.3, 0.0)).xyz);
  float yakin = saturate(dot(normal, normalize(isikYonu + bakis)));
  outgoingLight += vec3(1.0, 0.98, 0.92) * (pow(yakin, 22.0) * 0.3 + smoothstep(0.965, 0.995, yakin) * 0.55) * cila;
  // Arkadan ve yukarıdan vuran kenar ışığı
  float kenar = pow(1.0 - saturate(dot(normal, bakis)), 2.2);
  float arka = smoothstep(-0.15, 0.85, dunyaNormali.y * 0.5 - dunyaNormali.z * 0.8);
  outgoingLight += uKenar * kenar * (0.12 + arka) * (0.35 + diffuseColor.rgb);
  outgoingLight = mix(outgoingLight, diffuseColor.rgb * 1.15, vOzel.x);
  outgoingLight = mix(outgoingLight, uParla.rgb, uParla.a);
  #ifdef CAM
    diffuseColor.a = mix(diffuseColor.a * 0.35, 0.95, kenar);
  #endif
}
#include <opaque_fragment>
`;

// Lambert ya da Standard bir malzemeye oyunun görünümünü ekler. GLB malzemelerinde de kullanılır.
export function stilEkle(malzeme, { cam = false } = {}) {
  const degerler = {
    uKenar: { value: new Color('#fff0d8').multiplyScalar(1.15) },
    uParla: { value: { x: 1, y: 1, z: 1, w: 0 } },
  };
  malzeme.userData.parla = (renk, oran) => {
    const c = new Color(renk);
    Object.assign(degerler.uParla.value, { x: c.r, y: c.g, z: c.b, w: oran });
  };
  if (cam) malzeme.defines = { ...malzeme.defines, CAM: '' };
  malzeme.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, degerler);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>${KOSE_BASI}`)
      .replace('#include <project_vertex>', `#include <project_vertex>${KOSE}`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>${PARCA_BASI}`)
      .replace('#include <opaque_fragment>', PARCA);
  };
  malzeme.customProgramCacheKey = () => `stil${cam ? '-cam' : ''}`;
  return malzeme;
}

// Rengi köşelerinden alan malzeme. Bütün sabit renkli modeller BOYALI'yı paylaşır.
export const boyaliMalzeme = () => stilEkle(new MeshLambertMaterial({ vertexColors: true }));
export const BOYALI = boyaliMalzeme();

// Işık haleleri: ortası parlak, kenarı saydam; arkasındakinin üstüne ışık ekler
let haleDokusu;
const parlaklar = new Map();
export function PARLAK(renk) {
  if (!haleDokusu) {
    const t = document.createElement('canvas');
    t.width = t.height = 64;
    const c = t.getContext('2d');
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,.95)');
    g.addColorStop(0.25, 'rgba(255,255,255,.5)');
    g.addColorStop(0.6, 'rgba(255,255,255,.13)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
    haleDokusu = new CanvasTexture(t);
  }
  if (!parlaklar.has(renk)) {
    parlaklar.set(renk, new MeshBasicMaterial({ map: haleDokusu, color: renk, transparent: true, blending: AdditiveBlending, depthWrite: false }));
  }
  return parlaklar.get(renk);
}
export const CAM = stilEkle(new MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false }), { cam: true });

// Ateş: yüzü bakana sarı-beyaz, kenarı koyu turuncu; yüzeyi zamanla yukarı akar
export const atesZamani = { value: 0 };
export const atesMalzemesi = new ShaderMaterial({
  uniforms: { zaman: atesZamani },
  vertexShader: /* glsl */`
    uniform float zaman;
    varying vec3 vNormal2;
    varying vec3 vBakis;
    varying vec3 vYer;
    void main() {
      mat4 m = modelMatrix;
      #ifdef USE_INSTANCING
        m = modelMatrix * instanceMatrix;
      #endif
      vec4 yer = m * vec4(position, 1.0);
      vec3 n = normalize(mat3(m) * normal);
      float dalga = sin(yer.x * 5.0 + zaman * 9.0) * sin(yer.y * 9.0 - zaman * 14.0) * sin(yer.z * 6.0 + zaman * 7.0);
      yer.xyz += n * dalga * 0.09 * smoothstep(0.0, 0.5, position.y);
      vYer = yer.xyz;
      vNormal2 = n;
      vBakis = normalize(cameraPosition - yer.xyz);
      gl_Position = projectionMatrix * viewMatrix * yer;
    }`,
  fragmentShader: /* glsl */`
    uniform float zaman;
    varying vec3 vNormal2;
    varying vec3 vBakis;
    varying vec3 vYer;
    void main() {
      float yuz = clamp(dot(normalize(vNormal2), normalize(vBakis)), 0.0, 1.0);
      float kivrim = sin(vYer.x * 9.0 + sin(vYer.y * 7.0 - zaman * 10.0) * 1.4) * sin(vYer.z * 8.0 - zaman * 6.0);
      float isi = yuz + kivrim * 0.13 - vYer.y * 0.16;
      vec3 c = mix(vec3(0.80, 0.06, 0.03), vec3(1.0, 0.25, 0.02), smoothstep(0.12, 0.34, isi));
      c = mix(c, vec3(1.0, 0.58, 0.05), smoothstep(0.38, 0.5, isi));
      c = mix(c, vec3(1.0, 0.86, 0.25), smoothstep(0.58, 0.68, isi));
      c = mix(c, vec3(1.0, 0.98, 0.78), smoothstep(0.78, 0.88, isi));
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`,
});

// Zincirli anahtar: yarı saydam ama her yanı eşit seçilir
export const SOLUK = stilEkle(new MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.78 }));

const dokulular = new Map();
export function dokuluMalzeme(doku) {
  if (!dokulular.has(doku)) dokulular.set(doku, stilEkle(new MeshLambertMaterial({ map: doku })));
  return dokulular.get(doku);
}
