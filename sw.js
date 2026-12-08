const version = "3b7d8fe743f448";
const files = ["./index.html","./stories.html","./icon-192.png","./icon-512.png","./icon.svg","./manifest.webmanifest","./assets/artworks--3oZEfIA.js","./assets/full.esm-DoFl4RTa.js","./assets/gallery-CbLTQJSY.js","./assets/limestone-CqBhAS-4.png","./assets/loop-v4-Bmv76Akw.js","./assets/main-BH41A1Qj.js","./assets/main-C_95TAuv.css","./assets/mobile-library-DiIYCivV.js","./assets/mobile-updates-B3onW-Yh.js","./assets/modulepreload-polyfill-B5Qt9EMX.js","./assets/stories-DxoT-OxM.js","./assets/stories-IcpcYUCT.css","./assets/three.module-C9ybw3Nu.js","./artworks/thumbnails/01.webp","./artworks/thumbnails/02.webp","./artworks/thumbnails/03.webp","./artworks/thumbnails/04.webp","./artworks/thumbnails/05.webp","./artworks/thumbnails/06.webp","./artworks/thumbnails/09.webp","./artworks/thumbnails/10.webp","./artworks/thumbnails/11.webp"];
// The build prepends the revision and the immutable list of shell files.
const scope = self.registration.scope;
const cachePrefix = 'sky-gallery:' + scope + ':';
const cacheName = cachePrefix + version;
const absolute = path => new URL(path, scope).href;
const shell = new Set(files.map(absolute));
const pages = new Map([
  [new URL(scope).pathname, absolute('./index.html')],
  [new URL('index.html', scope).pathname, absolute('./index.html')],
  [new URL('stories.html', scope).pathname, absolute('./stories.html')]
]);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...shell].map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

async function galleryCaches() {
  const result = [];
  for (const key of await caches.keys()) {
    if (key.startsWith(cachePrefix)) result.push(key);
    else if (/^sky-gallery-[0-9a-f]{14}$/.test(key)) {
      const cache = await caches.open(key);
      if (await cache.match(absolute('./stories.html'))) result.push(key);
    }
  }
  return result;
}

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // An open editor can still need a lazy-loaded module from the previous release.
    const previous = (await galleryCaches()).filter(key => key !== cacheName);
    await Promise.all(previous.slice(0, -1).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function openPage(request, fallback) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch(request, {cache: 'no-cache', signal: controller.signal});
    if (response.ok) return response;
    const cached = await caches.match(fallback, {cacheName, ignoreVary: true});
    return cached || response;
  } catch (error) {
    const cached = await caches.match(fallback, {cacheName, ignoreVary: true});
    if (cached) return cached;
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const page = pages.get(url.pathname);
  if (request.mode === 'navigate' && url.origin === self.location.origin && page) {
    event.respondWith(openPage(request, page));
  } else if (shell.has(url.href)) {
    event.respondWith(caches.match(request, {cacheName, ignoreVary: true}).then(saved => saved || fetch(request)));
  } else if (url.href.startsWith(absolute('./assets/'))) {
    // Only consult caches from this gallery for files used by a still-open older page.
    event.respondWith((async () => {
      for (const key of await galleryCaches()) {
        const saved = await caches.match(request, {cacheName: key, ignoreVary: true});
        if (saved) return saved;
      }
      return fetch(request);
    })());
  }
});
