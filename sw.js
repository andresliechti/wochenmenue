// Offline: App-Hülle zwischenspeichern. Immer zuerst beim Server nachfragen; nach 3 s ohne Antwort den gespeicherten Stand zeigen.
const C = 'wm-v20', B = 'wm-bilder'; // B bleibt über alle Versionen: Bilder nur einmal laden
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-180.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C && k !== B).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/bilder/')) { // gespeichertes Bild zuerst; neue Fassung hat ein anderes ?v=
    e.respondWith(caches.open(B).then((c) => c.match(e.request).then((m) => m || fetch(e.request).then((r) => { if (r.ok) { const cp = r.clone(); e.waitUntil(c.keys().then((ks) => Promise.all(ks.filter((k) => new URL(k.url).pathname === u.pathname).map((k) => c.delete(k)))).then(() => c.put(e.request, cp)).catch(() => {})); } return r; }))));
    return;
  }
  const net = fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(C).then((c) => c.put(e.request, cp)); } return r; });
  const slow = new Promise((ok) => setTimeout(ok, 3000));
  e.respondWith(Promise.race([net.catch(() => null), slow]).then((r) => r || caches.match(e.request).then((c) => c || net)).catch(() => caches.match('index.html')));
});
