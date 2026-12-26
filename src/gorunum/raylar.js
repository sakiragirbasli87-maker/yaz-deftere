// Raylar, vagonlar ve vagondan önce kızaran traversler
import { Group, Matrix4 } from 'three';
import { AYAR } from '../ayarlar.js';
import { modelOlustur } from '../modeller/index.js';
import { RAY_PARCASI } from '../modeller/maden.js';
import { cogalt } from './cogaltma.js';

const ISIK_ARASI = 0.5, ISIK_ADEDI = 8, AYAK_ARASI = 1.4;
const m = new Matrix4();
const kur = (x, y, z, don, s = 1) => m.makeRotationY(don).scale({ x: s, y: s, z: s }).setPosition(x, y, z);

export function raylarOlustur(dunya, diz) {
  const { zemin, vagonlar } = dunya, grup = new Group();
  const parcalar = [], ayaklar = [];
  for (const { ray } of zemin.raylar) {
    const adet = Math.round(ray.boy / RAY_PARCASI), ara = ray.boy / adet;
    for (let i = 0; i < adet; i++) {
      const y = ray.yer(i * ara);
      parcalar.push({ x: y.x, z: y.z, don: Math.atan2(-y.yon[1], y.yon[0]), uzat: (ara / RAY_PARCASI) * 1.05 });
    }
    for (let s = 0; s < ray.boy; s += AYAK_ARASI) {
      const y = ray.yer(s);
      if (zemin.su(y.x, y.z) && !zemin.kuru(y.x, y.z)) ayaklar.push({ x: y.x, z: y.z, don: Math.atan2(-y.yon[1], y.yon[0]) });
    }
  }
  diz(grup, modelOlustur('rayParca'), parcalar, false);
  diz(grup, modelOlustur('rayAyagi'), ayaklar, false);

  const isiklar = cogalt(modelOlustur('rayIsigi'), vagonlar.length * ISIK_ADEDI);
  for (const c of isiklar.grup.children) c.castShadow = false;
  const modeller = vagonlar.map(() => modelOlustur('vagon').nesne);
  grup.add(isiklar.grup, ...modeller);
  return {
    grup,
    guncelle(dt, t, gorunur) {
      let n = 0;
      const kat = dunya.uyandi ? AYAR.vagon.uyanis : 1;
      vagonlar.forEach((v, i) => {
        const nesne = modeller[i];
        nesne.visible = gorunur(v.x, v.z, 1);
        nesne.position.set(v.x, 0.12 + Math.abs(Math.sin(t * 13 + i)) * 0.025, v.z);
        nesne.rotation.y = Math.atan2(-v.yon[1], v.yon[0]);
        for (let k = 1; k <= ISIK_ADEDI; k++) {
          // Travers üstünde sabit durur: vagonun yoluna göre yuvarlanır
          const s = Math.floor(v.s / ISIK_ARASI + k + 1) * ISIK_ARASI, uz = (s - v.s) / (v.ray.hiz * kat * 1.15);
          const y = v.ray.yer(s);
          if (uz > 1.05 || !gorunur(y.x, y.z, 0.5)) continue;
          isiklar.yaz(n++, kur(y.x, 0, y.z, Math.atan2(-y.yon[1], y.yon[0]), Math.min(1, (1.05 - uz) * 2.4)));
        }
      });
      isiklar.sayi(n);
    },
  };
}
