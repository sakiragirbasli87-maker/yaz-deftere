// Yükselen lav gölü. Kıyısının biçimi kurallarla aynıdır: src/oyun/lav.js, lavDalgasi
import { Color, Mesh, PlaneGeometry, ShaderMaterial } from 'three';

const PAY = 34; // Haritanın iki yanına taşan
const DERIN = 46; // Kıyıdan aşağı çizilen
const SICAK = 1.5; // Kıyının önünde kızaran yer

export function lavOlustur({ lav, en }) {
  const malzeme = new ShaderMaterial({
    uniforms: { zaman: { value: 0 }, on: { value: 0 }, hizli: { value: 0 }, koyu: { value: new Color('#c4300c') }, orta: { value: new Color('#ff6a1c') }, acik: { value: new Color('#ffcf3a') }, kabuk: { value: new Color('#5a1420') } },
    vertexShader: 'varying vec2 vYer; void main() { vec4 y = modelMatrix * vec4(position, 1.0); vYer = y.xz; gl_Position = projectionMatrix * viewMatrix * y; }',
    fragmentShader: /* glsl */`
      uniform float zaman, on, hizli;
      uniform vec3 koyu, orta, acik, kabuk;
      varying vec2 vYer;
      float dalga(vec2 p, float t) {
        p += vec2(sin(p.y * 1.3 + t), sin(p.x * 1.1 - t * 0.8)) * 0.5;
        return sin(p.x * 1.7 + t * 0.5) * sin(p.y * 2.1 - t * 0.6);
      }
      void main() {
        float uz = vYer.y - on - (sin(vYer.x * 0.55) * 0.32 + sin(vYer.x * 1.37 + 1.3) * 0.18);
        float kenarda = sin(vYer.x * 5.0 + zaman * 2.0) * 0.05 + sin(vYer.x * 2.3 - zaman * 1.4) * 0.07;
        uz += kenarda;
        if (uz < 0.0) { // Kıyının önü: ısınan toprak
          float s = smoothstep(${SICAK.toFixed(1)}, 0.0, -uz);
          gl_FragColor = vec4(mix(orta, acik, s * 0.4), s * s * (0.34 + 0.14 * sin(zaman * 5.0) + hizli * 0.2));
          #include <colorspace_fragment>
          return;
        }
        vec2 p = vYer + vec2(0.0, zaman * 0.22);
        float a = dalga(p * 0.8, zaman * 0.7) * 0.6 + dalga(p * 1.9 + 4.0, zaman) * 0.4;
        vec3 renk = mix(koyu, orta, smoothstep(-0.5, 0.25, a));
        renk = mix(renk, acik, smoothstep(0.3, 0.72, a));
        // Yüzen soğumuş kabuklar
        float k = dalga(p * 0.62 + 9.0, zaman * 0.25) + dalga(p * 2.6, zaman * 0.2) * 0.24 + dalga(p * 5.3 + 2.0, zaman * 0.2) * 0.1;
        renk = mix(renk, kabuk, smoothstep(0.42, 0.5, k) * smoothstep(0.5, 1.3, uz) * 0.8);
        renk = mix(vec3(1.0, 0.93, 0.6), renk, smoothstep(0.03, 0.24, uz)); // Parlak kıyı çizgisi
        renk = mix(acik, renk, smoothstep(0.2, 0.65, uz));
        gl_FragColor = vec4(renk, 1.0);
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  });
  const nesne = new Mesh(new PlaneGeometry(en + PAY * 2, DERIN + SICAK + 2).rotateX(-Math.PI / 2), malzeme);
  nesne.renderOrder = 1;
  let z = lav.z;
  return {
    nesne,
    // Lavın üstünde kalan şeyler (sıçrama) için kıyı
    get z() { return z; },
    guncelle(dt, t, izleyen) {
      const fark = lav.z - z;
      z = Math.abs(fark) > 12 ? lav.z : z + fark * Math.min(1, dt * 6);
      malzeme.uniforms.zaman.value = t;
      malzeme.uniforms.on.value = z;
      malzeme.uniforms.hizli.value += ((lav.hizli ? 1 : 0) - malzeme.uniforms.hizli.value) * Math.min(1, dt * 3);
      nesne.position.set(en / 2, 0.13 + Math.sin(t * 1.4) * 0.015, z - SICAK - 1 + (DERIN + SICAK + 2) / 2);
      nesne.visible = z < izleyen.hedef.z + izleyen.menzil().z1 + 3;
    },
  };
}
