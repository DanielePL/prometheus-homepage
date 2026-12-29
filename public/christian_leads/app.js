'use strict'
// Prometheus Sales. One board with cards, the address list and one lead panel.
// All rules about ownership, phases and demo collisions live on the server.
const el=id=>document.getElementById(id)
const make=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n}
const button=(text,run,cls='')=>{const b=make('button',text,cls);b.type='button';b.onclick=run;return b}
async function api(params,method='studio_web'){
 const res=await fetch('https://rzfqgjdnmbxsopeqfhth.supabase.co/rest/v1/rpc/'+method,{method:'POST',headers:{apikey:'sb_publishable_ZSR4acNvinmTf_Jg_HGJfQ_uHTvZak_','Content-Type':'application/json'},body:JSON.stringify({...params,...(token&&!params.p_pass&&{p_token:token})}),cache:'no-store',signal:AbortSignal.timeout(20000)})
 if(!res.ok)throw Error()
 return res.json()
}

// Dates are Swiss calendar days. They are compared as ISO text.
const zurich=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich'})
const day=()=>zurich.format(new Date())
const shift=(iso,n)=>{const d=new Date(iso+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
// Weekends and the fixed holidays on which nobody expects a call.
const weekend=iso=>[0,6].includes(new Date(iso+'T00:00:00Z').getUTCDay())||['01-01','01-02','08-01','12-25','12-26'].includes(iso.slice(5))
const workday=(iso,dir=1)=>{while(weekend(iso))iso=shift(iso,dir);return iso}
const ahead=n=>workday(shift(day(),n))
const swiss=iso=>iso?.split('-').reverse().join('.')||''
const words=new Intl.DateTimeFormat('de-CH',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short'})
const long=new Intl.DateTimeFormat('de-CH',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long',year:'numeric'})
const asDate=iso=>new Date(iso+'T00:00:00Z')
const money=n=>'CHF '+n.toLocaleString('de-CH')
const fold=s=>(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
function utcStamp(date,at){
 const guess=new Date(date+'T'+at+':00Z')
 const shown=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich',dateStyle:'short',timeStyle:'medium'}).format(guess)
 return new Date(2*guess-Date.parse(shown.replace(' ','T')+'Z'))
}

const phases={'':'Neu',contact:'Kontaktiert',interest:'Interesse',booked:'Demo geplant',demo:'Demo durchgeführt',offer:'Offerte gesendet',decision:'Entscheid ausstehend',trial:'Testphase läuft',won:'Gewonnen',lost:'Verloren',later:'Später',waiting:'Antwort ausstehend'}
// Columns: [name, phases shown, what dropping a card here means].
const lanes=[['Neu',[''],''],['Kontakt',['contact'],'again'],['Interesse',['interest','waiting'],'interest'],['Demo',['booked','demo'],'booked'],['Offerte',['offer','decision'],'offer'],['Testphase',['trial'],'trial']]
const trays=[['Gewonnen','won'],['Später','later'],['Verloren','lost']]
// One tap on what happened sets phase, next step and date.
// [label, phase, next step, days ahead]. A missing phase keeps the current one.
const outcomes={
 none:['Nicht erreicht','','Nochmals anrufen',2],
 interest:['Interesse geweckt','interest','Demo vereinbaren',1],
 booked:['Demo vereinbart','booked','Demo durchführen',null],
 moved:['Demo verschoben','booked','Demo durchführen',null],
 missed:['Nicht erschienen','interest','Neuen Demotermin vereinbaren',1],
 held:['Demo durchgeführt','demo','Offerte erstellen',1],
 offer:['Offerte gesendet','offer','Offerte nachfassen',5],
 open:['Noch kein Entscheid','decision','Entscheid abholen',5],
 trial:['Testphase gestartet','trial','Entscheid vor Ablauf abholen',null],
 check:['Zwischenstand geholt','trial','Entscheid vor Ablauf abholen',null],
 won:['Zugesagt','won','Start mit dem Team planen',1],
 later:['Später wieder','later','Erneut anrufen',90],
 lost:['Kein Interesse','lost','',null],
 again:['Wieder aufnehmen','contact','Anrufen',0]
}
const choices={'':['none','interest','booked','later','lost'],contact:['none','interest','booked','later','lost'],
 interest:['none','booked','offer','later','lost'],booked:['held','moved','missed','lost'],
 demo:['offer','trial','later','lost'],offer:['won','trial','open','lost'],decision:['won','trial','open','lost'],
 trial:['won','check','lost'],won:[],lost:['again'],later:['again','none','booked','lost']}

let token='',account='',isSeverin=false,ready=false,saving=false
let leads=[],clubs=new Map(),demos={},demosLoaded=false,view='pipeline',lane=0,limit=60,onlyDue=false,tray='',dragged=null
const byId=id=>leads.find(l=>l.id===id)
const phaseOf=l=>l.sales?.phase??(l.tags.includes('kontakt')?'contact':'')
const mine=l=>l.own||!!l.team
const active=l=>!['won','lost'].includes(phaseOf(l))
const due=l=>l.data.datum||''
const trialEnd=l=>phaseOf(l)==='trial'?l.data.testende||'':''
const nearest=l=>(active(l)?[due(l),trialEnd(l),l.sales?.deadline]:[due(l)]).filter(Boolean).sort()[0]||''
const kindOf=l=>l.team?l.team.produkt:l.club?.sport||'Studio'
function fromRow(r){
 return {id:r[0],name:r[1],ort:r[2]||'',kanton:r[3]||'',assigned:r[4],own:r[5],tags:r[6]||[],data:r[7]||{},rev:r[8],sales:null}
}
// How the planned day reads: late, now, or a plain date.
function stamp(iso,at=''){
 const t=day(),n=make('span','','when')
 n.textContent=!iso?'Ohne Termin':iso===t?'Heute':iso===shift(t,1)?'Morgen':iso<t?'Seit '+swiss(iso):words.format(asDate(iso))+(iso.slice(0,4)===t.slice(0,4)?'':' '+iso.slice(0,4))
 if(at)n.textContent+=', '+at
 if(iso&&iso<=t)n.classList.add(iso<t?'late':'now')
 return n
}
function headline(l){
 if(l.team)return l.team.aktion||l.team.stand
 const d=nearest(l)
 if(d&&d!==due(l))return d===trialEnd(l)?'Testphase endet':'Letzter Kündigungstag'
 return l.data.aktion||(active(l)?'Nächsten Schritt festlegen':phases[phaseOf(l)])
}

/* Views */
function row(l,extra){
 const box=make('div','','row'),open=button('',()=>openLead(l))
 open.append(make('strong',l.name),make('small',extra||[headline(l),phases[phaseOf(l)],l.team&&l.team.leitung].filter(Boolean).join(' · ')))
 if(l.own)open.append(stamp(nearest(l),nearest(l)===due(l)?l.data.zeit:''))
 else if(l.team?.zeitraum)open.append(make('span',l.team.zeitraum,'when'))
 open.id='lead-'+l.id
 box.append(open)
 const phone=l.own&&(l.contact?.telefon||'').trim()
 if(phone){
  const call=make('a','Anrufen','button')
  call.href='tel:'+phone.replace(/[^+0-9]/g,'')
  call.setAttribute('aria-label',l.name+' anrufen')
  box.append(call)
 }
 return box
}
function group(title,list,text){
 if(!list.length)return []
 const box=make('section','','group'),head=make('h3',title),rows=make('div','','rows')
 head.append(make('span',String(list.length)))
 box.append(head)
 if(text)box.append(make('p',text))
 rows.append(...list.map(l=>l instanceof Node?l:row(l)))
 box.append(rows)
 return [box]
}
const order=(a,b)=>(nearest(a)||'9999').localeCompare(nearest(b)||'9999')||(a.data.zeit||'99').localeCompare(b.data.zeit||'99')||a.name.localeCompare(b.name,'de-CH')
function takeRow(l,why){
 const box=row(l,why)
 const b=button('Übernehmen',()=>take(l))
 b.disabled=!ready
 b.setAttribute('aria-label',l.name+' übernehmen')
 box.append(b)
 return box
}
function suggestions(){
 const near=/^(buchs|sargans|mels|grabs|sevelen|trubbach|flums|bad ragaz|walenstadt|gams|azmoos|vilters|wangs|heiligkreuz|flumserberg)\b/
 const rank=l=>{
  if(l.club){
   if(l.club.land!=='CH'||l.club.teamLead||!l.club.mail&&!l.club.telefon)return 99
   return l.club.bestandskontakt?0:1+l.club.prioritaet
  }
  return isSeverin?50:l.assigned?0:near.test(fold(l.ort))&&(l.kanton==='SG'||!l.kanton)?1:9
 }
 return leads.filter(l=>!mine(l)).map(l=>[rank(l),l]).filter(([n])=>n<50)
  .sort((a,b)=>a[0]-b[0]||a[1].name.localeCompare(b[1].name,'de-CH')).slice(0,5).map(([,l])=>l)
}
const undone='Letzten Eintrag zurückgenommen'
const isDue=l=>l.own&&(active(l)||phaseOf(l)==='won')&&!!nearest(l)&&nearest(l)<=day()
function card(l,free){
 const b=make('div','','deal')
 b.id='lead-'+l.id;b.tabIndex=0;b.setAttribute('role','button')
 b.onclick=()=>openLead(l)
 b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openLead(l)}}
 b.append(make('strong',l.name))
 if(free){
  b.classList.add('free')
  b.append(make('small',[kindOf(l),l.ort].filter(Boolean).join(' · ')))
 }else{
  b.append(make('span',headline(l)))
  const foot=make('div','','foot')
  if(l.team)foot.append(make('span',l.team.zeitraum||phases[phaseOf(l)],'when'),make('small',l.team.leitung))
  else{
   foot.append(stamp(nearest(l),nearest(l)===due(l)?l.data.zeit:''))
   if(l.sales?.monthly!=null)foot.append(make('small',money(l.sales.monthly)))
  }
  b.append(foot)
  const extra=['demo','decision'].includes(phaseOf(l))?phases[phaseOf(l)]:demoState(l)
  if(extra&&!l.team)b.append(make('small',extra))
 }
 if(!l.team&&ready){
  b.draggable=true
  b.ondragstart=e=>{dragged=l;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',l.name);b.classList.add('moving');el('content').classList.add('dragging')}
  b.ondragend=()=>{dragged=null;b.classList.remove('moving');el('content').classList.remove('dragging')}
 }
 return b
}
// A column or tray that accepts cards. A card dropped where it already is stays.
function target(box,keys,key){
 const fits=()=>dragged&&key&&!(dragged.own&&keys.includes(phaseOf(dragged)))
 box.ondragover=e=>{if(fits()){e.preventDefault();box.classList.add('over')}}
 box.ondragleave=e=>{if(!box.contains(e.relatedTarget))box.classList.remove('over')}
 box.ondrop=e=>{e.preventDefault();box.classList.remove('over');if(fits())return move(dragged,key)}
}
async function move(l,key){
 if(!l.own&&!await claim(l))return
 // These need a date or a reason, so the panel opens with the choice made.
 if(['booked','trial','lost'].includes(key)){render();openLead(l);pick(key);return}
 const o=outcomes[key],before=stateOf(l)
 saving=true
 const problem=await store(l,{...l.data,aktion:o[2],datum:ahead(o[3]),zeit:''},o[1],key==='again'?'In Kontakt verschoben':o[0],before.monthly,before.deadline)
 saving=false
 if(problem==='expired'){expired();return}
 showLane(l);render()
 if(problem){el('notice').textContent=problem;return}
 el('notice').textContent=''
 el('lead-'+l.id)?.focus({preventScroll:true})
 toast(l.name+': '+o[2]+' am '+swiss(l.data.datum),()=>restore(l,before))
}
const stateOf=l=>({data:l.data,phase:phaseOf(l),monthly:l.sales?.monthly??null,deadline:l.sales?.deadline})
async function restore(l,before){
 if(saving)return
 saving=true
 const failed=await store(l,before.data,before.phase,undone,before.monthly,before.deadline)
 saving=false
 if(failed==='expired'){expired();return}
 showLane(l);render()
 failed?el('notice').textContent=failed:toast('Zurückgenommen')
}
function showPipeline(){
 const all=leads.filter(mine),sum=list=>list.reduce((n,l)=>n+(l.sales?.monthly||0),0)
 const open=all.filter(l=>active(l)&&phaseOf(l)!=='later')
 el('stages').replaceChildren()
 if(tray){
  const [name,key]=trays.find(([,k])=>k===tray),list=all.filter(l=>phaseOf(l)===key).sort(order),rows=make('div','','rows group')
  el('heading').textContent=name;el('summary').textContent=String(list.length)
  rows.append(...list.map(l=>row(l)))
  el('content').replaceChildren(button('Zurück zur Pipeline',()=>{tray='';render()},'back'),list.length?rows:make('p','Noch keine Einträge.'))
  return
 }
 el('heading').textContent='Pipeline'
 el('summary').textContent=open.length+' offen'+(sum(open)?' · '+money(sum(open))+' pro Monat':'')
 const board=make('div','','board')
 lanes.forEach(([name,keys,key],i)=>{
  const list=open.filter(l=>keys.includes(phaseOf(l))&&(!onlyDue||isDue(l))).sort(order)
  const box=make('section','','lane'+(i===lane?' shown':'')),head=make('h3',name),cards=make('div','','cards')
  head.append(make('span',[list.length,sum(list)&&money(sum(list))].filter(Boolean).join(' · ')||'0'))
  cards.append(...list.map(l=>card(l)))
  if(!i&&!onlyDue){
   const fresh=suggestions()
   if(fresh.length)cards.append(make('small','Vorschläge','label'),...fresh.map(l=>card(l,true)))
   cards.append(button('Alle Adressen',()=>go('directory'),'quiet'))
  }
  box.append(head,cards);target(box,keys,key);board.append(box)
  const b=button(name+' '+list.length,()=>{lane=i;render()})
  b.setAttribute('aria-pressed',String(i===lane))
  el('stages').append(b)
 })
 const foot=make('div','','trays')
 for(const [name,key] of trays){
  const list=all.filter(l=>phaseOf(l)===key),late=list.filter(l=>key==='later'?due(l)&&due(l)<=day():isDue(l)).length
  const b=button(name+' '+list.length,()=>{tray=key;render();window.scrollTo(0,0)})
  if(late)b.append(make('span',late+' fällig','when late'))
  target(b,[key],key);foot.append(b)
 }
 el('content').replaceChildren(board,foot)
}
function showDirectory(){
 const q=fold(el('search').value.trim()).split(/\s+/).filter(Boolean)
 const kind=el('kind').value,place=el('place').value,league=el('league').value
 el('league').hidden=!clubs.size||kind==='Studio'
 const found=leads.filter(l=>{
  if(l.team)return false
  if(kind==='mine'?!l.own:kind==='clubs'?!l.club:kind&&kindOf(l)!==kind)return false
  if(place==='abroad'?!l.club||l.club.land==='CH':place&&l.kanton!==place)return false
  if(league&&!l.club?.ligen.includes(league))return false
  if(!q.length)return true
  const text=fold([l.name,l.ort,l.kanton,l.data.entscheid,l.club?.mail,...(l.club?.ligen||[]),...(l.club?.teams||[]),...(l.club?.personen||[]).flatMap(p=>[p.name,p.funktion])].join(' '))
  return q.every(w=>text.includes(w))
 }).sort((a,b)=>(a.club?a.club.prioritaet:9)-(b.club?b.club.prioritaet:9)||a.name.localeCompare(b.name,'de-CH'))
 el('heading').textContent='Adressen'
 el('summary').textContent=found.length.toLocaleString('de-CH')+(found.length===1?' Treffer':' Treffer')
 const rows=make('div','','rows group')
 for(const l of found.slice(0,limit)){
  const info=[kindOf(l),l.club?.ligen[0],l.ort,l.kanton].filter(Boolean).join(' · ')
  if(l.own)rows.append(row(l,info+' · '+phases[phaseOf(l)]))
  else if(l.club?.teamLead)rows.append(row(l,info+' · geführt von '+l.club.teamLead.leitung))
  else rows.append(takeRow(l,info))
 }
 if(found.length)el('content').replaceChildren(rows)
 else{
  const none=make('div','','empty')
  none.append(make('strong','Keine Adresse gefunden'),make('br'),button('Filter zurücksetzen',()=>{for(const id of ['search','kind','place','league'])el(id).value='';render()}))
  el('content').replaceChildren(none)
 }
 el('more').hidden=found.length<=limit
}
function render(){
 document.querySelectorAll('nav button').forEach(b=>b.dataset.view===view?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))
 const n=leads.filter(isDue).length
 document.body.classList.toggle('onBoard',view==='pipeline'&&!tray)
 el('due').hidden=view!=='pipeline'||!!tray||!n&&!onlyDue
 el('due').textContent='Fällig '+n;el('due').setAttribute('aria-pressed',String(onlyDue))
 el('filters').hidden=view!=='directory'
 el('stages').hidden=view!=='pipeline'||!!tray
 el('more').hidden=true
 ;({pipeline:showPipeline,directory:showDirectory})[view]()
}
el('due').onclick=()=>{onlyDue=!onlyDue;if(onlyDue)lane=firstLane(isDue);render()}
// Phones show one column at a time: start where something waits.
const firstLane=test=>Math.max(0,lanes.findIndex(([,keys])=>leads.some(l=>test(l)&&keys.includes(phaseOf(l)))))
function go(next){view=next;tray='';el('notice').textContent='';limit=60;render();window.scrollTo(0,0);if(next==='directory')syncList()}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>go(b.dataset.view))
el('more').onclick=()=>{limit+=60;render()}
for(const id of ['search','kind','place','league'])el(id).oninput=()=>{limit=60;render()}
function fillFilters(){
 const add=(id,first,list)=>el(id).replaceChildren(...[['',first],...list].map(([v,t])=>new Option(t,v)))
 add('kind','Alle Arten',[['mine','Meine Pipeline'],...(clubs.size?[['clubs','Alle Vereine'],...[...new Set([...clubs.values()].map(c=>c.sport))].sort().map(s=>[s,s])]:[]),['Studio','Studios']])
 add('place','Ganze Schweiz',[...[...new Set(leads.map(l=>l.kanton).filter(k=>/^[A-Z]{2}$/.test(k)))].sort().map(k=>[k,k]),...(clubs.size?[['abroad','Clubs im Ausland']]:[])])
 add('league','Alle Ligen',[...new Set([...clubs.values()].flatMap(c=>c.ligen))].sort((a,b)=>a.localeCompare(b,'de-CH',{numeric:true})).map(s=>[s,s]))
 if(clubs.size)el('kind').value='clubs'
}
let room='' // Link to the video call, known only after signing in.
let toastTimer
function toast(text,undo){
 const box=el('toast')
 box.querySelector('span').textContent=text
 box.querySelector('button').hidden=!undo
 box.querySelector('button').onclick=()=>{box.hidden=true;undo()}
 box.hidden=false
 clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>{box.hidden=true},undo?12000:5000)
}

/* Lead panel */
let current=null,outcome='',original=''
const factFields=['entscheid','software','preis','periode','problem']
const fact=name=>el('facts').querySelector('[name='+name+']')
const snapshot=()=>JSON.stringify([outcome,...['note','reason','monthly','trial','step','date','time','deadline','phase'].map(id=>el(id).value),...factFields.map(n=>fact(n).value)])
const isDirty=()=>el('lead').open&&!!current?.own&&snapshot()!==original
const nextPhase=()=>{
 const o=outcomes[outcome]
 return !o?el('phase').value:outcome==='none'?phaseOf(current)||'contact':o[1]
}
function refreshForm(){
 const phase=nextPhase(),closed=phase==='lost'
 el('reasonRow').hidden=outcome!=='lost'
 el('moneyRow').hidden=!['offer','decision','trial','won'].includes(phase)
 el('trialRow').hidden=phase!=='trial'
 el('plan').hidden=closed
 el('dateLabel').textContent=phase==='booked'?'Demo am':phase==='later'?'Wieder melden am':'Wann?'
 el('timeLabel').textContent=phase==='booked'?'Uhrzeit (Schweiz)':'Uhrzeit, falls vereinbart'
 for(const b of el('outcomes').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.key===outcome))
 el('stepList').replaceChildren(...[...new Set((choices[phase]||[]).map(k=>outcomes[k][2]).filter(Boolean))].map(s=>new Option(s,s)))
}
function pick(key){
 // A second tap takes the choice back.
 const d=current.data
 outcome=outcome===key?'':key
 const o=outcomes[outcome]
 el('step').value=o?o[2]:d.aktion||''
 el('date').value=o?o[3]==null?'':ahead(o[3]):d.datum||''
 el('time').value=o?'':d.zeit||''
 el('trial').value=d.testende||''
 el('logError').textContent=''
 if(key==='trial'&&o){el('trial').value=shift(day(),30);planTrial()}
 if(key==='check'&&o)planTrial()
 refreshForm()
 if(o&&['booked','moved'].includes(key))el('date').focus()
}
// The closing talk belongs one week before a trial ends.
function planTrial(){
 const end=el('trial').value
 if(!end)return
 const wanted=workday(shift(end,-7),-1)
 el('date').value=wanted>day()?wanted:day()
}
el('trial').onchange=()=>{if(['trial','check'].includes(outcome))planTrial()}
el('phase').onchange=refreshForm
for(const [text,n] of [['Heute',0],['Morgen',1],['1 Woche',7],['1 Monat',30]])el('quick').append(button(text,()=>{el('date').value=n?ahead(n):day()}))

