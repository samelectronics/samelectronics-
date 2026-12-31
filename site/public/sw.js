// Sam Electronics service worker (R9 · PWA; R18 rework). Pages, images and data: NETWORK FIRST, the saved copy only when
// offline, so a phone or tablet never keeps showing an old version. Built files (unique names): cache first.
// Every new version deletes all older caches. Never caches the API, the Control Room or sign-in.
const V = 'se-v8', CORE = ['/', '/shop', '/repair', '/manifest.webmanifest', '/icon-192.png', '/favicon-32.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: 'reload' })))).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
const fresh = (r) => fetch(r, { cache: 'no-cache' }).then((res) => { if (res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); } return res; });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url);
  if (u.origin !== location.origin || /^\/(api|staff|account\/auth)/.test(u.pathname) || u.pathname === '/sw.js') return;
  if (/^\/_next\/static\//.test(u.pathname)) { e.respondWith(caches.open(V).then((c) => c.match(r).then((hit) => hit || fetch(r).then((res) => { if (res.ok) c.put(r, res.clone()); return res; })))); return; }
  if (r.mode === 'navigate') { e.respondWith(fresh(r).catch(() => caches.match(r).then((hit) => hit || caches.match('/')))); return; }
  const asset = /^\/(assets|fonts|parts|icons|vendor)\//.test(u.pathname) || /\.(webp|png|jpg|svg|woff2|glb|json|js|css)$/.test(u.pathname);
  if (asset) e.respondWith(fresh(r).catch(() => caches.match(r)));
});
