'use strict'
const el=id=>document.getElementById(id)
const tabs=Array.from(document.querySelectorAll('nav button'))
let token='', rows=[], tab=0, limit=60, saving=false
const fold=s=>(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const region=r=>/^(buchs sg|sargans|mels|grabs|sevelen|trubbach|flums|bad ragaz|walenstadt|gams|azmoos|vilters|wangs|heiligkreuz \(mels\)|flumserberg)$/.test(fold(r[2]))||(r[2]==='Buchs'&&r[3]==='SG')
async function api(params,method="studio_web"){
 const res=await fetch('https://rzfqgjdnmbxsopeqfhth.supabase.co/rest/v1/rpc/'+method,{method:'POST',headers:{apikey:'sb_publishable_ZSR4acNvinmTf_Jg_HGJfQ_uHTvZak_','Content-Type':'application/json'},body:JSON.stringify(params),cache:'no-store',signal:AbortSignal.timeout(20000)})
 if(!res.ok)throw Error()
 return res.json()
}
const labels={
 chef:'Ich kenne den Chef persönlich',
 team:'Ich kenne jemanden im Team',
 gym80:'Ich habe hier Gym80 verkauft',
 allstars:'Ich habe hier All Stars verkauft',
 kontakt:'Für Prometheus schon kontaktiert'
}
function count(){
 const n=rows.filter(r=>r[5]).length
 tabs[2].textContent='Geprüftes Netzwerk ('+n+')'
 el('status').textContent=saving?'Speichert …':el('error').textContent?'':n?'✓ Auswahl gespeichert':'Noch kein Studio markiert'
}
function make(tag,text){
 const node=document.createElement(tag)
 node.textContent=text
 return node
}
async function save(r,params,tag){
 if(saving)return
 saving=true
 el('error').textContent=''
 count()
 el('logout').disabled=true
 el('list').inert=true
 try{
  const result=await api({p_token:token,p_id:r[0],...params},tag?'studio_bezug':'studio_web')
  if(!result?.ok){location.reload();return}
  if(tag)r[6]=result.bezug
  else {r[5]=params.p_wahl;r[6]=[]}
  return true
 }catch{
  el('error').textContent='Verbindung unterbrochen. Bitte nochmals tippen.'
  return false
 }finally{
  saving=false
  el('list').inert=false
  el('logout').disabled=false
  count()
 }
}
function card(r){
 const item=make('article','')
 const button=make('button',''),title=make('span',r[1])
 button.className='studio'
 button.setAttribute('aria-pressed',String(r[5]))
 button.setAttribute('aria-label',r[1]+(r[5]?' · Mehr Infos':' · Kenne ich'))
 title.append(make('small',[r[2]||'Ort fehlt',r[3]].filter(Boolean).join(' · ')))
 button.append(title)
 item.append(button)
 const details=make('details','')
 button.onclick=async()=>{
  if(r[5]){details.open=!details.open;return}
  if(await save(r,{p_wahl:true})){
   if(item.isConnected)item.replaceWith(card(r))
   else render()
  }
 }
 if(!r[5])return item
 const summary=make('summary','')
 details.append(summary)
 const badges=make('small','')
 if(tab===2)title.append(badges)
 const update=()=>{
  badges.textContent=r[6].map(k=>({chef:'Chef',team:'Team',gym80:'Gym80',allstars:'All Stars',kontakt:'Kontaktiert'})[k]).join(' · ')
  summary.textContent='Mehr Infos'+(r[6].length?' · '+r[6].length+' Angaben':'')
  if(tab!==2&&r[6].includes('kontakt'))summary.textContent+=' · Kontaktiert'
 }
 update()
 for(const [tag,label] of Object.entries(labels)){
  const b=make('button',label)
  b.setAttribute('aria-pressed',String(r[6].includes(tag)))
  b.onclick=async()=>{
   if(await save(r,{p_tag:tag,p_an:!r[6].includes(tag)},true)){
    b.setAttribute('aria-pressed',String(r[6].includes(tag)))
    update()
    if(!item.isConnected)render()
   }
  }
  details.append(b)
 }
 const remove=make('button','Aus Netzwerk entfernen')
 remove.className='remove'
 remove.onclick=async()=>{
  if(!confirm(r[1]+' aus deinem Netzwerk entfernen? Auch deine Angaben zu diesem Studio werden gelöscht.'))return
  if(await save(r,{p_wahl:false}))render()
 }
 details.append(remove)
 item.append(details)
 return item
}
function render(){
 const q=fold(el('search').value.trim())
 const found=rows.filter(r=>(tab===2?r[5]:q||tab===1||region(r))&&
   (!q||fold([r[1],r[2],r[3]].join(' ')).includes(q)))
 tabs.forEach((b,i)=>b.setAttribute('aria-current',String(i===(q&&tab!==2?1:tab))))
 el('search').placeholder=tab===2?'In meinem Netzwerk suchen':'Studio oder Ort in der Schweiz'
 el('search').setAttribute('aria-label',el('search').placeholder)
 el('info').textContent=(!found.length&&!q&&tab===2)?'Tippe unter Region oder Schweiz auf «Kenne ich».':
  (tab===2?'Mein Netzwerk':q?'Suchergebnis Schweiz':tab===0?'Werdenberg und Sarganserland':'Gesamte Liste')+' · '+found.length
 el('list').replaceChildren(...found.slice(0,limit).map(card))
 el('more').hidden=found.length<=limit
 count()
}
function reset(){limit=60;render();window.scrollTo(0,0)}
tabs.forEach((b,i)=>b.onclick=()=>{tab=i;el('search').value='';reset()})
el('search').oninput=reset
el('more').onclick=()=>{limit+=60;render()}
el('logout').onclick=async()=>{try{await api({p_token:token,p_ende:true})}finally{location.reload()}}
el('login').onsubmit=async e=>{
 e.preventDefault()
 const button=e.target.querySelector('button')
 button.disabled=true;el('loginerror').textContent='Liste wird geladen …'
 try{
  const result=await api({p_pass:el('pw').value})
  if(!result?.token){el('loginerror').textContent=result?.pause?'Zu viele Versuche. Bitte in zehn Minuten erneut versuchen.':'Bitte Passwort prüfen.';return}
  token=result.token;rows=result.liste.sort((a,b)=>(a[2]||'ZZZ').localeCompare(b[2]||'ZZZ','de')||a[1].localeCompare(b[1],'de'))
  el('pw').value='';el('login').hidden=true;el('logout').hidden=false;el('app').hidden=false;render()
 }catch{el('loginerror').textContent='Verbindung fehlgeschlagen. Bitte erneut versuchen.'}
 finally{button.disabled=false}
}
