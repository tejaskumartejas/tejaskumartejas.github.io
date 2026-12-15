set -eu
node test.cjs
mkdir -p dist
cp index.html style.css app.js hi.js art.webp days.webp icon.png small.png title.woff OFL.txt manifest.webmanifest sw.js dist/
node -e "eval(require('fs').readFileSync('hi.js','utf8')+';global.data=pack');let lines={};for(let a of data.items)[a.lines,a.material,a.steps].forEach((arr,s)=>arr?.forEach((l,i)=>lines[a.id+'-'+s+'-'+i]=data.say(l)));require('fs').writeFileSync('lines.json',JSON.stringify(lines))"
if command -v uv >/dev/null; then
 uv run --python 3.12 --with espeakng-loader --with lameenc speech.py
else
 python3 -m pip install --target=/tmp/voices espeakng-loader lameenc
 PYTHONPATH=/tmp/voices python3 speech.py
fi
node - <<'JS'
const fs=require('fs'), groups={}
for(const file of fs.readdirSync('dist/audio')){
 const [id,s,i]=file.slice(0,-4).split('-')
 ;(groups[id]??={})[s+'-'+i]=fs.readFileSync('dist/audio/'+file,'base64')
 fs.unlinkSync('dist/audio/'+file)
}
for(const [id,data] of Object.entries(groups))fs.writeFileSync('dist/audio/'+id+'.json',JSON.stringify(data))
JS
