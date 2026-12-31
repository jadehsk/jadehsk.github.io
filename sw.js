/* Offline cache: app files + stroke data/library fetched from jsDelivr.
   Level data (data/*.js) goes to its own cache that survives app updates, so levels opened or "saved for offline"
   keep working without internet. Audio/video (jadehsk.github.io/hskN-media/…) are never cached: they stream. */
const CACHE = 'hskmm-v98';
const DATA_CACHE = 'hskmm-data';
const KEEP = [CACHE, DATA_CACHE, 'hskmm-jade-audio']; // the last one: course recordings the learner saved
const CORE = ['./', 'index.html', 'style.css', 'art.css', 'img/level/jade.webp', 'img/level/l1.webp', 'img/level/l2.webp', 'img/level/l3.webp', 'img/level/l4.webp', 'img/level/l5.webp', 'img/level/l6.webp', 'img/level/l7.webp', 'img/level/l8.webp', 'img/level/l9.webp', 'img/level/h1.webp', 'img/level/h2.webp', 'img/level/h3.webp', 'img/level/h4.webp', 'img/level/h5.webp', 'img/level/h6.webp', 'img/level/h7.webp', 'img/level/h8.webp', 'img/level/h9.webp', 'app.js', 'i18n.js', 'cloud.js', 'strokes.js', 'data/hsk1.js', 'data/levels.js', 'data/hsk1-people.js', 'data/placement.js', 'data/tools.js', 'data/sayings.js', 'data/contact.js', 'data/stroke-types.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png', 'icons/favicon.svg', 'icons/logo-mark-192.png', 'icons/logo-horizontal.png', 'icons/logo-square.png', 'icons/logo-horizontal-dark.png', 'icons/logo-square-dark.png', 'icons/logo-mark-512.png', 'img/hands-1-10.svg', 'img/game/town.webp', 'img/game/town-lit.webp', 'img/game/tiles-ivory.webp', 'img/game/rail1.webp', 'img/game/loco.webp', 'img/game/car.webp', 'img/game/shop1.webp', 'img/game/shop-people.webp', 'img/welcome-light.jpg', 'img/welcome-dark.jpg', 'icons/course/lv1.webp', 'icons/course/lv1-d.webp', 'icons/course/lv2.webp', 'icons/course/lv2-d.webp', 'icons/course/lv3.webp', 'icons/course/lv3-d.webp', 'icons/course/lv4.webp', 'icons/course/lv4-d.webp', 'icons/course/lv5.webp', 'icons/course/lv5-d.webp', 'icons/course/lv6.webp', 'icons/course/lv6-d.webp', 'icons/course/lv7.webp', 'icons/course/lv7-d.webp', 'icons/course/lv8.webp', 'icons/course/lv8-d.webp', 'icons/course/lv9.webp', 'icons/course/lv9-d.webp', 'icons/course/main.webp', 'icons/course/main-d.webp', 'img/badge/carp.webp', 'img/badge/gate.webp', 'img/badge/ink.webp', 'img/badge/lantern.webp', 'img/badge/moon.webp', 'img/badge/orioles.webp', 'img/badge/peak.webp', 'img/badge/r1.webp', 'img/badge/r2.webp', 'img/badge/r3.webp', 'img/badge/r4.webp', 'img/badge/r5.webp', 'img/badge/r6.webp', 'img/badge/r7.webp', 'img/badge/r8.webp', 'img/badge/shelf.webp', 'img/badge/slips.webp', 'img/badge/sun.webp', 'img/badge/target.webp', 'img/badge/tea.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => !KEEP.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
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
