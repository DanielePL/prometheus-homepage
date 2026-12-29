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
let isSeverin=false
let salesReady=false
if(new URLSearchParams(location.search).get('konto')==='severin')el('account').value='severin'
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
 refreshNumber++
 el('error').textContent=''
 count()
 el('logout').disabled=true
 el('list').inert=true
 try{
  const result=await api({p_token:token,p_id:r[0],...params},tag?'studio_bezug':'studio_web')
  if(result?.belegt){
   rows=rows.filter(row=>row[0]!==r[0])
   render()
   el('error').textContent='Dieses Studio ist bereits vergeben.'
   return false
  }
  if(result?.verlauf){
   el('error').textContent='Dieses Studio hat bereits Einträge und bleibt bei dir.'
   return false
  }
  if(!result?.ok){forgetAndReload();return}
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
 if(clubs.has(r[0]))return clubFile(r)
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
   if(!d){data.textContent='Kontakt nicht verfügbar.';return}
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
 const club=clubs.has(r[0])
 el('offen').querySelector('legend').textContent=club?'Wie offen ist der Verein für einen Wechsel?':'Wie offen ist das Studio für einen Wechsel?'
 el('softwareQuestion').textContent=club?'Welche Software nutzt der Verein?':'Welche Software nutzt das Studio?'
 el('priceQuestion').textContent=club?'Was zahlt der Verein heute in CHF?':'Was zahlt das Studio heute in CHF?'
 notes.reset()
 el('extra').open=false
 const d=r[7]||{}
 for(const key of Object.keys(values()))notes.querySelector('[name='+key+']').value=d[key]??(key==='periode'?'Monat':'')
 el('offen').refresh();el('druck').refresh()
 showSales(r)
 refreshSteps()
 original=snapshot()
 el('noteError').textContent=''
 el('gymTitle').textContent=[d.entscheid,r[1]].filter(Boolean).join(' · ')
 el('contactMail').onclick=()=>writeMail(r)
 el('contactMail').textContent=clubs.has(r[0])?'Vereinsmail verfassen':'Mail verfassen'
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
 // An open lead without a next step and date would never show up under "Heute".
 el('noteError').textContent=''
 if(!['won','lost'].includes(el('phase').value)){
  if(!notes.elements.aktion.value.trim()){
   el('noteError').textContent='Bitte den nächsten Schritt wählen.'
   ;(nextStep.value==='__custom__'?action:nextStep).focus()
   return
  }
  if(!notes.elements.datum.value){
   el('dateError').textContent=el('phase').value==='later'?'Bitte ein Datum für die Wiedervorlage wählen.':'Bitte ein Datum für den nächsten Schritt wählen.'
   el('dateButton').focus()
   return
  }
 }
 const problem=el('phase').value==='booked'&&!notes.elements.zeit.value?['zeit','Bitte die Uhrzeit der Demo eintragen.']:
  el('phase').value!=='trial'?null:
  !notes.elements.testende.value?['testende','Bitte das Ende der Testphase wählen.']:
  notes.elements.datum.value>notes.elements.testende.value?['testende','Der nächste Schritt liegt nach dem Testende. Bitte früher planen, das Testende verlängern oder die Phase ändern.']:null
 if(problem){
  el('noteError').textContent=problem[1]
  notes.elements[problem[0]].focus()
  return
 }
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
   msg.textContent=result?.belegt?'Zu dieser Zeit findet im Team bereits eine Demo statt. Bitte eine andere Zeit wählen.':result?.conflict?'Zwischenzeitlich geändert. Bitte Angaben kopieren und neu anmelden.':result?.invalid?'Bitte Angaben prüfen.':'Sitzung abgelaufen. Bitte Angaben kopieren und neu anmelden.'
   return
  }
  current[9]=result.sales;current[7]=d;current[8]=result.revision
  selectedLane=laneOf(current)
  dialog.close()
  render()
  document.getElementById('row-'+current[0])?.querySelector('.talkButton')?.focus({preventScroll:true})
  el('status').textContent='✓ '+current[1]+' gespeichert'+(active(current)&&d.datum?' · '+(d.aktion||'Termin')+' am '+swiss(d.datum):'')
  el('status').scrollIntoView?.({block:'nearest'})
 }catch{msg.textContent='Speichern unklar. Bitte Verbindung prüfen.'}
 finally{busy=false;controls.forEach(c=>c.disabled=false)}
}

