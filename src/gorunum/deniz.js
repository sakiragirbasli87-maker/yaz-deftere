// Deniz: yükselip alçalan su, sular çekilince görünen alçak iskeleler ve köprü olan mavnalar
import { Color, DataTexture, Group, LinearFilter, Mesh, MeshLambertMaterial, PlaneGeometry, ShaderMaterial, Vector4 } from 'three';
import { modelOlustur } from '../modeller/index.js';
import { koyZemini } from '../modeller/dokular.js';
import { ALCAK } from '../oyun/zemin.js';

const ALCAK_SU = -0.42, YUKSEK_SU = -0.06; // Suyun iki seviyesi
const KAYMA = 2; // Sular çekilince mavna yolundan bu kadar sürüklenir
const TASMA = 60;

const suMalzemesi = (alan, cizelge, { koyu, acik, kopuk }) => new ShaderMaterial({
  uniforms: { zaman: { value: 0 }, su: { value: 0 }, alan: { value: new Vector4(alan.x, alan.z, alan.en, alan.boy) }, cizelge: { value: cizelge }, koyu: { value: new Color(koyu) }, acik: { value: new Color(acik) }, kopuk: { value: new Color(kopuk) } },
  vertexShader: /* glsl */`
    varying vec2 vYer;
    void main() {
      vec4 y = modelMatrix * vec4(position, 1.0);
      vYer = y.xz;
      gl_Position = projectionMatrix * viewMatrix * y;
    }`,
  // cizelge: r = kıyıya ve iskeleye uzaklık, g = alçak iskeleye uzaklık (0.5: kenar)
  fragmentShader: /* glsl */`
    uniform float zaman, su;
    uniform vec4 alan;
    uniform sampler2D cizelge;
    uniform vec3 koyu, acik, kopuk;
    varying vec2 vYer;
    float dalga(vec2 p, float t) {
      p += vec2(sin(p.y * 1.7 + t), sin(p.x * 1.3 - t * 0.8)) * 0.35;
      return sin(p.x * 2.1 + t * 0.6) * sin(p.y * 2.6 - t * 0.7);
    }
    void main() {
      vec4 c = texture2D(cizelge, (vYer - alan.xy) / alan.zw);
      float uz = (0.5 - c.r) * 4.0; // Kıyıdan açığa uzaklık
      float batik = (c.g - 0.5) * 4.0; // Alçak iskelenin içine uzaklık
      float ag = dalga(vYer * 0.9, zaman) * 0.6 + dalga(vYer * 2.1 + 3.0, zaman * 1.4) * 0.4;
      vec3 renk = mix(acik, koyu, smoothstep(0.1, 1.9, uz + ag * 0.22));
      renk = mix(renk, renk * 1.13 + 0.03, smoothstep(0.42, 0.5, ag));
      // Suyun altında kalan iskele: koyu gölge ve açık kenar
      float altta = smoothstep(-0.02, 0.1, batik) * su;
      renk = mix(renk, koyu * 0.62, altta * 0.55);
      renk = mix(renk, kopuk, smoothstep(0.1, 0.02, abs(batik)) * su * 0.4 * step(0.0, sin(vYer.x * 7.0 + vYer.y * 7.0 + zaman)));
      // Kıyıya vuran köpük
      float vurus = 0.12 + sin(zaman * 1.5 + vYer.x * 0.7 + vYer.y * 0.5) * 0.05 + ag * 0.05;
      renk = mix(renk, kopuk, (1.0 - smoothstep(vurus, vurus + 0.05, uz)) * 0.85);
      float halka = abs(uz - 0.42 - fract(zaman * 0.16 + vYer.x * 0.03) * 0.5);
      renk = mix(renk, kopuk, (1.0 - smoothstep(0.015, 0.05, halka)) * (1.0 - fract(zaman * 0.16 + vYer.x * 0.03)) * smoothstep(-0.1, 0.35, ag) * 0.55);
      // Güneş pırıltısı
      renk += vec3(1.0, 0.97, 0.85) * smoothstep(0.93, 0.99, dalga(vYer * 3.1 + 9.0, zaman * 1.1)) * 0.5;
      gl_FragColor = vec4(renk, 1.0);
      #include <colorspace_fragment>
    }`,
});

