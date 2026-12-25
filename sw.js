
const CACHE = 'agm-quote-202612251507';
const SHELL = ['./', 'index.html', 'pgt.html', 'glass.html', 'draw.html', 'manifest.json', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const key = req.mode === 'navigate' ? ((new URL(req.url).pathname.match(/\/((?:pgt|glass|draw)\.html)$/) || [])[1] || 'index.html') : req;
    const hit = await c.match(key, { ignoreSearch: true });
    const fresh = fetch(req, { cache: 'no-cache' }).then(r => { if (r && r.ok) c.put(key, r.clone()); return r; });
    if (!hit) return fresh;
    return Promise.race([fresh.catch(() => hit), new Promise(res => setTimeout(() => res(hit), 3000))]);
  }));
});
