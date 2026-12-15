const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=f=>fs.readFileSync(f,'utf8')
const box={window:{},navigator:{},document:{querySelector:()=>({})},location:{hash:''},clearTimeout(){},setTimeout(){},Audio:class{pause(){}},localStorage:{getItem(){return null}}}
vm.createContext(box)
vm.runInContext(read('hi.js')+';this.data=pack',box)
const {items,say,daily}=box.data
assert.equal(new Set(items.map(a=>a.id)).size,items.length)
for(const id of daily) assert(items.some(a=>a.id===id))
let total=0
for(const a of items){
 if(a.cat===1) assert(a.lines.length>=80)
 if(a.cat===2) assert(a.material.length>3&&a.steps.length>=5)
 for(const line of [...a.lines,...a.material||[],...a.steps||[]]){
  assert(line.trim()&&/[ऀ-ॿ]/.test(line)&&!/[<>�]/.test(line))
  assert(!/ॐ|॥/.test(say(line)))
  total++
 }
}
vm.runInContext(read('app.js').split('\nroute()')[0],box)
for(const [q,id] of [['हनुमान चालीसा','hanuman'],['शिव जी की आरती','shiv'],['सोमवार','somvar'],['ganesh','ganesh']]){
 assert(items.filter(i=>box.matches(i,q)).some(i=>i.id===id))
}
const cache=new Map()
const worker={self:{skipWaiting(){},clients:{claim(){}},location:{origin:'https://example.com'}},location:{origin:'https://example.com'},URL,caches:{open:async()=>({
 addAll:async files=>files.forEach(f=>cache.set(f,read(f==='./'?'index.html':f))),
 match:async r=>cache.get(r.url.slice(20))
})},fetch(){throw Error('Offline')}}
vm.runInNewContext(read('sw.js'),worker)
;(async()=>{
 let promise
 worker.self.oninstall({waitUntil:p=>promise=p});await promise
 for(const [f,value] of cache){
 const url='https://example.com/'+f
 worker.self.onfetch({request:{method:'GET',url},respondWith:p=>promise=p})
 assert.equal(await promise,value)
 }
 console.log(items.length,'entries,',total,'speech segments, 4 searches,',cache.size,'offline resources passed')
})()
