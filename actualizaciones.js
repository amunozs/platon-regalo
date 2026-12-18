'use strict';
// La navegación conserva el enlace del QR. Solo la petición a Pages lleva
// un valor único para evitar tanto la caché HTTP del móvil como la del CDN.
const base=new URL(self.registration.scope);
const entradas=new Set(['','index.html','mando/','mando/index.html','cast/','cast/index.html','cast/directo.html','receiver/','receiver/index.html']);
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(base.href))return;
  const url=new URL(req.url);
  if(req.mode==='navigate'&&entradas.has(url.pathname.slice(base.pathname.length))){
    url.searchParams.set('_platon',Date.now().toString(36));
    event.respondWith(fetch(url,{cache:'no-store',credentials:'same-origin'}));
  }else if(req.destination==='script'||req.destination==='style'){
    // Cada archivo ya lleva su huella de contenido para invalidar el CDN.
    event.respondWith(fetch(req,{cache:'no-store'}));
  }
});
