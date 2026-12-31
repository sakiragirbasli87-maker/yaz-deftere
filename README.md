# Yaz Deftere

Three.js ile yazılmış, köylerde geçen, serbest dolaşımlı bomba ve labirent oyunu. Telefonda ve masaüstü tarayıcıda çalışır.

## Çalıştırma

```bash
npm install
npm run dev
```

`npm test` kuralları denetler. `npm run koy-kontrol` her köyü baştan sona çözer: geçitler sırayla açılabiliyor mu, hazinelere ve yuvalara ulaşılıyor mu bakar.

## Yayınlama ve telefona yükleme

`npm run build`, `dist` klasörünü hazırlar. Bu klasör HTTPS sunan herhangi bir barındırmaya olduğu gibi konur.
Telefonda o adres açılınca oyun ana ekrana eklenebilir ve internetsiz çalışır.
Yeni sürüm, oyun kapatılıp yeniden açılınca devreye girer.

`main` dalına her gönderimde GitHub oyunu test edip https://sakiragirbasli87-maker.github.io/yaz-deftere/ adresinde yayınlar (`.github/workflows/yayinla.yml`). Bunun için depoda bir kez Settings > Pages > Source: GitHub Actions seçilmelidir.

## Nerede ne var

| Ne | Dosya |
| --- | --- |
| Köy haritaları ve bölüm yazıları | `src/veri/koyler.js`, `src/veri/mantar.js`, `src/veri/yanardag.js` |
| Hikâye, konuşmalar, kahramanın adı | `src/veri/hikaye.js` |
| Hikâye resimleri ve yüzler | `public/hikaye/`, kaynağı `araclar/blender/sahneler.py` ve `koylu.py` |
| Öğretici bahçesi ve görevleri | `src/veri/bahce.js` |
| Kahramanın modeli | `src/modeller/glb/oyuncu.glb`, kaynağı `araclar/blender/` |
| Kolay / Normal / Zor modları (`MODLAR`: can, düşman hızı, kalabalık…) | `src/ayarlar.js` |
| Hız, süre, bölüm kilidi (`bolumKilidi`), denemek için erken açılan köy (`denemeKoyu`) | `src/ayarlar.js` |
| Kurallar | `src/oyun/` |
| Modeller ve GLB ile değiştirme | `src/modeller/index.js` (açıklama dosyanın başında) |
| Köylerin görünümü | `src/gorunum/temalar.js`, `src/modeller/koy.js`, `src/modeller/mantar.js`, `src/modeller/yanardag.js`, `src/modeller/dokular.js` |
| Lav ve gayzer kuralları, gece ışığı | `src/oyun/lav.js`, `src/gorunum/gece.js`, `src/gorunum/lavGorunumu.js` |
| Işık, bulut gölgesi, kelebek, kuş, ateşböceği, is izi | `src/gorunum/isikOrtusu.js`, `src/gorunum/yasam.js`, `src/gorunum/hava.js`, `src/gorunum/izler.js` |
| Yere boyanan çiçek, kabuk ve çatlaklar | `src/modeller/zeminSusleri.js` |
| Yanardağ kaçışının süresi | `src/ayarlar.js` içinde `lav`, denemesi `node araclar/kacis-dene.js` |
| Sesler ve müzik | `src/arayuz/ses.js` |
| Kendiliğinden kayıt ve kayıt yerleri | `src/oyun/anlik.js`, `src/arayuz/kayit.js`, `src/arayuz/kayitlar.js` |
| Açılışı hızlandıran depo (boyanmış zemin, yontulmuş modeller) | `src/modeller/depo.js` |
| Menüler | `src/arayuz/menu.js`, `index.html` |

Yazı tipi: Baloo 2 (SIL Open Font License 1.1).
Defterdeki el yazısı: Caveat (SIL Open Font License 1.1), yalnız resimlerin içinde.
