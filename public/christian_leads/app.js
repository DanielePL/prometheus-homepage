'use strict'
const el=id=>document.getElementById(id)
const pictures=['garage-mountains','nordic-gymhall','container-coast','tokyo-night','barn-prairie','midwest-box','rooftop-city','capetown-garage','cabin-lake','bangkok-muaythai','rio-beach']
let slide=0
const rotate=setInterval(()=>{
 if(document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const old=el('photos').querySelector('.show'),next=el('photos').querySelector('img:not(.show)')
 next.onload=()=>{next.classList.add('show');old.classList.remove('show')}
 next.src='/login/'+pictures[++slide%pictures.length]+'.jpg'
},8000)
const tabs=Array.from(document.querySelectorAll('nav button'))
let salesReady=false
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
 kontakt:'Für Prometheus schon kontaktiert'
}
function count(){
 el('status').textContent=saving?'Speichert …':''
}
function make(tag,text){
 const node=document.createElement(tag)
 node.textContent=text
 return node
}
async function save(r,params,tag){
 if(saving||!salesReady)return
 saving=true
 el('error').textContent=''
 count()
 el('logout').disabled=true
 el('list').inert=true
 try{
  const result=await api({p_token:token,p_id:r[0],...params},tag?'studio_bezug':'studio_web')
  if(!result?.ok){location.reload();return}
  if(tag)r[6]=result.bezug
  else {r[9]=null;r[5]=params.p_wahl;r[6]=result.bezug||[];r[7]=result.daten||{};r[8]=result.revision}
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
function profile(r){
 const box=make('details','')
 box.className='profil'
 box.append(make('summary','Studio & Kontakt'))
 const data=make('div','')
 box.append(data)
 let loaded=false
 box.ontoggle=async()=>{
  if(!box.open||loaded)return
  data.textContent='Wird geladen …'
  try{
   const d=await api({p_token:token,p_id:r[0]},'studio_profil')
   if(!d){data.textContent='Bitte neu anmelden.';return}
   data.replaceChildren()
   for(const [name,value] of [['Adresse',d.adresse],['Ansprechperson',d.person],['Fläche',d.flaeche],['Angebot',d.angebot],['Software laut Gespräch',r[7]?.software],['Software laut Recherche',d.software]]){
    if(name==='Software laut Gespräch'&&!value)continue
    const line=make('p',value||'Noch offen')
    line.prepend(make('strong',name+' · '))
    data.append(line)
   }
   function link(text,url){
    const a=make('a',text)
    a.href=url
    a.target='_blank';a.rel='noopener noreferrer'
    data.append(a,document.createElement('br'))
   }
   if(d.telefon)link(d.telefon,'tel:'+d.telefon.replace(/[^+0-9]/g,''))
   if(d.mail)link(d.mail,'mailto:'+encodeURIComponent(d.mail).replace('%40','@'))
   if(!d.telefon&&!d.mail)data.append(make('p','Telefon und E-Mail noch offen'))
   if(d.website&&/^https?:/.test(d.website))link('Webseite',d.website)
   if(d.hinweis)data.append(make('small',d.hinweis+(d.stand?' · '+d.stand.split('-').reverse().join('.') :'')))
   for(const [i,url] of (d.quellen||[]).entries())if(url.startsWith('https://'))link('Quelle '+(i+1),url)
   loaded=true
  }catch{data.textContent='Bitte schliessen und erneut öffnen.'}
 }
 return box
}
const notes=el('notes'), dialog=el('talk')
let current,original,busy=false
const values=()=>Object.fromEntries(new FormData(notes))
for(const key of ['offen','druck']){
 const group=el(key), grid=make('div',''),field=make('input',''),status=make('output','')
 grid.className='numbers'
 field.name=key;field.type='hidden'
 for(let i=1;i<=10;i++){
  const b=make('button',String(i))
  b.type='button'
  b.onclick=()=>{field.value=field.value===String(i)?'':String(i);refresh()}
  grid.append(b)
 }
 function refresh(){
  for(const b of grid.children)b.setAttribute('aria-pressed',String(field.value===b.textContent))
  status.textContent=field.value?'Einschätzung '+field.value+' / 10 · Erneut tippen zum Löschen':'Noch offen'
 }
 group.append(field,grid,status)
 group.refresh=refresh
}
function edit(r){
 current=r
 notes.reset()
 el('extra').open=false
 const d=r[7]||{}
 for(const key of Object.keys(values()))notes.querySelector('[name='+key+']').value=d[key]??(key==='periode'?'Monat':'')
 el('offen').refresh();el('druck').refresh()
 showSales(r)
 original=snapshot()
 el('noteError').textContent=''
 el('gymTitle').textContent=[d.entscheid,r[1]].filter(Boolean).join(' · ')
 dialog.showModal();dialog.scrollTop=0
}
function closeNotes(){
 if(!busy&&(original===snapshot()||confirm('Änderungen verwerfen?')))dialog.close()
}
dialog.oncancel=e=>{e.preventDefault();closeNotes()}
el('cancel').onclick=closeNotes
window.addEventListener('beforeunload',event=>{
 if(dialog.open&&original!==snapshot()){event.preventDefault();event.returnValue=true}
})
notes.onsubmit=async e=>{
 e.preventDefault()
 if(busy||!salesReady)return
 const d=values(), sales=extras()
 d.preis=d.preis.replace(/[’'\s]/g,'').replace(',','.')
 const msg=el('noteError')
 if(d.preis&&!/^[0-9]{1,9}([.][0-9]{1,2})?$/.test(d.preis)){
  msg.textContent='Bitte nur den Betrag eingeben, z. B. 390.50';return
 }
 busy=true
 msg.textContent='Speichert …'
 const controls=Array.from(notes.elements)
 controls.forEach(c=>c.disabled=true)
 try{
  const result=await api({p_token:token,p_id:current[0],p_revision:current[8],p_daten:d,...sales},'studio_sales')
  if(!result?.ok){
   msg.textContent=result?.conflict?'Zwischenzeitlich geändert. Bitte Angaben kopieren und neu anmelden.':result?.invalid?'Bitte Angaben prüfen.':'Sitzung abgelaufen. Bitte Angaben kopieren und neu anmelden.'
   return
  }
  current[9]=result.sales;current[7]=d;current[8]=result.revision
  dialog.close()
  render()
  document.getElementById('row-'+current[0])?.querySelector('.talkButton').focus({preventScroll:true})
  el('status').textContent='✓ '+current[1]+' gespeichert'+(active(current)&&d.datum?' · '+(d.aktion||'Termin')+' am '+swiss(d.datum):'')
  el('status').scrollIntoView?.({block:'nearest'})
 }catch{msg.textContent='Speichern unklar. Bitte Verbindung prüfen.'}
 finally{busy=false;controls.forEach(c=>c.disabled=false)}
}

function card(r){
 const item=make('article','')
 item.id='row-'+r[0]
 const button=make('button',''),title=make('span',r[1])
 button.className='studio'
 button.disabled=!salesReady&&!r[5]
 button.setAttribute('aria-pressed',String(r[5]))
 button.setAttribute('aria-label',r[1]+(r[5]?(tab>=2?' · Mehr Infos':' · Bekannt · Studio & Kontakt'):' · Kenne ich'))
 title.append(make('small',[r[2]||'Ort fehlt',r[3]].filter(Boolean).join(' · ')))
 button.append(title)
 item.append(button)
 const info=profile(r)
 const details=tab>=2?make('details',''):info
 button.onclick=async()=>{
  if(r[5]){details.open=!details.open;return}
  if(await save(r,{p_wahl:true})){
   render()
   loadContact(r)
  }
 }
 if(tab<2){item.append(info);return item}
 const d=r[7]||{}
 const has=!!r[9]?.log?.length||Object.keys(d).some(k=>k!=='periode'&&d[k])
 item.className='person'
 item.replaceChildren()
 const name=make('h2',''), location=make('small','')
 const phone=make('a','')
 phone.className='phone'
 const contact=()=>{
  const person=d.entscheid||r.contact?.person
  name.textContent=person||r[1]
  location.textContent=[person&&r[1],r[2],r[3]].filter(Boolean).join(' · ')
  const number=r.contact?.telefon?.trim()
  phone.hidden=!number
  if(number){
   phone.textContent='Anrufen · '+number
   phone.href='tel:'+number.replace(/[^+0-9]/g,'')
  }
 }
 contact()
 item.refreshContact=contact
 item.append(name,location)
 const task=(date,label)=>{
  const line=make('p',[date&&date<day()?'Überfällig':date===day()?'Heute':'',label,swiss(date)].filter(Boolean).join(' · '))
  line.className=date&&date<day()?'task late':'task'
  item.append(line)
 }
 if(active(r)){
  if(d.datum||d.aktion)task(d.datum,d.aktion||'Termin')
  if(r[9]?.deadline)task(r[9].deadline,'Kündigungsfrist')
 }
 const last=r[9]?.log?.slice().reverse().find(e=>e.note)?.note||d.problem
 if(last)item.append(make('p',last.length>130?last.slice(0,127)+'…':last))
 item.append(make('small',phases[stage(r)]),phone)
 const editButton=make('button','Gespräch festhalten')
 editButton.className='talkButton'
 editButton.disabled=!salesReady
 editButton.onclick=()=>edit(r)
 item.append(editButton)
 details.append(make('summary','Persönlicher Bezug'))
 for(const [tag,label] of Object.entries(labels)){
  const b=make('button',label)
  b.disabled=!salesReady
  b.setAttribute('aria-pressed',String(r[6].includes(tag)))
  b.onclick=async()=>{
   if(await save(r,{p_tag:tag,p_an:!r[6].includes(tag)},true)){
    b.setAttribute('aria-pressed',String(r[6].includes(tag)))
    render()
   }
  }
  details.append(b)
 }
 const remove=make('button','Aus Netzwerk entfernen')
 remove.hidden=!!r[9]?.log?.length||has
 remove.className='remove'
 remove.disabled=!salesReady
 remove.onclick=async()=>{
  if(!confirm(r[1]+' aus deinem Netzwerk entfernen? Auch deine Angaben und Gesprächsnotizen werden gelöscht.'))return
  if(await save(r,{p_wahl:false}))render()
 }
 details.append(remove)
 item.append(info,details)
 return item
}
// Keep contact details in memory only for this session.
async function loadContact(r){
 try{
  r.contact=await api({p_token:token,p_id:r[0]},'studio_profil')
  if(tab>=2&&el('search').value.trim())render()
  else el('row-'+r[0])?.refreshContact?.()
 }catch{} // Full profile remains available on demand.
}
async function loadNetwork(){
 const pending=rows.filter(r=>r[5])
 async function worker(){while(pending.length)await loadContact(pending.shift())}
 await Promise.all([worker(),worker(),worker()])
}
function render(){
 const q=fold(el('search').value.trim())
 const network=rows.filter(r=>r[5])
 const mine=tab>=2
 const today=tab===3&&!q
 el('contract').hidden=tab!==4
 el('work').hidden=tab!==4||!salesReady
 el('regions').hidden=mine
 el('heading').textContent=['Studios','Studios','Meine Kontakte','Hoi Christian','Übersicht'][tab]
 let found=mine?board(network):rows.filter(r=>q||tab===1||region(r))
 const upcoming=today?found.filter(r=>active(r)&&firstDate(r)>day()).sort((a,b)=>firstDate(a).localeCompare(firstDate(b))).slice(0,3):[]
 if(today)found=found.filter(r=>filters.due[1](r,day()))
 if(q)found=found.filter(r=>{
  const fields=[r[1],r[2],r[3]]
  if(mine)fields.push(r[7]?.entscheid,r[7]?.aktion,r.contact?.person,r.contact?.telefon)
  const text=fold(fields.join(' '))
  return q.split(/\s+/).every(word=>text.includes(word))
 })
 tabs.forEach((b,i)=>b.setAttribute('aria-current',String(i===([2,2,1,0,3][tab]))))
 Array.from(el('regions').children).forEach((b,i)=>b.setAttribute('aria-current',String(i===(q?1:tab))))
 el('search').placeholder=mine?'Name, Studio oder Ort suchen':'Studio oder Ort suchen'
 el('search').setAttribute('aria-label',el('search').placeholder)
 el('info').textContent=today?(found.length?'Heute und überfällig · '+found.length:'Heute ist nichts mehr fällig.'):(found.length?'Treffer · '+found.length:'Keine Treffer')
 if(today&&!found.length){
  const next=make('button',network.length?'Alle Kontakte anzeigen':'Studios auswählen')
  next.onclick=()=>go(network.length?2:1)
  el('info').append(make('br',''),next)
 }
 el('list').replaceChildren(...found.slice(0,limit).map(card))
 if(upcoming.length&&found.length<=limit){
  el('list').append(make('h2','Demnächst'),...upcoming.map(card))
 }
 el('more').hidden=found.length<=limit
 count()
}
function reset(){limit=60;render();window.scrollTo(0,0)}
function go(i){
 tab=i;filter='all';el('stageFilter').value='*';el('search').value='';reset()
}
tabs.forEach((b,i)=>b.onclick=()=>go([3,2,1,4][i]))
Array.from(el('regions').children).forEach((b,i)=>b.onclick=()=>go(i))
el('search').oninput=reset
el('more').onclick=()=>{limit+=60;render()}
el('logout').onclick=async()=>{try{await api({p_token:token,p_ende:true})}finally{location.reload()}}
el('eye').onclick=()=>{
 const show=el('pw').type==='password'
 el('pw').type=show?'text':'password'
 el('eye').setAttribute('aria-pressed',String(show))
 el('eye').setAttribute('aria-label',show?'Passwort ausblenden':'Passwort anzeigen')
}
el('login').onsubmit=async e=>{
 e.preventDefault()
 const button=e.target.querySelector('button[type=submit]')
 button.disabled=true;el('loginerror').textContent='Liste wird geladen …'
 try{
  const result=await api({p_pass:el('pw').value})
  if(!result?.token){el('loginerror').textContent=result?.pause?'Zu viele Versuche. Bitte in zehn Minuten erneut versuchen.':'Bitte Passwort prüfen.';return}
  const sales=await api({p_token:result.token},'studio_sales').catch(()=>null)
  salesReady=!!sales?.ok
  if(salesReady){
   for(const r of result.liste)if(r[5])r[9]=sales.sales[r[0]]
  }else{
   el('error').textContent='Vertrieb nicht verfügbar. Liste nur zum Lesen. Bitte später neu anmelden.'
  }
  tab=result.liste.some(r=>r[5])?3:1
  clearInterval(rotate);el('photos').hidden=true;token=result.token;rows=result.liste.sort((a,b)=>(a[2]||'ZZZ').localeCompare(b[2]||'ZZZ','de')||a[1].localeCompare(b[1],'de'))
  el('pw').value='';el('login').hidden=true;el('logout').hidden=false;el('app').hidden=false;render();loadNetwork()
 }catch{el('loginerror').textContent='Verbindung fehlgeschlagen. Bitte erneut versuchen.'}
 finally{button.disabled=false}
}

const phases={'':'Persönlich bekannt',contact:'Kontaktiert',interest:'Interesse bestätigt',booked:'Demo vereinbart',demo:'Demo durchgeführt',offer:'Offerte erstellt',decision:'Entscheid ausstehend',won:'Gewonnen',lost:'Verloren',later:'Später kontaktieren'}
const zurich=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich'})
const day=()=>zurich.format(new Date())
const swiss=date=>date?.split('-').reverse().join('.')||''
const money=n=>'CHF '+n.toLocaleString('de-CH')
const stage=r=>r[9]?.phase??(r[6].includes('kontakt')?'contact':'')
const active=r=>!['won','lost'].includes(stage(r))
const due=r=>r[7]?.datum||''
const urgent=r=>Number(r[7]?.offen)>=8 && Number(r[7]?.druck)>=8
const firstDate=r=>[due(r),r[9]?.deadline].filter(Boolean).sort()[0]||''
let filter='all'
const filters={
 all:['Alle',()=>true],
 due:['Heute & überfällig',(r,t)=>active(r)&&firstDate(r)&&firstDate(r)<=t],
 hot:['Hoher Druck & Interesse',r=>active(r)&&urgent(r)],
 missing:['Ohne Termin',r=>active(r)&&!due(r)],
 deadline:['Kündigung in 90 Tagen',(r,t)=>active(r)&&r[9]?.deadline&&r[9].deadline>=t&&Date.parse(r[9].deadline)-Date.parse(t)<=90*86400000],
 offers:['Offene Offerten',r=>['offer','decision'].includes(stage(r))]
}
el('stageFilter').add(new Option('Alle Verkaufsphasen','*'))
for(const [key,name] of Object.entries(phases)){
 el('phase').add(new Option(name,key))
 el('stageFilter').add(new Option(name,key))
}
el('stageFilter').onchange=()=>{filter='all';reset()}
for(const [key,[name]] of Object.entries(filters)){
 const b=make('button',name)
 b.onclick=()=>{filter=key;el('stageFilter').value='*';reset()}
 el('filters').append(b)
}
function board(network){
 const t=day(), selected=el('stageFilter').value
 el('today').textContent='Heute · '+swiss(t)
 const sum=list=>money(list.reduce((n,r)=>n+(r[9]?.monthly||0),0))
 const won=network.filter(r=>stage(r)==='won')
 const open=network.filter(r=>active(r)&&stage(r)!=='later')
 el('totals').textContent='Offen '+sum(open)+' · Gewonnen '+sum(won)+' / Monat'
 const report=el('report')
 report.replaceChildren(make('small','Nur erfasste Monatsbeträge. Pausierte Fälle zählen nicht zum offenen Betrag.'))
 for(const [key,name] of Object.entries(phases)){
  const group=network.filter(r=>stage(r)===key)
  if(group.length)report.append(make('small',name+' · '+group.length+' · '+sum(group)))
 }
 for(const [i,[key,[name,test]]] of Object.entries(filters).entries()){
  const b=el('filters').children[i]
  b.textContent=name+' · '+network.filter(r=>test(r,t)).length
  b.setAttribute('aria-pressed',String(filter===key))
 }
 const priority=r=>!active(r)?5:firstDate(r)&&firstDate(r)<=t?0:urgent(r)?1:due(r)?2:3
 return network.filter(r=>filters[filter][1](r,t)&&(selected==='*'||stage(r)===selected))
  .sort((a,b)=>priority(a)-priority(b)||(firstDate(a)||'9999').localeCompare(firstDate(b)||'9999'))
}
function extras(){
 return {p_phase:el('phase').value,p_notiz:el('entry').value.trim(),p_monat:el('monthly').value?Number(el('monthly').value):null,p_frist:el('deadline').value||null}
}
function snapshot(){return JSON.stringify([values(),extras()])}
function showSales(r){
 const s=r[9]||{}, log=s.log||[]
 el('phase').value=stage(r)
 el('deadline').value=s.deadline||''
 el('monthly').value=s.monthly??''
 el('historyTitle').textContent='Verlauf · '+log.length
 el('log').parentElement.open=false
 el('log').replaceChildren(...log.slice().reverse().map(e=>{
  const d=e.data||{}
  return make('p',[e.at?new Date(e.at).toLocaleString('de-CH',{timeZone:'Europe/Zurich'}):'Bisheriger Stand',phases[e.phase],e.note,d.problem,d.software,d.preis&&'Bisher CHF '+d.preis+' / '+d.periode,d.offen&&'Wechsel '+d.offen+'/10',d.druck&&'Druck '+d.druck+'/10',d.entscheid,d.frist,d.aktion,swiss(d.datum),e.deadline&&'Kündigung '+swiss(e.deadline),e.monthly!=null&&money(e.monthly)+' / Monat'].filter(Boolean).join('\n'))
 }))
}

for(const b of el('steps').children)b.onclick=()=>{notes.elements.aktion.value=b.textContent}
Array.from(el('dates').children).forEach((b,i)=>b.onclick=()=>{
 const next=new Date(day()+'T12:00:00Z')
 next.setUTCDate(next.getUTCDate()+(i?7:1))
 notes.elements.datum.value=zurich.format(next)
})
notes.addEventListener('invalid',e=>{
 if(el('extra').contains(e.target))el('extra').open=true
},true)

el('done').onclick=()=>{
 notes.elements.aktion.value=''
 notes.elements.datum.value=''
}

// Only fetch the private document when Christian requests it.
el('download').onclick=async()=>{
 const status=el('downloadStatus')
 el('download').disabled=true
 status.textContent='Dokument wird geladen …'
 try{
  const result=await api({p_token:token},'studio_vertragsentwurf')
  if(!result?.docx){
   status.textContent='Dokument nicht verfügbar. Bitte erneut anmelden.'
   return
  }
  const bytes=Uint8Array.from(atob(result.docx),c=>c.charCodeAt(0))
  const link=make('a','')
  link.download='Vertriebsvertrag_CB-Sports-Consulting_Entwurf.docx'
  link.href=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}))
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),60000)
  status.textContent='Download gestartet.'
 }catch{
  status.textContent='Download fehlgeschlagen. Bitte erneut versuchen.'
 }finally{el('download').disabled=false}
}
