/* Service worker — hors connexion + mises à jour automatiques */
const CACHE = 'plans-chantier-v2.17.0';
const ASSETS = ['./', 'index.html', 'app.js', 'metre.js', 'manifest.webmanifest', 'vendor/pdf.min.js', 'vendor/pdf.worker.min.js',
  'vendor/jspdf.umd.min.js', 'vendor/xlsx.mini.min.js', 'vendor/qrcode.min.js', 'compagnon.html', 'compagnon.webmanifest', 'conduc.html', 'conduc.webmanifest', 'guide.html', 'icons/admin-180.png', 'icons/admin-192.png', 'icons/admin-512.png', 'icons/conduc-180.png', 'icons/conduc-192.png', 'icons/conduc-512.png', 'icons/cp-180.png', 'icons/cp-192.png', 'icons/cp-512.png', 'icons/admin.ico', 'icons/conduc.ico', 'icons/cp.ico',
  'fonts/ibm-plex-sans-latin-400-normal.woff2', 'fonts/ibm-plex-sans-latin-500-normal.woff2', 'fonts/ibm-plex-sans-condensed-latin-700-normal.woff2', 'fonts/ibm-plex-mono-latin-400-normal.woff2', 'fonts/ibm-plex-mono-latin-500-normal.woff2',
  'fonts/ibm-plex-sans-latin-ext-400-normal.woff2', 'fonts/ibm-plex-sans-latin-ext-500-normal.woff2', 'fonts/ibm-plex-sans-condensed-latin-ext-700-normal.woff2', 'fonts/ibm-plex-mono-latin-ext-400-normal.woff2', 'fonts/ibm-plex-mono-latin-ext-500-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'photos-appareils').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const timeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (/(^|\.)legrand\.fr$/.test(url.hostname) && req.destination === 'image') { // photos d'appareils : gardées pour le hors connexion
    e.respondWith(caches.open('photos-appareils').then(async c => { const hit = await c.match(req.url); if (hit) return hit; try { const r = await fetch(req.url, { mode: 'no-cors' }); c.put(req.url, r.clone()); return r; } catch { return new Response('', { status: 504 }); } })); return; }
  if (url.origin !== self.location.origin) return;
  const stable = /\/(vendor|icons|fonts)\//.test(url.pathname);
  e.respondWith(caches.open(CACHE).then(async c => {
    const cached = await c.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await c.match(/compagnon/.test(url.pathname) ? 'compagnon.html' : /conduc/.test(url.pathname) ? 'conduc.html' : 'index.html') : null);
    if (stable && cached) return cached;
    try { const r = await timeout(fetch(req, { cache: 'no-cache' }), 3500); if (r && r.ok) c.put(req, r.clone()); return r; }
    catch { return cached || new Response('Hors ligne', { status: 503 }); }
  }));
});
