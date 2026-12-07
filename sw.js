
const cacheName = 'sky-gallery-fb0167eee74880';
const files = ["./","./index.html","./stories.html","./icon-192.png","./icon-512.png","./icon.svg","./manifest.webmanifest","./assets/artworks--3oZEfIA.js","./assets/full.esm-DoFl4RTa.js","./assets/gallery-CbLTQJSY.js","./assets/loop-v4-8FuPgRaX.js","./assets/main-BH41A1Qj.js","./assets/main-C_95TAuv.css","./assets/mobile-library-DiIYCivV.js","./assets/modulepreload-polyfill-B5Qt9EMX.js","./assets/stories-C2sHT0TN.js","./assets/three.module-C9ybw3Nu.js","./artworks/thumbnails/01.webp","./artworks/thumbnails/02.webp","./artworks/thumbnails/03.webp","./artworks/thumbnails/04.webp","./artworks/thumbnails/05.webp","./artworks/thumbnails/06.webp","./artworks/thumbnails/09.webp","./artworks/thumbnails/10.webp","./artworks/thumbnails/11.webp"];
const scope = self.registration.scope;
const urls = new Set(files.map(path => new URL(path, scope).href));
self.addEventListener('install', event => event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files))));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith('sky-gallery-') && key !== cacheName) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  if (request.mode === 'navigate' && new URL(request.url).pathname === new URL(scope).pathname) {
    event.respondWith(fetch(request).catch(async () => (await caches.open(cacheName)).match('./index.html')));
  } else if (urls.has(request.url)) {
    event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(request.url, {ignoreVary: true})) || fetch(request)));
  }
});
