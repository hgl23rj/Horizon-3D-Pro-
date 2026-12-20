/* © 2026 Dr. Francisco Lima · Storm Wings IFR. Todos os direitos reservados. */
const CACHE='horizonte-pro-202612192042';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url); if(!/^https?:$/.test(url.protocol)) return;
  if(req.mode==='navigate'){   /* página: rede primeiro (pega atualizações), cache se estiver sem internet */
    e.respondWith(fetch(req).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put('./index.html',c));return r;}).catch(()=>caches.match('./index.html')));
    return;
  }
  /* demais arquivos (three.js, fontes, ícones): cache primeiro, atualiza em segundo plano */
  e.respondWith(caches.match(req).then(hit=>{
    const net=fetch(req).then(r=>{ if(r&&(r.ok||r.type==='opaque')){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c));} return r; }).catch(()=>hit);
    return hit||net;
  }));
});
