// Service worker di MAGICSUITE-X: serve per installarla come app e (04/12/2026) per ricevere le foto da Condividi (pagina IMMAGINI).
var C = 'msx-v2';
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(['./', 'manifest.json', 'icona-192.png', 'icona-512.png']); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method === 'POST' && u.origin === location.origin && u.pathname.endsWith('/ricevi')) {
    e.respondWith((async function () {
      try { var fd = await e.request.formData(), f = fd.get('foto');
        if (f && f.size) { var c = await caches.open('msx-condivisa'); await c.put('./condivisa', new Response(f, {headers: {'Content-Type': f.type || 'image/jpeg'}})); }
      } catch (x) {}
      return Response.redirect('./?immagine=1', 303);
    })());
    return;
  }
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).catch(function () { return caches.match(e.request, {ignoreSearch: true}); }));
});
