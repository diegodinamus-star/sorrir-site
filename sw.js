// Service worker do SORRIR CONSULTORIO: permite abrir o aplicativo com internet instável.
// Dados do banco e bibliotecas externas sempre vêm direto da rede, sem cache.
const CACHE="sorrir-v3";
const SHELL=[
  "./index.html","./admin.html",
  "./manifest.json","./admin-manifest.json",
  "./icons/icon-192.png","./icons/icon-512.png","./icons/apple-touch-icon.png",
  "./icons/icon-192-maskable.png","./icons/icon-512-maskable.png"
];

self.addEventListener("install",function(e){
  // Guarda um arquivo por vez: se algum faltar, os demais continuam e a instalação não falha
  e.waitUntil(
    caches.open(CACHE)
      .then(function(c){
        return Promise.all(SHELL.map(function(url){
          return fetch(url,{cache:"reload"}).then(function(r){if(r.ok)return c.put(url,r);}).catch(function(){});
        }));
      })
      .then(function(){return self.skipWaiting();})
  );
});

self.addEventListener("activate",function(e){
  e.waitUntil(
    caches.keys()
      .then(function(keys){return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));})
      .then(function(){return self.clients.claim();})
  );
});

self.addEventListener("fetch",function(e){
  var req=e.request;
  if(req.method!=="GET")return;
  var url=new URL(req.url);
  if(url.origin!==self.location.origin)return;
  if(req.mode==="navigate"){
    e.respondWith(
      fetch(req)
        .then(function(r){var copia=r.clone();caches.open(CACHE).then(function(c){c.put(req,copia);});return r;})
        .catch(function(){return caches.match(req).then(function(r){return r||caches.match("./index.html");});})
    );
    return;
  }
  e.respondWith(caches.match(req).then(function(r){return r||fetch(req);}));
});
