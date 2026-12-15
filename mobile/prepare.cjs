const fs=require('fs')
const read=p=>fs.readFileSync(p,'utf8')
for (const f of fs.readdirSync('dist/audio').filter(f=>f.endsWith('.json'))){
 const path='dist/audio/'+f
 const data=JSON.parse(read(path))
 if (!Object.values(data).every(v=>Buffer.from(v,'base64').length>500))throw Error(f)
 fs.writeFileSync(path.replace('.json','.js'),'window.bhaktiAudio('+JSON.stringify(f.slice(0,-5))+','+JSON.stringify(data)+')')
 fs.unlinkSync(path)
}
fs.writeFileSync('dist/index.html',read('dist/index.html').replace('<link rel="manifest" href="manifest.webmanifest">','').replace('<script src="hi.js">','<script>window.isBhaktiMobile=true</script><script src="hi.js">'))
