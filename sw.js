// Gawish MOTORS — service worker: صفحة التطبيق والأيقونات بتفتح من الجهاز على طول، وبتتحدّث في الخلفية للفتحة الجاية.
// كود البرنامج محفوظ لوحده (gm-app-v1) وبتديره app.html. البيانات ما بتتحفظش هنا خالص.
const CACHE = 'gawish-shell-v5', APP = 'gm-app-v1';
const SHELL = ['./index.html', './app.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './badge-96.png'];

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

/* إشعارات الموبايل: الكلام بييجي متشفّر من سيرفر جاويش، والجهاز بيفكه هنا */
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json() || {}; } catch (x) { }
  e.waitUntil(self.registration.showNotification(String(d.t || 'Gawish MOTORS').slice(0, 120), {
    body: String(d.b || '').slice(0, 300), icon: 'icon-192.png', badge: 'badge-96.png', dir: 'rtl', lang: 'ar', tag: d.g ? String(d.g).slice(0, 60) : undefined, renotify: !!d.g, data: { g: d.g || '' }, silent: false, vibrate: [300, 120, 300, 120, 300], timestamp: Date.now()
  }));
});
/* الضغطة: البرنامج لو مفتوح ييجي قدامك، ولو مقفول يتفتح */
self.addEventListener('notificationclick', e => {
  e.notification.close(); const g = String((e.notification.data || {}).g || ''), ch = /^chat:[\w-]{1,60}$/.test(g) ? g : '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { if (ch) l.forEach(c => c.postMessage({ gm: 'open', g: ch })); const w = l.find(c => c.frameType === 'top-level' && c.url.startsWith(self.registration.scope)); return w ? w.focus() : self.clients.openWindow('./?source=app' + (ch ? '&g=' + encodeURIComponent(ch) : '')); }));
});
