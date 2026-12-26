import { glbEkle, podyum } from './podyum.js';

const HALLER = [
  { id: 'a', ad: 'Kâküllü', kisa: 'Koca bir kâkül, kocaman bir gülüş.', yazi: 'Saçı hep gözüne iniyor, o da üfleyip geçiyor. Dördünün en sevimlisi ve en klasiği.', hareket: 'yürürken' },
  { id: 'b', ad: 'Tavşan dişli', kisa: 'Tepesinde yay gibi bir tutam, önde yan yana iki diş.', yazi: 'Tepedeki tutam yürüdükçe sallanıyor. Burnundaki bant son yaramazlığından kalma, sorarsan “kapı çarptı” der.', hareket: 'sevinirken' },
  { id: 'c', ad: 'Yataktan fırlamış', kisa: 'Göz kırpıyor, dil çıkarıyor.', yazi: 'Saçı tarakla hiç tanışmamış. Dördünün en yaramazı, borçluları kapıdan kızdırıp kaçacak olan bu.', hareket: 'sevinirken' },
  { id: 'd', ad: 'Gazete şapkalı', kisa: 'Manşet: “Borcunu öde!”', yazi: 'Şapkayı dedesinin eski gazetesinden katladı. Kocaman gülüyor, çünkü elinde manşetlik bir haber var. Sevinip zıplayınca şapkası havalanıyor.', hareket: 'sevinirken' },
];

