// MODEL KATALOĞU
// Oyun, modelleri yalnızca adlarıyla ister: modelOlustur('oyuncu').
//
// Her model { nesne, guncelle? } döndürür:
//   nesne     Three.js nesnesi. 1 birim = 1 adım, taban ortası (0,0,0), yüzü +Z yönünde.
//   guncelle  (durum, dt, t) ile her karede çağrılır. durum.animasyon: 'dur' | 'yuru',
//             oyuncuda ayrıca 'bayil' | 'sevin' | 'uzul', kapıda 'kapali' | 'acik',
//             boss'ta 'uyari' | 'vurus' | 'sersem' | 'yenildi'
//   birak     (isteğe bağlı) nesne sahneden kalkınca çağrılır
//
// BİR MODELİ GLB İLE DEĞİŞTİRMEK
//   1. Dosyayı src/modeller/glb/ klasörüne koy.
//   2. Aşağıdaki GLB listesine ekle:  oyuncu: () => import('./glb/oyuncu.glb?inline'),
// Dosyada yukarıdaki animasyon adlarıyla klip varsa kendiliğinden oynar. Oyun kodu değişmez.
import { fitilhan, kazanbas, sokDalgasi, uyariIsareti } from './boss.js';
import { dekor } from './cevre.js';
import { gezgin, kacan, kalkanli, komsu, kovalayan, oyuncu } from './karakterler.js';
import {
  araba, barikat, basak, bulut, caliCit, catlak, gecitKilit, gecitMangal, gecitSurgu, hazine, kaya, mangal, cit, degirmen, ev, kucukAlev, kul, saman, sandik, tasDuvar, tencere, hasirSapka, yuva } from './koy.js';
import { ag, batik, bayrak, denizFeneri, fici, ipliDirek, kampana, kasa, kayalik, kayik, mavna, samandira, saz, simit, takoz, tezgah } from './liman.js';
import { cevher, kalasCit, kayaCit, komurYigini, korukBaca, kristalObegi, madenAgzi, moloz, payanda, rayAyagi, rayIsigi, rayParca, vagon, vinc } from './maden.js';
import { bekciKulubesi, curuk, devMantar, fenerMantari, kovukAgac, kurbaga, kutukCit, kutukIskele, mantarCit, mantarcik, mantarEv, mantarKazan, sazCit, zipzip } from './mantar.js';
import { bacaKaya, bazalt, bazaltCit, demirKorkuluk, firin, gayzer, gecitMuhur, korCit, kup, lavCatlagi, mumOcagi, mumTezgahi, nal, sutun, tasEv, zincirCit } from './yanardag.js';
import { alev, anahtar, anahtarZincirli, bomba, gucBomba, gucCan, gucCizme, gucFunye, gucHiz, gucKalkan, gucKayaKiran, gucKucukAnahtar, gucMenzil, gucSamandira, kapi } from './nesneler.js';

const GLB = {
  // Blender'da yapıldı: araclar/blender. inline: dosya koda gömülür, .glb sunmayan yerlerde de açılır.
  oyuncu: () => import('./glb/oyuncu.glb?inline'),
};

const MODELLER = {
  dekor, sandik, caliCit, // çeşit numarası alır
  ev: (cesit) => (cesit > 7 ? tasEv(cesit - 8) : cesit > 4 ? mantarEv(cesit - 5) : ev(cesit)), // 0-4 köy evi, 5-7 mantar ev, 8-9 taş ev
  degirmen, cit, tasDuvar, saman, araba, barikat, catlak, kaya, gecitKilit, gecitMangal, gecitSurgu, mangal, hazine, tencere, hasirSapka, bulut, basak, kul, kucukAlev, yuva,
  oyuncu, gezgin, kovalayan, kacan, komsu,
  kazanbas, fitilhan, uyariIsareti, sokDalgasi,
  gucCan, gucCizme, gucKayaKiran, gucKucukAnahtar, gucSamandira, gucFunye,
  ag, batik, bayrak, denizFeneri, fici, ipliDirek, kampana, kasa, kayalik, kayik, mavna, samandira, saz, simit, takoz, tezgah,
  cevher, kalasCit, kayaCit, komurYigini, korukBaca, kristalObegi, madenAgzi, moloz, payanda, rayAyagi, rayIsigi, rayParca, vagon, vinc,
  bekciKulubesi, curuk, devMantar, fenerMantari, kovukAgac, kurbaga, kutukCit, kutukIskele, mantarCit, mantarcik, mantarKazan, sazCit, zipzip,
  bacaKaya, bazalt, bazaltCit, demirKorkuluk, firin, gayzer, gecitMuhur, korCit, kup, lavCatlagi, mumOcagi, mumTezgahi, nal, sutun, zincirCit,
  bomba, alev, anahtar, anahtarZincirli, kapi,
  gucMenzil, gucHiz, gucBomba, gucKalkan,
};

// GLB dosyalarını yükler. Yüklenemeyen modelin kodla çizilmiş hali kullanılır.
export async function modelleriHazirla(liste = GLB) {
  const girdiler = Object.entries(liste);
  if (!girdiler.length) return;
  const { glbModeli } = await import('./glb.js');
  await Promise.all(girdiler.map(async ([ad, getir]) => {
    try {
      const model = await glbModeli((await getir()).default);
      MODELLER[ad] = ad === 'oyuncu' ? kalkanli(model) : model;
    } catch (hata) {
      console.warn(`"${ad}" modeli yüklenemedi, hazır model kullanılıyor.`, hata);
    }
  }));
}

export function modelOlustur(ad, ...olculer) {
  return MODELLER[ad] ? MODELLER[ad](...olculer) : dekor(ad, ...olculer);
}
