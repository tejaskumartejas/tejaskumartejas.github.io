const {items,lang,t,say}=pack
const $=s=>document.querySelector(s), main=$('main'), synth=window.speechSynthesis
const paths={
 lotus:'M12 19Q3 12 12 2Q21 12 12 19M12 19Q2 19 2 6L8 10M12 19Q22 19 22 6L16 10M1 14Q4 24 12 19Q20 24 23 14',
 heart:'M12 21L3 12C-2 4 7 0 12 6C17 0 26 4 21 12Z',
 mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 10a7 7 0 0 0 14 0M12 17v5M9 22h6',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 play:'M6 3L21 12L6 21Z',pause:'M6 4h3v16H6ZM15 4h3v16h-3Z',
 back:'M21 12H3M12 3l-9 9 9 9',prev:'M6 5v14M19 5L9 12l10 7Z',next:'M18 5v14M5 5l10 7-10 7Z',
 again:'M4 10a8 8 0 1 1 1 7M4 4v6h6',book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15'}
function icon(k,fill=false){return '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="'+(fill||['play','pause'].includes(k)?'currentColor':'none')+'"><path d="'+paths[k]+'"/></svg>'}
function art(i){if(i>=9)return '<i aria-hidden="true" class="art" style="background-image:url(days.webp);background-size:200% 200%;--x:'+(i-9)%2*100+'%;--y:'+Math.floor((i-9)/2)*100+'%"></i>';return '<i aria-hidden="true" class="art" style="--x:'+i%3*50+'%;--y:'+Math.floor(i/3)*50+'%"></i>'}
function btn(action,body,label='',cls=''){return '<button class="'+cls+'" data-act="'+action+'" '+(label?'aria-label="'+label+'"':'')+'>'+body+'</button>'}
function tabs(names,action,index){return '<nav>'+names.map((n,i)=>btn(action+':'+i,n,'',i===index?'active':'').replace('<button','<button aria-pressed="'+(i===index)+'"')).join('')+'</nav>'}
function get(k,d){try{return JSON.parse(localStorage.getItem('bhakti.'+k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem('bhakti.'+k,JSON.stringify(v))}catch{}}
let fav=get('fav',[]),size=get('size',24),speed=get('speed',.9),category=0,query='',saved=false,offline=false
const player=new Audio()
let audioData={},usingBackup=false,download='idle'
let current,section=0,mode=0,lines=[],pos=0,playing=false,serial=0,timer,message,rec,oldScroll=0
const num=n=>n.toLocaleString(lang+'-u-nu-deva')
function notify(s){clearTimeout(message);$('#notice').textContent=s;message=setTimeout(()=>$('#notice').textContent='',5200)}
function heart(){return btn('fav',icon('heart',current?fav.includes(current.id):saved),current&&fav.includes(current.id)?t.remove:t.favorite,'round')}
function home(){
 main.className=''
 main.innerHTML='<header><div class="brand">'+icon('lotus')+t.name+'</div>'+heart()+'</header><div class="search">'+icon('search')+'<input type="search" aria-label="'+t.search+'" placeholder="'+t.search+'">'+btn('mic',icon('mic'),t.speak)+'</div><div id="results"></div><footer></footer>'
 $('input').value=query
 $('input').oninput=e=>{query=e.target.value;results()}
 results();statusText()
}
function statusText(){
 if(window.isBhaktiMobile){if($('footer'))$('footer').textContent='✓ पाठ और आवाज़ बिना इंटरनेट के उपलब्ध हैं';return}
 if($('footer'))$('footer').innerHTML=offline?t.ready+btn('download',t[download],'','download'):t.connect}
function matches(a,q){
 let value=[a.name,a.sub,a.alias,t.categories[a.cat],['aarti arti','chalisa','vrat katha'][a.cat],...a.lines].join(' ').toLowerCase().normalize()
 return q.toLowerCase().normalize().split(/\s+/).filter(w=>!t.ignore.includes(w)).every(w=>value.includes(w))
}
function results(){
 const q=query.trim(), normal=!q&&!saved, pick=items.find(a=>a.id===pack.daily[new Date().getDay()])
 const list=items.filter(a=>(!saved||fav.includes(a.id))&&(!normal||category===a.cat)&&matches(a,q))
 $('#results').innerHTML=(normal?'<section class="hero">'+art(pick.img)+'<small>✦　'+t.today+'</small><h1>'+pick.name+'</h1>'+btn('play:'+pick.id,icon('play')+t.listen)+'</section>'+tabs(t.categories,'cat',category):'')+
 '<h2>'+(saved?t.favorite:q?t.results:t.headings[category])+'</h2><div class="grid">'+list.map(a=>'<div class="card">'+btn('open:'+a.id,art(a.img)+'<span>'+a.name+'<small>'+a.sub+'</small></span>')+btn('play:'+a.id,icon('play'),t.listen+' '+a.name,'play')+'</div>').join('')+'</div>'+(!list.length?'<p>'+ (saved&&!q?t.empty:t.none)+'</p>':'')+(!normal?btn('reset',icon('back')+t.all):'')
}
window.bhaktiResult=value=>{
 if(current)return
 if(!value)return notify(t.noMic)
 notify('');query=value.trim().replace(/[।.?!]$/,'');$('input').value=query;results()
}
window.bhaktiPause=()=>{if(playing){stop();update()}}
const pendingAudio=new Map()
window.bhaktiAudio=(id,data)=>{pendingAudio.get(id)?.(data);pendingAudio.delete(id)}
function loadPacket(id){
 if(!window.isBhaktiMobile)return fetch('audio/'+id+'.json').then(r=>r.json())
 return new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  pendingAudio.set(id,resolve)
  script.src='audio/'+id+'.js'
  script.onload=()=>script.remove()
  script.onerror=()=>{pendingAudio.delete(id);script.remove();reject(Error(id))}
  document.head.appendChild(script)
 })
}
function voiceSearch(){
 if(window.BhaktiAndroid){notify(t.listening);window.BhaktiAndroid.listen();return}
 const ios=window.webkit?.messageHandlers?.bhakti
 if(ios){notify(t.listening);ios.postMessage('listen');return}
 const R=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!R)return notify(t.noMic)
 if(rec){rec.abort();return}
 const r=rec=new R();r.lang=lang
 r.onstart=()=>notify(t.listening)
 r.onresult=e=>{if(rec!==r)return;notify('');query=e.results[0][0].transcript.trim().replace(/[।.?!]$/,'');$('input').value=query;results()}
 r.onerror=()=>notify(t.noMic);r.onend=()=>{if(rec===r)rec=null}
 try{r.start()}catch{rec=null;notify(t.noMic)}
}
function stop(){
 serial++;clearTimeout(timer);playing=false;synth?.cancel();player.onended=player.onerror=null;player.pause()
}
function reader(){
 let a=current
 lines=[a.lines,a.material,a.steps][section]
 main.className='reader';main.style.setProperty('--size',size+'px')
 main.innerHTML='<header>'+btn('back',icon('back'),t.back,'round')+'<div class="tools">'+btn('smaller','अ−',t.smaller)+btn('larger','अ+',t.larger)+'</div>'+heart()+'</header>'+art(a.img)+'<h1>'+a.name+'</h1><p>'+a.sub+'</p>'+
 (a.steps?tabs(t.ritual,'section',section):'')+tabs(t.modes,'mode',mode)+
 '<div class="tools"><select aria-label="'+t.speed+'">'+[.6,.75,.9,1,1.15,1.3].map(n=>'<option value="'+n+'" '+(speed===n?'selected':'')+'>'+t.speed+' '+n+'×</option>').join('')+'</select></div><p>'+(section===1&&mode===0?t.check:t.hints[mode])+'</p>'+
 '<div id="lines">'+lines.map((l,i)=>section===1?'<label><input type="checkbox" data-i="'+i+'" '+(get(a.id+i,false)?'checked':'')+'>'+l+'</label>':btn('line:'+i,(section===2?num(i+1)+'. ':'')+l,'','line'+(a.cat===2?' prose':''))).join('')+'</div><p>'+ (a.cat===2?t.tradition:t.variant)+'</p><div class="dock"><div id="info" role="status"></div><progress max="'+lines.length+'"></progress><div class="row">'+btn('prev',icon('prev'),t.prev)+btn('toggle','','','primary')+btn('next',icon('next'),t.next)+btn('again',icon('again'),t.again)+'</div></div>'
 $('select').onchange=e=>{speed=Number(e.target.value);save('speed',speed);if(playing)start()}
 main.querySelectorAll('input').forEach(el=>el.onchange=()=>save(a.id+el.dataset.i,el.checked))
 update()
}
function update(msg='',scroll=false){
 if(!current)return
 const row=$('#lines').children[pos]
 $('#lines .current')?.classList.remove('current');row.classList.add('current')
 $('#info').textContent=(msg||t.line)+'　'+num(pos+1)+' / '+num(lines.length)
 $('progress').value=pos+1
 $('[data-act=toggle]').innerHTML=playing?icon('pause')+t.pause:icon('play')+t.listen
 $('[data-act=prev]').disabled=!pos;$('[data-act=next]').disabled=pos===lines.length-1
 if(scroll)row.scrollIntoView({block:'center'})
}
function start(single=false){
 stop()
 const voices=synth?.getVoices()||[], hi=voices.filter(v=>/^hi([-_]|$)/i.test(v.lang)),voice=hi.find(v=>v.localService)||hi[0]
 usingBackup=window.isBhaktiMobile||!voice||!window.SpeechSynthesisUtterance||(!navigator.onLine&&!voice.localService)
 const token=serial
 playing=true
 function speak(){
 if(token!==serial)return
 const text=say(lines[pos]);const u=usingBackup?{text}:new SpeechSynthesisUtterance(text)
 u.lang=lang;if(voice)u.voice=voice;u.rate=speed
 update(t.listeningLine,true)
 const fail=()=>{if(token===serial){stop();update();notify(t.noVoice)}}
 timer=setTimeout(fail,15000)
 u.onstart=()=>{if(token===serial)clearTimeout(timer)}
 u.onerror=backup
 u.onend=()=>{
 if(token!==serial)return
 clearTimeout(timer)
 const repeat=mode===2
 if(repeat)update(t.yourTurn)
 timer=setTimeout(()=>{
 if(token!==serial)return
 if(single||pos===lines.length-1){playing=false;update(t.done);return}
 pos++;speak()
 },repeat?Math.max(2500,125*u.text.length/speed):350)
 }
 function backup(){
 if(token!==serial)return
 usingBackup=true;clearTimeout(timer)
 const id=current.id,key=section+'-'+pos
 const packet=audioData[id]??=loadPacket(id)
 packet.then(data=>{
 if(token!==serial)return
 player.src='data:audio/mpeg;base64,'+data[key]
 player.playbackRate=speed
 player.onended=u.onend;player.onerror=fail
 player.play().catch(fail)
 }).catch(()=>{delete audioData[id];fail()})
 }
 if(usingBackup)backup();else synth.speak(u)
 }
 speak()
}
function openItem(id,play=false){
 const a=items.find(x=>x.id===id);if(!a)return home()
 if(rec){rec.abort();rec=null}
 stop();current=a;section=pos=0;mode=play?1:0;reader();window.scrollTo(0,0)
 if(play)start()
}
function route(){
 stop();notify('');current=null
 if(location.hash)openItem(location.hash.slice(1))
 else{home();window.scrollTo(0,oldScroll)}
}
window.onpopstate=route
main.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 const [action,v]=b.dataset.act.split(':'), n=Number(v)
 switch(action){
 case 'download':
 if(download==='busy'||download==='saved')break
 download='busy';statusText()
 navigator.serviceWorker.ready.then(r=>r.active.postMessage('audio'));break
 case 'mic':voiceSearch();break
 case 'cat':category=n;results();break
 case 'reset':saved=false;query='';home();break
 case 'fav':
 if(!current){saved=!saved;query='';home();break}
 fav=fav.includes(current.id)?fav.filter(x=>x!==current.id):[...fav,current.id];save('fav',fav);b.outerHTML=heart();break
 case 'open':case 'play':oldScroll=scrollY;history.pushState({reader:true},'','#'+v);openItem(v,action==='play');break
 case 'back':if(history.state?.reader)history.back();else{history.replaceState(null,'',location.pathname);route()}break
 case 'larger':case 'smaller':size=Math.max(20,Math.min(42,size+(action==='larger'?2:-2)));save('size',size);main.style.setProperty('--size',size+'px');break
 case 'section':stop();section=n;pos=0;reader();break
 case 'mode':stop();mode=n;reader();if(mode)start();break
 case 'toggle':if(playing){stop();update()}else start();break
 case 'again':start(true);break
 case 'line':case 'prev':case 'next':
 pos=action==='line'?n:pos+(action==='prev'?-1:1)
 if(playing||mode>0)start();else update('',true);break
 }
}
window.onpagehide=()=>{stop();if(current)update()}
route()
if(!window.isBhaktiMobile&&'serviceWorker' in navigator)navigator.serviceWorker.onmessage=e=>{if(['saved','retry'].includes(e.data)){download=e.data;statusText()}}
if(!window.isBhaktiMobile&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{offline=true;statusText();caches.match('audio/karwa.json').then(r=>{if(r){download='saved';statusText()}})}).catch(()=>notify(t.connect))