const HIKAYELER = [
  {
    id: 'leblebi', renk: 'koz', ad: 'Veresiye Defteri', kahraman: 'Leblebi',
    giris: 'Nuri Dede\'nin bakkalı cuma günü kapanıyor. Dükkânı kurtaracak para aslında var ama hepsi veresiye defterinde, beş köye dağılmış durumda. Dede “Ayıp olur, isteyemem” diyor. Torunu Leblebi defteri kapıp yola çıkıyor. Ne yazık ki haber köylere ondan önce varıyor.',
    kisi: 'Leblebi hesabı kafadan yapar, para istemeye gelince dili dolanır. Utandığında kulağındaki kalemi düşürür. Dükkân kapanırsa dedesinin sabah uyanmak için bir sebebi kalmayacağından korkuyor.',
    neden: 'Borçlular tanınmamak için hasat şenliğinden kalma sebze kostümlerini giymiş. Kafasına tencere geçiren, samana saklanan bile var. Bombalar dükkânın satılmayan torpilleri: değince kostüm dağılır, içindeki kaçar. Mangal yanınca da kokuya dayanamayan komşu kapısını açar.',
    koyler: ['Değirmenci 40 çuvallık borcunu yine unla ödemek istiyor.', 'Balıkçı “yarın öderim” demiş. On bir yıl önce.', 'Defterin en kabarık sayfası: 2.140 ekmek.', 'Gece bekçisi borcunu inkâr etmiyor, sadece uyanmıyor.', 'Dükkânı ucuza kapatmak isteyen Fitilhan\'ın hanı.'],
    kazanbas: ['Maden lokantasının aşçısı Kazım Usta. Çorba kazanından bir araba yapmış, alacaklı görünce içine girip kapağı kapatıyor.', 'Kazım Usta evde yok! Ben kazanım!', 'Yenilince gerçek çıkar: maden kapalıyken iki kış boyunca madencilere bedava çorba ve ekmek dağıtmış.'],
    fitilhan: ['Mum tüccarı Fethi. Fitil Han\'ı satın alınca kendine Fitilhan dedirtmiş, tacını da kendi mumundan dökmüş.', 'Veresiye yok! Selam bile peşin!', 'Çocukken onun da defterde bir sayfası varmış: bir çift okul ayakkabısı. Dükkânı değil, o sayfayı yok etmek istiyor.'],
    son: 'Defterin son sayfasında dedenin yazısı var: borçların hepsini yıllar önce silmiş. Defteri, kimin zorda olduğunu unutmamak için tutuyormuş. Cuma sabahı beş köy dükkânın önünde sıraya girer. Bu kez peşin.',
  },
  {
    id: 'cakil', renk: 'kestane', ad: 'Telsizdeki Usta', kahraman: 'Çakıl',
    giris: 'Dağ yolunu heyelan kapattı, beş köy bir gecede yalnız kaldı. Yolu açacak ekipte iki kişi vardı: kırk yıllık patlatma ustası Rüstem ve üç haftalık çırağı Çakıl. Usta ilk gün ayağını kırdı. Kendi patlatmasında değil, hastane merdiveninde.',
    kisi: 'Çakıl on dokuz yaşında. Barete “büyüyünce dolar” diye bakıyor. Eli titreyince sayı sayar, korkunca şaka yapar. Göğsündeki telsizden Rüstem Usta hiç susmaz: azarlar, över, en çok da hastane yemeğinden dert yanar.',
    neden: 'Bombalar yol açmak için, işi zaten bu. Bulut dağın sisi. Sebzeler, domuzları kovalasın diye bostanlara konmuş kurmalı korkuluklar. Sel yaylarını bozmuş, önlerine geleni kovalıyorlar. Usta yolu tarif etmez, olan bitene laf yetiştirir.',
    koyler: ['İlk patlatma. Usta telsizde Çakıl\'dan çok heyecanlı.', 'İskele yıkık, ilaç teknesi yanaşamıyor.', 'Kapanan madende biri hâlâ kazanı yakıyor.', 'Telsiz çekmiyor. Çakıl ilk kez tek başına.', 'Heyelanı yağmurun yapmadığı anlaşılıyor.'],
    kazanbas: ['Ateşçi Kazım, otuz yıl baktığı buhar kazanının içinde yaşıyor. Maden kapandı, ona “kazanı söndür” dediler. Söndüremedi.', 'Yol açılırsa hurdacı da gelir!', 'Yenilince Çakıl telsizle iş bulur: Kazan artık köy hamamını ısıtacak. Kazım Usta ilk müşteri olur.'],
    fitilhan: ['Müteahhit Fethi. Dağı gizlice kendisi patlattı ki herkes onun paralı yolundan geçsin. Rüstem Usta\'nın eski ortağı.', 'Geçiş iki altın! Şikâyet üç altın!', 'Bir zamanlar iyi bir ustaymış. Bir kez aceleye getirmiş, suçu Rüstem\'e atmış, sonra da bir daha doğrusunu söyleyememiş.'],
    son: 'Son patlatmadan önce telsiz susar. Çakıl kararı tek başına verir ve yol açılır. Tozun arkasında Rüstem Usta koltuk değneğiyle bekliyor. Telsizi bilerek kapatmış.',
  },
  {
    id: 'ibik', renk: 'piril', ad: 'Beş Köy Kupası', kahraman: 'İbik',
    giris: 'Beş köyün hasat yarışı bu yıl kırkıncı kez yapılıyor. Kural basit: sebze kostümlü rakipleri atlat, anahtarı bul, köyün bayrağını al. Tepeköy otuz dokuz yıldır sonuncu. Bu yıl daha da zor, çünkü takımda tek kişi kaldı. Öbürleri şehre taşındı.',
    kisi: 'İbik\'in horoz kostümünü ninesi dikti. Kumaş yetmeyince kuyruğu salonun perdesinden çıktı. İbik kazanmayı çok istemiyor aslında. Arkadaşları televizyonda köyünü görsün de dönsün istiyor.',
    neden: 'Bombalar un torpili. Una bulanan elenir, kenara geçip çay içer. Samandakiler pusudaki rakipler, tencereliler kuralı esnetenler. Mangal yanınca hakemler yemeğe koşar, kapı açık kalır.',
    koyler: ['Açılış turu. Muhtarın megafonu bir türlü susmuyor.', 'Rakipler gelgit saatini biliyor, İbik bilmiyor.', 'On iki yıllık şampiyon Kazanbaş\'ın sahası.', 'Gece etabı. Yarışmacıların yarısı kayıp, biri uyuyor.', 'Final. Dağ için “sönmüş” demişlerdi, tam öyle değilmiş.'],
    kazanbas: ['Demirci Kazım, kostümünü hurda kazandan yaptı ve on iki yıldır yenilmedi. Şehirdeki çocukları yılda bir kez, kupa törenine geliyor.', 'Kupayı verirsem beni görmeye kim gelir?', 'Yenilince İbik onu takıma çağırır. Çocukları o yıl töreni beklemeden gelir.'],
    fitilhan: ['Yarışın başkanı, mumcu Fethi. Kaybetmeye başlayınca kuralları değiştiriyor.', 'Yeni kural: ben kazandım!', 'Aslında kötü bir haberi saklıyor. Köyler boşaldığı için bu son yarış ve kimseye söyleyemiyor. Final bitmesin diye uzatıp duruyor.'],
    son: 'İbik kupayı alır ve tek bir kural değiştirir: elenen herkes Tepeköy takımına yazılır. Ertesi yıl Tepeköy yine sonuncu olur ama bu kez otuz kişiyle.',
  },
];
const ONCEKI = [
  {
    id: 'koz', ad: 'Son Köz', kahraman: 'Köz',
    giris: 'Beş köyün ocağı bir gecede söndü. Soğuyan dumanı bulut olup mahallelerin üstüne çöktü. Bostandaki sebzeler üşüdü, üşüdükçe huysuzlandı ve sokaklara döküldü. Geriye tek bir köz kaldı: Değirmenci Nine\'nin eski fenerinde uyuyan küçük Köz.',
    kisi: 'Köz meraklı ve cesurdur ama kimseye söylemediği bir korkusu var: sönmek. Verdiği her kıvılcımın onu biraz küçülttüğünü sanıyor. Yine de her köyde ocağı kendi aleviyle yakıyor.',
    neden: 'Bombalar Köz\'ün kıvılcımlarıdır. Anahtar köy ocağının kapısını açar. Ocak yanınca bulut dağılır, köy ısınır.',
    koyler: ['Değirmenci Nine\'nin fırını yanar, köy ilk sıcak ekmeği yer.', 'Deniz feneri karanlık, balıkçılar dönemiyor. Köz feneri yakar.', 'Madenciler soğukta. Ateşi yutan kendi kazanları.', 'Gece hiç bitmiyor. Tek ışık Köz ve alevi iyice azalıyor.', 'Çalınan bütün ateşler burada, Fitilhan\'ın tacında.'],
    kazanbas: ['Kırk yıl madencilere çorba pişirdi. Ocağı sönünce içi ilk kez soğudu. Bir daha üşümemek için bulduğu her ateşi yuttu.', 'Herkesi ben ısıttım. Beni kim ısıtacak?', 'Yenilince Köz altına bir kıvılcım bırakır. Kazanbaş ağlar gibi fokurdar ve çorbayı yeniden koyar.'],
    fitilhan: ['Dev bir mum. Yandıkça eridiğini fark edince korktu. Tükenmemek için beş köyün ateşini topladı.', 'Ateş bölüşülürse biter!', 'Köz\'ün aynadaki hali gibi: ikisi de aynı şeyden korkuyor.'],
    son: 'Köz kendi alevini Fitilhan\'la paylaşır. Alevi küçülmez, ikisi birden parlar. Ateş bölüşünce azalmazmış.',
  },
  {
    id: 'piril', ad: 'Dedemin Defteri', kahraman: 'Pırıl',
    giris: 'Pırıl\'ın dedesi Barut Usta, beş köyün şenlik fişeklerini yapar. Şenlikten bir gece önce ortadan kayboldu. Atölyesinden taşan duman köylere çöktü, dökülen fişek tozuna bulanan sebzeler canlanıp ortalığı birbirine kattı.',
    kisi: 'Pırıl\'da dedesinin koca kasketi ve sayfaları kopmuş bir defter var. Sabırsız, inatçı, eli çabuk. İçinden geçen soru şu: Dedem beni neden yanına almadı?',
    neden: 'Bombalar şenlik fişeğidir. Sandıklardan dedenin eşyaları çıkar. Her köyün sonunda defterin bir sayfası ve dededen bir not bulunur.',
    koyler: ['İlk sayfa: “Fişek yapmayı bu köyün başaklarını izlerken öğrendim.”', 'Dede buradan bir tekneyle geçmiş. Yanında biri daha varmış.', 'Dedenin ilk icadı Kazanbaş hâlâ onu bekliyor.', 'Dede karanlıkta yol bulsun diye mantarları ışıkla boyamış.', 'Kayıp atölye ve defterin son sayfası.'],
    kazanbas: ['Dedenin ilk icadı, şenlik yemeklerini pişirsin diye yapıldı. Dede “Ben dönene kadar bekle” dedi. O da bekledi, yıllarca.', 'Beni hurdaya götürmeye geldin, değil mi?', 'Yenilince karnından eski bir kâğıt çıkar: “En iyi icadım.” Kazanbaş okuma bilmediği için hiç öğrenememiş.'],
    fitilhan: ['Dedenin ilk çırağı. Defterde kendi adını bulamayınca küsüp gitti. Şimdi dedeyi atölyede tutuyor ki herkes yalnız onun gösterisini izlesin.', 'Bütün gökyüzü benim adımı yazacak!', 'Kötü biri değil, unutulduğuna inanmış biri.'],
    son: 'Kopan son sayfa defterin ithafıdır: “Çırağım Fitil\'e ve torunum Pırıl\'a.” Şenliği üçü birlikte başlatır.',
  },
  {
    id: 'kestane', ad: 'Ulaşmayan Mektuplar', kahraman: 'Kestane',
    giris: 'Beş köyü bağlayan yollar kapandı, posta durdu. Üstlerine bulut çöktü. Haber alamayan köyler birbirine küstü, pazar çuvallarında unutulan sebzeler de sonunda çuvalları patlatıp çıktı. Postanede tek gönüllü kaldı: yeni postacı Kestane.',
    kisi: 'Kestane miyop bir köstebek. Uzağı göremez ama kapalı yol açmayı herkesten iyi bilir. Sakar, nazik ve çok konuşkan. Herkese mektup taşır, kendisine hiç mektup gelmemiştir.',
    neden: 'Bombalar kapalı yolları açmak içindir. Anahtar köyün posta kapısını açar. Her köyün sonunda bir mektup sahibine ulaşır ve okunur.',
    koyler: ['Değirmenciden denizci oğluna: “Ekmeğin payı hâlâ sofrada.”', 'Oğuldan annesine: “Dönemedim, sular bırakmadı.”', 'Kazanbaş\'ın hiç yanıtlanmamış davetiyeleri.', 'Karanlıkta yazılmış, kimden geldiği belli olmayan mektup.', 'Çalınan bütün mektuplar Fitilhan\'ın kulesinde.'],
    kazanbas: ['Her bayram köyleri yemeğe çağırdı, sofrayı kurdu, kimse gelmedi. O da küsüp rayları kapattı.', 'Kimse gelmeyecekse kimse geçmesin!', 'Davetiyeleri postada kaybolmuş. Yenilince Kestane yanıtları getirir: herkes gelmek istemiş.'],
    fitilhan: ['Yıllarca mektup yazdı, hiç yanıt alamadı. Kimse alamasın diye bütün postayı topladı, mektupları yakıp alevini büyütüyor.', 'Bana yazmayan kimseye yazmasın!', 'Kestane onu anlıyor, çünkü ona da hiç mektup gelmedi.'],
    son: 'Çantanın dibindeki son mektup Fitilhan\'a yazılmış, yıllardır yoldaymış. Kestane eve dönünce kapısında beş köyden gelmiş mektuplar bulur.',
  },
];
const KOYLER = ['Değirmen', 'Liman', 'Maden', 'Mantar', 'Yanardağ'];
const boss = (h, id, ad) => `<article><img src="./resim/${h.renk ?? h.id}-${id}.png" alt="${ad}"><div><h3>${ad}</h3><p>${h[id][0]}</p><p><q>${h[id][1]}</q></p><p>${h[id][2]}</p></div></article>`;
const bant = (h) => `
<section class="band ${h.renk ?? h.id}" id="${h.id}"><div class="ic">
  <div class="iki">
    <div class="metin"><h2>${h.ad}</h2><p class="buyuk">${h.giris}</p><h3>Kahraman: ${h.kahraman}</h3><p>${h.kisi}</p><h3>Oyundaki yeri</h3><p>${h.neden}</p></div>
    <figure class="oyunda"><img src="./resim/${h.id === 'leblebi' ? 'd-oyunda.webp' : h.id + '-oyunda.png'}" alt="${h.kahraman} Değirmen Köyü'nde"><figcaption>Oyunun içinden gerçek görüntü.</figcaption></figure>
  </div>
  <ul class="koyler">${h.koyler.map((k, i) => `<li><b>${KOYLER[i]}</b>${k}</li>`).join('')}</ul>
  <div class="bosslar">${boss(h, 'kazanbas', 'Kazanbaş')}${boss(h, 'fitilhan', 'Fitilhan')}</div>
  <p class="son">${h.son}</p>
</div></section>`;
document.getElementById('haller').innerHTML = HALLER.map((h) => `
<article class="hal ${h.id}"><img src="./resim/${h.id}-portre.webp" width="900" height="1100" alt="${h.ad} Leblebi, yakından"><div class="metin"><h2>${h.ad}</h2><p class="buyuk">${h.kisa}</p><p>${h.yazi}</p>
<div class="kucuk"><img src="./resim/${h.id}-hareket.webp" loading="lazy" alt="${h.ad} ${h.hareket}"><img src="./resim/${h.id}-oyunda.webp" loading="lazy" alt="${h.ad} oyunun içinde"></div>
<button type="button" id="goster-${h.id}">Sahnede göster</button></div></article>`).join('');
document.getElementById('secilen').innerHTML = bant(HIKAYELER[0]);
document.getElementById('onceki').innerHTML = [...HIKAYELER.slice(1), ...ONCEKI].map(bant).join('');

