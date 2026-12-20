/* WSK · Budget & To-Do — service worker: the whole app works offline.
   After changing any file, raise VERSION so phones pick up the new files. */
var VERSION = 'wskp-1';
var FILES = [
  './', './index.html', './hub.html', './manifest.json',
  './core/theme.css', './core/theme.graphite.css', './core/theme.paper.css', './core/design.js', './core/design.css',
  './core/pm.js', './core/menu.js', './core/bridge.js', './core/rain.js', './app/login.js', './app/hub.js', './lib/xlsx.full.min.js',
  './budget/index.html', './todo/index.html',
  './fonts/JetBrainsMono.ttf', './fonts/VT323.ttf', './icons/favicon-32.png', './icons/apple-touch-icon.png',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-192.png', './icons/icon-maskable-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('wskp-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// Cache first (fast + offline), then refresh the cached copy in the background.
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(function (cache) {
    return cache.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
        return res;
      }).catch(function () {
        return hit || (req.mode === 'navigate' ? cache.match('./index.html') : Response.error());
      });
      if (hit) { e.waitUntil(net.catch(function () {})); return hit; }
      return net;
    });
  }));
});
