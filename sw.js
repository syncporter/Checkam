// Lets Checkam open with no signal. It always tries for the newest files first.
const CACHE = 'checkam-1';
const FILES = ['./', 'config.js', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const key = r.mode === 'navigate' ? './' : r;
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(a => {
    if (a.ok) { const copy = a.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy))); }
    return a;
  }).catch(() => caches.match(key).then(a => a || Response.error())));
});
