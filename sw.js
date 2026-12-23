// Gawish MOTORS — service worker: صفحة التطبيق والأيقونات بتفتح من الجهاز على طول، وبتتحدّث في الخلفية للفتحة الجاية.
// كود البرنامج محفوظ لوحده (gm-app-v1) وبتديره app.html. البيانات ما بتتحفظش هنا خالص.
const CACHE = 'gawish-shell-v3', APP = 'gm-app-v1';
const SHELL = ['./index.html', './app.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== APP).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    const key = /\/app\.html$/.test(u.pathname) ? './app.html' : /\/(index\.html)?$/.test(u.pathname) ? './index.html' : '';
    if (!key) return;
    const net = fetch(key, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); return caches.open(CACHE).then(c => c.put(key, copy)).then(() => r); } return r; });
    e.respondWith(caches.match(key).then(hit => hit || net));
    e.waitUntil(net.catch(() => { }));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
