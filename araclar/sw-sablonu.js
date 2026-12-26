// Çevrimdışı çalışma. SURUM ve DOSYALAR derlemede yazılır (vite.config.js).
// Yeni sürüm arkada iner; oyun kapanıp yeniden açılınca devreye girer. Böylece eski sayfa yeni dosyalarla karışmaz.
const SURUM = '%SURUM%';
const DOSYALAR = %DOSYALAR%;
const ONEK = 'bombali-labirent-';

self.addEventListener('install', (e) => {
  // cache: 'reload' tarayıcının eski kopyayı vermesini önler
  e.waitUntil(caches.open(ONEK + SURUM).then((c) => c.addAll(DOSYALAR.map((d) => new Request(d, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const ad of await caches.keys()) if (ad.startsWith(ONEK) && ad !== ONEK + SURUM) await caches.delete(ad);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(ONEK + SURUM);
    // ignoreVary: dosyalar herkese aynı; sunucunun Vary başlığı eşleşmeyi bozmasın
    const kayitli = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true, ignoreVary: true });
    return kayitli ?? fetch(e.request);
  })());
});
