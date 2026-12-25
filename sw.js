/* sw.js — شبكة أولًا للتنقلات: كل ريفريش يجيب آخر نسخة من السيرفر (GitHub Pages بيحط max-age=600) */
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', function (e) {
  var req = e.request;
  var isNav = req.mode === 'navigate';
  var url = '';
  try { url = new URL(req.url).pathname; } catch (_) {}
  var isVersion = /\/version\.json$/.test(url);
  if (!isNav && !isVersion) return;              /* باقي الملفات زي ما هي */
  e.respondWith(
    fetch(req, { cache: 'no-store' }).then(function (res) {
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        return hit || new Response('', { status: 504, statusText: 'offline' });
      });
    })
  );
});
