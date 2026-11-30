var CACHE = 'folego-v1';
var PRECACHE = [
  './',
  'index.html',
  'respire/',
  'respire/index.html',
  'app.js',
  'push.js',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'favicon-32.png',
  'favicon-16.png',
  'apple-touch-icon.png'
];

self.addEventListener('install', function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){ return c.addAll(PRECACHE); }).catch(function(){})
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(function(res){
      if (res && res.status === 200 && res.type === 'basic') {
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(req, copy); });
      }
      return res;
    }).catch(function(){ return caches.match(req); })
  );
});

self.addEventListener('push', function(e){
  var data = { title: 'Respire', body: 'Um instante para respirar.', url: './' };
  try { if (e.data) { var j = e.data.json(); if (j.title) data.title = j.title; if (j.body) data.body = j.body; if (j.url) data.url = j.url; } }
  catch (err) { if (e.data) data.body = e.data.text(); }
  e.waitUntil(self.registration.showNotification(data.title, {
    body: data.body, icon: 'icon-192.png', badge: 'icon-192.png', data: data.url
  }));
});

self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var target = new URL(e.notification.data || './', self.registration.scope).href;
  e.waitUntil(clients.openWindow(target));
});
