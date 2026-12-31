const $=s=>document.querySelector(s), main=$('main'),dlg=$('dialog')
const paths={
book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
quiz:'M8 5H5v17h14V5h-3M9 3h6v4H9zM9 14l2 2 5-5',
save:'M6 3h12v18l-6-4-6 4z',down:'M6 9l6 6 6-6',list:'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',
left:'M21 12H3m8-8-8 8 8 8',right:'M3 12h18m-8-8 8 8-8 8',
sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
question:'M8 8a4 4 0 1 1 6 3q-2 1-2 4m0 4h.1',
bulb:'M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zM10 21h4',
lang:'M2 5h13M8 2v3M5 8q1 5 7 8M12 5Q10 14 3 17m9 4 5-12 5 12m-8-4h6',
hand:'M9 12V4a2 2 0 0 1 4 0v7-3q3-1 3 3v-1q3-1 3 3 3-1 2 4l-2 5H9l-6-8q0-3 3-1l3 2z',x:'M5 5l14 14M5 19 19 5'}
function ic(k,size=20,fill=false){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
const languages=['hu','ro','en','nl'],names=['Magyar','Română','English','Nederlands']
let pos=0,marks=[],lang=0,help=0,mode=0,game=null,count=10,choice=[],kind=0
let known=[],remaining=true,results=[],undoId=null,storageOK=true
const validId=n=>Number.isInteger(n)&&n>=0&&n<qs.length
const cleanIds=a=>Array.isArray(a)?[...new Set(a.filter(validId))]:[]
const key='kate_v1'
const voiceNames=['Imre','Anna','Berta','Tamás','Achird','Attila']
const attilaCount=136
const defaultVoice='Attila',defaultSpeed=100
const voiceDefaultStamp='attila'
let voice=defaultVoice,speed=defaultSpeed
let resumeMode=0
function restore(snapshot){
 try{
  const v=snapshot??JSON.parse(localStorage.getItem(key)||'{}')
  voice=voiceNames.includes(v.voice)||typeof v.voice==='string'&&v.voice.startsWith('device:')?v.voice:defaultVoice
  speed=Number.isInteger(v.speed)&&v.speed>=60&&v.speed<=150&&v.speed%5===0?v.speed:defaultSpeed
  if(!snapshot&&localStorage.getItem(key+'VoiceDefault')!==voiceDefaultStamp){
   voice=defaultVoice
   localStorage.setItem(key+'VoiceDefault',voiceDefaultStamp)
   localStorage.setItem(key,JSON.stringify({...v,voice,speed}))
  }
  const ids=a=>Array.isArray(a)&&a.every(validId)
  const g=v.game
  game=g&&ids(g.list)&&g.list.length&&Number.isInteger(g.i)&&g.i>=0&&g.i<=g.list.length&&ids(g.errors)&&Array.isArray(g.opts)&&g.opts.length===g.list.length&&g.opts.every(ids)?g:null
  mode=[0,1,2].includes(v.mode)?v.mode:0
  resumeMode=mode===2?(v.resumeMode===1?1:0):mode
  marks=cleanIds(v.marks)
  known=cleanIds(v.known)
  remaining=v.remaining!==false
  pos=validId(v.pos)?v.pos:0
  lang=languages[v.lang]?v.lang:0
  help=languages[v.help]?v.help:0
  choice=cleanIds(v.choice).filter(i=>i<chap.length)
  kind=v.kind===1?1:0
  count=Number.isInteger(v.count)&&v.count>0?v.count:10
  results=Array.isArray(v.results)?v.results.filter(r=>r&&Number.isFinite(r.date)&&Number.isInteger(r.total)&&Number.isInteger(r.score)).slice(0,20):[]
 }catch{storageOK=false}
}
function persist(){
 try{
  localStorage.setItem(key,JSON.stringify({pos,marks,lang,help,mode,resumeMode,game,count,choice,kind,known,remaining,results,voice,speed}))
  storageOK=true
 }catch{storageOK=false}
}
restore()
const t=s=>s.split('|')[lang],flag=i=>'<i class="flag '+languages[i]+'"></i>',esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const titles=['Tanulás|Învățare|Study|Leren','Kvíz|Test|Quiz|Quiz','Mentett|Salvate|Saved|Bewaard'],next='Következő|Următoarea|Next|Volgende',prev='Előző|Anterioara|Previous|Vorige',end='Befejezés|Finalizare|Finish|Afronden',reset='Új kvíz|Test nou|New quiz|Nieuwe quiz',show='Válasz mutatása|Arată răspunsul|Show answer|Toon antwoord',again='Még gyakorlom|Mai exersez|More practice|Meer oefenen',ok='Tudtam|Am știut|I knew it|Ik wist het',mt='Gépi fordítás|Traducere automată|Machine translation|Automatische vertaling'
const chapters=chap.map((x,i)=>x[1]+'|'+['Noțiuni de bază|Basics|Basisbegrippen','Dumnezeu|God|God','Omul, copilul lui Dumnezeu|Humanity, children of God|De mens, kind van God','Isus|Jesus|Jezus','Duhul Sfânt|Holy Spirit|Heilige Geest','Biserica Unitariană|Unitarian Church|Unitarische kerk','Păcat și iertare|Sin and forgiveness|Zonde en vergeving','Viața veșnică|Eternal life|Eeuwig leven','Ceremonii|Ceremonies|Rituelen'][i])
let idx=0
const offsets=qs.map(([q,a])=>{let i=idx;idx+=1+a.length;return i}),chapter=n=>chap.filter(([s])=>s<=n+1).length-1
const btn=(text,action,c='',disabled=false)=>'<button class="'+c+'" onclick="'+action+'" '+(disabled?'disabled':'')+'>'+text+'</button>'
function go(m,n=pos){
 undoId=null
 if(m===0&&arguments.length>1&&known.includes(n))remaining=false
 if(m!==2)resumeMode=m
 mode=m;pos=n;dlg.close();render();scrollTo(0,0)
}
function render(save=true){
 if(mode===0&&remaining&&known.includes(pos))pos=nextOpen(pos)
 if(save)persist()
 stopVoice()
 document.documentElement.lang=languages[lang]
 $('nav').innerHTML=titles.map((v,i)=>btn(ic(['book','quiz','save'][i])+t(v),'go('+i+')',mode===i?'sel':'')).join('')
 $('#lang').innerHTML='<label class="switch">'+flag(lang)+names[lang]+ic('down',16)+'<select aria-label="Nyelv / Language" onchange="lang=+this.value;help=lang;persist();render()">'+names.map((v,i)=>'<option value="'+i+'" '+(lang===i?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'
 $('footer').innerHTML='<a href="https://unitarius.org/kate/" target="_blank" rel="noopener">Ferencz József · Unitárius káté · 21. átdolgozott kiadás</a><br><small>'+t('Magyar gépi hang|Voce sintetică maghiară|Hungarian synthetic voice|Hongaarse computerstem')+' · Attila (1–'+attilaCount+') · elevenlabs.io</small>'
 main.innerHTML=(storageOK?'':'<p role="alert" class="warning">'+t('A böngésző nem tudja menteni a haladásodat.|Progresul nu poate fi salvat în acest browser.|This browser cannot save your progress.|Deze browser kan je voortgang niet opslaan.')+'</p>')+(mode===0?study():mode===2?saved():game?quiz():setup())
 if(mode!==2)main.insertAdjacentHTML("beforeend",transferButton())
}
function hero(title,top,at,max){
 return '<section class="hero">'+top+'<h1>'+title+'</h1>'+(max?'<div class="progress"><div class="track"><i style="width:'+100*at/max+'%"></i></div>'+at+' / '+max+'</div>':'')+'</section>'
}
function question(n){return [n+'. kérdés','Întrebarea '+n,'Question '+n,'Vraag '+n][lang]}
function modal(h,s){dlg.innerHTML='<div class="row"><h2>'+h+'</h2>'+btn(ic('x'),'dlg.close()','close')+'</div>'+s;dlg.querySelector('.close').ariaLabel=t('Bezárás|Închide|Close|Sluiten');dlg.showModal();dlg.scrollTop=0}
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
function sections(){modal(t('Fejezetek|Capitole|Chapters|Hoofdstukken'),chap.map(([a,h],i)=>btn((i+1)+'. '+t(chapters[i])+'<small>'+a+'–'+((chap[i+1]?.[0]||137)-1)+'</small>','jump('+i+')','option '+(chapter(pos)===i?'sel':''))).join(''))}
function jump(i){modal(t(chapters[i]),btn(ic('left')+t('Fejezetek|Capitole|Chapters|Hoofdstukken'),'sections()')+qs.map(([q],j)=>chapter(j)===i?btn((known.includes(j)?'✓ ':'')+(j+1)+'. '+esc(q),'go(0,'+j+')','option '+(j===pos?'sel':'')):'').join(''))}
function clickable(s){return esc(s).replace(/[\p{L}]+/gu,w=>'<span class="word" role="button" tabindex="0" onclick="explain(this.textContent)">'+w+'</span>')}
document.addEventListener('keydown',e=>{if(e.target.matches('.word')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}})
const hu={vallás:'Az Isten és más emberek iránti szeretet.',mi:'Itt kérdőszó. Egy dolog jelentésére kérdez rá.',a:'Határozott névelő. Megmutatja, hogy egy adott dologról van szó.',az:'Magánhangzó előtt álló névelő vagy távolra mutató szó.',isten:'A világ teremtője és gondviselője.',felebarát:'Embertársunk, akivel szeretettel bánunk, akkor is, ha nem ismerjük.',iránti:'Azt mutatja meg, hogy kire vagy mire irányul egy érzés.',és:'Két szót vagy gondolatot kapcsol össze.',szeretet:'Amikor fontos nekünk valaki, és jót akarunk neki.',hit:'Bizalom Istenben.',lelkiismeret:'Belső érzés, amely segít megkülönböztetni a jót a rossztól.',úrvacsora:'Szertartás, amelyen kenyérrel és borral emlékezünk Jézusra.',példázat:'Rövid történet, amely valamilyen tanítást segít megérteni.',gondviselő:'Aki törődik velünk és gondoskodik rólunk.',bűn:'Isten törvényeivel ellenkező tett vagy mulasztás.',szabadakarat:'Képesség arra, hogy magunk döntsünk a tetteinkről.'}
function explain(w){
 stopVoice()
 let k=w.toLowerCase(),j=words.indexOf(k)
 modal(w,(hu[k]?'<p>'+hu[k]+'</p>':'')+[1,2,3].sort((a,b)=>Number(b===help)-Number(a===help)).map(i=>'<p class="row">'+flag(i)+' '+names[i]+' <strong>'+esc(tr[languages[i]][1][j])+'</strong></p>').join('')+'<small>'+t(mt)+'</small>'+speedControls()+btn(ic('sound')+t('Kiejtés|Pronunțare|Pronunciation|Uitspraak'),"speak("+(qs.length+j)+",this)"))
 refreshVoice()
}
let current=null
const audioTitle='Hang és sebesség|Voce și viteză|Voice and speed|Stem en snelheid'
const speedLabel='Sebesség|Viteză|Speed|Snelheid'
const offlineNames=['Imre','Anna','Berta']
const speedText=()=> (speed/100).toFixed(2)+'×'
function deviceVoices(){
 return (window.speechSynthesis?.getVoices()||[]).filter(v=>/^hu(?:[-_]|$)/i.test(v.lang))
}
function deviceVoice(name){
 if(name.startsWith('device:'))return deviceVoices().find(v=>v.name===name.slice(7))
 if(!['Tamás','Achird'].includes(name))return null
 const pattern=name==='Tamás'?/tam[aá]s/i:/achird/i
 return deviceVoices().find(v=>pattern.test(v.name))||null
}
function voiceAvailable(name){
 return name==='Attila'||offlineNames.includes(name)||!!deviceVoice(name)
}
function clipVoice(name,id){
 return name==='Attila' && id>=attilaCount ? 'Imre' : name
}
function voiceLabel(id){
 return esc(clipVoice(voice,id).replace(/^device:/,''))+' · '+speedText()
}
function soundSettings(id=0){
 return '<button class="voiceprefs" title="'+t(audioTitle)+'" onclick="openVoices()"><span class="voicevalue" data-clip="'+id+'">'+voiceLabel(id)+'</span>'+ic('down',15)+'</button>'
}
function voiceList(){
 const extra=deviceVoices().filter(v=>!/tam[aá]s|achird/i.test(v.name)).map(v=>'device:'+v.name)
 const names=[...new Set(['Attila',...voiceNames,...extra,voice])]
 const unavailable=names.filter(name=>!voiceAvailable(name))
 const preview=t('Meghallgatom|Ascultă|Preview|Voorbeeld')
 const device=t('Eszköz hangja|Vocea dispozitivului|Device voice|Apparaatstem')
 const display=name=>esc(name.replace(/^device:/,''))
 const rows=names.filter(voiceAvailable).map(name=>{
  const value=encodeURIComponent(name)
  const detail=name==='Attila'?t('1–{n}. kérdés · Egyébként Imre|Întrebările 1–{n} · În rest Imre|Questions 1–{n} · Imre elsewhere|Vraag 1–{n} · Anders Imre').replace('{n}',attilaCount)+'<br>elevenlabs.io':offlineNames.includes(name)?t(name==='Imre'?'Férfihang|Voce masculină|Male voice|Mannenstem':'Női hang|Voce feminină|Female voice|Vrouwenstem'):device
  const label=preview+' · '+display(name)
  return '<div class="speaker"><label><input type="radio" name="speaker" value="'+value+'" '+(voice===name?'checked':'')+' onchange="pickVoice(decodeURIComponent(this.value))">'+
    '<span>'+display(name)+'<small>'+detail+'</small></span></label>'+
    '<button class="listen" aria-label="'+label+'" title="'+label+'" value="'+value+'" onclick="speak(0,this,0,decodeURIComponent(this.value))"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4v16l13-8z"/></svg></button></div>'
 }).join('')
 return '<fieldset class="speakers"><legend>'+t('Felolvasó|Voce|Voice|Stem')+'</legend>'+rows+'</fieldset>'+
 (unavailable.length?'<small class="missing">'+t('Itt nem elérhető · |Indisponibil pe acest dispozitiv · |Unavailable here · |Niet beschikbaar · ')+unavailable.map(display).join(', ')+'</small>':'')
}
function speedControls(expanded=false){
 const list='<div class="voicechoice">'+voiceList()+'</div>'
 return (expanded?list:'<details class="wordvoice" ontoggle="if(!this.open&&current?.button.classList.contains(\'listen\'))stopVoice()"><summary><span class="voicevalue" data-clip="'+qs.length+'">'+voiceLabel(qs.length)+'</span>'+ic('down',16)+'</summary>'+list+'</details>')+
 '<div class="voicegrid">'+t(speedLabel)+'<div class="speeds"><button aria-label="'+t('Lassabban|Mai încet|Slower|Langzamer')+'" onclick="adjustSpeed(-5)">−</button><output aria-live="polite">'+speedText()+'</output><button aria-label="'+t('Gyorsabban|Mai repede|Faster|Sneller')+'" onclick="adjustSpeed(5)">+</button></div></div>'
}
function refreshVoice(){
 document.querySelectorAll('.voicevalue').forEach(el=>el.innerHTML=voiceLabel(Number(el.dataset.clip)))
 if(!dlg.querySelector('.voicechoice'))return
 document.querySelectorAll('.speakers input').forEach(el=>el.checked=decodeURIComponent(el.value)===voice)
 dlg.querySelector('.speeds output').textContent=speedText()
 dlg.querySelector('.speeds button:first-child').disabled=speed<=60
 dlg.querySelector('.speeds button:last-child').disabled=speed>=150
}
function openVoices(){
 stopVoice()
 modal(t(audioTitle),speedControls(true)+btn(t('Kész|Gata|Done|Klaar'),'dlg.close()','primary voiceDone'))
 refreshVoice()
}
function pickVoice(name){
 if(!voiceAvailable(name))return
 stopVoice()
 voice=name;persist();refreshVoice()
}
function adjustSpeed(delta){
 speed=Math.min(150,Math.max(60,speed+delta))
 if(current?.player)current.player.playbackRate=speed/100
 else if(current?.synth){
  const {id,button,part,narrator}=current
  stopVoice();speak(id,button,part,narrator)
 }
 persist();refreshVoice()
}
window.speechSynthesis?.addEventListener?.('voiceschanged',()=>{
 const list=dlg.querySelector('.voicechoice')
 if(dlg.open&&list){
  if(current&&list.contains(current.button))stopVoice()
  list.innerHTML=voiceList()
  refreshVoice()
 }
})
function stopVoice(){
 if(!current)return
 const {player,synth,button,original,label}=current
 current=null
 if(player)player.pause()
 if(synth)synth.cancel()
 button.innerHTML=original
 if(label)button.setAttribute('aria-label',label)
 else button.removeAttribute('aria-label')
 button.classList.remove('sel')
}
dlg.addEventListener('close',()=>{if(current&&dlg.contains(current.button))stopVoice()})
function speak(id,button,part=0,narrator=voice){
 const same=current?.button===button
 stopVoice()
 if(same)return
 narrator=clipVoice(narrator,id)
 if(!voiceAvailable(narrator)){openVoices();return}
 const playback={id,button,part,narrator,original:button.innerHTML,label:button.getAttribute('aria-label')}
 current=playback
 const stop=t('Leállítás|Oprire|Stop|Stoppen')
 button.setAttribute('aria-label',stop)
 button.innerHTML='<svg width="20" height="20" aria-hidden="true"><rect width="14" height="14" x="3" y="3" rx="3" fill="currentColor"/></svg>'+(dlg.contains(button)&&!button.classList.contains("listen")?stop:'')
 button.classList.add('sel')
 function fail(){
  if(current!==playback)return
  stopVoice()
  modal(t(audioTitle),'<p>'+t('A hang nem indult el. Próbáld újra vagy válassz másikat.|Încearcă din nou sau alege altă voce.|Playback failed. Try again or choose another voice.|Probeer het opnieuw of kies een andere stem.')+'</p>'+soundSettings())
 }
 if(narrator==='Attila'||offlineNames.includes(narrator)){
  const src=narrator==='Imre'?(window.imreClips?.[id]||'audio/'+id+'.mp3'):
   (window.extraClips?.[narrator]?.[id]||'audio/'+narrator.toLowerCase()+'/'+id+'.mp3')
  const player=playback.player=new Audio(src)
  player.preservesPitch=true
  player.defaultPlaybackRate=player.playbackRate=speed/100
  player.onended=()=>{if(current===playback)stopVoice()}
  player.play().catch(fail)
  return
 }
 const synth=playback.synth=window.speechSynthesis
 const selected=deviceVoice(narrator)
 const lines=id<qs.length?qs[id].flat():[words[id-qs.length]]
 const pieces=lines.flatMap(line=>line.match(/.{1,170}(?:\s+|$)|\S+/gu)||[])
 function say(){
  if(current!==playback)return
  if(playback.part>=pieces.length){stopVoice();return}
  const u=new SpeechSynthesisUtterance(pieces[playback.part])
  u.voice=selected
  u.lang=selected.lang
  u.rate=speed/100
  u.onend=()=>{playback.part++;say()}
  u.onerror=fail
  playback.utterance=u
  synth.speak(u)
 }
 say()
}
function mark(n){marks=marks.includes(n)?marks.filter(x=>x!==n):[...marks,n];persist();render()}
function tools(n){let saved=marks.includes(n)
 return '<div class="tools">'+soundSettings(n)+'<button aria-label="'+t('Felolvasás|Ascultă|Listen|Luisteren')+'" onclick="speak('+n+',this)">'+ic('sound')+'</button><button aria-label="'+t('Mentés|Salvare|Save|Bewaren')+'" aria-pressed="'+saved+'" class="'+(saved?'sel':'')+'" onclick="mark('+n+')">'+ic('save',20,saved)+'</button></div>'}
function translate(n,full=true){
 let a=help?tr[languages[help]][0].slice(offsets[n],offsets[n]+1+(full?qs[n][1].length:0)):[]
 return '<div class="langs"><span>'+ic('lang')+t('Fordítás|Traducere|Translation|Vertaling')+'</span>'+[1,2,3].map(i=>btn(flag(i)+names[i],'help=help==='+i+'?0:'+i+';persist();render()',help===i?'sel':'')).join('')+'</div>'+(help?'<div class="translation"><strong>'+esc(a[0])+'</strong>'+a.slice(1).map(s=>'<p>'+esc(s)+'</p>').join('')+'<small>'+t(mt)+'</small></div>':'')
}
function answer(n){return '<div class="answer"><div class="label"><b>'+ic('bulb',18)+'</b>'+t('Válasz|Răspuns|Answer|Antwoord')+'</div>'+qs[n][1].map(p=>'<p>'+clickable(p)+'</p>').join('')+'</div>'}

const allIds=qs.map((_,n)=>n)
const activeIds=()=>allIds.filter(n=>!remaining||!known.includes(n))
const nextOpen=n=>activeIds().find(j=>j>n)??activeIds()[0]??n
const mastered='Tudom|Știu|I know it|Ik weet het'
const practice='Még tanulom|De învățat|Still learning|Nog leren'
const allLabel='Összes|Toate|All|Alles'
const resultTitle='Kvízeredmények|Rezultate|Quiz results|Quizresultaten'
function filters(){
 return '<div class="scope"><div class="tabs">'+[false,true].map(v=>btn(t(v?practice:allLabel)+' ('+(v?qs.length-known.length:qs.length)+')','setScope('+v+')',remaining===v?'sel':'')).join('')+'</div>'+
 (undoId!==null?btn('✓ '+(undoId+1)+'. · '+t('Visszavonás|Anulează|Undo|Ongedaan maken'),'undoKnown()','undo'):
 btn('✓ '+t(mastered)+' · '+known.length+' / '+qs.length,'go(2)','tally'))+'</div>'
}
function setScope(v){
 remaining=v;undoId=null
 if(v&&known.includes(pos))pos=nextOpen(pos)
 render()
}
function masterButton(n){
 const on=known.includes(n)
 return '<button class="master '+(on?'sel':'')+'" aria-pressed="'+on+'" onclick="toggleKnown('+n+')"><span>'+(on?'✓':'')+'</span>'+t(mode===1?'Megtanultnak jelölöm|Marchez ca învățat|Mark as learned|Als geleerd markeren':mastered)+'</button>'
}
function toggleKnown(n){
 const add=!known.includes(n)
 known=add?[...known,n]:known.filter(j=>j!==n)
 undoId=null
 if(mode===0&&remaining&&add){
  undoId=n;pos=nextOpen(n);scrollTo(0,0)
 }
 render()
}
function undoKnown(){
 const n=undoId
 if(n===null)return
 known=known.filter(j=>j!==n);go(0,n)
}
function study(){
 const i=chapter(pos),ids=activeIds(),index=ids.indexOf(pos),back=ids[index-1],forward=ids[index+1]
 if(!ids.length)return hero(t('Mindent tudsz!|Le știi pe toate!|You know them all!|Je kent ze allemaal!'),'✓ 136 / 136')+filters()+
 '<section class="card panel"><h2>'+t('Mind a 136 kérdést megjelölted.|Ai bifat toate cele 136 de întrebări.|You checked off all 136 questions.|Je hebt alle 136 vragen afgevinkt.')+'</h2><br>'+btn(t('Átismétlem|Repetă|Review all|Alles herhalen'),'setScope(false)','primary')+'</section>'
 return hero(t(chapters[i]),btn(ic('list',17)+[(i+1)+'. fejezet','Capitolul '+(i+1),'Chapter '+(i+1),'Hoofdstuk '+(i+1)][lang]+ic('down',16),'sections()'),pos+1,qs.length)+filters()+
 '<article class="card"><div class="row lessonhead"><div class="label"><b>'+ic('question',19)+'</b>'+question(pos+1)+'</div>'+tools(pos)+'</div><h2>'+clickable(qs[pos][0])+'</h2>'+answer(pos)+translate(pos)+'</article><div class="actions">'+btn(ic('left')+t(prev),'go(0,'+back+')','',back===undefined)+masterButton(pos)+btn((forward===undefined?t(titles[1]):t(next))+ic('right'),forward===undefined?'go(1)':'go(0,'+forward+')','primary')+'</div><div class="hint">'+ic('hand',17)+t('Kattints egy szóra a jelentéséért!|Apasă pe un cuvânt pentru a-i afla sensul.|Tap a word to see its meaning.|Tik op een woord voor de betekenis.')+'</div>'
}

function saved(){
 const heading=t('Haladásom|Progresul meu|My progress|Mijn voortgang')
 return hero(heading,'',known.length,qs.length)+transferButton()+
 '<section class="card panel"><div class="row wrap">'+btn(t(practice)+' ('+(qs.length-known.length)+')','remaining=true;go(0)','primary')+btn(t(allLabel)+' (136)','remaining=false;go(0)')+'</div>'+
 '<h3>'+t(resultTitle)+'</h3>'+
 (results.length?results.map(r=>'<div class="score"><time>'+new Date(r.date).toLocaleString(languages[lang],{dateStyle:'medium',timeStyle:'short'})+'</time><strong>'+r.score+' / '+r.total+' · '+Math.round(r.score*100/r.total)+'%</strong></div>').join(''):'<p>'+t('Itt látod majd a befejezett kvízeidet.|Aici vei vedea testele finalizate.|Completed quizzes will appear here.|Hier zie je voltooide quizzen.')+'</p>')+
 '<h3>'+t(titles[2])+' ('+marks.length+')</h3>'+
 (marks.length?marks.map(n=>btn((n+1)+'. '+esc(qs[n][0])+ic('right'),'go(0,'+n+')','option')).join(''):'<p>'+ic('save')+' '+t('A könyvjelzővel ide menthetsz kérdéseket.|Folosește marcajul pentru a salva întrebări.|Bookmark questions to save them here.|Bewaar vragen met de bladwijzer.')+'</p>')+
 '<details'+(document.querySelector('main details')?.open?' open':'')+'><summary>✓ '+t(mastered)+' ('+known.length+')</summary>'+known.slice().sort((a,b)=>a-b).map(n=>'<div class="knownrow">'+btn((n+1)+'. '+esc(qs[n][0]),'go(0,'+n+')','option')+masterButton(n)+'</div>').join('')+'</details><br><small>'+
 t('Ezen az eszközön, ebben a böngészőben mentjük a haladásodat és az utolsó 20 eredményedet.|Progresul și ultimele 20 de rezultate sunt salvate în acest browser.|Progress and your last 20 results are saved in this browser on this device.|Je voortgang en laatste 20 resultaten worden in deze browser bewaard.')+'</small></section>'
}
const pool=()=>activeIds().filter(n=>!choice.length||choice.includes(chapter(n)))
function setup(){
 let max=pool().length
 if(max)count=Math.min(max,Math.max(1,Math.floor(count)||1))
 return hero(t('Gyakorló kvíz|Test de antrenament|Practice quiz|Oefenquiz'),'')+filters()+'<section class="card panel"><h3>'+t('Melyik fejezetből kérsz kérdéseket?|Alege capitolele|Choose chapters|Kies hoofdstukken')+'</h3><div class="grid"><label><input type="checkbox" '+(!choice.length?'checked':'')+' onchange="choice=[];render()"> '+t('Mindegyik|Toate|All|Alle')+'</label>'+chap.map((_,i)=>'<label><input type="checkbox" '+(choice.includes(i)?'checked':'')+' onchange="change('+i+')"> '+t(chapters[i])+'</label>').join('')+'</div>'+(max===0?'<p>'+t('Nincs több tanulandó kérdés a kiválasztott fejezetekben. Válassz másik fejezetet vagy az Összes nézetet.|Nu mai ai întrebări de învățat aici. Alege alt capitol sau Toate.|No questions left here. Choose another chapter or All.|Geen vragen meer. Kies een ander hoofdstuk of Alles.')+'</p></section>':'<h3>'+t('Kérdések száma|Număr de întrebări|Number of questions|Aantal vragen')+' (1–'+max+')</h3><div class="row wrap">'+[5,10,20,max].filter((v,i,a)=>v<=max&&a.indexOf(v)===i).map(n=>btn(n,'count='+n+';render()',n===count?'sel':'')).join('')+'<input aria-label="1–'+max+'" type="number" value="'+count+'" min="1" max="'+max+'" oninput="count=+this.value;persist();this.parentNode.querySelectorAll(\'button\').forEach(b=>b.classList.remove(\'sel\'))"></div><h3>'+t('Hogyan válaszolsz?|Cum răspunzi?|Answer mode|Hoe antwoord je?')+'</h3><div class="row wrap">'+[t('Feleletválasztás|Alegere multiplă|Multiple choice|Meerkeuze'),t('Önálló felmondás|Recitare|Recite from memory|Uit het hoofd')].map((s,i)=>btn(s,'kind='+i+';render()',kind===i?'sel':'')).join('')+'</div><br>'+btn(t('Kvíz indítása|Începe testul|Start quiz|Start quiz')+ic('right'),'start()','primary')+'</section>')
}
function change(i){choice=choice.includes(i)?choice.filter(x=>x!==i):[...choice,i];render()}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function start(retry){
 let input=$('input[type=number]')
 if(!retry&&!input.reportValidity())return
 let list=shuffle(retry||pool()).slice(0,retry?retry.length:count)
 game={list,i:0,errors:[],opts:list.map(n=>shuffle([n,...shuffle(qs.map((_,i)=>i).filter(i=>chapter(i)===chapter(n)&&i!==n)).slice(0,2)]))}
 go(1)
}
function rate(correct){let g=game;if(!correct)g.errors.push(g.list[g.i]);g.i++;delete g.pick
 if(g.i===g.list.length){
  results.unshift({date:Date.now(),total:g.i,score:g.i-g.errors.length})
  results=results.slice(0,20)
 }
 go(1)}
function excerpt(j){
 let a=qs[j][1];return a[0].endsWith(':')?a.join(' '):a[0]
}
function dictionary(){
 modal(t('Szótár|Dicționar|Dictionary|Woordenboek'),game.opts[game.i].map((j,i)=>'<p><b>'+'ABC'[i]+'</b> '+clickable(excerpt(j))+'</p>').join(''))
}
function quiz(){
 let {i,list,errors,pick,opts}=game,n=list[i],total=list.length
 if(i===total)return hero(t('Eredmény|Rezultat|Result|Resultaat')+' · '+(total-errors.length)+' / '+total,'',total-errors.length,total)+'<div class="card panel"><h2>'+t(errors.length?'Gyakorold újra ezeket!|Mai exersează!|Try these again!|Oefen deze nog eens!':'Hibátlan, szép munka!|Perfect, bravo!|Perfect, well done!|Foutloos, goed gedaan!')+'</h2>'+errors.map(j=>btn((j+1)+'. '+esc(qs[j][0])+ic('book'),'go(0,'+j+')','option')).join('')+'<br><div class="row wrap">'+btn(t(resultTitle),'go(2)')+(errors.length?btn(t('Hibák ismétlése|Repetă greșelile|Retry mistakes|Herhaal fouten'),'start(game.errors)','primary'):'')+btn(t(reset),'game=null;go(1)')+'</div></div>'
 let done=pick!==undefined
 return '<div class="row"><strong>'+t(titles[1])+' · '+(i+1)+' / '+total+'</strong>'+btn(t(reset),'game=null;go(1)')+'</div><section class="card panel"><div class="label">'+t(chapters[chapter(n)])+'</div><h2>'+clickable(qs[n][0])+'</h2>'+
 (kind?'':opts[i].map((j,z)=>btn('<b>'+'ABC'[z]+'</b> '+esc(excerpt(j)),'game.pick='+j+';render()', 'option '+(done?(j===n?'correct':pick===j?'wrong':''):''),done)).join('')+btn(ic('lang')+t('Szótár|Dicționar|Dictionary|Woordenboek'),'dictionary()'))+
 (done?(!kind?'<h3 role="status">'+t(pick===n?'Helyes!|Corect!|Correct!|Goed!':'Nézd meg a helyes választ!|Vezi răspunsul corect!|Review the correct answer.|Bekijk het juiste antwoord.')+'</h3>':'')+answer(n)+tools(n)+masterButton(n):'')+translate(n,done)+
 (kind?(done?'<div class="row wrap">'+btn(t(again),'rate(false)')+btn(t(ok),'rate(true)','primary')+'</div>':'<p>'+t('Mondd el a választ magyarul, majd ellenőrizd!|Spune răspunsul în maghiară, apoi verifică!|Say the answer in Hungarian, then check it.|Zeg het antwoord in het Hongaars en controleer het.')+'</p>'+btn(t(show),'game.pick=true;render()','primary')):done?btn(t(i+1===total?end:next)+ic('right'),'rate(game.pick===game.list[game.i])','primary'):'')+'</section>'
}
window.addEventListener('storage',e=>{
 if(e.key===key&&e.newValue){
  restore();undoId=null;dlg.close();render(false)
 }
})
