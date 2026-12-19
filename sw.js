// Guarda o app no aparelho: usa a versão nova quando há internet e a guardada quando não há.
const CACHE = 'meu-leitor-v4';
const ARQUIVOS = ['./', 'manifest.webmanifest', 'icone-bege-192.png', 'icone-bege-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('meu-leitor-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  // As letras (Google Fonts) ficam guardadas para funcionar sem internet.
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(new URL(e.request.url).hostname)) {
    e.respondWith(caches.open('letras').then(async c => {
      const g = await c.match(e.request.url); if (g) return g;
      const r = await fetch(e.request); if (r.ok) e.waitUntil(c.put(e.request.url, r.clone())); return r;
    }));
    return;
  }
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(r => {
    if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copia))); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || Response.error())));
});
