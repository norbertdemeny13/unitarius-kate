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
try{({pos,marks,lang,help}=JSON.parse(localStorage.kate_v1))}catch{}
function persist(){try{localStorage.kate_v1=JSON.stringify({pos,marks,lang,help})}catch{}}
const t=s=>s.split('|')[lang],flag=i=>'<i class="flag '+languages[i]+'"></i>',esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const titles=['Tanulás|Învățare|Study|Leren','Kvíz|Test|Quiz|Quiz','Mentett|Salvate|Saved|Bewaard'],next='Következő|Următoarea|Next|Volgende',prev='Előző|Anterioara|Previous|Vorige',end='Befejezés|Finalizare|Finish|Afronden',reset='Új kvíz|Test nou|New quiz|Nieuwe quiz',show='Válasz mutatása|Arată răspunsul|Show answer|Toon antwoord',again='Még gyakorlom|Mai exersez|More practice|Meer oefenen',ok='Tudtam|Am știut|I knew it|Ik wist het',mt='Gépi fordítás|Traducere automată|Machine translation|Automatische vertaling'
const chapters=chap.map((x,i)=>x[1]+'|'+['Noțiuni de bază|Basics|Basisbegrippen','Dumnezeu|God|God','Omul, copilul lui Dumnezeu|Humanity, children of God|De mens, kind van God','Isus|Jesus|Jezus','Duhul Sfânt|Holy Spirit|Heilige Geest','Biserica Unitariană|Unitarian Church|Unitarische kerk','Păcat și iertare|Sin and forgiveness|Zonde en vergeving','Viața veșnică|Eternal life|Eeuwig leven','Ceremonii|Ceremonies|Rituelen'][i])
let idx=0
const offsets=qs.map(([q,a])=>{let i=idx;idx+=1+a.length;return i}),chapter=n=>chap.filter(([s])=>s<=n+1).length-1
const btn=(text,action,c='',disabled=false)=>'<button class="'+c+'" onclick="'+action+'" '+(disabled?'disabled':'')+'>'+text+'</button>'
function go(m,n=pos){mode=m;pos=n;dlg.close();persist();render();scrollTo(0,0)}
function render(){
 stopVoice()
 document.documentElement.lang=languages[lang]
 $('nav').innerHTML=titles.map((v,i)=>btn(ic(['book','quiz','save'][i])+t(v),'go('+i+')',mode===i?'sel':'')).join('')
 $('#lang').innerHTML='<label class="switch">'+flag(lang)+names[lang]+ic('down',16)+'<select aria-label="Nyelv / Language" onchange="lang=+this.value;help=lang;persist();render()">'+names.map((v,i)=>'<option value="'+i+'" '+(lang===i?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'
 $('footer').innerHTML='<a href="https://unitarius.org/kate/" target="_blank" rel="noopener">Ferencz József · Unitárius káté · 21. átdolgozott kiadás</a><br><small>Imre · '+t('Magyar gépi hang|Voce sintetică maghiară|Hungarian synthetic voice|Hongaarse computerstem')+' · Piper</small>'
 main.innerHTML=mode===0?study():mode===2?saved():game?quiz():setup()
}
function hero(title,top,at,max){
 return '<section class="hero">'+top+'<h1>'+title+'</h1>'+(max?'<div class="progress"><div class="track"><i style="width:'+100*at/max+'%"></i></div>'+at+' / '+max+'</div>':'')+'</section>'
}
function question(n){return [n+'. kérdés','Întrebarea '+n,'Question '+n,'Vraag '+n][lang]}
function modal(h,s){dlg.innerHTML='<div class="row"><h2>'+h+'</h2>'+btn(ic('x'),'dlg.close()','close')+'</div>'+s;dlg.querySelector('.close').ariaLabel=t('Bezárás|Închide|Close|Sluiten');dlg.showModal();dlg.scrollTop=0}
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
function sections(){modal(t('Fejezetek|Capitole|Chapters|Hoofdstukken'),chap.map(([a,h],i)=>btn((i+1)+'. '+t(chapters[i])+'<small>'+a+'–'+((chap[i+1]?.[0]||137)-1)+'</small>','jump('+i+')','option '+(chapter(pos)===i?'sel':''))).join(''))}
function jump(i){modal(t(chapters[i]),btn(ic('left')+t('Fejezetek|Capitole|Chapters|Hoofdstukken'),'sections()')+qs.map(([q],j)=>chapter(j)===i?btn((j+1)+'. '+esc(q),'go(0,'+j+')','option '+(j===pos?'sel':'')):'').join(''))}
function clickable(s){return esc(s).replace(/[\p{L}]+/gu,w=>'<span class="word" role="button" tabindex="0" onclick="explain(this.textContent)">'+w+'</span>')}
document.addEventListener('keydown',e=>{if(e.target.matches('.word')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}})
const hu={vallás:'Az Isten és más emberek iránti szeretet.',mi:'Itt kérdőszó. Egy dolog jelentésére kérdez rá.',a:'Határozott névelő. Megmutatja, hogy egy adott dologról van szó.',az:'Magánhangzó előtt álló névelő vagy távolra mutató szó.',isten:'A világ teremtője és gondviselője.',felebarát:'Embertársunk, akivel szeretettel bánunk, akkor is, ha nem ismerjük.',iránti:'Azt mutatja meg, hogy kire vagy mire irányul egy érzés.',és:'Két szót vagy gondolatot kapcsol össze.',szeretet:'Amikor fontos nekünk valaki, és jót akarunk neki.',hit:'Bizalom Istenben.',lelkiismeret:'Belső érzés, amely segít megkülönböztetni a jót a rossztól.',úrvacsora:'Szertartás, amelyen kenyérrel és borral emlékezünk Jézusra.',példázat:'Rövid történet, amely valamilyen tanítást segít megérteni.',gondviselő:'Aki törődik velünk és gondoskodik rólunk.',bűn:'Isten törvényeivel ellenkező tett vagy mulasztás.',szabadakarat:'Képesség arra, hogy magunk döntsünk a tetteinkről.'}
function explain(w){
 stopVoice()
 let k=w.toLowerCase(),j=words.indexOf(k)
 modal(w,(hu[k]?'<p>'+hu[k]+'</p>':'')+[1,2,3].sort((a,b)=>Number(b===help)-Number(a===help)).map(i=>'<p class="row">'+flag(i)+' '+names[i]+' <strong>'+esc(tr[languages[i]][1][j])+'</strong></p>').join('')+'<small>'+t(mt)+'</small>'+btn(ic('sound')+t('Kiejtés|Pronunțare|Pronunciation|Uitspraak'),"speak("+(qs.length+j)+",this)"))
}
let current=null
function stopVoice(){
 if(!current)return
 const {player,button,original,label}=current
 current=null
 player.pause()
 button.innerHTML=original
 if(label)button.setAttribute('aria-label',label)
 else button.removeAttribute('aria-label')
 button.classList.remove('sel')
}
dlg.addEventListener('close',()=>{if(current&&dlg.contains(current.button))stopVoice()})
function speak(id,button){
 const same=current?.button===button
 stopVoice()
 if(same)return
 const player=new Audio(window.imreClips?.[id] || 'audio/'+id+'.mp3')
 player.preservesPitch=true
 player.defaultPlaybackRate=0.85
 player.playbackRate=player.defaultPlaybackRate
 current={player,button,original:button.innerHTML,label:button.getAttribute('aria-label')}
 const stop=t('Leállítás|Oprire|Stop|Stoppen')
 button.setAttribute('aria-label',stop)
 button.innerHTML='<svg width="20" height="20" aria-hidden="true"><rect width="14" height="14" x="3" y="3" rx="3" fill="currentColor"/></svg>'+(dlg.contains(button)?stop:'')
 button.classList.add('sel')
 player.onended=()=>{if(current?.player===player)stopVoice()}
 player.play().catch(()=>{
  if(current?.player!==player)return
  stopVoice()
  modal('Hang / Audio',t('A hang nem töltődött be. Próbáld újra!|Sunetul nu s-a încărcat. Încearcă din nou!|Audio failed to load. Please try again.|Geluid niet geladen. Probeer opnieuw.'))
 })
}
function mark(n){marks=marks.includes(n)?marks.filter(x=>x!==n):[...marks,n];persist();render()}
function tools(n){let saved=marks.includes(n)
 return '<div class="tools"><button aria-label="'+t('Felolvasás|Ascultă|Listen|Luisteren')+'" title="Imre · Magyar" onclick="speak('+n+',this)">'+ic('sound')+'</button><button aria-label="'+t('Mentés|Salvare|Save|Bewaren')+'" aria-pressed="'+saved+'" class="'+(saved?'sel':'')+'" onclick="mark('+n+')">'+ic('save',20,saved)+'</button></div>'}
function translate(n,full=true){
 let a=help?tr[languages[help]][0].slice(offsets[n],offsets[n]+1+(full?qs[n][1].length:0)):[]
 return '<div class="langs"><span>'+ic('lang')+t('Fordítás|Traducere|Translation|Vertaling')+'</span>'+[1,2,3].map(i=>btn(flag(i)+names[i],'help=help==='+i+'?0:'+i+';persist();render()',help===i?'sel':'')).join('')+'</div>'+(help?'<div class="translation"><strong>'+esc(a[0])+'</strong>'+a.slice(1).map(s=>'<p>'+esc(s)+'</p>').join('')+'<small>'+t(mt)+'</small></div>':'')
}
function answer(n){return '<div class="answer"><div class="label"><b>'+ic('bulb',18)+'</b>'+t('Válasz|Răspuns|Answer|Antwoord')+'</div>'+qs[n][1].map(p=>'<p>'+clickable(p)+'</p>').join('')+'</div>'}
function study(){
 let i=chapter(pos)
 return hero(t(chapters[i]),btn(ic('list',17)+[(i+1)+'. fejezet','Capitolul '+(i+1),'Chapter '+(i+1),'Hoofdstuk '+(i+1)][lang]+ic('down',16),'sections()'),pos+1,136)+
 '<article class="card"><div class="row"><div class="label"><b>'+ic('question',19)+'</b>'+question(pos+1)+'</div>'+tools(pos)+'</div><h2>'+clickable(qs[pos][0])+'</h2>'+answer(pos)+translate(pos)+'</article><div class="actions">'+btn(ic('left')+t(prev),'go(0,pos-1)','',!pos)+'<div class="hint">'+ic('hand',17)+t('Kattints egy szóra a jelentéséért!|Apasă pe un cuvânt pentru a-i afla sensul.|Tap a word to see its meaning.|Tik op een woord voor de betekenis.')+'</div>'+btn((pos===135?t(titles[1]):t(next))+ic('right'),pos===135?'game=null;go(1)':'go(0,pos+1)','primary')+'</div>'
}
function saved(){return hero(t(titles[2])+' ('+marks.length+')','')+'<div class="card panel">'+(marks.length?marks.map(n=>btn((n+1)+'. '+esc(qs[n][0])+ic('right'),'go(0,'+n+')','option')).join(''):'<p>'+ic('save')+' '+t('A könyvjelzővel ide mentheted a nehezebb kérdéseket.|Folosește marcajul pentru a salva întrebări.|Bookmark tricky questions to save them here.|Bewaar moeilijke vragen met de bladwijzer.')+'</p>')+btn(t(titles[0]),'go(0)','primary')+'</div>'}
const pool=()=>qs.map((_,n)=>n).filter(n=>!choice.length||choice.includes(chapter(n)))
function setup(){
 let max=pool().length
 count=Math.min(max,Math.max(1,Math.floor(count)||1))
 return hero(t('Gyakorló kvíz|Test de antrenament|Practice quiz|Oefenquiz'),'')+'<section class="card panel"><h3>'+t('Melyik fejezetből kérsz kérdéseket?|Alege capitolele|Choose chapters|Kies hoofdstukken')+'</h3><div class="grid"><label><input type="checkbox" '+(!choice.length?'checked':'')+' onchange="choice=[];render()"> '+t('Mindegyik|Toate|All|Alle')+'</label>'+chap.map((_,i)=>'<label><input type="checkbox" '+(choice.includes(i)?'checked':'')+' onchange="change('+i+')"> '+t(chapters[i])+'</label>').join('')+'</div><h3>'+t('Kérdések száma|Număr de întrebări|Number of questions|Aantal vragen')+' (1–'+max+')</h3><div class="row wrap">'+[5,10,20,max].filter((v,i,a)=>v<=max&&a.indexOf(v)===i).map(n=>btn(n,'count='+n+';render()',n===count?'sel':'')).join('')+'<input aria-label="1–'+max+'" type="number" value="'+count+'" min="1" max="'+max+'" oninput="count=+this.value;this.parentNode.querySelectorAll(\'button\').forEach(b=>b.classList.remove(\'sel\'))"></div><h3>'+t('Hogyan válaszolsz?|Cum răspunzi?|Answer mode|Hoe antwoord je?')+'</h3><div class="row wrap">'+[t('Feleletválasztás|Alegere multiplă|Multiple choice|Meerkeuze'),t('Önálló felmondás|Recitare|Recite from memory|Uit het hoofd')].map((s,i)=>btn(s,'kind='+i+';render()',kind===i?'sel':'')).join('')+'</div><br>'+btn(t('Kvíz indítása|Începe testul|Start quiz|Start quiz')+ic('right'),'start()','primary')+'</section>'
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
function rate(correct){let g=game;if(!correct)g.errors.push(g.list[g.i]);g.i++;delete g.pick;go(1)}
function excerpt(j){
 let a=qs[j][1];return a[0].endsWith(':')?a.join(' '):a[0]
}
function dictionary(){
 modal(t('Szótár|Dicționar|Dictionary|Woordenboek'),game.opts[game.i].map((j,i)=>'<p><b>'+'ABC'[i]+'</b> '+clickable(excerpt(j))+'</p>').join(''))
}
function quiz(){
 let {i,list,errors,pick,opts}=game,n=list[i],total=list.length
 if(i===total)return hero(t('Eredmény|Rezultat|Result|Resultaat')+' · '+(total-errors.length)+' / '+total,'',total-errors.length,total)+'<div class="card panel"><h2>'+t(errors.length?'Gyakorold újra ezeket!|Mai exersează!|Try these again!|Oefen deze nog eens!':'Hibátlan, szép munka!|Perfect, bravo!|Perfect, well done!|Foutloos, goed gedaan!')+'</h2>'+errors.map(j=>btn((j+1)+'. '+esc(qs[j][0])+ic('book'),'go(0,'+j+')','option')).join('')+'<br><div class="row wrap">'+(errors.length?btn(t('Hibák ismétlése|Repetă greșelile|Retry mistakes|Herhaal fouten'),'start(game.errors)','primary'):'')+btn(t(reset),'game=null;go(1)')+'</div></div>'
 let done=pick!==undefined
 return '<div class="row"><strong>'+t(titles[1])+' · '+(i+1)+' / '+total+'</strong>'+btn(t(reset),'game=null;go(1)')+'</div><section class="card panel"><div class="label">'+t(chapters[chapter(n)])+'</div><h2>'+clickable(qs[n][0])+'</h2>'+
 (kind?'':opts[i].map((j,z)=>btn('<b>'+'ABC'[z]+'</b> '+esc(excerpt(j)),'game.pick='+j+';render()', 'option '+(done?(j===n?'correct':pick===j?'wrong':''):''),done)).join('')+btn(ic('lang')+t('Szótár|Dicționar|Dictionary|Woordenboek'),'dictionary()'))+
 (done?(!kind?'<h3 role="status">'+t(pick===n?'Helyes!|Corect!|Correct!|Goed!':'Nézd meg a helyes választ!|Vezi răspunsul corect!|Review the correct answer.|Bekijk het juiste antwoord.')+'</h3>':'')+answer(n):'')+translate(n,done)+
 (kind?(done?'<div class="row wrap">'+btn(t(again),'rate(false)')+btn(t(ok),'rate(true)','primary')+'</div>':'<p>'+t('Mondd el a választ magyarul, majd ellenőrizd!|Spune răspunsul în maghiară, apoi verifică!|Say the answer in Hungarian, then check it.|Zeg het antwoord in het Hongaars en controleer het.')+'</p>'+btn(t(show),'game.pick=true;render()','primary')):done?btn(t(i+1===total?end:next)+ic('right'),'rate(game.pick===game.list[game.i])','primary'):'')+'</section>'
}
render()
