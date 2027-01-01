# Baut index.html und sw.js aus src/ (head.js + app_body.js). Aufruf im Repo: python3 build.py
import hashlib, json, pathlib
src = pathlib.Path('src'); dist = pathlib.Path('.')
css = (src/'app.css').read_text(); bilder = {p.stem: hashlib.sha1(p.read_bytes()).hexdigest()[:6] for p in sorted(pathlib.Path('bilder').glob('*.webp')) if (p.parent/'k'/p.name).exists()}
js = 'const BILDER = ' + json.dumps(bilder) + ';\n' + (src/'catalog.js').read_text() + '\n' + (src/'demo.js').read_text() + '\n' + (src/'head.js').read_text() + '\n' + (src/'app_body.js').read_text()
html = f'''<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Wochenmenü</title>
<meta name="claude:search" content="Familien-App für das Wochenmenü: Tagesansicht mit Rezept und Zutaten-Abgleich, Wochenplan zum Verschieben per Ziehen, gemeinsame Einkaufsliste mit Vorschlägen und Vorratsliste. Schlichtes grün-weisses Design mit Kochmodus, hell und dunkel. Menüplaner, Einkaufsliste, Meal Planner.">
<meta name="theme-color" content="#FAFAF7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#121211" media="(prefers-color-scheme: dark)">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Wochenmenü">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" href="icon-192.png">
<style>
{css}</style>
</head>
<body>
<noscript>Bitte JavaScript einschalten.</noscript>
<script>
{js}</script>
</body>
</html>
'''
(dist/'index.html').write_text(html)
(dist/'manifest.webmanifest').write_text(json.dumps({
  "name": "Wochenmenü", "short_name": "Wochenmenü", "start_url": "./", "scope": "./", "display": "standalone",
  "background_color": "#FAFAF7", "theme_color": "#2F6B4F", "lang": "de",
  "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"}, {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]
}, ensure_ascii=False, indent=1))
(dist/'sw.js').write_text('''// Offline: App-Hülle zwischenspeichern. Immer zuerst beim Server nachfragen; nach 3 s ohne Antwort den gespeicherten Stand zeigen.
const C = 'wm-v22', B = 'wm-bilder'; // B bleibt über alle Versionen: Bilder nur einmal laden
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
''')
print(len(html))
