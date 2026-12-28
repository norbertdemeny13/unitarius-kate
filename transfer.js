// Fixed-width bytes keep a full quiz small enough for a QR code.
// Only numeric indices are accepted from the URL. No user-supplied markup.
const transferTitle='Folytatás másik eszközön|Continuă pe alt dispozitiv|Continue on another device|Verder op een ander apparaat'
const transferBase='https://norbertdemeny13.github.io/unitarius-kate/?v=voices2#k1.'
let incoming=null
function encodeProgress(){
 const bytes=[]
 const pushTime=date=>{
  const seconds=Math.floor(date/1000)
  for(let i=0;i<4;i++)bytes.push((seconds>>>(8*i))&255)
 }
 function bits(values){
  for(let j=0;j<136;j+=8){
   let b=0
   for(let i=0;i<8;i++)if(values.includes(j+i))b|=1<<i
   bytes.push(b)
  }
 }
 pushTime(Date.now())
 bytes.push(pos,lang,help,mode===2?resumeMode:mode,kind,Number(remaining),Number.isInteger(count)&&count>0&&count<=136?count:10,choice.length,...choice)
 bits(known)
 bytes.push(marks.length,...marks,results.length)
 for(const r of results){pushTime(r.date);bytes.push(r.total,r.score)}
 bytes.push(game?.list.length||0)
 if(game){
  bytes.push(game.i,game.pick===true?254:game.pick??255)
  bits(game.errors)
  game.list.forEach((n,j)=>bytes.push(n,...game.opts[j]))
 }
 bytes.push(Math.max(0,voiceNames.indexOf(voice)),speed)
 return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function decodeProgress(code){
 const check=ok=>{if(!ok)throw Error('Invalid snapshot')}
 check(/^[A-Za-z0-9_-]{1,1250}$/.test(code))
 const bytes=atob(code.replaceAll('-','+').replaceAll('_','/'))
 let p=0
 function read(max=255){
  const n=bytes.charCodeAt(p++)
  check(n<=max)
  return n
 }
 const time=()=>1000*(read()+256*read()+65536*read()+16777216*read())
 function ids(len,max=135){
  const a=Array.from({length:len},()=>read(max))
  check(new Set(a).size===len)
  return a
 }
 function bits(){
  const data=Array.from({length:17},()=>read())
  return allIds.filter(n=>data[n>>3]&(1<<(n%8)))
 }
 const date=time()
 const v={pos:read(135),lang:read(3),help:read(3),mode:read(1),kind:read(1),remaining:!!read(1),count:read(136),choice:ids(read(9),8),known:bits(),marks:ids(read(136)),results:[],game:null}
 check(v.count>0)
 const scores=read(20)
 for(let i=0;i<scores;i++){
  const date=time(),total=read(136),score=read(total)
  check(total>0)
  v.results.push({date,total,score})
 }
 const len=read(136)
 if(len){
  const i=read(len),pick=read(),errors=bits(),list=[],opts=[]
  for(let j=0;j<len;j++){
   const n=read(135),row=ids(3)
   check(!list.includes(n)&&row.includes(n)&&row.every(x=>chapter(x)===chapter(n)))
   list.push(n);opts.push(row)
  }
  check(errors.every(n=>list.slice(0,i).includes(n)))
  v.game={i,list,opts,errors:list.filter(n=>errors.includes(n))}
  if(pick!==255){
   check(i<len&&(v.kind?pick===254:opts[i].includes(pick)))
   v.game.pick=pick===254?true:pick
  }
 }
 if(p<bytes.length){
  v.voice=voiceNames[read(voiceNames.length-1)]
  v.speed=read(150)
  check(v.speed>=60&&v.speed%5===0)
 }
 check(p===bytes.length)
 return {date,v}
}
function transferButton(){
 return btn('<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 13v4h4v4m-5 0h2m5-8v3h2m-1 3v3"/></svg>'+t(transferTitle),'showTransfer()','transfer')
}
function showTransfer(){
 stopVoice()
 const link=transferBase+encodeProgress()
 const label=t('Link másolása|Copiază linkul|Copy link|Link kopiëren')
 const qr=qrcode(0,'M')
 qr.addData(link,'Byte')
 qr.make()
 modal(t(transferTitle),'<div class="handoff"><p>'+t('Olvasd be a kódot a telefonod kamerájával, vagy nyisd meg a linket a másik eszközön.|Scanează codul cu telefonul sau deschide linkul pe celălalt dispozitiv.|Scan with your phone camera or open the link on your other device.|Scan met je telefooncamera of open de link op je andere apparaat.')+'</p>'+
 '<div class="qr">'+qr.createSvgTag({cellSize:5,margin:20,scalable:true})+'</div>'+
 '<input readonly id="transferLink" aria-label="'+label+'" onclick="this.select()" value="'+link+'">'+btn(label,'copyProgress(this)','primary')+
 '<small>'+t('A linkkel bárki láthatja a haladásodat és az eredményeidet. Tartsd meg magadnak! Újabb haladáshoz új link kell.|Oricine are linkul îți poate vedea progresul și rezultatele. Păstrează-l privat. Creează un link nou după ce mai înveți.|Anyone with this link can see your progress and scores. Keep it private. Make a new link after each session.|Iedereen met de link kan je voortgang en scores zien. Houd hem privé. Maak na elke sessie een nieuwe link.')+'</small></div>')
}
async function copyProgress(button){
 const input=$('#transferLink')
 try{
  await navigator.clipboard.writeText(input.value)
  button.textContent=t('✓ Link másolva|✓ Link copiat|✓ Link copied|✓ Link gekopieerd')
 }catch{
  input.focus();input.select()
  button.textContent=t('Másold ki a kijelölt linket|Copiază linkul selectat|Copy the selected link|Kopieer de geselecteerde link')
 }
}
function offerTransfer(){
 if(!location.hash.startsWith('#k1.'))return
 const code=location.hash.slice(4)
 try{history.replaceState(null,'',location.pathname+location.search)}catch{}
 stopVoice()
 incoming=null
 try{incoming=decodeProgress(code)}catch{
  modal(t(transferTitle),'<p>'+t('Hibás vagy hiányos link. Készíts újat az eredeti eszközön.|Link invalid. Generează altul pe dispozitivul inițial.|Invalid or incomplete link. Create a new one on the original device.|Ongeldige link. Maak een nieuwe op het oorspronkelijke apparaat.')+'</p>')
  return
 }
 const {date,v}=incoming
 const text=s=>s.split('|')[v.lang]
 const step=v.game&&v.game.i<v.game.list.length?'<p>'+text(titles[1])+' · '+(v.game.i+1)+' / '+v.game.list.length+'</p>':''
 const ask='Betöltöd a haladásodat?|Încarci progresul?|Load your progress?|Voortgang laden?'
 const warning='A betöltés felülírja az ezen az eszközön mentett haladást és eredményeket.|Încărcarea înlocuiește progresul și rezultatele de pe acest dispozitiv.|Loading replaces the progress and scores saved on this device.|Laden vervangt de voortgang en scores op dit apparaat.'
 modal(text(ask),'<div class="handoff"><small>'+new Date(date).toLocaleString(languages[v.lang])+'</small><p><strong>'+text(titles[0])+' · '+(v.pos+1)+' / 136</strong></p><p>'+text(mastered)+' · '+v.known.length+' / 136</p>'+step+'<p>'+text(resultTitle)+' · '+v.results.length+'</p><p class="warning">'+text(warning)+'</p>'+
 btn(text('Betöltés és folytatás|Încarcă și continuă|Load and continue|Laden en doorgaan'),'applyTransfer()','primary')+btn(text('Mégse|Anulează|Cancel|Annuleren'),'dlg.close()')+'</div>')
}
function applyTransfer(){
 if(!incoming)return
 const v=incoming.v
 incoming=null
 dlg.close()
 undoId=null
 restore(v)
 render()
 scrollTo(0,0)
}
dlg.addEventListener('close',()=>{if(!dlg.open)incoming=null})
window.addEventListener('hashchange',offerTransfer)
render(false)
offerTransfer()
