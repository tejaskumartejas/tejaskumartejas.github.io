const version='bhakti-4', files=['./','index.html','app.js','style.css','title.woff','hi.js','icon.png','small.png','art.webp','days.webp','manifest.webmanifest']
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('bhakti-')&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{
 if(e.request.method==='GET' && new URL(e.request.url).origin===location.origin)
 e.respondWith(caches.open(version).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))
}
self.onmessage=e=>{
 if(e.data!=='audio')return
 e.waitUntil((async()=>{
 try{
 const c=await caches.open(version)
 const ids=['ganesh','shiv','bajrang','lakshmi','vishnu','amba','hanuman','mahadev','durga','somvar','mangal','guru','satya','teej','ganpati','krishna','ram','ravi','shani','budh','shukra','karwa']
 for(const id of ids){
 const name='audio/'+id+'.json'
 if(!await c.match(name))await c.add(name)
 }
 e.source.postMessage('saved')
 }catch{e.source.postMessage('retry')}
 })())
}