function link(text,url,cls=''){
 if(!/^(https?:|mailto:|tel:)/i.test(url||''))return null
 const a=make('a',text,cls)
 a.href=url
 if(/^http/i.test(url)){a.target='_blank';a.rel='noopener noreferrer'}
 return a
}
const callUrl=n=>'tel:'+n.replace(/[^+0-9]/g,'')
function showContact(l){
 const c=l.contact||l.club||{},bar=el('contactBar')
 bar.replaceChildren()
 if(!l.own)return
 if(c.telefon)bar.append(link('Anrufen',callUrl(c.telefon),'button'))
 bar.append(button('Mail',()=>writeMail(l)))
 if(active(l)&&['','contact','interest','later'].includes(phaseOf(l)))bar.append(button('Demo anbieten',()=>writeMail(l,true)))
}
function showProfile(l){
 const c=l.contact||l.club,box=el('profile').lastElementChild
 box.replaceChildren()
 if(!c){box.append(make('p',l.own?'Kontakt wird geladen …':'Kontaktangaben erscheinen nach der Übernahme.'));return}
 const dl=make('dl')
 const add=(name,value)=>{if(!value)return;const dd=make('dd');dd.append(value);dl.append(make('dt',name),dd)}
 add('Ansprechperson',c.person)
 add('Telefon',c.telefon&&link(c.telefon,callUrl(c.telefon)))
 add('E-Mail',c.mail)
 add('Website',link('Öffnen',c.website))
 add('Team und Staff',link('Öffnen',c.staffSeite))
 add('Adresse',c.adresse)
 add('Spielort',[c.halle,c.spielort].filter(Boolean).join(', '))
 add('Ligen',c.ligen?.join(', '))
 add('Teams',c.teams?.length>1&&c.teams.join(', '))
 add('Sprache',c.sprache)
 add('Angebot',c.angebot)
 add('Fläche',c.flaeche)
 add('Software',c.software)
 add('Hinweis',c.hinweis)
 add('Bisher',c.bestandskontakt)
 for(const p of c.personen||[]){
  const who=make('span',p.name+' · '+p.team+' '),source=link('Quelle',p.quelle)
  if(source)who.append(source)
  add(p.funktion,who)
 }
 const sources=make('span')
 for(const [i,u] of [c.mail_quelle,c.telefonQuelle,...(c.quellen||[])].filter(Boolean).entries()){const a=link(String(i+1),u);if(a)sources.append(a,' ')}
 add('Quellen',sources.childNodes.length&&sources)
 add('Stand',swiss(c.stand))
 box.append(dl.children.length?dl:make('p','Noch keine Angaben vorhanden.'))
}
function showHistory(l){
 const log=l.sales?.log||[]
 el('history').hidden=!log.length
 el('history').firstElementChild.textContent='Verlauf · '+log.length
 el('history').lastElementChild.replaceChildren(...log.slice().reverse().map(e=>{
  const d=e.data||{},p=make('p')
  p.append(make('time',e.at?new Date(e.at).toLocaleString('de-CH',{timeZone:'Europe/Zurich',dateStyle:'medium',timeStyle:'short'}):'Früherer Stand'),
   [phases[e.phase],e.note,d.aktion&&'Danach: '+d.aktion+(d.datum?' am '+swiss(d.datum)+(d.zeit?', '+d.zeit:''):''),
    e.phase==='trial'&&d.testende&&'Testphase bis '+swiss(d.testende),e.monthly!=null&&money(e.monthly)+' pro Monat'].filter(Boolean).join('\n'))
  return p
 }))
}
function openLead(l,draft){
 current=l;outcome=''
 const d=l.data,phase=phaseOf(l)
 el('leadKind').textContent=[kindOf(l),l.club?.ligen[0]].filter(Boolean).join(' · ')
 el('leadName').textContent=l.name
 el('leadPlace').textContent=[l.ort,l.kanton,mine(l)?phases[phase]:''].filter(Boolean).join(' · ')
 const next=el('next')
 next.hidden=!mine(l)&&!l.club?.teamLead
 next.replaceChildren()
 const shared=l.team||l.club?.teamLead
 if(shared&&!l.own)next.append(make('small','Geführt von '+shared.leitung),make('strong',shared.stand),make('span',shared.aktion),...(shared.zeitraum?[make('span',shared.zeitraum,'when')]:[]))
 else if(l.own){
  if(trialEnd(l))next.append(make('small','Testphase bis '+swiss(trialEnd(l))))
  if(demoState(l))next.append(make('small',demoState(l)))
  if(phase==='booked'&&room)next.append(link('Videocall öffnen',room,'button'))
  if(phase==='booked'&&due(l)&&d.zeit)next.append(button('In den Kalender eintragen',()=>download(new Blob([invite(l)],{type:'text/calendar;charset=utf-8'}),'Demo-Prometheus.ics')))
 }
 if(!next.childNodes.length)next.hidden=true
 el('take').hidden=mine(l)||!!l.club?.teamLead
 el('take').disabled=!ready
 el('log').hidden=!l.own||!ready
 el('outcomes').hidden=!choices[phase]?.length
 el('outcomes').lastElementChild.replaceChildren(...(choices[phase]||[]).map(key=>{const b=button(outcomes[key][0],()=>pick(key));b.dataset.key=key;return b}))
 el('note').value='';el('reason').value=''
 el('monthly').value=l.sales?.monthly??'';el('trial').value=d.testende||'';el('trial').min=day()
 el('step').value=d.aktion||'';el('date').value=d.datum||'';el('time').value=d.zeit||''
 el('deadline').value=l.sales?.deadline||'';el('phase').value=phase
 for(const n of factFields)fact(n).value=d[n]||(n==='periode'?'Monat':'')
 el('logError').textContent=''
 el('facts').open=false;el('history').open=false;el('profile').open=!l.own
 el('profile').hidden=!!l.team&&!l.club
 el('remove').hidden=!l.own||!!l.sales?.log?.length||Object.values(d).some(Boolean)
 showContact(l);showProfile(l);showHistory(l)
 refreshForm()
 original=snapshot()
 if(draft){
  if(draft.outcome&&outcomes[draft.outcome])pick(draft.outcome)
  for(const [id,v] of Object.entries(draft.fields))el(id).value=v
  for(const [n,v] of Object.entries(draft.facts))fact(n).value=v
  refreshForm()
 }
 if(!el('lead').open)el('lead').showModal()
 el('lead').scrollTop=0
 if(l.own&&!l.contact)loadContact(l)
}
function closeLead(){
 if(saving||isDirty()&&!confirm('Nicht gespeicherte Angaben verwerfen?'))return
 el('lead').close()
 render()
}
el('leadClose').onclick=closeLead
el('lead').oncancel=e=>{e.preventDefault();closeLead()}
// A click on the dark area closes the card, a click on its padding does not.
el('lead').onclick=e=>{
 const box=el('lead').getBoundingClientRect()
 if(e.target===el('lead')&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom))closeLead()
}
window.addEventListener('beforeunload',e=>{if(isDirty()&&!leaving){e.preventDefault();e.returnValue=true}})