// ---- Canlı sahne
const KIM = [['hepsi', 'Dördü'], ...HALLER.map((h) => [h.id, h.ad]), ['eski', 'Şimdiki']];
const DUYGU = [['dur', 'Dur'], ['yuru', 'Yürü'], ['sevin', 'Sevin'], ['uzul', 'Üzül'], ['bayil', 'Bayıl']];
const ACIKLAMA = { hepsi: '', eski: 'Karşılaştırman için oyundaki şimdiki kahraman. Onun sevinme ve üzülme hareketi yok.', ...Object.fromEntries(HALLER.map((h) => [h.id, h.kisa])) };
const kap = document.getElementById('sahne'), durum = document.getElementById('durum');
let kim = 'hepsi', duygu = 'dur', aci = 0, sahne = null;
const bas = (id, liste, secili, sec) => {
  const k = document.getElementById(id);
  k.replaceChildren(...liste.map(([deger, yazi]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = yazi; b.id = `${id}-${deger}`;
    b.setAttribute('aria-pressed', deger === secili);
    b.onclick = () => { for (const d of k.children) d.setAttribute('aria-pressed', d === b); sec(deger); };
    return b;
  }));
};
function kur() {
  if (!sahne) return;
  durum.textContent = ACIKLAMA[kim];
  const dar = kap.clientWidth < 560;
  if (kim === 'hepsi') sahne.diz(HALLER.map((h, i) => ({ ad: h.id, x: (i - 1.5) * (dar ? 1.02 : 1.42), r: dar ? 0.48 : 0.62 })), 4.5, 0.13, 0.78);
  else sahne.diz([{ ad: kim }], 5, 0.13, 0.74);
  for (const d of sahne.dizilen) d.animasyon = duygu;
}
bas('kim', KIM, kim, (d) => { kim = d; aci = 0; kur(); });
for (const h of HALLER) document.getElementById(`goster-${h.id}`).onclick = () => {
  document.getElementById(`kim-${h.id}`).click();
  kap.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
};
bas('duygu', DUYGU, duygu, (d) => { duygu = d; for (const k of sahne?.dizilen ?? []) k.animasyon = d; });

