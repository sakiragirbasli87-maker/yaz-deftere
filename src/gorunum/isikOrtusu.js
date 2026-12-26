// Köyün üstünde gezinen bulut gölgeleri ve aralarından süzülen güneş. Tek bir yüzey, bütün görüntüyü hafifçe boyar.
import { BufferGeometry, Color, CustomBlending, Mesh, OneFactor, PlaneGeometry, ShaderMaterial, SrcAlphaFactor, Vector2, ZeroFactor } from 'three';

const GOZE = 0.4; // Dokumanın bir gözü (adım)

// golge: gölgenin rengi, koyuluk: 0-1, gunes: huzmenin rengi, huzme: 0-1
export function isikOrtusuOlustur({ golge, koyuluk, gunes, huzme }) {
  const malzeme = new ShaderMaterial({
    uniforms: {
      zaman: { value: 0 }, esinti: { value: new Vector2() }, koyuluk: { value: koyuluk }, huzme: { value: huzme },
      golge: { value: new Color(golge).convertLinearToSRGB() }, gunes: { value: new Color(gunes).convertLinearToSRGB() },
    },
    // Hesap köşelerde yapılır; piksel başına yük neredeyse yoktur
    vertexShader: /* glsl */`
      uniform float zaman, koyuluk, huzme;
      uniform vec2 esinti;
      uniform vec3 golge, gunes;
      varying vec4 vRenk;
      float obek(vec2 p) {
        p += vec2(sin(p.y * 1.3 + 0.7), sin(p.x * 1.1 + 2.1)) * 0.7;
        return sin(p.x) * sin(p.y * 1.2) * 0.6 + sin(p.x * 2.3 + 1.0) * sin(p.y * 2.7) * 0.27 + sin(p.x * 5.1) * sin(p.y * 4.7 + 2.0) * 0.13;
      }
      void main() {
        vec4 y = modelMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * viewMatrix * y;
        float s = obek(y.xz * 0.34 - esinti);
        float g = smoothstep(0.02, 0.34, s);
        // Huzmeler hep aynı eğimde iner, genişliği ve parlaklığı ağır ağır değişir
        float e = y.x * 0.8 + y.z * 0.42;
        float h = smoothstep(0.35, 1.0, sin(e * 0.9 + sin(zaman * 0.11) * 1.5)) * (0.6 + 0.4 * sin(e * 3.7 + zaman * 0.25)) * smoothstep(0.1, -0.35, s);
        vRenk = vec4(golge * g * koyuluk * 0.28 + gunes * h * huzme, 1.0 - g * koyuluk);
      }`,
    fragmentShader: 'varying vec4 vRenk; void main() { gl_FragColor = vRenk; }', // rgb eklenir, a altındakini çarpar
    transparent: true, depthTest: false, depthWrite: false,
    blending: CustomBlending, blendSrc: OneFactor, blendDst: SrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
  });
  const nesne = new Mesh(new BufferGeometry(), malzeme);
  let olcu = '';
  nesne.frustumCulled = false;
  nesne.renderOrder = 850;
  return {
    nesne,
    guncelle(dt, t, izleyen, [rx, rz]) {
      const { hedef } = izleyen, g = izleyen.menzil(), { esinti } = malzeme.uniforms;
      malzeme.uniforms.zaman.value = t;
      esinti.value.x += rx * dt * 0.11;
      esinti.value.y += rz * dt * 0.11;
      const en = Math.ceil((g.x1 - g.x0 + 3) / GOZE), boy = Math.ceil((g.z1 - g.z0 + 5) / GOZE);
      if (olcu !== `${en},${boy}`) {
        olcu = `${en},${boy}`;
        nesne.geometry.dispose();
        nesne.geometry = new PlaneGeometry(en * GOZE, boy * GOZE, en, boy).rotateX(-Math.PI / 2);
      }
      // Köşeler dünyada sabit durur, yoksa kamera kayarken ışık titrer
      nesne.position.set(Math.round((hedef.x + (g.x0 + g.x1) / 2) / GOZE) * GOZE, 0, Math.round((hedef.z + (g.z0 + g.z1) / 2) / GOZE) * GOZE);
    },
  };
}
