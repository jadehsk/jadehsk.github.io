/* Offline cache: app files + stroke data/library fetched from jsDelivr.
   Level data (data/*.js) goes to its own cache that survives app updates, so levels opened or "saved for offline"
   keep working without internet. Audio/video (jadehsk.github.io/hskN-media/…) are never cached: they stream. */
const CACHE = 'hskmm-v76';
const DATA_CACHE = 'hskmm-data';
const CORE = ['./', 'index.html', 'style.css', 'app.js', 'i18n.js', 'cloud.js', 'strokes.js', 'data/hsk1.js', 'data/levels.js', 'data/hsk1-people.js', 'data/placement.js', 'data/tools.js', 'data/sayings.js', 'data/contact.js', 'data/stroke-types.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png', 'icons/favicon.svg', 'icons/logo-mark-192.png', 'icons/logo-horizontal.png', 'icons/logo-square.png', 'icons/logo-horizontal-dark.png', 'icons/logo-square-dark.png', 'icons/logo-mark-512.png', 'img/hands-1-10.svg', 'img/welcome-bg.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== DATA_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const isCdn = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'].includes(url.hostname);
  if (url.origin !== location.origin && !isCdn) return;
  // media: straight to the network (range requests, big files)
  if (/-media\//.test(url.pathname) || /\.(mp3|mp4|m4a|webm|ics)$/i.test(url.pathname)) return;
  // app files: network first (so updates arrive), fall back to cache; CDN: cache first
  if (isCdn) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    })));
  } else {
    const isData = /\/data\/(bihua\/)?[^/]+\.js$/.test(url.pathname) && !CORE.includes('data/' + url.pathname.split('/').pop());
    const store = isData ? DATA_CACHE : CACHE;
    e.respondWith(fetch(e.request).then(res => {
      if (res.ok && res.status === 200) { const copy = res.clone(); caches.open(store).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true })));
  }
});
