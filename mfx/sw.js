// 02/12/2026: guscio tolto (l'app si apre da MAGICSUITE-X). Questo service worker si cancella da solo.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.map(function (n) { return caches.delete(n); })); }).then(function () { return self.registration.unregister(); })); });