export function denizOlustur(dunya, tema) {
  const { zemin, bolum, en, boy, gelgit } = dunya;
  const grup = new Group();
  // Uzaklıklar tek dokuda: gölgelendirici kıyıyı ve iskeleleri buradan bilir
  const veri = new Uint8Array(zemin.sabit.length * 4);
  const bayt = (v) => Math.round((0.5 + Math.max(-2, Math.min(2, v)) / 4) * 255);
  for (let n = 0; n < zemin.sabit.length; n++) {
    veri[n * 4] = bayt(Math.max(zemin.kara[n], zemin.sabit[n]));
    veri[n * 4 + 1] = bayt(zemin.alcakDeger?.[n] ?? -2);
    veri[n * 4 + 3] = 255;
  }
  const cizelge = new DataTexture(veri, zemin.gen, zemin.yuk);
  cizelge.minFilter = cizelge.magFilter = LinearFilter;
  cizelge.needsUpdate = true;
  const malzeme = suMalzemesi({ x: -1, z: -1, en: en + 2, boy: boy + 2 }, cizelge, tema.deniz);
  const su = new Mesh(new PlaneGeometry(en + TASMA, boy + TASMA).rotateX(-Math.PI / 2), malzeme);
  su.position.set(en / 2, ALCAK_SU, boy / 2);
  grup.add(su);

  // Alçak iskeleler
  const alcakDoku = koyZemini(`${bolum.no}-alcak`, zemin, bolum.tema, { x: 0, z: 0, en, boy }, 34, { kat: 'alcak' });
  const alcakMalzeme = new MeshLambertMaterial({ map: alcakDoku, alphaTest: 0.5 });
  const alcak = new Mesh(new PlaneGeometry(en, boy).rotateX(-Math.PI / 2), alcakMalzeme);
  alcak.position.set(en / 2, -ALCAK, boy / 2);
  alcak.receiveShadow = true;
  grup.add(alcak);

  // Mavnalar: iki ucu iskelelere değecek boyda. Çekilirken köprünün yanına, denize doğru kayar
  const mavnalar = zemin.tekneler.map(({ nokta }, i) => {
    const a = nokta[0], b = nokta.at(-1), u = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const kuru = (t) => zemin.kuru(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0.05);
    let bas = 0, son = 1;
    while (bas < 0.5 && kuru(bas)) bas += 0.01;
    while (son > 0.5 && kuru(son)) son -= 0.01;
    const nesne = modelOlustur('mavna').nesne, orta = (bas + son) / 2, yan = [-(b[1] - a[1]) / u, (b[0] - a[0]) / u];
    const x = a[0] + (b[0] - a[0]) * orta, z = a[1] + (b[1] - a[1]) * orta;
    // Açık denizin olduğu yana kayar
    const bosluk = (s) => { let t = 0; for (let k = 0.8; k < 3; k += 0.2) if (zemin.alan(x + yan[0] * s * k, z + yan[1] * s * k, zemin.sabit) < -0.3 && zemin.su(x + yan[0] * s * k, z + yan[1] * s * k)) t++; return t; };
    const s = bosluk(1) >= bosluk(-1) ? 1 : -1;
    nesne.scale.x = (son - bas) * u + 0.12;
    nesne.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    grup.add(nesne);
    return { nesne, x, z, aci: nesne.rotation.y, don: s * (i % 2 ? 0.45 : -0.45), dx: yan[0] * s * KAYMA, dz: yan[1] * s * KAYMA, faz: x };
  });
  // Yüzen süsler
  const yuzen = (bolum.susler ?? []).filter(([ad]) => ad === 'kayik' || ad === 'samandira').map(([ad, x, y, don = 0], i) => {
    const { nesne } = ad === 'kayik' ? modelOlustur('kayik', i % 3) : modelOlustur('samandira');
    nesne.position.set(x / 32, 0, y / 32);
    nesne.rotation.y = don;
    grup.add(nesne);
    return { nesne, faz: i * 1.7 };
  });
  const uyariRengi = new Color('#ff5a40'), beyaz = new Color('#ffffff');
  let seviye = 0;
  return {
    grup,
    get y() { return su.position.y; },
    guncelle(dt, t) {
      const hedef = gelgit?.seviye ?? 0;
      seviye += (hedef - seviye) * Math.min(1, dt * 5);
      malzeme.uniforms.zaman.value = t;
      malzeme.uniforms.su.value = Math.max(0, seviye * 2 - 1);
      su.position.y = ALCAK_SU + (YUKSEK_SU - ALCAK_SU) * (seviye < 0.5 ? seviye * 1.3 : 0.65 + (seviye - 0.5) * 0.7);
      // Kapanmak üzere olan yol kızarıp söner
      const kiz = gelgit?.uyari ? 0.5 + Math.sin(t * 11) * 0.5 : 0;
      alcakMalzeme.color.lerpColors(beyaz, uyariRengi, gelgit?.yuksek ? 0 : kiz);
      alcakMalzeme.emissive.copy(uyariRengi).multiplyScalar(gelgit?.yuksek ? 0 : kiz * 0.5);
      const uzak = 1 - Math.min(1, Math.max(0, seviye * 2 - 1)); // Uyarı sırasında yerinde durur, dönünce kayar
      for (const m of mavnalar) {
        const titre = gelgit?.yuksek && gelgit.uyari ? Math.sin(t * 24 + m.faz) * 0.03 : 0;
        m.nesne.position.set(m.x + m.dx * uzak + titre, su.position.y + 0.02 + Math.sin(t * 1.6 + m.faz) * 0.02 - uzak * 0.03, m.z + m.dz * uzak);
        m.nesne.rotation.set(Math.sin(t * 1.3 + m.faz) * 0.02, m.aci + m.don * uzak, 0);
      }
      for (const y of yuzen) {
        y.nesne.position.y = su.position.y + 0.1 + Math.sin(t * 1.8 + y.faz) * 0.04;
        y.nesne.rotation.x = Math.sin(t * 1.4 + y.faz) * 0.07;
      }
    },
  };
}
