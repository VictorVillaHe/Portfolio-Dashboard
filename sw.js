// Service worker del Portafolio GBM: cachea el shell de la app (index,
// manifest e icono) para que la app instalada cargue rápido y funcione sin
// conexión. NO guarda datos personales: los datos viven en tu hoja y se
// piden en vivo con tu sesión de Google; las llamadas a Google y a Finnhub
// nunca se cachean (solo se cachean respuestas del mismo origen).
var CACHE = 'gbm-portfolio-v1';
var ASSETS = ['./', './index.html', './manifest.json', './icon.svg'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ASSETS); }).catch(function(){}));
  self.skipWaiting();
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }));
  self.clients.claim();
});
self.addEventListener('fetch', function(e){
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(function(hit){
      var net = fetch(e.request).then(function(res){
        if (res && res.ok && new URL(e.request.url).origin === self.location.origin){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
        }
        return res;
      }).catch(function(){ return hit; });
      return hit || net;
    })
  );
});
