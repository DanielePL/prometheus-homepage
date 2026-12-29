'use strict'
const el=id=>document.getElementById(id)
// The code sits behind the # and therefore never reaches a server log.
const code=location.hash.slice(1)
const minutes=15
const long=new Intl.DateTimeFormat('de-CH',{timeZone:'Europe/Zurich',weekday:'long',day:'numeric',month:'long',year:'numeric'})
const clock=new Intl.DateTimeFormat('de-CH',{timeZone:'Europe/Zurich',hour:'2-digit',minute:'2-digit'})
const label=start=>long.format(new Date(start))+', '+clock.format(new Date(start))+' Uhr'
let picked='',busy=false,booked

async function api(zeit){
 const res=await fetch('https://rzfqgjdnmbxsopeqfhth.supabase.co/rest/v1/rpc/demo_termin',{method:'POST',
  headers:{apikey:'sb_publishable_ZSR4acNvinmTf_Jg_HGJfQ_uHTvZak_','Content-Type':'application/json'},
  body:JSON.stringify({p_code:code,p_zeit:zeit||null}),cache:'no-store',signal:AbortSignal.timeout(20000)})
 if(!res.ok)throw Error()
 return res.json()
}
function show(d){
 picked=''
 el('confirm').hidden=el('slots').hidden=el('calendar').hidden=el('room').hidden=true
 if(!d?.ok){
  el('title').textContent='Dieser Link ist nicht mehr gültig'
  el('intro').textContent='Bitte auf die Einladung antworten, dann folgt ein neuer Link.'
  return
 }
 if(d.gewaehlt){
  if(d.geaendert){
   el('title').textContent='Der Termin wurde geändert'
   el('intro').textContent='Den aktuellen Stand kennt '+d.person+'. Bitte auf die Einladung antworten.'
   return
  }
  booked=d
  el('title').textContent='Der Termin ist reserviert'
  el('intro').textContent=label(d.gewaehlt.start)+' mit '+d.person+'. '+(d.link?'Wir treffen uns im Videocall. Der Link steht auch im Kalendereintrag. ':'Der Link zum Videocall folgt per Mail. ')+'Passt es doch nicht, genügt eine kurze Antwort auf die Einladung.'
  el('calendar').hidden=false
  if(/^https:\/\//.test(d.link||'')){el('room').href=el('room').textContent=d.link;el('room').hidden=false}
  return
 }
 el('title').textContent='Demotermin für '+d.name
 if(!d.zeiten.length){
  el('intro').textContent='Zurzeit ist kein vorgeschlagener Termin mehr frei. Bitte auf die Einladung antworten, dann folgen neue Vorschläge.'
  return
 }
 el('intro').textContent=minutes+' Minuten Videocall mit '+d.person+'. Bitte einen Termin wählen (Schweizer Zeit).'
 el('slots').replaceChildren(...d.zeiten.map(({zeit,start})=>{
  const b=document.createElement('button')
  b.type='button'
  b.textContent=label(start)
  b.setAttribute('aria-pressed','false')
  b.onclick=()=>{
   picked=zeit
   for(const other of el('slots').children)other.setAttribute('aria-pressed',String(other===b))
   el('confirm').disabled=false
  }
  return b
 }))
 el('slots').hidden=el('confirm').hidden=false
 el('confirm').disabled=true
}
el('confirm').onclick=async()=>{
 if(busy||!picked)return
 busy=true
 el('confirm').disabled=true
 el('error').textContent=''
 try{
  const d=await api(picked)
  show(d)
  if(d?.belegt)el('error').textContent='Dieser Termin wurde soeben vergeben. Bitte einen anderen wählen.'
  el('title').focus()
 }catch{
  el('error').textContent='Verbindung unterbrochen. Bitte nochmals versuchen.'
  el('confirm').disabled=false
 }finally{busy=false}
}
el('calendar').onclick=()=>{
 const stamp=d=>d.toISOString().replace(/[-:]|\.\d+/g,'')
 const start=new Date(booked.gewaehlt.start)
 const text=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Peakforce GmbH//Prometheus//DE','BEGIN:VEVENT',
  'UID:demo-'+stamp(start)+'@prometheus.coach','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(start),
  'DTEND:'+stamp(new Date(+start+minutes*60000)),'SUMMARY:Demo Prometheus (Videocall)','DESCRIPTION:Mit '+booked.person.replace(/[\\;,]/g,'\\$&'),
  ...(booked.link?['LOCATION:'+booked.link]:[]),'END:VEVENT','END:VCALENDAR',''].join('\r\n')
 const a=document.createElement('a')
 a.download='Demo-Prometheus.ics'
 a.href=URL.createObjectURL(new Blob([text],{type:'text/calendar;charset=utf-8'}))
 document.body.append(a)
 a.click()
 a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
async function start(){
 try{show(await api())}
 catch{
  el('intro').textContent='Verbindung unterbrochen. Bitte die Seite neu laden.'
 }
}
start()
