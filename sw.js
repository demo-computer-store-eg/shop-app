/* Old app retired: this worker clears its caches, unregisters itself and reloads open pages once,
   so devices that installed the old app stop serving it and land on the v2 redirect. */
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){
  e.waitUntil((async function(){
    try{var ks=await caches.keys();await Promise.all(ks.map(function(k){return caches.delete(k)}))}catch(x){}
    try{await self.registration.unregister()}catch(x){}
    try{
      var cs=await self.clients.matchAll({type:'window'});
      cs.forEach(function(c){try{c.navigate(c.url)}catch(x){}});
    }catch(x){}
  })());
});
self.addEventListener('fetch',function(){return;});
