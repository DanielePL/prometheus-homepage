'use strict'
const el=id=>document.getElementById(id)
const tabs=Array.from(document.querySelectorAll('nav button'))
let token='', rows=[], tab=0, limit=60, saving=false
const fold=s=>(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const region=r=>/^(buchs sg|sargans|mels|grabs|sevelen|trubbach|flums|bad ragaz|walenstadt|gams|azmoos|vilters|wangs|heiligkreuz \(mels\)|flumserberg)$/.test(fold(r[2]))||(r[2]==='Buchs'&&r[3]==='SG')
async function api(params){
 const res=await fetch('https://rzfqgjdnmbxsopeqfhth.supabase.co/rest/v1/rpc/studio_web',{method:'POST',headers:{apikey:'sb_publishable_ZSR4acNvinmTf_Jg_HGJfQ_uHTvZak_','Content-Type':'application/json'},body:JSON.stringify(params),cache:'no-store',signal:AbortSignal.timeout(20000)})
 if(!res.ok)throw Error()
 return res.json()
}
function count(){
 el('status').textContent=rows.filter(r=>r[5]).length+' persönlich bekannt · '+(saving?'Speichert …':el('error').textContent?'Bitte prüfen':'Auswahl gespeichert')
}
function render(){
 const q=fold(el('search').value.trim())
 const found=rows.filter(r=>q?fold(r[1]+' '+(r[2]||'')+' '+r[3]).includes(q):[region(r),r[4],true,r[5]][tab])
 tabs.forEach((b,i)=>b.setAttribute('aria-current',String(!q&&i===tab)))
 el('info').textContent=(q?'Suchergebnis Schweiz':['Werdenberg und Sarganserland','Bereits zugeteilt','Gesamte Liste','Persönlich bekannt'][tab])+' · '+found.length
 el('list').replaceChildren()
 for(const r of found.slice(0,limit)){
  const b=document.createElement('button'), title=document.createElement('span'), ort=document.createElement('small')
  b.setAttribute('aria-pressed',String(r[5]))
  title.textContent=r[1]
  ort.textContent=[r[2]||'Ort fehlt',r[3],r[4]?'Zugeteilt':''].filter(Boolean).join(' · ')
  title.append(ort); b.append(title)
  b.onclick=async()=>{
   if(saving)return
   saving=true; count(); el('error').textContent=''
   document.querySelectorAll('#list button').forEach(x=>x.disabled=true)
   el('logout').disabled=true
   try{
    const result=await api({p_token:token,p_id:r[0],p_wahl:!r[5]})
    if(!result?.ok){location.reload();return}
    r[5]=!r[5]
    b.setAttribute('aria-pressed',String(r[5]))
   }catch{el('error').textContent='Speicherung unklar. Bitte nochmals tippen oder neu anmelden.'}
   finally{
    saving=false;count();el('logout').disabled=false
    document.querySelectorAll('#list button').forEach(x=>x.disabled=false)
    if(tab===3||!b.isConnected)render()
   }
  }
  el('list').append(b)
 }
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