function openTeamLead(r){
 const k=r.shared,details=el('teamContent')
 el('teamTitle').textContent=k.name
 el('teamProduct').textContent=[k.produkt,k.ort,phaseLabel(r)].filter(Boolean).join(' · ')
 details.replaceChildren()
 for(const [label,value] of [['Zuständig',k.leitung],['Gesprächsstand',k.stand],
   ['Nächster Schritt',k.aktion],['Zeitraum',k.zeitraum]]){
  if(value)details.append(make('dt',label),make('dd',value))
 }
 const profile=el('teamProfile')
 profile.replaceChildren()
 if(k.verein&&clubs.has(k.verein))profile.append(clubFile([k.verein]))
 el('teamDialog').showModal()
 el('teamDialog').scrollTop=0
}
function teamCard(r){
 const k=r.shared
 const box=make('button','')
 box.type='button'
 box.setAttribute('aria-haspopup','dialog')
 box.className='lead teamCard'
 box.id='row-'+r[0]
 box.append(make('small',k.produkt+' · '+k.leitung),make('strong',k.name),
  make('small',[k.ort,phaseLabel(r)].filter(Boolean).join(' · ')),
  make('span',k.stand),make('span',k.aktion))
 if(k.zeitraum)box.append(make('time',k.zeitraum))
 box.append(make('span','Details anzeigen ›'))
 box.onclick=()=>openTeamLead(r)
 return box
}
function card(r){
 if(r.shared)return teamCard(r)
 const item=make('article','')
 item.id='row-'+r[0]
 const button=make('button',''),title=make('span',r[1])
 button.className='studio'
 button.disabled=!salesReady&&!r[5]
 button.setAttribute('aria-pressed',String(r[5]))
 button.setAttribute('aria-label',r[1]+(r[5]?(tab>=2?' · Mehr Infos':' · Übernommen · Studio & Kontakt'):' · Übernehmen'))
 title.append(make('small',[r[2]||(clubs.has(r[0])?clubs.get(r[0]).sport:'Ort fehlt'),r[3]].filter(Boolean).join(' · ')))
 button.append(title)
 item.append(button)
 const info=r[5]?profile(r):null
 const details=tab>=2?make('details',''):info
 button.onclick=async()=>{
  if(r[5]){details.open=!details.open;return}
  if(await save(r,{p_wahl:true})){
   render()
   el('status').textContent=r[1]+' · In deinen Kontakten'
   loadContact(r)
  }
 }
 if(tab<2){if(info)item.append(info);return item}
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
 const task=(date,label,at='')=>{
  const line=make('p',[date&&date<day()?'Überfällig':date===day()?'Heute':'',label,swiss(date)+at].filter(Boolean).join(' · '))
  line.className=date&&date<day()?'task late':'task'
  item.append(line)
 }
 if(active(r)){
  if(d.datum||d.aktion)task(d.datum,d.aktion||'Termin',time(r))
  if(trialEnd(r))task(trialEnd(r),'Testphase endet')
  if(r[9]?.deadline)task(r[9].deadline,'Kündigungsfrist')
 }
 const last=r[9]?.log?.slice().reverse().find(e=>e.note)?.note||d.problem
 if(last)item.append(make('p',last.length>130?last.slice(0,127)+'…':last))
 item.append(make('small',[phaseLabel(r),demoState(r)].filter(Boolean).join(' · ')),phone)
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
 remove.hidden=!!r[9]?.log?.length||has||r[6].length>0
 remove.className='remove'
 remove.disabled=!salesReady
 remove.onclick=async()=>{
  if(!confirm(r[1]+' wieder für das Sales Team freigeben?'))return
  if(await save(r,{p_wahl:false}))render()
 }
 details.append(remove)
 const compose=make('button','Mail verfassen')
 compose.type='button'
 compose.className='compose'
 compose.onclick=()=>writeMail(r)
 item.append(info,compose,details)
 return item
}
// Slots offered to a customer. A booking made through the link changes the
// lead on the server, so it is fetched together with the state.
let demos={},demosLoaded=false
const demoState=r=>{
 const d=demos[r[0]]
 if(!d||d.zurueck||!active(r))return ''
 if(d.gewaehlt)return stage(r)==='booked'&&r[7]?.datum+'T'+r[7]?.zeit===d.gewaehlt?'✓ Vom Kunden gebucht':''
 const open=d.zeiten.filter(z=>utcStamp(...z.split('T'))>new Date()).length
 return open?open+(open===1?' Termin':' Termine')+' zur Wahl gestellt':'Terminvorschläge abgelaufen'
}
async function syncDemos(){
 if(!token||!salesReady||document.hidden||saving||busy||sending)return
 try{
  const result=await api({p_token:token},'studio_demo')
  if(!result?.ok||!result.demos||saving||busy||sending)return
  const news=[]
  let changed=false
  for(const [id,d] of Object.entries(result.demos)){
   const r=rows.find(row=>row[0]===id)
   if(!r)continue
   const old=demos[id]
   if(d.gewaehlt&&old?.gewaehlt!==d.gewaehlt){
    // Never replace a lead that is being edited. The next round picks it up.
    if(dialog.open&&current===r||el('mailbox').open&&mailLead===r)continue
    r[7]=d.daten;r[8]=d.revision;r[9]=d.sales
    if(demosLoaded){news.push(r[1]);selectedLane=laneOf(r)}
   }
   const next={zeiten:d.zeiten,gewaehlt:d.gewaehlt,zurueck:d.zurueck}
   if(JSON.stringify(old)!==JSON.stringify(next)){demos[id]=next;changed=true}
  }
  demosLoaded=true
  if(!changed)return
  if(tab>=2)render()
  if(news.length)el('status').textContent='✓ Demotermin gebucht: '+news.join(', ')
 }catch{} // The next round tries again.
}
document.addEventListener('visibilitychange',syncDemos)
setInterval(syncDemos,60000)
// Keep contact details in memory only for this session.
async function loadContact(r){
 try{
  r.contact=clubs.get(r[0])||await api({p_token:token,p_id:r[0]},'studio_profil')
  if(tab>=2&&tab!==5&&el('search').value.trim())render()
  else el('row-'+r[0])?.refreshContact?.()
 }catch{} // Full profile remains available on demand.
}
async function loadNetwork(){
 const pending=rows.filter(r=>r[5])
 async function worker(){while(pending.length)await loadContact(pending.shift())}
 await Promise.all([worker(),worker(),worker()])
}
const lanes=[
 ['Erstkontakt',['','contact'],'#637b99'],
 ['Interesse',['interest'],'#2675cd'],
 ['Demo',['booked','demo'],'#774ec2'],
 ['Offerte',['offer'],'#b4661a'],
 ['Testphase',['trial'],'#8a4b9e'],
 ['Entscheid',['decision'],'#13766a'],
 ['Gewonnen',['won'],'#14764b'],
 ['Verloren',['lost'],'#b93534'],
 ['Auf Hold',['later'],'#5e6f84']
]
const laneOf=r=>lanes.findIndex(([,keys])=>keys.includes(stage(r)))
let selectedLane=0,asList=true
el('lanePicker').onchange=()=>{
 selectedLane=Number(el('lanePicker').value)
 if(!clubArea()){render();return}
 const grid=el('list')
 const first=grid.children[0],target=grid.children[selectedLane]
 if(target)grid.scrollLeft=target.offsetLeft-first.offsetLeft
}
el('list').addEventListener('scroll',()=>{
 if(!clubArea()||!document.body.classList.contains('pipeline'))return
 const grid=el('list')
 const start=grid.getBoundingClientRect().left
 const i=Array.from(grid.children).findIndex(lane=>lane.getBoundingClientRect().right>start+grid.clientWidth/2)
 if(i>=0){selectedLane=i;el('lanePicker').value=i}
},{passive:true})
el('displayMode').onclick=()=>{asList=!asList;reset()}
function pipeline(found){
 const picker=el('lanePicker'),grid=el('list')
 const clubsBoard=clubArea()
 grid.replaceChildren()
 picker.replaceChildren()
 const deals=lanes.map(([,keys])=>found.filter(r=>keys.includes(stage(r))).sort((a,b)=>
  (due(a)||'9999').localeCompare(due(b)||'9999')))
 if(el('search').value.trim()&&!deals[selectedLane]?.length)selectedLane=Math.max(0,deals.findIndex(group=>group.length))
 for(const [index,[name,keys,tone]] of lanes.entries()){
  const leads=deals[index]
  picker.add(new Option(name+' · '+leads.length,index))
  const lane=make('section','')
  lane.className='lane'
  lane.style.setProperty('--tone',tone)
  lane.hidden=!clubsBoard&&index!==selectedLane
  const heading=make('h2',name)
  heading.append(make('span',String(leads.length)))
  lane.append(heading)
  const amount=leads.reduce((sum,r)=>sum+(r[9]?.monthly||0),0)
  if(!clubsBoard||amount)lane.append(make('small',money(amount)+' / Monat'))
  for(const r of leads){
   if(r.shared){lane.append(teamCard(r));continue}
   const b=make('button','')
   b.className='lead'
   b.id='row-'+r[0]
   const club=clubs.get(r[0])
   if(club)b.append(make('small',[club.sport,club.ligen[0]].filter(Boolean).join(' · ')))
   b.append(make('strong',r[1]),make('small',[r[2],phaseLabel(r)].filter(Boolean).join(' · ')))
   if(active(r))b.append(make('span',r[7]?.aktion||'Nächsten Schritt wählen'))
   if(demoState(r))b.append(make('small',demoState(r)))
   const line=make('span','')
   if(active(r)){
    const when=due(r)
    const stamp=make('time',!when?'Ohne Termin':when===day()?'Heute':(when<day()?'Überfällig · ':'')+swiss(when))
    stamp.textContent+=time(r)
    if(when&&when<=day())stamp.className=when===day()?'dueToday':'overdue'
    line.append(stamp)
    if(trialEnd(r)){
     const end=make('time','Test bis '+swiss(trialEnd(r)))
     if(trialEnd(r)<=day())end.className='overdue'
     line.append(end)
    }
   }
   if(r[9]?.monthly!=null)line.append(make('b',money(r[9].monthly)))
   b.append(line)
   b.disabled=!salesReady
   b.onclick=()=>edit(r)
   lane.append(b)
  }
  grid.append(lane)
 }
 picker.value=selectedLane
 if(clubsBoard)picker.onchange()
}
// Das Clubverzeichnis und eine Übernahme sind zwei verschiedene Dinge.
// Erst eine ausdrückliche Auswahl erzeugt eine Zeile in der persönlichen Pipeline.
let clubs=new Map(),sportFilter='',team=[]
const clubArea=()=>clubs.size>0&&el('salesArea').value==='clubs'
function contacts(){
 const own=rows.filter(r=>r[5]&&(!clubs.size||clubs.has(r[0])===clubArea()))
 if(!clubArea()||tab===3)return own
 return own.concat(team)
}
function updateArea(){
 const listTab=tabs[2]
 listTab.textContent=clubArea()?'Vereine':'Studios'
 listTab.onclick=()=>go(clubArea()?5:1)
 el('salesArea').value='clubs'
 el('salesArea').hidden=false
 el('app').classList.add('clubSales')
 listTab.parentElement.prepend(tabs[1],listTab,tabs[0])
 tabs[1].textContent='Home'
}
el('salesArea').onchange=()=>go(tab===5||tab<2?(clubArea()?5:1):tab)
el('addClub').onclick=()=>{
 el('clubCheck').value=''
 go(5)
 el('search').focus({preventScroll:true})
}
function loadClubs(response){
 clubs=new Map(Object.entries(response?.vereine||{}))
 team=(response.team||[]).map(k=>{
  const r=['team-'+k.id,k.name,k.ort,'',false,false,[],{aktion:k.aktion},null,{phase:k.phase}]
  r.shared=k
  if(k.verein&&clubs.has(k.verein))clubs.get(k.verein).teamLead=k
  return r
 })
 if(team.some(r=>stage(r)==='waiting')){
  lanes.splice(4,0,['Antwort ausstehend',['waiting'],'#916314'])
  el('stageFilter').add(new Option('Antwort ausstehend','waiting'))
  document.body.classList.add('withTeam')
 }
 if(clubs.size)updateArea()
 const leagues=[...new Set([...clubs.values()].flatMap(c=>c.ligen))].sort((a,b)=>a.localeCompare(b,'de-CH',{numeric:true}))
 el('competition').replaceChildren(new Option('Alle Ligen',''))
 for(const league of leagues)el('competition').add(new Option(league,league))
}
function phaseLabel(r){
 if(r.shared&&stage(r)==='contact')return 'Erstgespräch'
 if(r.shared&&stage(r)==='booked')return 'Präsentation geplant'
 if(r.shared&&stage(r)==='waiting')return 'Antwort ausstehend'
 return clubs.has(r[0])&&!stage(r)?'Kontaktverlauf prüfen':phases[stage(r)]
}
function clubLabel(r){
 const c=clubs.get(r[0])
 if(stage(r))return phases[stage(r)]
 if(c.bestandskontakt)return 'Bestehender Kontakt'
 return r[5]?'In Kontakten · Stand prüfen':'Kontaktverlauf prüfen'
}
function clubFile(r){
 const c=clubs.get(r[0])
 const box=make('details','')
 box.className='clubFile'
 const summary=make('summary','Vereinsprofil · '+c.personen.length+' Funktionen')
 box.append(summary)
 const panel=make('div','')
 function link(label,u){
  if(typeof u!=='string'||!/^https?:\/\//i.test(u))return
  const a=make('a',label)
  a.target='_blank';a.rel='noopener noreferrer'
  a.href=u
  return a
 }
 const links=make('div','')
 links.className='clubLinks'
 function addLink(label,u){
  const a=link(label,u)
  if(a)links.append(a)
 }
 panel.append(make('p',c.ligen.join(' · ')))
 if(c.bestandskontakt&&tab!==5)panel.append(make('p',c.bestandskontakt))

 if(c.teams.length>1){
  const teams=make('details','')
  teams.append(make('summary','Teams und Abteilungen'),make('p',c.teams.join(' · ')))
  panel.append(teams)
 }
 if(c.adresse)panel.append(make('p','Geschäftsstelle · '+c.adresse))
 if(c.halle||c.spielort)panel.append(make('p','Spielort · '+[c.halle,c.spielort].filter(Boolean).join(' · ')))
 if(c.telefon){
  const phone=make('a',c.telefon)
  phone.href='tel:'+c.telefon.replace(/[^+0-9]/g,'')
  links.append(phone)
 }
 if(c.mail)panel.append(make('p',c.mail))
 if(!c.mail&&!c.telefon)panel.append(make('p','Direkter Kontakt offen. Bitte über die Vereinsseite prüfen.'))
 if(c.sprache)panel.append(make('p','Sprache am Standort · '+c.sprache))
 addLink('Vereinsseite',c.website)
 addLink('Team und Staff',c.staffSeite)
 addLink('Quelle Mail',c.mail_quelle)
 addLink('Quelle Telefon',c.telefonQuelle)
 panel.append(links)
 const people=c.personen
 if(!people.length)panel.append(make('p','Trainerteam noch offen. Beim Verein nach der sportlichen Leitung fragen.'))
 for(const p of people){
  const row=make('div','')
  row.className='clubRole'
  row.append(make('strong',p.name),make('small',p.funktion+' · '+p.team))
  const ref=link('Quelle',p.quelle)
  if(ref)row.append(ref)
  panel.append(row)
 }
 const refs=make('details','')
 refs.append(make('summary','Quellen · Stand '+swiss(c.stand)))
 for(const [i,u]of c.quellen.entries()){
  const a=link('Quelle '+(i+1),u)
  if(a)a.textContent=(i+1)+' · '+a.hostname.replace(/^www\./,'')
  if(a)refs.append(a)
 }
 panel.append(refs)
 box.append(panel)
 return box
}
function clubCard(r){
 const c=clubs.get(r[0]),item=make('article','')
 item.className='clubRecord'
 item.id='row-'+r[0]
 item.append(make('small',[c.sport,c.ligen[0],r[2],r[3],c.land==='CH'?'':c.land].filter(Boolean).join(' · ')),make('h2',r[1]))
 const status=make('span',clubLabel(r))
 status.className=c.bestandskontakt?'existingClub':'reviewClub'
 item.append(status)
 if(r[5]&&active(r)){
  const next=make('p',[r[7]?.aktion||'Nächsten Schritt wählen',due(r)?swiss(due(r))+time(r):'Ohne Termin',trialEnd(r)&&'Testphase bis '+swiss(trialEnd(r))].filter(Boolean).join(' · '))
  if(filters.due[1](r,day()))next.className='clubDue'
  item.append(next)
 }
 if(c.teamLead)item.append(make('p',c.teamLead.produkt+' · '+c.teamLead.stand))
 else if(c.bestandskontakt)item.append(make('p',c.bestandskontakt))
 for(const job of ['Head Coach','Athletik','Sportleitung','Geschäftsleitung']){
  const persons=c.personen.filter(p=>p.rolle===job)
  if(!persons.length)continue
  const line=make('p',persons[0].name+(persons.length>1?' +'+(persons.length-1):''))
  line.prepend(make('strong',job+' · '))
  line.title=persons[0].team
  item.append(line)
 }
 if(c.hinweis)item.append(make('p',c.hinweis))
 item.append(clubFile(r))
 const action=make('button',r[5]?'Verlauf und nächste Aufgabe':'In meine Kontakte übernehmen')
 action.type='button'
 if(c.teamLead&&!r[5]){
  const shared=team.find(row=>row.shared===c.teamLead)
  action.textContent='Details anzeigen · '+c.teamLead.leitung
  action.setAttribute('aria-haspopup','dialog')
  action.onclick=()=>openTeamLead(shared)
  item.append(action)
  return item
 }
 action.disabled=!salesReady
 action.onclick=async()=>{
  if(r[5]){edit(r);return}
  if(!await save(r,{p_wahl:true}))return
  r.contact=c
  render()
  el('status').textContent=r[1]+' · In deinen Kontakten'
 }
 item.append(action)
 if(r[5]){
  const compose=make('button','Mail verfassen')
  compose.type='button'
  compose.onclick=()=>writeMail(r)
  item.append(compose)
 }
 return item
}
function clubResults(q){
 const sport=sportFilter,league=el('competition').value
 const wanted=el('roleFilter').value,group=el('clubCheck').value
 const result=rows.filter(r=>{
  const c=clubs.get(r[0])
  if(!c||sport&&c.sport!==sport||league&&!c.ligen.includes(league))return false
  if(group==='history'&&!c.bestandskontakt)return false
  if(group==='check'&&(c.bestandskontakt||stage(r)||r[9]?.log?.some(e=>e.note||e.phase)))return false
  if(group==='own'&&!r[5])return false
  if(group==='due'&&(!r[5]||!filters.due[1](r,day())))return false
  if(group==='missing'&&(!r[5]||!filters.missing[1](r)))return false
  if(group==='priority'&&c.prioritaet>1)return false
  if(group==='foreign'?c.land==='CH':c.land!=='CH')return false
  if(wanted==='mail'&&!c.mail)return false
  if(wanted&&wanted!=='mail'&&!c.personen.some(p=>p.rolle===wanted))return false
  if(!q)return true
  const search=fold([r[1],r[2],r[3],c.sport,c.mail,c.telefon,c.halle,...c.ligen,...c.teams,
   ...c.personen.flatMap(p=>[p.name,p.rolle,p.funktion,p.team])].join(' '))
  return q.split(/\s+/).every(word=>search.includes(word))
 })
 return result.sort((a,b)=>clubs.get(a[0]).prioritaet-clubs.get(b[0]).prioritaet||
 a[1].localeCompare(b[1],'de-CH'))
}
function renderClubs(q){
 const found=clubResults(q)
 const n=found.filter(r=>clubs.get(r[0]).sport==='Eishockey').length
 el('heading').textContent='Vereinsliste'
 for(const b of el('clubSport').children)b.setAttribute('aria-pressed',String(b.value===sportFilter))
 el('search').placeholder='Verein, Ort, Liga oder Person suchen'
 el('search').setAttribute('aria-label',el('search').placeholder)
 el('info').textContent=found.length+(found.length===1?' Verein':' Vereine')
 if(!sportFilter)el('info').append(' · '+n+' Eishockey · '+(found.length-n)+' Fussball')
 el('clubFilters').querySelector('summary').textContent=[el('competition').value,el('roleFilter').value&&el('roleFilter').selectedOptions[0].textContent].filter(Boolean).join(' · ')||'Liga und Funktion filtern'
 if(!found.length){
  const clear=make('button','Alle Schweizer Vereine anzeigen')
  clear.type='button'
  clear.onclick=()=>{
   for(const name of ['clubCheck','competition','roleFilter'])el(name).value=''
   el('search').value=''
   chooseSport('')
  }
  el('info').append(make('br',''),clear)
 }
 el('list').replaceChildren(...found.slice(0,limit).map(clubCard))
 el('more').hidden=found.length<=limit
 count()
}
for(const b of el('clubSport').children)b.onclick=()=>chooseSport(b.value)
function chooseSport(sport){
 sportFilter=sport
 const relevant=new Set([...clubs.values()].filter(c=>!sport||c.sport===sport).flatMap(c=>c.ligen))
 for(const opt of el('competition').options)opt.hidden=!!opt.value&&!relevant.has(opt.value)
 el('competition').value=''
 reset()
}
for(const id of ['competition','roleFilter','clubCheck'])el(id).onchange=reset

function render(){
 const q=fold(el('search').value.trim())
 const network=contacts()
 const mine=tab>=2
 const today=tab===3&&!q
 el('contract').hidden=isSeverin||tab!==4
 el('work').hidden=tab!==4||!salesReady
 el('regions').hidden=mine
 el('heading').textContent=['Studios','Studios','Meine Kontakte',isSeverin?'Hoi Severin':'Hoi Christian','Übersicht'][tab]
 el('clubTools').hidden=tab!==5
 el('addClub').hidden=tab!==2||!clubArea()
 document.body.classList.toggle('clubBoard',tab===2&&clubArea())
 el('search').closest('aside')?.classList.toggle('clubHead',tab===5)
 if(clubs.size){
  const suffix=clubArea()?(team.length&&tab===2?'Vereine & Enterprise':'Vereine'):'Studios'
  if(tab>=2&&tab<=4)el('heading').textContent=['Pipeline','Heute','Übersicht'][tab-2]+' · '+suffix
  const todayISO=day()
  for(const opt of el('salesArea').options){
   const n=rows.filter(r=>r[5]&&clubs.has(r[0])===(opt.value==='clubs')&&filters.due[1](r,todayISO)).length
   opt.textContent=(opt.value==='clubs'?'Vereine':'Studios')+(n?' · '+n+' fällig':'')
  }
 }
 tabs.forEach((b,i)=>b.setAttribute('aria-current',String(i===[2,2,1,0,3,2][tab])))
 if(tab===5){
  document.body.classList.remove('pipeline')
  el('pipelineTools').hidden=true
  renderClubs(q)
  return
 }
 let found=mine?board(network):rows.filter(r=>!clubs.has(r[0])&&(q||tab===1||region(r)))
 const upcoming=today?found.filter(r=>active(r)&&firstDate(r)>day()).sort((a,b)=>firstDate(a).localeCompare(firstDate(b))).slice(0,3):[]
 if(today)found=found.filter(r=>filters.due[1](r,day()))
 if(q)found=found.filter(r=>{
  const fields=[r[1],r[2],r[3]]
  if(mine&&clubs.has(r[0]))fields.push(...clubs.get(r[0]).personen.map(p=>p.name))
  if(r.shared)fields.push(r.shared.produkt,r.shared.leitung,r.shared.stand,r.shared.zeitraum)
  if(mine)fields.push(r[7]?.entscheid,r[7]?.aktion,r.contact?.person,r.contact?.telefon)
  const text=fold(fields.join(' '))
  return q.split(/\s+/).every(word=>text.includes(word))
 })
 Array.from(el('regions').children).forEach((b,i)=>b.setAttribute('aria-current',String(i===(q?1:tab))))
 el('search').placeholder=mine?'Name, Studio oder Ort suchen':'Studio oder Ort suchen'
 if(clubArea())el('search').placeholder='Verein, Firma, Person oder Ort suchen'
 el('search').setAttribute('aria-label',el('search').placeholder)
 el('info').textContent=today?(found.length?'Heute und überfällig · '+found.length:'Heute ist nichts mehr fällig.'):(found.length?'Treffer · '+found.length:'Keine Treffer')
 const kanban=tab===2&&!asList&&salesReady&&(network.length>0||clubArea())
 el('pipelineTools').hidden=tab!==2||!salesReady||!network.length&&!clubArea()
 el('displayMode').textContent=kanban?'Liste anzeigen':'Pipeline anzeigen'
 el('lanePicker').hidden=!kanban
 document.body.classList.toggle('pipeline',kanban)
 if(kanban){
  if(!clubs.size)el('heading').textContent='Sales Pipeline'
  if(clubArea()){
   const late=found.filter(r=>active(r)&&firstDate(r)&&firstDate(r)<day()).length
   el('info').textContent=found.length+(found.length===1?' Lead':' Leads')+(late?' · '+late+' überfällig':'')
   if(!network.length)el('info').textContent='Wähle einen Verein für deine erste Karte.'
  }
  pipeline(found)
  el('more').hidden=true
  count()
  return
 }
 if((today||tab===2)&&!network.length&&clubArea()&&!q){
  el('info').textContent='Noch keine Vereine in deiner Pipeline.'
  const choose=make('button','Verein auswählen')
  choose.onclick=()=>go(5)
  el('info').append(make('br',''),choose)
 }else if(today&&!found.length){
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
// Der Server entscheidet bei der Übernahme. Freie Einträge werden beim
// erneuten Öffnen der Studioliste und nach Rückkehr in den Tab abgeglichen.
let refreshNumber=0
async function syncStudios(){
 if(!token||tab>1||saving||document.hidden||dialog.open||el('mailbox').open)return
 const version=++refreshNumber
 try{
  const fresh=await api({p_token:token})
  if(version!==refreshNumber||tab>1||saving||el('mailbox').open)return
  if(!fresh?.token){forgetAndReload();return}
  if(!Array.isArray(fresh.liste))return
  const own=new Map(rows.filter(r=>r[5]).map(r=>[r[0],r]))
  const previous=new Map(rows.map(r=>[r[0],r]))
  if(fresh.liste.length===rows.length&&fresh.liste.every(r=>{
   const old=previous.get(r[0])
   return old&&r[5]===old[5]&&r[8]===old[8]&&r[1]===old[1]&&r[2]===old[2]&&r[3]===old[3]
  }))return
  const sales=await api({p_token:token},'studio_sales')
  if(!sales?.ok||version!==refreshNumber||tab>1||saving||el('mailbox').open)return
  rows=fresh.liste.map(r=>{
   if(r[5]){r[9]=sales.sales[r[0]];r.contact=own.get(r[0])?.contact}
   return r
  }).sort((a,b)=>(a[2]||'ZZZ').localeCompare(b[2]||'ZZZ','de')||a[1].localeCompare(b[1],'de'))
  render()
  for(const row of rows)if(row[5]&&!own.has(row[0]))loadContact(row)
 }catch{el('error').textContent='Studioliste konnte nicht aktualisiert werden.'}
}
document.addEventListener('visibilitychange',syncStudios)
setInterval(syncStudios,60000)
function go(i){
 if(i<=1)queueMicrotask(syncStudios)
 if(i===2){
  if(clubArea())asList=false
  const network=contacts()
  if(!network.some(r=>laneOf(r)===selectedLane))selectedLane=network.length?laneOf(network[0]):0
 }
 tab=i;filter='all';el('stageFilter').value='*';el('search').value='';reset()
}
tabs.forEach((b,i)=>b.onclick=()=>go([3,2,1,4][i]))
Array.from(el('regions').children).forEach((b,i)=>b.onclick=()=>go(i))
el('search').oninput=reset
el('more').onclick=()=>{limit+=60;render()}
// Die bestehende Sitzung gilt nur in diesem Tab. Die Ablaufzeit prüft der Server.
const accessKey='prometheus.sales.session'
function remember(session){
 try{
  if(session)sessionStorage.setItem(accessKey,JSON.stringify(session))
  else sessionStorage.removeItem(accessKey)
 }catch{} // Bei gesperrtem Browserspeicher funktioniert die manuelle Anmeldung weiter.
}
function forgetAndReload(){
 remember(null)
 location.reload()
}
el('logout').onclick=async()=>{
 remember(null)
 try{await api({p_token:token,p_ende:true})}finally{location.reload()}
}
el('eye').onclick=()=>{
 const show=el('pw').type==='password'
 el('pw').type=show?'text':'password'
 el('eye').setAttribute('aria-pressed',String(show))
 el('eye').setAttribute('aria-label',show?'Passwort ausblenden':'Passwort anzeigen')
}
el('login').onsubmit=e=>{
 e.preventDefault()
 return signIn()
}
async function signIn(ticket){
 const button=el('login').querySelector('button[type=submit]')
 button.disabled=true;el('loginerror').textContent='Liste wird geladen …'
 try{
  isSeverin=el('account').value==='severin'
  asList=!isSeverin
  el('account').disabled=true
  const result=ticket?await api({p_token:ticket}):await api({p_pass:el('pw').value},isSeverin?'studio_severin':'studio_web')
  if(ticket&&(!result?.token||result.token!==ticket)){
   remember(null)
   el('loginerror').textContent='Sitzung abgelaufen. Bitte erneut anmelden.'
   return
  }
  if(!result?.token){el('loginerror').textContent=result?.pause?'Zu viele Versuche. Bitte in zehn Minuten erneut versuchen.':'Bitte Passwort prüfen.';return}
  const sales=await api({p_token:result.token},'studio_sales').catch(()=>null)
  salesReady=!!sales?.ok
  if(salesReady){
   for(const r of result.liste||[])if(r[5])r[9]=sales.sales[r[0]]
  }else{
   el('error').textContent='Vertrieb nicht verfügbar. Liste nur zum Lesen. Bitte später neu anmelden.'
  }
  if(isSeverin){
   const directory=await api({p_token:result.token},'studio_vereine').catch(()=>null)
   if(ticket&&!directory?.ok){
    el('loginerror').textContent='Vereine konnten nicht geladen werden. Bitte erneut anmelden.'
    return
   }
   if(directory?.ok)loadClubs(directory)
   else el('error').textContent='Vereinsprofile momentan nicht verfügbar. Bitte später nochmals anmelden.'
  }
  tab=isSeverin&&clubs.size?2:isSeverin?1:(result.liste||[]).some(r=>r[5])?3:1
  clearInterval(rotate);el('photos').hidden=true;token=result.token;rows=(result.liste||[]).sort((a,b)=>(a[2]||'ZZZ').localeCompare(b[2]||'ZZZ','de')||a[1].localeCompare(b[1],'de'))
  const account=el('account').value
  const page=new URL(location.href)
  if(page.searchParams.has('konto')&&page.searchParams.get('konto')!==account){
   page.searchParams.set('konto',account)
   history.replaceState(history.state,'',page)
  }
  remember({account,token})
  el('pw').value='';el('login').hidden=true;el('logout').hidden=false;el('app').hidden=false
  if(tab===2)go(2)
  else render()
  loadNetwork()
  syncDemos()
 }catch{el('loginerror').textContent='Verbindung fehlgeschlagen. Bitte erneut versuchen.'}
 finally{button.disabled=false;el('account').disabled=false}
}

async function resumeSession(){
 let previous
 try{previous=JSON.parse(sessionStorage.getItem(accessKey))}catch{return}
 if(!previous||typeof previous.token!=='string'||!previous.token)return
 if(!Array.from(el('account').options).some(o=>o.value===previous.account))return
 const requested=new URLSearchParams(location.search).get('konto')
 if(requested&&requested!==previous.account)return
 el('account').value=previous.account
 return signIn(previous.token)
}

const phases={'':'Persönlich bekannt',contact:'Kontaktiert',interest:'Interesse bestätigt',booked:'Demo vereinbart',demo:'Demo durchgeführt',offer:'Offerte erstellt',trial:'Testphase läuft',decision:'Entscheid ausstehend',won:'Gewonnen',lost:'Verloren',later:'Später kontaktieren'}
const zurich=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich'})
const day=()=>zurich.format(new Date())
const swiss=date=>date?.split('-').reverse().join('.')||''
const money=n=>'CHF '+n.toLocaleString('de-CH')
const stage=r=>r[9]?.phase??(r[6].includes('kontakt')?'contact':'')
const active=r=>!['won','lost'].includes(stage(r))
const due=r=>r[7]?.datum||''
const urgent=r=>Number(r[7]?.offen)>=8 && Number(r[7]?.druck)>=8
// The end of a free trial counts like a due task, so it cannot pass unnoticed.
const trialEnd=r=>stage(r)==='trial'?r[7]?.testende||'':''
const time=r=>due(r)&&r[7]?.zeit?', '+r[7].zeit+' Uhr':''
const firstDate=r=>[due(r),r[9]?.deadline,trialEnd(r)].filter(Boolean).sort()[0]||''
let filter='all'
const filters={
 all:['Alle',()=>true],
 due:['Heute & überfällig',(r,t)=>active(r)&&firstDate(r)&&firstDate(r)<=t],
 hot:['Hoher Druck & Interesse',r=>active(r)&&urgent(r)],
 missing:['Ohne Termin',r=>active(r)&&!due(r)],
 deadline:['Kündigung in 90 Tagen',(r,t)=>active(r)&&r[9]?.deadline&&r[9].deadline>=t&&Date.parse(r[9].deadline)-Date.parse(t)<=90*86400000],
 trials:['Testphase läuft',r=>stage(r)==='trial'],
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
 if(network.some(r=>stage(r)==='waiting'))report.append(make('small','Antwort ausstehend · '+network.filter(r=>stage(r)==='waiting').length))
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
 el('phase').options[0].textContent=clubs.has(r[0])?'Kontaktverlauf prüfen':phases['']
 el('phase').value=stage(r)
 el('deadline').value=s.deadline||''
 el('monthly').value=s.monthly??''
 el('log').parentElement.open=false
 showLog(log)
}
function showLog(log){
 el('historyTitle').textContent='Verlauf · '+log.length
 el('log').replaceChildren(...log.slice().reverse().map(e=>{
  const d=e.data||{}
  return make('p',[e.at?new Date(e.at).toLocaleString('de-CH',{timeZone:'Europe/Zurich'}):'Bisheriger Stand',phases[e.phase],e.note,d.problem,d.software,d.preis&&'Bisher CHF '+d.preis+' / '+d.periode,d.offen&&'Wechsel '+d.offen+'/10',d.druck&&'Druck '+d.druck+'/10',d.entscheid,d.frist,d.aktion,swiss(d.datum)+(d.datum&&d.zeit?', '+d.zeit+' Uhr':''),e.phase==='trial'&&d.testende&&'Testphase bis '+swiss(d.testende),e.deadline&&'Kündigung '+swiss(e.deadline),e.monthly!=null&&money(e.monthly)+' / Monat'].filter(Boolean).join('\n'))
 }))
}

function addDays(n){
 const d=new Date(day()+'T00:00:00Z')
 d.setUTCDate(d.getUTCDate()+n)
 return d.toISOString().slice(0,10)
}
function installCalendar(){
 const date=notes.elements.datum,trigger=el('dateButton'),modal=el('calendar')
 const parse=iso=>new Date(iso+'T00:00:00Z')
 const iso=d=>d.toISOString().slice(0,10)
 const long=new Intl.DateTimeFormat('de-CH',{timeZone:'UTC',weekday:'long',year:'numeric',month:'long',day:'numeric'})
 const month=new Intl.DateTimeFormat('de-CH',{timeZone:'UTC',year:'numeric',month:'long'})
 let cursor
 function refresh(){
  trigger.textContent=date.value?long.format(parse(date.value)):'Datum wählen'
  el('dateError').textContent=''
  if(!date.value)notes.elements.zeit.value=''
  refreshInvite()
  trigger.removeAttribute('aria-invalid')
 }
 function choose(value){
  date.value=value
  date.dispatchEvent(new Event('change',{bubbles:true}))
  modal.close()
  trigger.focus()
 }
 function paint(){
  const year=cursor.getUTCFullYear(),m=cursor.getUTCMonth()
  const offset=(new Date(Date.UTC(year,m,1)).getUTCDay()+6)%7
  const n=new Date(Date.UTC(year,m+1,0)).getUTCDate()
  el('monthName').textContent=month.format(cursor)
  const grid=el('days')
  grid.replaceChildren()
  for(let i=1;i<=n;i++){
   const value=iso(new Date(Date.UTC(year,m,i)))
   const b=document.createElement('button')
   b.type='button'
   b.textContent=i
   b.dataset.iso=value
   if(i===1)b.style.gridColumnStart=offset+1
   b.setAttribute('aria-label',long.format(parse(value)))
   b.setAttribute('aria-pressed',String(date.value===value))
   if(value===day())b.setAttribute('aria-current','date')
   b.tabIndex=i===cursor.getUTCDate()?0:-1
   b.onclick=()=>choose(value)
   grid.append(b)
  }
 }
 function moveMonth(n){
  const wanted=cursor.getUTCDate()
  cursor.setUTCMonth(cursor.getUTCMonth()+n,1)
  const last=new Date(Date.UTC(cursor.getUTCFullYear(),cursor.getUTCMonth()+1,0))
  cursor.setUTCDate(Math.min(wanted,last.getUTCDate()))
  paint()
 }
 el('days').onkeydown=e=>{
  const col=(cursor.getUTCDay()+6)%7
  const steps={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-col,End:6-col}
  if(Object.hasOwn(steps,e.key)){
   cursor.setUTCDate(cursor.getUTCDate()+steps[e.key])
   paint()
  }else if(e.key==='PageUp'||e.key==='PageDown'){
   moveMonth(e.key==='PageUp'?-1:1)
  }else return
  e.preventDefault()
  el('days').querySelector('[tabindex="0"]').focus()
 }
 el('previousMonth').onclick=()=>moveMonth(-1)
 el('followingMonth').onclick=()=>moveMonth(1)
 el('calendarBack').onclick=()=>modal.close()
 for(const [id,n] of [['sameDay',0],['tomorrow',1],['nextWeek',7]]){
  el(id).onclick=()=>choose(addDays(n))
 }
 el('clearDate').onclick=()=>choose('')
 date.onchange=refresh
 trigger.onclick=()=>{
  cursor=parse(date.value||day())
  el('clearDate').hidden=date.required||!date.value
  el('calendarTitle').textContent=el('dateText').textContent
  paint()
  modal.showModal()
  el('days').querySelector('[tabindex="0"]').focus()
 }
 return refresh
}
const refreshDate=installCalendar()

const suggestions={
 '':['Erstgespräch vereinbaren','Erstkontakt aufnehmen','Inhaberin oder Inhaber anrufen'],
 contact:['Nach drei Schwachstellen fragen','Zurückrufen','Entscheider erfragen'],
 interest:['Demo vereinbaren','Demo mit Daniele planen','Wechseltermin klären'],
 booked:['Demo durchführen','Termin bestätigen','Demo vorbereiten'],
 demo:['Offerte erstellen','Offene Fragen klären','Feedback zur Demo einholen'],
 offer:['Offerte nachfassen','Rückfragen zur Offerte klären','Offerte besprechen'],
 trial:['Entscheid vor Ablauf abholen','Zwischenstand einholen','Fragen aus der Testphase klären'],
 decision:['Entscheid abholen','Starttermin klären','Rückruf vereinbaren'],
 won:['Einführung planen','Starttermin bestätigen'],lost:[],
 later:['Erneut anrufen','Wechseltermin klären','Interesse nochmals prüfen']
}
const nextStep=el('nextStep'),action=notes.elements.aktion
function refreshSteps(){
 const phase=el('phase').value
 const firstClubStep=current&&clubs.has(current[0])&&!phase
 const list=firstClubStep?['Kontaktverlauf prüfen','Sportleitung anrufen','Trainerteam kontaktieren']:suggestions[phase]||[]
 const saved=action.value
 nextStep.replaceChildren(new Option('Schritt wählen',''))
 for(const label of list)nextStep.add(new Option(label,label))
 if(saved&&!list.includes(saved))nextStep.add(new Option(saved,saved))
 nextStep.add(new Option('Eigene Aufgabe …','__custom__'))
 nextStep.value=saved
 action.parentElement.hidden=true
 el('dateText').textContent=phase==='later'?'Wiedervorlage am':phase==='booked'?'Demo am':'Termin'
 el('timeText').textContent=phase==='booked'?'Uhrzeit der Demo':'Uhrzeit (optional)'
 el('trialEnd').hidden=phase!=='trial'
 refreshInvite()
 refreshDate()
}
nextStep.onchange=()=>{
 const own=nextStep.value==='__custom__'
 action.parentElement.hidden=!own
 action.value=own?'':nextStep.value
 if(own)action.focus()
}
el('phase').addEventListener('change',()=>{
 const own=!action.parentElement.hidden
 // The demo time belongs to the demo, not to the step after it.
 if(current&&stage(current)==='booked'&&el('phase').value!=='booked'&&notes.elements.zeit.value===current[7]?.zeit)notes.elements.zeit.value=''
 refreshSteps()
 if(own){action.parentElement.hidden=false;nextStep.value='__custom__'}
 // A booked demo has one obvious next step.
 if(el('phase').value==='booked'&&!own&&!action.value){action.value='Demo durchführen';refreshSteps()}
})
// Choosing the end of a trial plans the closing talk one week earlier.
notes.elements.testende.onchange=()=>{
 const end=notes.elements.testende.value
 if(!end||action.value||notes.elements.datum.value||!action.parentElement.hidden)return
 const d=new Date(end+'T00:00:00Z')
 d.setUTCDate(d.getUTCDate()-7)
 while([0,6].includes(d.getUTCDay()))d.setUTCDate(d.getUTCDate()-1)
 const wanted=d.toISOString().slice(0,10)
 action.value='Entscheid vor Ablauf abholen'
 notes.elements.datum.value=wanted>day()?wanted:day()
 refreshSteps()
}
// Calendar file for the demo. Times are Swiss local time and stored as UTC.
function utcStamp(date,at){
 const guess=new Date(date+'T'+at+':00Z')
 const shown=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich',dateStyle:'short',timeStyle:'medium'}).format(guess)
 return new Date(2*guess-Date.parse(shown.replace(' ','T')+'Z'))
}
const demoMinutes=15
function invite(){
 const start=utcStamp(notes.elements.datum.value,notes.elements.zeit.value)
 const stamp=d=>d.toISOString().replace(/[-:]|\.\d+/g,'')
 const text=s=>s.replace(/[\\;,]/g,'\\$&').replace(/\r?\n/g,'\\n')
 // Lines may hold 75 bytes, umlauts count twice.
 const fold=line=>{
  let out='',size=0
  for(const c of line){
   const n=new TextEncoder().encode(c).length
   if(size+n>74){out+='\r\n ';size=1}
   out+=c;size+=n
  }
  return out
 }
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Peakforce GmbH//Prometheus Sales//DE','BEGIN:VEVENT',
  'UID:demo-'+current[0]+'@prometheus.coach','SEQUENCE:'+Math.floor(Date.now()/60000)%1e9,'DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(start),
  'DTEND:'+stamp(new Date(+start+demoMinutes*60000)),'SUMMARY:'+text('Demo Prometheus (Videocall) · '+current[1]),
  'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Demo','TRIGGER:-PT15M','END:VALARM','END:VEVENT','END:VCALENDAR',''].map(fold).join('\r\n')
}
function refreshInvite(){
 el('demoInvite').hidden=el('phase').value!=='booked'||!notes.elements.datum.value||!notes.elements.zeit.value
}
notes.elements.zeit.oninput=refreshInvite
el('demoInvite').onclick=()=>{
 const link=make('a','')
 link.download='Demo-Prometheus.ics'
 link.href=URL.createObjectURL(new Blob([invite()],{type:'text/calendar;charset=utf-8'}))
 document.body.append(link)
 link.click()
 link.remove()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
notes.addEventListener('invalid',e=>{
 if(el('extra').contains(e.target))el('extra').open=true
},true)

el('done').onclick=()=>{
 notes.elements.aktion.value=''
 notes.elements.datum.value=''
 refreshSteps()
 nextStep.focus()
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

const templates=[
 ["Erstkontakt", "Welche drei Dinge würdet ihr an eurer Studiosoftware ändern?", "Wenn du an die letzte Woche bei {Gym} denkst, welche drei Dinge haben dich oder dein Team an eurer Software am meisten gestört?\n\nVielleicht erfasst ihr Daten doppelt, braucht zu lange für Trainingspläne oder merkt zu spät, wenn ein Mitglied kaum noch trainiert.\n\nDrei Stichworte genügen. Ich melde mich mit einem konkreten Beispiel dazu, wo Prometheus euch helfen könnte."],
 ["Nach dem Telefonat", "Was kostet euch bei {Gym} am meisten Zeit?", "Danke für das Gespräch. Welcher Arbeitsschritt kostet euch im Moment am meisten Zeit? Mich interessiert vor allem, wie ihr euch heute dabei behelft.\n\nWenn du mir ein Beispiel aus eurem letzten Arbeitstag gibst, bereite ich genau diesen Ablauf für unsere Demo vor."],
 ["Demo vereinbaren", "Eure grösste Hürde in 15 Minuten anschauen", "Welches Problem würdet ihr bei {Gym} am liebsten zuerst lösen? Zum Beispiel, dass bei einem Trainerwechsel Informationen fehlen oder dass das Team Trainingspläne mehrfach anpassen muss.\n\nLass uns dafür 15 Minuten per Videocall nehmen. Du zeigst mir kurz, wo es hakt, und ich zeige dir, wie derselbe Ablauf mit Prometheus aussehen könnte. Wann passt es dir?"],
 ['Demo vorbereiten','Eure Demo mit Prometheus',
  'Ich freue mich auf unsere Demo{Termin}. Gibt es einen konkreten Ablauf bei {Gym}, den du gerne sehen möchtest? Dann bereite ich das passende Beispiel vor.\n\nDu kannst die Einladung gerne an dein Trainerteam weiterleiten.'],
 ["Nach der Demo", "Welche Frage ist bei euch noch offen?", "Danke für eure Zeit bei der Demo. Welcher Schritt würde euch bei {Gym} im Alltag noch Mühe machen?\n\nEin Beispiel genügt. Ich kläre für euch, was heute mit Prometheus möglich ist und wo es noch Grenzen gibt."],
 ['Offerte nachfassen','Zur Offerte für {Gym}',
  'Konntest du unsere Offerte schon mit deinem Team anschauen? Falls noch Fragen zum Leistungsumfang oder zum Starttermin offen sind, können wir sie gerne kurz telefonisch klären.\n\nWann erreiche ich dich am besten?'],
 ['Entscheid abholen','Wie geht es bei {Gym} weiter?',
  'Wie habt ihr euch zu Prometheus entschieden? Falls ihr noch etwas Zeit braucht, sag mir gerne, wann ich mich wieder melden darf.\n\nEine kurze Antwort genügt mir für die Planung.'],
 ['Willkommen','Willkommen bei Prometheus, {Gym}!',
  'Danke für euer Vertrauen. Als Nächstes planen wir gemeinsam den Start mit eurem Team.\n\nWer betreut bei euch die Einrichtung und wann passt euch ein erster Termin?'],
 ['Absage beantworten','Danke für deine Rückmeldung',
  'Danke für deine klare Rückmeldung. Für unsere weitere Arbeit würde mich interessieren, was für euch ausschlaggebend war. Wenn du magst, schreib mir dazu gerne einen Satz.\n\nIch wünsche euch und dem Team von {Gym} alles Gute.'],
 ['Wieder Kontakt aufnehmen','Ist Prometheus für {Gym} wieder ein Thema?',
  'Wir hatten das Thema Prometheus vor einiger Zeit zur Seite gelegt. Wie sieht es inzwischen bei euch aus?\n\nFalls der Zeitpunkt jetzt besser passt, können wir kurz besprechen, was ihr für den nächsten Schritt braucht.'],
 ['Testphase abschliessen','Eure Testphase mit Prometheus',
  'Eure Testphase bei {Gym} endet {Testende}. Was hat sich im Alltag bewährt und was fehlt euch noch für den Entscheid?\n\nLass uns den Start vorher kurz besprechen, damit ihr ohne Unterbruch weiterarbeiten könnt. Wann passt es dir?']
]
// Formal versions of every template, keyed by the template name.
const formal={
 'Erstkontakt':['Welche drei Dinge würden Sie an Ihrer Studiosoftware ändern?','Wenn Sie an die letzte Woche bei {Gym} denken, welche drei Dinge haben Sie oder Ihr Team an Ihrer Software am meisten gestört?\n\nVielleicht erfassen Sie Daten doppelt, brauchen zu lange für Trainingspläne oder merken zu spät, wenn ein Mitglied kaum noch trainiert.\n\nDrei Stichworte genügen. Ich melde mich mit einem konkreten Beispiel dazu, wo Prometheus Ihnen helfen könnte.'],
 'Nach dem Telefonat':['Was kostet Sie bei {Gym} am meisten Zeit?','Vielen Dank für das Gespräch. Welcher Arbeitsschritt kostet Sie im Moment am meisten Zeit? Mich interessiert vor allem, wie Sie sich heute dabei behelfen.\n\nWenn Sie mir ein Beispiel aus Ihrem letzten Arbeitstag geben, bereite ich genau diesen Ablauf für unsere Demo vor.'],
 'Demo vereinbaren':['Ihre grösste Hürde in 15 Minuten anschauen','Welches Problem würden Sie bei {Gym} am liebsten zuerst lösen? Zum Beispiel, dass bei einem Trainerwechsel Informationen fehlen oder dass das Team Trainingspläne mehrfach anpassen muss.\n\nGerne nehme ich mir dafür 15 Minuten Zeit, per Videocall. Sie zeigen mir kurz, wo es hakt, und ich zeige Ihnen, wie derselbe Ablauf mit Prometheus aussehen könnte. Wann passt es Ihnen?'],
 'Demo vorbereiten':['Ihre Demo mit Prometheus','Ich freue mich auf unsere Demo{Termin}. Gibt es einen konkreten Ablauf bei {Gym}, den Sie gerne sehen möchten? Dann bereite ich das passende Beispiel vor.\n\nSie können die Einladung gerne an Ihr Trainerteam weiterleiten.'],
 'Nach der Demo':['Welche Frage ist bei Ihnen noch offen?','Vielen Dank für Ihre Zeit bei der Demo. Welcher Schritt würde Ihnen bei {Gym} im Alltag noch Mühe machen?\n\nEin Beispiel genügt. Ich kläre für Sie, was heute mit Prometheus möglich ist und wo es noch Grenzen gibt.'],
 'Offerte nachfassen':['Zur Offerte für {Gym}','Konnten Sie unsere Offerte schon mit Ihrem Team anschauen? Falls noch Fragen zum Leistungsumfang oder zum Starttermin offen sind, können wir sie gerne kurz telefonisch klären.\n\nWann erreiche ich Sie am besten?'],
 'Entscheid abholen':['Wie geht es bei {Gym} weiter?','Wie haben Sie sich zu Prometheus entschieden? Falls Sie noch etwas Zeit brauchen, sagen Sie mir gerne, wann ich mich wieder melden darf.\n\nEine kurze Antwort genügt mir für die Planung.'],
 'Willkommen':['Willkommen bei Prometheus, {Gym}','Vielen Dank für Ihr Vertrauen. Als Nächstes planen wir gemeinsam den Start mit Ihrem Team.\n\nWer betreut bei Ihnen die Einrichtung und wann passt Ihnen ein erster Termin?'],
 'Absage beantworten':['Vielen Dank für Ihre Rückmeldung','Vielen Dank für Ihre klare Rückmeldung. Für unsere weitere Arbeit würde mich interessieren, was für Sie ausschlaggebend war. Wenn Sie mögen, schreiben Sie mir dazu gerne einen Satz.\n\nIch wünsche Ihnen und dem Team von {Gym} alles Gute.'],
 'Wieder Kontakt aufnehmen':['Ist Prometheus für {Gym} wieder ein Thema?','Wir hatten das Thema Prometheus vor einiger Zeit zur Seite gelegt. Wie sieht es inzwischen bei Ihnen aus?\n\nFalls der Zeitpunkt jetzt besser passt, können wir kurz besprechen, was Sie für den nächsten Schritt brauchen.'],
 'Testphase abschliessen':['Ihre Testphase mit Prometheus','Ihre Testphase bei {Gym} endet {Testende}. Was hat sich im Alltag bewährt und was fehlt Ihnen noch für den Entscheid?\n\nGerne bespreche ich den Start vorher kurz mit Ihnen, damit Sie ohne Unterbruch weiterarbeiten können. Wann passt es Ihnen?'],
 'Austausch':['Unser bisheriger Austausch mit {Gym}','Ich möchte an unseren Austausch zu Prometheus anknüpfen. Was hat sich seitdem bei Ihnen in der Trainingsplanung verändert?\n\nFalls Sie noch offene Punkte haben, nehme ich sie gerne mit Ihrem Staff auf.'],
 'Verein':['Wie stimmen Sie das Training bei {Gym} ab?','Wie entscheiden Sie nach einem Spiel, wer am nächsten Tag voll trainiert und wer weniger Belastung braucht?\n\nWo verlieren Sie beim Austausch zwischen Head Coach, Athletik und Betreuung aktuell am meisten Zeit?\n\nWenn Sie mir einen konkreten Ablauf nennen, zeige ich Ihnen gerne in 15 Minuten per Videocall, wie Sie ihn mit Prometheus gemeinsam planen könnten.']
}
// Sender block. Company data as in the commercial register. The personal phone
// number stays on the device and never becomes part of this public file.
const phoneKey='prometheus.sales.phone.'
function signature(){
 const [name,role]=isSeverin?['Severin Blindenbacher','Leitung Prometheus Teams']:['Christian Billinger','Geschäftsentwicklung und Sales']
 return [name,role,'Peakforce GmbH','Niederfelbenweg 4, 8702 Zollikon',el('mailPhone').value.trim(),'prometheus.coach'].filter(Boolean).join('\n')
}
function storedPhone(){
 try{return localStorage.getItem(phoneKey+el('account').value)||''}catch{return ''}
}
templates.forEach(([label],i)=>el('mailChoice').add(new Option(label,i)))
// Der persönliche Empfänger bleibt für den aktuellen Entwurf im Speicher.
const recipients=new WeakMap()
let mailVersion=0
async function prepareAddress(r){
 const version=++mailVersion
 const to=el('mailTo'),source=el('mailSource'),reset=el('restoreMail')
 let edited=recipients.has(r)
 to.value=recipients.get(r)??''
 to.oninput=()=>{edited=true;recipients.set(r,to.value)}
 reset.hidden=true
 source.textContent='Kontakt wird geladen …'
 el('copyInfo').textContent=''
 try{
  const profile=clubs.get(r[0])||r.contact||await api({p_token:token,p_id:r[0]},'studio_profil')
  if(version!==mailVersion)return
  if(!profile){source.textContent='Kontakt nicht verfügbar. Bitte erneut anmelden.';return}
  r.contact=profile
  const address=String(profile.mail||'').trim()
  const valid=/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(address)
  if(valid){
   if(!edited&&!to.value)to.value=address
   reset.onclick=()=>{to.value=address;to.dispatchEvent(new Event('input'))}
   const track=to.oninput
   function updateReset(){reset.hidden=to.value.trim()===address}
   to.oninput=()=>{track();updateReset()}
   updateReset()
  }
  source.replaceChildren(document.createTextNode(valid?(clubs.has(r[0])?'Vereinsadresse · ':'Studioadresse · '):'Adresse ergänzen · '))
  try{
   const url=new URL(profile.mail_quelle||profile.website||profile.quellen?.[0])
   if(!['https:','http:'].includes(url.protocol)||url.username||url.password)throw Error()
   const link=make('a',profile.mail_quelle?'Quelle öffnen':clubs.has(r[0])?'Vereinsseite öffnen':'Studio-Website öffnen')
   link.href=url.href
   link.target='_blank'
   link.rel='noopener noreferrer'
   source.append(link)
  }catch{
   source.textContent=valid?'Adresse aus dem Studioprofil':'Keine Adresse hinterlegt. '
   if(!valid){
    const find=make('a','Kontakt im Internet suchen')
    find.target='_blank'
    find.rel='noopener noreferrer'
    find.href='https://www.google.ch/search?q='+encodeURIComponent([r[1],r[2],'Kontakt E-Mail'].join(' '))
    source.append(find)
   }
  }
 }catch{
  if(version===mailVersion)source.textContent='Verbindung unterbrochen. Adresse direkt eingeben.'
 }
}
el('copyMail').onclick=async()=>{
 try{
  await navigator.clipboard.writeText(el('mailBody').value)
  el('copyInfo').textContent='Text kopiert'
  askSent()
 }catch{
  el('mailBody').select()
  el('copyInfo').textContent='Text markiert. Im Menü «Kopieren» wählen.'
  askSent()
 }
}
function writeMail(r){
 if(clubs.has(r[0])&&!r[5])return
 const name=r[1]
 const phase=stage(r)
 const index=['','contact','interest','booked','demo','offer','decision','won','lost','later','trial'].indexOf(phase)
 const first=el('mailFirst'),body=el('mailBody'),choice=el('mailChoice'),tone=el('mailTone'),phone=el('mailPhone')
 el('mailName').textContent=name
 el('restoreMail').textContent=clubs.has(r[0])?'Vereinsadresse einsetzen':'Studioadresse einsetzen'
 prepareAddress(r)
 first.value=''
 tone.value=clubs.has(r[0])?'sie':'du'
 phone.value=storedPhone()
 el('mailPeople').replaceChildren(...(clubs.get(r[0])?.personen||[]).map(p=>new Option(p.funktion,p.name)))
 mailLead=r
 el('mailSent').hidden=true
 while(choice.options.length>templates.length)choice.remove(choice.options.length-1)
 const club=clubs.get(r[0])
 if(club){
  choice.add(new Option('Verein · Trainingssteuerung','Verein'))
  choice.add(new Option('Verein · Bestehender Austausch','Austausch'))
 }
 choice.selectedIndex=club&&index<2?templates.length+(club.bestandskontakt?1:0):Math.max(0,index)
 const greeting=()=>tone.value==='sie'?['Guten Tag',first.value.trim()].filter(Boolean).join(' '):'Hoi '+(first.value.trim()||'zusammen')
 // An open conversation may hold a newer date than the saved lead.
 const plan=dialog.open&&current===r?{...values(),phase:el('phase').value}:{...r[7],phase}
 const longDate=iso=>new Intl.DateTimeFormat('de-CH',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(iso+'T00:00:00Z'))
 const appointment=plan.phase==='booked'&&plan.datum&&plan.zeit?' am '+longDate(plan.datum)+' um '+plan.zeit+' Uhr per Videocall':''
 const ending=plan.phase==='trial'&&plan.testende?'am '+longDate(plan.testende):'bald'
 let filled='',sender='',demoLink=''
 const linkText=()=>demoLink?'\n\n'+(tone.value==='sie'?'Hier können Sie direkt einen Termin wählen:':'Hier könnt ihr direkt einen Termin wählen:')+'\n'+demoLink:''
 // A new link replaces the previous one, which no longer works.
 insertLink=url=>swap(()=>{
  const old=demoLink
  demoLink=url
  if(old&&body.value.includes(old)){body.value=body.value.replace(old,()=>url);return}
  const end=body.value.search(/\n\n(Freundliche|Beste) Grüsse\n/)
  body.value=end<0?body.value+linkText():body.value.slice(0,end)+linkText()+body.value.slice(end)
 })
 showSlots(r)
 // Update greeting or sender in place, so edits to the text stay.
 function swap(change){
  const untouched=body.value===filled
  change()
  if(untouched)filled=body.value
 }
 first.oninput=()=>swap(()=>{body.value=body.value.replace(/^(Hoi|Guten Tag)[^\n]*/,greeting)})
 phone.oninput=()=>{
  try{localStorage.setItem(phoneKey+el('account').value,phone.value.trim())}catch{}
  swap(()=>{
   const next=signature()
   if(body.value.endsWith(sender)){body.value=body.value.slice(0,-sender.length)+next;sender=next}
  })
 }
 function fill(){
  const picked=choice.value==='Austausch'?
   ['Austausch','Unser bisheriger Austausch mit {Gym}',
    'Ich möchte an unseren Austausch zu Prometheus anknüpfen. Was hat sich seitdem bei euch in der Trainingsplanung verändert?\n\nFalls ihr noch offene Punkte habt, nehme ich sie gerne mit eurem Staff auf.']:
   choice.value==='Verein'?
   ['Verein','Wie stimmt ihr das Training bei {Gym} ab?',
    'Wie entscheidet ihr nach einem Spiel, wer am nächsten Tag voll trainiert und wer weniger Belastung braucht?\n\nWo verliert ihr beim Austausch zwischen Head Coach, Athletik und Betreuung aktuell am meisten Zeit?\n\nWenn du mir einen konkreten Ablauf nennst, zeige ich dir gerne in 15 Minuten per Videocall, wie ihr ihn mit Prometheus gemeinsam planen könnt.']:
   templates[choice.selectedIndex]
  const [subject,text]=tone.value==='sie'?formal[picked[0]]:picked.slice(1)
  el('mailSubject').value=subject.replaceAll('{Gym}',()=>name)
  body.value=greeting()+'\n\n'+text.replaceAll('{Gym}',()=>name).replaceAll('{Termin}',()=>appointment).replaceAll('{Testende}',()=>ending)+linkText()+(tone.value==='sie'?'\n\nFreundliche Grüsse\n\n':'\n\nBeste Grüsse\n\n')+(sender=signature())
  filled=body.value
 }
 choice.onchange=fill
 let lastTone=tone.value
 tone.onchange=()=>{
  if(body.value!==filled&&!confirm('Die Vorlage wird neu eingesetzt. Deine Änderungen am Text gehen verloren.')){tone.value=lastTone;return}
  lastTone=tone.value
  fill()
 }
 fill()
 el('mailbox').showModal();el('mailbox').scrollTop=0
}
el('mailBack').onclick=()=>{el('mailbox').close();if(tab>=2)render()}
el('mailForm').onsubmit=e=>{
 e.preventDefault()
 const recipient=encodeURIComponent(el('mailTo').value.trim()).replace('%40','@')
 const body=el('mailBody').value.replace(/\n/g,'\r\n')
 location.href='mailto:'+recipient+'?subject='+encodeURIComponent(el('mailSubject').value)+'&body='+encodeURIComponent(body)
 askSent()
}
// The mail leaves through the user's own program, so only they know whether it
// was sent. One tap writes it to the history and plans the follow-up.
let mailLead,sending=false
// The customer picks one of up to three offered slots through a personal link.
let insertLink=()=>{}
const slotRows=[0,1,2].map(i=>{
 const row=make('div',''),date=make('input',''),at=make('input','')
 row.className='slot'
 date.type='date';at.type='time'
 date.setAttribute('aria-label','Vorschlag '+(i+1)+' Datum')
 at.setAttribute('aria-label','Vorschlag '+(i+1)+' Uhrzeit')
 row.append(date,at)
 el('slotRows').append(row)
 return {date,at}
})
function slotState(r){
 const d=demos[r[0]],open=d&&!d.gewaehlt
 el('slotInfo').textContent=!d?'':d.gewaehlt?'Bereits gebucht: '+swiss(d.gewaehlt.slice(0,10))+', '+d.gewaehlt.slice(11)+' Uhr':
  (d.zurueck?'Zurückgezogen: ':'Zur Wahl gestellt: ')+d.zeiten.map(z=>swiss(z.slice(0,10))+', '+z.slice(11)+' Uhr').join(' · ')
 el('slotUndo').hidden=!open
 el('slotUndo').textContent=d?.zurueck?'Vorschläge wiederherstellen':'Vorschläge zurückziehen'
}
function showSlots(r){
 el('slotBox').hidden=!r[5]||!salesReady||!active(r)
 el('slotBox').open=stage(r)==='interest'
 el('slotError').textContent=''
 let n=1
 for(const {date,at} of slotRows){
  do n++; while([0,6].includes(new Date(addDays(n)+'T00:00:00Z').getUTCDay()))
  date.min=day();date.max=addDays(89);date.value=addDays(n);at.value=''
 }
 slotState(r)
}
async function slotCall(r,params,done){
 const buttons=[el('slotLink'),el('slotUndo'),el('mailBack')]
 buttons.forEach(b=>b.disabled=true)
 el('slotError').textContent='Speichert …'
 try{
  const result=await api({p_token:token,p_id:r[0],...params},'studio_demo')
  if(mailLead!==r)return
  if(!result?.ok){
   el('slotError').textContent=result?.gebucht?'Der Kunde hat bereits gebucht.':result?.belegt?'Eine dieser Zeiten ist im Team schon mit einer Demo belegt.':result?.invalid?'Bitte Zeiten in den nächsten 90 Tagen wählen.':'Sitzung abgelaufen. Bitte neu anmelden.'
   return
  }
  el('slotError').textContent=''
  done(result)
  slotState(r)
 }catch{el('slotError').textContent='Verbindung unterbrochen. Bitte nochmals versuchen.'}
 finally{buttons.forEach(b=>b.disabled=false)}
}
el('slotLink').onclick=()=>{
 const r=mailLead,slots=[...new Set(slotRows.filter(s=>s.date.value&&s.at.value).map(s=>s.date.value+'T'+s.at.value))].sort()
 if(!slots.length){el('slotError').textContent='Bitte mindestens eine Uhrzeit eintragen.';slotRows[0].at.focus();return}
 if(slots.some(z=>utcStamp(...z.split('T'))<=new Date())){el('slotError').textContent='Eine Zeit liegt in der Vergangenheit.';return}
 return slotCall(r,{p_aktion:'anbieten',p_zeiten:slots},result=>{
  demos[r[0]]={zeiten:slots,gewaehlt:null,zurueck:false}
  insertLink('https://prometheus.coach/termin/#'+result.code)
  el('slotError').textContent='✓ Link steht in der Mail.'
 })
}
el('slotUndo').onclick=()=>{
 const r=mailLead,d=demos[r[0]]
 return slotCall(r,{p_aktion:d.zurueck?'wiederherstellen':'zurueckziehen'},()=>{d.zurueck=!d.zurueck})
}
function followUpDate(){
 const d=new Date(addDays(5)+'T00:00:00Z'),weekday=d.getUTCDay()
 return addDays(5+(weekday===6?2:weekday===0?1:0))
}
function askSent(){
 const r=mailLead
 if(!r?.[5]||!salesReady)return
 const plan=el('mailFollow'),date=followUpDate()
 plan.replaceChildren()
 if(active(r)){
  // A step that is already planned stays the default.
  if(r[7]?.aktion&&due(r)>=day())plan.add(new Option('Geplant lassen: '+r[7].aktion+' am '+swiss(due(r)),''))
  plan.add(new Option('Nachfassen am '+swiss(date),date))
 }else plan.add(new Option('Nur im Verlauf festhalten',''))
 el('sentError').textContent=''
 el('mailSent').hidden=false
 el('mailSent').scrollIntoView?.({block:'nearest'})
}
el('sentNo').onclick=()=>{el('mailSent').hidden=true}
el('sentYes').onclick=async()=>{
 const r=mailLead
 if(sending||!r)return
 sending=true
 const before=r[7]||{},phaseBefore=stage(r)
 const phase=phaseBefore||'contact',date=el('mailFollow').value
 const data=date?{...before,aktion:phase==='offer'?'Offerte nachfassen':'Mail nachfassen',datum:date,zeit:''}:before
 const buttons=[el('sentYes'),el('sentNo'),el('mailBack')]
 buttons.forEach(b=>b.disabled=true)
 el('sentError').textContent='Speichert …'
 try{
  const result=await api({p_token:token,p_id:r[0],p_revision:r[8],p_daten:data,p_phase:phase,
   p_notiz:'Mail gesendet: '+el('mailSubject').value.trim()+'\nAn: '+el('mailTo').value.trim().slice(0,254),
   p_monat:r[9]?.monthly??null,p_frist:r[9]?.deadline||null},'studio_sales')
  if(!result?.ok){
   el('sentError').textContent=result?.conflict?'Zwischenzeitlich geändert. Bitte Seite neu laden und im Verlauf nachtragen.':result?.invalid?'Bitte Angaben prüfen.':'Sitzung abgelaufen. Bitte neu anmelden und im Verlauf nachtragen.'
   return
  }
  // The mail can be opened from an unsaved conversation. Keep what was typed there.
  if(dialog.open&&current===r){
   const clean=original===snapshot(),f=notes.elements
   if(f.aktion.value===(before.aktion||'')&&f.datum.value===(before.datum||'')){
    f.aktion.value=data.aktion||''
    f.datum.value=data.datum||''
    if(date)f.zeit.value=''
   }
   if(el('phase').value===phaseBefore)el('phase').value=phase
   refreshSteps()
   showLog(result.sales.log||[])
   if(clean)original=snapshot()
  }
  r[7]=data;r[8]=result.revision;r[9]=result.sales
  selectedLane=laneOf(r)
  el('mailbox').close()
  render()
  el('status').textContent='✓ Mail an '+r[1]+' festgehalten'+(date?' · Nachfassen am '+swiss(date):'')
 }catch{el('sentError').textContent='Speichern unklar. Bitte Verbindung prüfen.'}
 finally{sending=false;buttons.forEach(b=>b.disabled=false)}
}

resumeSession().finally(()=>{
 el('sessionStatus').hidden=true
 if(el('app').hidden){
  el('photos').hidden=false
  el('login').hidden=false
 }
})
