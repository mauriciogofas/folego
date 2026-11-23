self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function(e){
  var data = { title: 'Respire', body: 'Um instante para respirar.', url: '/' };
  try { if (e.data) { var j = e.data.json(); if (j.title) data.title = j.title; if (j.body) data.body = j.body; if (j.url) data.url = j.url; } }
  catch (err) { if (e.data) data.body = e.data.text(); }
  e.waitUntil(self.registration.showNotification(data.title, {
    body: data.body, icon: '/icon-192.png', badge: '/icon-192.png', data: data.url
  }));
});
self.addEventListener('notificationclick', function(e){
  e.notification.close();
  e.waitUntil(clients.openWindow(e.notification.data || '/'));
});