async function claim(l){
 if(saving||!ready)return false
 saving=true;el('notice').textContent=''
 let problem=''
 try{
  const result=await api({p_id:l.id,p_wahl:true})
  if(result?.belegt){problem=l.name+' ist bereits vergeben.';leads=leads.filter(x=>x!==l)}
  else if(!result?.ok){expired();return false}
  else{l.own=true;l.data=result.daten||{};l.tags=result.bezug||[];l.rev=result.revision;l.sales=null}
 }catch{problem='Verbindung unterbrochen. Bitte nochmals tippen.'}
 finally{saving=false}
 if(problem&&el('lead').open)el('lead').close()
 render()
 el('notice').textContent=problem
 return !problem
}
async function take(l){if(await claim(l)){showLane(l);render();openLead(l)}}
el('take').onclick=()=>take(current)
el('remove').onclick=async()=>{
 const l=current
 if(saving)return
 saving=true
 try{
  const result=await api({p_id:l.id,p_wahl:false})
  if(result?.verlauf){el('logError').textContent='Dieser Kontakt hat bereits einen Verlauf. Bitte «Kein Interesse» oder «Später wieder» wählen.';return}
  if(!result?.ok){expired();return}
  l.own=false;l.sales=null;l.data={};l.tags=[];l.rev=null
  el('lead').close();render()
  toast(l.name+' ist wieder frei',()=>take(l))
 }catch{el('logError').textContent='Verbindung unterbrochen. Bitte nochmals tippen.'}
 finally{saving=false}
}
// Every change goes through here. Returns '' or a message for the user.
async function store(l,data,phase,note,monthly,deadline){
 try{
  const result=await api({p_id:l.id,p_revision:l.rev,p_daten:data,p_phase:phase,p_notiz:note,p_monat:monthly,p_frist:deadline||null},'studio_sales')
  if(result?.belegt)return 'Zu dieser Zeit findet im Team bereits eine Demo statt. Bitte eine andere Zeit wählen.'
  if(result?.conflict)return 'Dieser Kontakt wurde inzwischen geändert. Bitte die Seite neu laden.'
  if(result?.invalid)return 'Bitte Angaben prüfen.'
  if(!result?.ok)return 'expired'
  l.data=data;l.rev=result.revision;l.sales=result.sales
  return ''
 }catch{return 'Verbindung unterbrochen. Bitte nochmals speichern.'}
}
el('log').onsubmit=async e=>{
 e.preventDefault()
 if(saving||!ready)return
 const l=current,phase=nextPhase(),v=id=>el(id).value.trim()
 const stop=(id,text)=>{el('logError').textContent=text;el(id).focus()}
 const price=fact('preis').value.replace(/[’'\s]/g,'').replace(',','.'),month=v('monthly').replace(/[’'\s]/g,'')
 if(outcome==='lost'&&!v('reason'))return stop('reason','Bitte den Grund wählen.')
 if(month&&!/^\d{1,6}$/.test(month))return stop('monthly','Bitte ganze Franken eingeben.')
 if(price&&!/^\d{1,9}(\.\d{1,2})?$/.test(price)){el('facts').open=true;el('logError').textContent='Bitte die heutigen Kosten als Betrag eingeben.';fact('preis').focus();return}
 if(phase==='trial'&&!v('trial'))return stop('trial','Bitte das Ende der Testphase wählen.')
 if(!['won','lost'].includes(phase)&&!v('step'))return stop('step','Was ist der nächste Schritt?')
 if(!['won','lost'].includes(phase)&&!v('date'))return stop('date','Bitte ein Datum wählen.')
 if(phase==='booked'&&!v('time'))return stop('time','Bitte die Uhrzeit der Demo eintragen.')
 if(['booked','moved'].includes(outcome)&&utcStamp(v('date'),v('time'))<=new Date())return stop('date','Dieser Termin liegt in der Vergangenheit.')
 if(phase==='trial'&&v('date')>v('trial'))return stop('date','Der nächste Schritt liegt nach dem Ende der Testphase.')
 const before=stateOf(l)
 const data={...l.data,aktion:phase==='lost'?'':v('step'),datum:phase==='lost'?'':v('date'),zeit:phase==='lost'||!v('date')?'':v('time')}
 for(const n of factFields)data[n]=n==='preis'?price:fact(n).value.trim()
 if(phase==='trial')data.testende=v('trial')
 const label=outcomes[outcome]?.[0]
 const note=[label&&label+(outcome==='lost'?': '+v('reason'):''),v('note')].filter(Boolean).join('\n')
 saving=true
 const submit=el('log').querySelector('[type=submit]')
 submit.disabled=true;el('logError').textContent=''
 const problem=await store(l,data,phase,note,month?Number(month):null,v('deadline'))
 saving=false;submit.disabled=false
 if(problem==='expired'){keepDraft();expired();return}
 if(problem){el('logError').textContent=problem;return}
 el('lead').close()
 showLane(l)
 render()
 el('lead-'+l.id)?.focus({preventScroll:true})
 toast(l.name+' gespeichert',()=>restore(l,before))
}
function showLane(l){
 const i=lanes.findIndex(([,keys])=>keys.includes(phaseOf(l)))
 if(i>=0)lane=i
}
async function loadContact(l){
 try{
  l.contact=l.club||await api({p_id:l.id},'studio_profil')
  if(el('lead').open&&current===l){showContact(l);showProfile(l)}
 }catch{if(el('lead').open&&current===l)el('profile').lastElementChild.replaceChildren(make('p','Kontakt konnte nicht geladen werden.'))}
}
/* Demo: calendar file, offered slots, bookings by the customer */
const demoMinutes=15
function invite(l){
 const start=utcStamp(l.data.datum,l.data.zeit),iso=d=>d.toISOString().replace(/[-:]|\.\d+/g,'')
 const text=s=>s.replace(/[\\;,]/g,'\\$&').replace(/\r?\n/g,'\\n')
 // Lines may hold 75 bytes, umlauts count twice.
 const wrap=line=>{
  let out='',size=0
  for(const c of line){const n=new TextEncoder().encode(c).length;if(size+n>74){out+='\r\n ';size=1}out+=c;size+=n}
  return out
 }
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Peakforce GmbH//Prometheus Sales//DE','BEGIN:VEVENT',
  'UID:demo-'+l.id+'@prometheus.coach','SEQUENCE:'+Math.floor(Date.now()/60000)%1e9,'DTSTAMP:'+iso(new Date()),'DTSTART:'+iso(start),
  'DTEND:'+iso(new Date(+start+demoMinutes*60000)),'SUMMARY:'+text('Demo Prometheus (Videocall) · '+l.name),
  ...(room?['LOCATION:'+text(room)]:[]),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Demo','TRIGGER:-PT15M','END:VALARM','END:VEVENT','END:VCALENDAR',''].map(wrap).join('\r\n')
}
function download(blob,name){
 const a=make('a')
 a.download=name;a.href=URL.createObjectURL(blob)
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function demoState(l){
 const d=demos[l.id]
 if(!d||d.zurueck||!active(l))return ''
 if(d.gewaehlt)return phaseOf(l)==='booked'&&l.data.datum+'T'+l.data.zeit===d.gewaehlt?'Vom Kunden gebucht':''
 const open=d.zeiten.filter(z=>utcStamp(...z.split('T'))>new Date()).length
 return open?open+(open===1?' Termin':' Termine')+' zur Wahl gestellt':'Terminvorschläge abgelaufen'
}
async function syncDemos(){
 if(!token||!ready||document.hidden||saving||dragged)return
 try{
  const result=await api({},'studio_demo')
  if(!result?.ok||!result.demos||saving||dragged)return
  room=/^https:\/\//.test(result.link||'')?result.link:''
  const news=[]
  let changed=false
  for(const [id,d] of Object.entries(result.demos)){
   const l=byId(id),old=demos[id]
   if(!l)continue
   if(d.gewaehlt&&old?.gewaehlt!==d.gewaehlt){
    // Never replace a lead that is open. The next round picks it up.
    if(el('lead').open&&current===l||el('mail').open&&mailLead===l)continue
    l.data=d.daten;l.rev=d.revision;l.sales=d.sales
    if(demosLoaded)news.push(l.name)
   }
   const next={zeiten:d.zeiten,gewaehlt:d.gewaehlt,zurueck:d.zurueck}
   if(JSON.stringify(old)!==JSON.stringify(next)){demos[id]=next;changed=true}
  }
  demosLoaded=true
  if(changed&&view!=='directory')render()
  if(news.length)toast('Demo gebucht: '+news.join(', '))
 }catch{} // The next round tries again.
}
// The address list is shared, so free entries are compared with the server.
async function syncList(){
 if(!token||!ready||view!=='directory'||document.hidden||saving||dragged||el('lead').open)return
 try{
  const fresh=await api({})
  if(!fresh?.token){expired();return}
  if(saving||el('lead').open||!Array.isArray(fresh.liste))return
  const ids=new Set(fresh.liste.map(r=>r[0])),known=new Set(leads.map(l=>l.id)),size=leads.length
  leads=leads.filter(l=>l.team||ids.has(l.id)).concat(fresh.liste.filter(r=>!known.has(r[0])&&!r[5]).map(fromRow).map(attachClub))
  if(leads.length!==size||fresh.liste.some(r=>!known.has(r[0])))render()
 }catch{}
}
for(const run of [syncDemos,syncList]){document.addEventListener('visibilitychange',run);setInterval(run,60000)}

/* Mail */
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
const informalClub={
 'Austausch':['Unser bisheriger Austausch mit {Gym}','Ich möchte an unseren Austausch zu Prometheus anknüpfen. Was hat sich seitdem bei euch in der Trainingsplanung verändert?\n\nFalls ihr noch offene Punkte habt, nehme ich sie gerne mit eurem Staff auf.'],
 'Verein':['Wie stimmt ihr das Training bei {Gym} ab?','Wie entscheidet ihr nach einem Spiel, wer am nächsten Tag voll trainiert und wer weniger Belastung braucht?\n\nWo verliert ihr beim Austausch zwischen Head Coach, Athletik und Betreuung aktuell am meisten Zeit?\n\nWenn du mir einen konkreten Ablauf nennst, zeige ich dir gerne in 15 Minuten per Videocall, wie ihr ihn mit Prometheus gemeinsam planen könnt.']
}
const templateFor={'':'Erstkontakt',contact:'Nach dem Telefonat',interest:'Demo vereinbaren',booked:'Demo vorbereiten',demo:'Nach der Demo',offer:'Offerte nachfassen',decision:'Entscheid abholen',won:'Willkommen',lost:'Absage beantworten',later:'Wieder Kontakt aufnehmen',trial:'Testphase abschliessen'}
const recipients=new WeakMap()
let mailLead,insertLink=()=>{}
async function prepareAddress(l){
 const to=el('mailTo'),source=el('mailSource')
 to.value=recipients.get(l)??''
 to.oninput=()=>recipients.set(l,to.value)
 source.textContent='Adresse wird geladen …'
 if(!l.contact)await loadContact(l)
 if(mailLead!==l)return
 const address=String(l.contact?.mail||'').trim(),valid=/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(address)
 if(valid&&!recipients.has(l)&&!to.value)to.value=address
 source.replaceChildren(valid?'Hinterlegt: '+address+' ':'Keine Adresse hinterlegt. ')
 if(valid)source.append(button('Einsetzen',()=>{to.value=address;recipients.delete(l)},'quiet'))
 const site=link(l.contact?.mail_quelle?'Quelle':'Website',l.contact?.mail_quelle||l.contact?.website)
 source.append(site||(valid?'':link('Im Internet suchen','https://www.google.ch/search?q='+encodeURIComponent([l.name,l.ort,'Kontakt E-Mail'].join(' ')))))
}
function writeMail(l,offerDemo){
 if(!l.own)return
 mailLead=l
 const first=el('mailFirst'),body=el('mailBody'),choice=el('mailChoice'),tone=el('mailTone'),phone=el('mailPhone'),phase=phaseOf(l)
 el('mailName').textContent=l.name
 el('copyInfo').textContent='';el('mailSent').hidden=true
 first.value='';tone.value=l.club?'sie':'du'
 try{phone.value=localStorage.getItem(phoneKey+account)||''}catch{phone.value=''}
 el('mailPeople').replaceChildren(...(l.club?.personen||[]).map(p=>new Option(p.funktion,p.name)))
 choice.replaceChildren(...templates.map(([n])=>new Option(n,n)))
 if(l.club)choice.append(new Option('Verein: Trainingssteuerung','Verein'),new Option('Verein: Bestehender Austausch','Austausch'))
 choice.value=offerDemo?'Demo vereinbaren':l.club&&['','contact'].includes(phase)?l.club.bestandskontakt?'Austausch':'Verein':templateFor[phase]
 prepareAddress(l)
 const greeting=()=>tone.value==='sie'?['Guten Tag',first.value.trim()].filter(Boolean).join(' '):'Hoi '+(first.value.trim()||'zusammen')
 const appointment=phase==='booked'&&due(l)&&l.data.zeit?' am '+long.format(asDate(due(l)))+' um '+l.data.zeit+' Uhr per Videocall':''
 const ending=trialEnd(l)?'am '+long.format(asDate(trialEnd(l))):'bald'
 let filled='',sender='',demoLink=''
 const linkText=()=>demoLink?'\n\n'+(tone.value==='sie'?'Hier können Sie direkt einen Termin wählen:':'Hier könnt ihr direkt einen Termin wählen:')+'\n'+demoLink:''
 // Update greeting, sender or link in place, so edits to the text stay.
 function swap(change){const untouched=body.value===filled;change();if(untouched)filled=body.value}
 insertLink=url=>swap(()=>{
  const old=demoLink
  demoLink=url
  // A new link replaces the previous one, which no longer works.
  if(old&&body.value.includes(old)){body.value=body.value.replace(old,()=>url);return}
  const end=body.value.search(/\n\n(Freundliche|Beste) Grüsse\n/)
  body.value=end<0?body.value+linkText():body.value.slice(0,end)+linkText()+body.value.slice(end)
 })
 first.oninput=()=>swap(()=>{body.value=body.value.replace(/^(Hoi|Guten Tag)[^\n]*/,greeting)})
 phone.oninput=()=>{
  try{localStorage.setItem(phoneKey+account,phone.value.trim())}catch{}
  swap(()=>{const next=signature();if(body.value.endsWith(sender)){body.value=body.value.slice(0,-sender.length)+next;sender=next}})
 }
 function fill(){
  const [subject,text]=tone.value==='sie'?formal[choice.value]:informalClub[choice.value]||templates.find(([n])=>n===choice.value).slice(1)
  const put=s=>s.replaceAll('{Gym}',()=>l.name).replaceAll('{Termin}',()=>appointment).replaceAll('{Testende}',()=>ending)
  const call=choice.value==='Demo vorbereiten'&&appointment&&room?'\n\nHier geht es zum Videocall:\n'+room:''
  el('mailSubject').value=put(subject)
  body.value=greeting()+'\n\n'+put(text)+call+linkText()+(tone.value==='sie'?'\n\nFreundliche Grüsse\n\n':'\n\nBeste Grüsse\n\n')+(sender=signature())
  filled=body.value
 }
 // Changing template or tone rewrites the text, so own edits need a yes.
 let last=[choice.value,tone.value]
 choice.onchange=tone.onchange=()=>{
  if(body.value!==filled&&!confirm('Die Vorlage wird neu eingesetzt. Deine Änderungen am Text gehen verloren.')){[choice.value,tone.value]=last;return}
  last=[choice.value,tone.value]
  fill()
 }
 fill()
 showSlots(l,offerDemo)
 el('mail').showModal();el('mail').scrollTop=0
}
function closeMail(){
 if(saving)return
 const l=mailLead
 el('mail').close()
 if(el('lead').open&&current===l&&!isDirty())openLead(l)
}
el('mailClose').onclick=closeMail
el('mail').oncancel=e=>{e.preventDefault();closeMail()}
el('copyMail').onclick=async()=>{
 try{await navigator.clipboard.writeText(el('mailBody').value);el('copyInfo').textContent='Text kopiert'}
 catch{el('mailBody').select();el('copyInfo').textContent='Text markiert. Im Menü «Kopieren» wählen.'}
 askSent()
}
el('mailForm').onsubmit=e=>{
 e.preventDefault()
 location.href='mailto:'+encodeURIComponent(el('mailTo').value.trim()).replace('%40','@')+'?subject='+encodeURIComponent(el('mailSubject').value)+'&body='+encodeURIComponent(el('mailBody').value.replace(/\n/g,'\r\n'))
 askSent()
}
// The mail leaves through the user's own program, so only they know whether it
// was sent. One tap writes it to the history and plans the follow-up.
function askSent(){
 const l=mailLead,follow=ahead(5),plan=el('mailFollow')
 if(!ready)return
 plan.replaceChildren()
 if(active(l)){
  if(l.data.aktion&&due(l)>day())plan.add(new Option('Geplant lassen: '+l.data.aktion+' am '+swiss(due(l)),''))
  plan.add(new Option('Nachfassen am '+swiss(follow),follow))
 }else plan.add(new Option('Nur im Verlauf festhalten',''))
 el('sentError').textContent='';el('mailSent').hidden=false
 el('mailSent').scrollIntoView?.({block:'nearest'})
}
el('sentNo').onclick=()=>{el('mailSent').hidden=true}
el('sentYes').onclick=async()=>{
 const l=mailLead,date=el('mailFollow').value,phase=phaseOf(l)||'contact'
 if(saving)return
 const data=date?{...l.data,aktion:phase==='offer'?'Offerte nachfassen':'Mail nachfassen',datum:date,zeit:''}:l.data
 const typed=el('lead').open&&current===l&&isDirty()?draftOf():null
 const oldPlan=[l.data.aktion||'',l.data.datum||'',l.data.zeit||'']
 saving=true;el('sentYes').disabled=true;el('sentError').textContent=''
 const problem=await store(l,data,phase,'Mail gesendet: '+el('mailSubject').value.trim()+'\nAn: '+el('mailTo').value.trim().slice(0,254),l.sales?.monthly??null,l.sales?.deadline)
 saving=false;el('sentYes').disabled=false
 if(problem==='expired'){if(typed)keepDraft();expired();return}
 if(problem){el('sentError').textContent=problem;return}
 el('mail').close()
 showLane(l);render()
 if(el('lead').open&&current===l){
  // Keep what was typed, but let the new plan through where nothing was changed.
  if(typed){
   if(typed.fields.step===oldPlan[0]&&typed.fields.date===oldPlan[1]&&typed.fields.time===oldPlan[2])for(const k of ['step','date','time'])delete typed.fields[k]
   delete typed.fields.phase
  }
  openLead(l,typed)
 }
 toast('Mail festgehalten'+(date?' · Nachfassen am '+swiss(date):''))
}
const slotRows=[0,1,2].map(i=>{
 const box=make('div','','slot'),date=make('input'),at=make('input')
 date.type='date';at.type='time'
 date.setAttribute('aria-label','Vorschlag '+(i+1)+' Datum');at.setAttribute('aria-label','Vorschlag '+(i+1)+' Uhrzeit')
 box.append(date,at);el('slotRows').append(box)
 return {date,at}
})
function slotState(l){
 const d=demos[l.id],when=z=>swiss(z.slice(0,10))+', '+z.slice(11)+' Uhr'
 el('slotInfo').textContent=!d?'':d.gewaehlt?'Bereits gebucht: '+when(d.gewaehlt):(d.zurueck?'Zurückgezogen: ':'Zur Wahl gestellt: ')+d.zeiten.map(when).join(' · ')
 el('slotUndo').hidden=!d||!!d.gewaehlt
 el('slotUndo').textContent=d?.zurueck?'Vorschläge wiederherstellen':'Vorschläge zurückziehen'
}
function showSlots(l,open){
 el('slotBox').hidden=!ready||!active(l)
 el('slotBox').open=!!open
 el('slotError').textContent=''
 let next=shift(day(),1)
 for(const {date,at} of slotRows){
  next=workday(shift(next,1))
  date.min=day();date.max=shift(day(),89);date.value=next;at.value=''
 }
 slotState(l)
}
async function slotCall(l,params,done){
 if(saving)return
 saving=true
 const buttons=[el('slotLink'),el('slotUndo')]
 buttons.forEach(b=>b.disabled=true)
 el('slotError').textContent='Speichert …'
 try{
  const result=await api({p_id:l.id,...params},'studio_demo')
  if(!result?.ok){
   el('slotError').textContent=result?.gebucht?'Der Kunde hat bereits gebucht.':result?.belegt?'Eine dieser Zeiten ist im Team schon mit einer Demo belegt.':result?.invalid?'Bitte Zeiten in den nächsten 90 Tagen wählen.':'Sitzung abgelaufen. Bitte neu anmelden.'
   return
  }
  el('slotError').textContent=''
  done(result);slotState(l)
 }catch{el('slotError').textContent='Verbindung unterbrochen. Bitte nochmals versuchen.'}
 finally{saving=false;buttons.forEach(b=>b.disabled=false)}
}
el('slotLink').onclick=()=>{
 const l=mailLead,slots=[...new Set(slotRows.filter(s=>s.date.value&&s.at.value).map(s=>s.date.value+'T'+s.at.value))].sort()
 if(!slots.length){el('slotError').textContent='Bitte mindestens eine Uhrzeit eintragen.';slotRows[0].at.focus();return}
 if(slots.some(z=>utcStamp(...z.split('T'))<=new Date())){el('slotError').textContent='Eine Zeit liegt in der Vergangenheit.';return}
 return slotCall(l,{p_aktion:'anbieten',p_zeiten:slots},result=>{
  demos[l.id]={zeiten:slots,gewaehlt:null,zurueck:false}
  insertLink('https://prometheus.coach/termin/#'+result.code)
  el('slotError').textContent='Der Link steht in der Mail.'
 })
}
el('slotUndo').onclick=()=>{
 const l=mailLead,d=demos[l.id]
 return slotCall(l,{p_aktion:d.zurueck?'wiederherstellen':'zurueckziehen'},()=>{d.zurueck=!d.zurueck})
}

/* Session. It belongs to this tab, the server decides when it ends. */
const accessKey='prometheus.sales.session',draftKey='prometheus.sales.draft'
let leaving=false
const keep=(key,value)=>{try{value?sessionStorage.setItem(key,JSON.stringify(value)):sessionStorage.removeItem(key)}catch{}}
const kept=key=>{try{return JSON.parse(sessionStorage.getItem(key))}catch{return null}}
const draftOf=()=>({account,id:current.id,outcome,fields:Object.fromEntries(['note','reason','monthly','trial','step','date','time','deadline','phase'].map(id=>[id,el(id).value])),facts:Object.fromEntries(factFields.map(n=>[n,fact(n).value]))})
// Typed text survives an expired session and returns after signing in.
const keepDraft=()=>keep(draftKey,draftOf())
function expired(){leaving=true;keep(accessKey,null);location.reload()}
el('logout').onclick=async()=>{keep(accessKey,null);keep(draftKey,null);leaving=true;try{await api({p_ende:true})}finally{location.reload()}}
el('eye').onclick=()=>{
 const show=el('pw').type==='password'
 el('pw').type=show?'text':'password'
 el('eye').setAttribute('aria-pressed',String(show))
 el('eye').setAttribute('aria-label',show?'Passwort ausblenden':'Passwort anzeigen')
}
el('contract').onclick=async()=>{
 el('menu').open=false
 try{
  const result=await api({},'studio_vertragsentwurf')
  if(!result?.docx)throw Error()
  download(new Blob([Uint8Array.from(atob(result.docx),c=>c.charCodeAt(0))],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),'Vertriebsvertrag_CB-Sports-Consulting_Entwurf.docx')
 }catch{el('notice').textContent='Der Vertragsentwurf konnte nicht geladen werden.'}
}
document.addEventListener('click',e=>{if(!el('menu').contains(e.target))el('menu').open=false})
function attachClub(l){const c=clubs.get(l.id);if(c)l.club=l.contact=c;return l}
async function signIn(ticket){
 const submit=el('login').querySelector('[type=submit]'),say=text=>{el('loginError').textContent=text}
 submit.disabled=true;say('')
 token=''
 try{
  account=el('account').value;isSeverin=account==='severin'
  if(ticket)token=ticket
  const result=ticket?await api({}):await api({p_pass:el('pw').value},isSeverin?'studio_severin':'studio_web')
  if(!result?.token){
   token='';keep(accessKey,null)
   say(ticket?'Sitzung abgelaufen. Bitte neu anmelden.':result?.pause?'Zu viele Versuche. Bitte in zehn Minuten erneut versuchen.':'Bitte Passwort prüfen.')
   return
  }
  token=result.token
  const [sales,directory]=await Promise.all([api({},'studio_sales').catch(()=>null),isSeverin?api({},'studio_vereine').catch(()=>null):null])
  ready=!!sales?.ok
  clubs=new Map(Object.entries(directory?.vereine||{}))
  leads=(result.liste||[]).map(fromRow).map(attachClub)
  for(const l of leads)if(l.own)l.sales=sales?.sales?.[l.id]||null
  for(const k of directory?.team||[]){
   const club=clubs.get(k.verein)
   if(club)club.teamLead=k
   leads.push({id:'team-'+k.id,name:k.name,ort:k.ort||'',kanton:'',own:false,tags:[],data:{},sales:{phase:k.phase},team:k,club})
  }
  el('notice').textContent=!ready?'Der Vertrieb ist gerade nicht verfügbar. Du kannst nur lesen.':isSeverin&&!directory?.ok?'Die Vereine sind gerade nicht verfügbar. Bitte später neu laden.':''
  const page=new URL(location.href)
  if(page.searchParams.has('konto')&&page.searchParams.get('konto')!==account){page.searchParams.set('konto',account);history.replaceState(history.state,'',page)}
  keep(accessKey,{account,token})
  el('who').textContent=isSeverin?'Severin':'Christian'
  el('contract').hidden=isSeverin
  el('pw').value='';el('login').hidden=true;el('app').hidden=false
  fillFilters()
  lane=firstLane(isDue)||firstLane(l=>l.own)
  render()
  const draft=kept(draftKey)
  if(draft?.account===account&&byId(draft.id)?.own){openLead(byId(draft.id),draft);el('logError').textContent='Deine Eingaben sind noch da. Bitte nochmals speichern.'}
  keep(draftKey,null)
  syncDemos()
 }catch{token='';say('Verbindung fehlgeschlagen. Bitte erneut versuchen.')}
 finally{submit.disabled=false}
}
el('login').onsubmit=e=>{e.preventDefault();return signIn()}
el('phase').replaceChildren(...Object.entries(phases).filter(([k])=>k!=='waiting').map(([k,n])=>new Option(n,k)))
async function resume(){
 const wanted=new URLSearchParams(location.search).get('konto'),old=kept(accessKey)
 if(wanted==='severin')el('account').value='severin'
 if(typeof old?.token!=='string'||!old.token||!['chris','severin'].includes(old.account)||wanted&&wanted!==old.account)return
 el('account').value=old.account
 await signIn(old.token)
}
resume().finally(()=>{el('boot').hidden=true;if(el('app').hidden)el('login').hidden=false})