let surukle = null;
kap.addEventListener('pointerdown', (e) => { surukle = { x: e.clientX, aci }; kap.setPointerCapture(e.pointerId); });
kap.addEventListener('pointermove', (e) => { if (surukle) aci = surukle.aci + (e.clientX - surukle.x) * 0.012; });
for (const t of ['pointerup', 'pointercancel']) kap.addEventListener(t, () => { surukle = null; });

// GLB içindeki dokular <img> ile açılsın: bazı sayfalar blob adresine fetch izni vermez
self.createImageBitmap = undefined;
const MODEL = { a: new URL('./modeller/a.glb', import.meta.url).href, b: new URL('./modeller/b.glb', import.meta.url).href, c: new URL('./modeller/c.glb', import.meta.url).href, d: new URL('./modeller/d.glb', import.meta.url).href };
setTimeout(async () => { // Önce yazılar ve resim görünsün, modeller arkadan gelsin
  try {
    durum.textContent = 'Modeller yükleniyor…';
    await Promise.all(Object.entries(MODEL).map(([ad, yol]) => glbEkle(ad, yol)));
    const tuval = document.createElement('canvas');
    kap.append(tuval);
    sahne = podyum(tuval, { arka: '#bfe3f0' });
    kur();
    const olc = new ResizeObserver(() => { sahne.boyutla(kap.clientWidth, kap.clientHeight); });
    olc.observe(kap);
    sahne.boyutla(kap.clientWidth, kap.clientHeight);
    const sakin = matchMedia('(prefers-reduced-motion: reduce)');
    let gorunur = true, son = 0;
    const goz = new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; });
    goz.observe(kap);
    sahne.cizici.setAnimationLoop((z) => {
      const dt = Math.min(0.05, (z - son) / 1000);
      son = z;
      if (!gorunur) return;
      for (const d of sahne.dizilen) d.don.rotation.y = aci + (surukle || aci || sakin.matches ? 0 : Math.sin(z / 1700 + d.kok.position.x) * 0.28);
      sahne.ciz(sakin.matches && duygu === 'dur' ? 0 : dt, sakin.matches && duygu === 'dur' ? 1 : z / 1000);
      kap.classList.add('hazir');
    });
  } catch (hata) {
    console.warn(hata);
    durum.textContent = 'Bu cihaz üç boyutlu sahneyi açamadı, resmi görüyorsun.';
  }
}, 60);
