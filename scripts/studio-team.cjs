const assert = require('node:assert/strict')
const fs = require('node:fs')
const { JSDOM } = require('jsdom')

const read = file => fs.readFileSync('public/christian_leads/' + file, 'utf8')
const {window: w} = new JSDOM(read('index.html'), {
  url:'https://example.test/christian_leads/?konto=severin',runScripts:'outside-only'
})
const id = key => w.document.getElementById(key)
const tab = i => w.document.querySelectorAll('nav button')[i].click()
const ready = () => new Promise(resolve=>setImmediate(resolve))
w.scrollTo=()=>{}
w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
w.HTMLDialogElement.prototype.close=function(){this.open=false}
const list = [
 ['1','Teststudio','Zürich','ZH',false,true,[],{},'v1'],
 ['2','Fitness Test','Bern','BE',false,false,[]]
]
const club = {sport:'Eishockey',land:'CH',prioritaet:1,ligen:['Testliga'],teams:['Testteam'],
 personen:[{rolle:'Head Coach',name:'QA Muster',funktion:'Head Coach',team:'Testteam',quelle:'https://example.org/'}],
 quellen:['https://example.org/'], stand:'2026-12-29'}
let loginMethod
const saved=[],demoCalls=[]
let demoList={}
let completeProfile
const contact = new Promise(resolve=>{completeProfile=resolve})
w.fetch=async (url,options)=>{
 const method=url.split('/').pop()
 const params=JSON.parse(options.body)
 let data
 if(params.p_pass){
  loginMethod=method
  if(method==='studio_severin')list.push(['3','Testclub','Bern','BE',false,false,[]],
   ['4','Bestehender Verein','Bern','BE',false,true,[],{aktion:'Demo nachfassen',datum:'2026-01-16'},'v1'])
  data={token:'qa',liste:list}
 }else if(method==='studio_vereine')data={ok:true,vereine:{'3':club,'4':{...club,sport:'Fussball'}},
   team:[{id:'5',name:'QA Partner',phase:'waiting',leitung:'Testleitung',stand:'Noch offen',aktion:'Rückmeldung prüfen',produkt:'Enterprise'}]}
 else if(method==='studio_profil')data=await contact
 else if(method==='studio_demo'&&params.p_id){demoCalls.push(params);data={ok:true,code:'a'.repeat(31)+demoCalls.length}}
 else if(method==='studio_demo')data={ok:true,demos:demoList}
 else if(method==='studio_sales'&&params.p_id){
  saved.push(params)
  data={ok:true,revision:'v'+(saved.length+1),sales:{phase:params.p_phase,log:[{note:params.p_notiz,data:params.p_daten}]}}
 }
 else if(method==='studio_sales')data={ok:true,sales:{'4':{phase:'demo'}}}
 else if(params.p_wahl&&params.p_id==='3')data={ok:true,revision:'verein',daten:{aktion:'Sportleitung anrufen',datum:'2027-01-08'}}
 else if(params.p_wahl)data={ok:false,belegt:true}
 else data={token:'qa',liste:list}
 return {ok:true,json:async()=>data}
}
;(async()=>{
 w.eval(read('app.js'))
 assert(id('login').hidden&&id('photos').hidden&&id('app').hidden)
 await ready()
 assert(!id('login').hidden&&id('sessionStatus').hidden)
 assert.equal(id('account').value,'severin')
 id('pw').value='fixture'
 await id('login').onsubmit({preventDefault(){},target:id('login')})
 assert.equal(loginMethod,'studio_severin')
 assert.equal(w.sessionStorage.length,1)
 const session=JSON.parse(w.sessionStorage.getItem(w.sessionStorage.key(0)))
 assert.deepEqual(session,{account:'severin',token:'qa'})
 assert.equal(id('pw').value,'')
 assert.equal(id('salesArea').hasAttribute('hidden'),false)
 assert.deepEqual(Array.from(w.document.querySelectorAll('nav button'),b=>b.textContent),['Home','Vereine','Heute','Übersicht'])
 assert.equal(w.document.querySelectorAll('.lead').length,2)
 assert.equal(w.document.querySelectorAll('button.lead').length,2)
 w.document.querySelector('.teamCard').click()
 assert(id('teamDialog').open)
 assert.equal(id('teamTitle').textContent,'QA Partner')
 assert.match(id('teamContent').textContent,/Noch offen/)
 assert.match(id('teamContent').textContent,/Rückmeldung prüfen/)
 assert.equal(id('teamDialog').querySelectorAll('input,textarea').length,0)
 id('teamDialog').close()
 assert.match(w.document.querySelector('.teamCard').textContent,/QA Partner/)
 assert.match(w.document.querySelector('.teamCard').closest('section').textContent,/Antwort ausstehend/)
 assert.match(id('list').textContent,/Bestehender Verein/)
 assert.match(id('list').textContent,/Demo nachfassen/)
 assert.match(id('list').textContent,/16.01.2026/)
 assert.equal(id('lanePicker').value,'2')
 assert.doesNotMatch(id('list').textContent,/Teststudio|Testclub/)
 id('addClub').click()
 assert.match(id('info').textContent,/1 Eishockey/)
 id('clubSport').children[2].click()
 assert.equal(id('list').children.length,1)
 id('clubSport').children[1].click()
 assert.equal(id('list').children.length,1)
 assert.equal(id('list').querySelectorAll('button').length,1)
 assert.equal(list.find(r=>r[0]==='3')[5],false)
 id('search').value='muster'
 id('search').oninput()
 assert.match(id('list').textContent,/Testclub/)
 await id('list').querySelector('button').onclick()
 assert.match(id('list').textContent,/Sportleitung anrufen · 08.01.2027/)
 tab(0)
 assert.equal(w.document.querySelectorAll('.lead').length,3)
 assert.match(id('list').textContent,/Testclub/)
 assert.doesNotMatch(id('list').textContent,/Teststudio/)
 tab(1)
 Array.from(w.document.querySelectorAll('.clubRecord button')).find(b=>b.textContent==='Mail verfassen').click()
 assert.equal(id('mailTone').value,'sie')
 assert.match(id('mailBody').value,/^Guten Tag\n/)
 assert.equal(id('mailPeople').children.length,1)
 id('mailBack').click()
 id('roleFilter').value='Athletik'
 id('roleFilter').onchange()
 assert.equal(id('list').children.length,0)
 id('salesArea').value='gyms'
 id('salesArea').onchange()
 assert.equal(id('list').children.length,2)
 tab(3)
 assert(id('contract').hidden)
 tab(0)
 assert(w.document.querySelector('.lead'))
 id('displayMode').click()
 w.document.querySelector('.compose').click()
 const to=id('mailTo')
 to.value='leitung@example.org'
 to.dispatchEvent(new w.Event('input'))
 completeProfile({mail:'info@example.org',website:'https://example.org/'})
 await ready()
 assert.equal(to.value,'leitung@example.org')
 id('restoreMail').click()
 assert.equal(to.value,'info@example.org')
 // Studio: informal, full sender block, phone only from this device.
 assert.equal(id('mailTone').value,'du')
 assert.match(id('mailBody').value,/^Hoi zusammen\n/)
 assert.match(id('mailBody').value,/Severin Blindenbacher\nLeitung Prometheus Teams\nPeakforce GmbH\n/)
 id('mailPhone').value='+41 00 000 00 00'
 id('mailPhone').oninput()
 assert.match(id('mailBody').value,/8702 Zollikon\n\+41 00 000 00 00\nprometheus.coach$/)
 id('mailTone').value='sie';id('mailTone').onchange()
 for(const option of Array.from(id('mailChoice').options)){
  id('mailChoice').value=option.value;id('mailChoice').onchange()
  assert.match(id('mailBody').value,/^Guten Tag\n/)
  assert.doesNotMatch(id('mailSubject').value+id('mailBody').value,/\b(du|dir|dich|dein\w*|ihr|euch|eure?\w*)\b|\{\w+\}/)
 }
 id('mailFirst').value='QA Muster';id('mailFirst').oninput()
 assert.match(id('mailBody').value,/^Guten Tag QA Muster\n/)
 // Edited text survives when the change of tone is declined.
 id('mailBody').value+=' x';w.confirm=()=>false
 id('mailTone').value='du';id('mailTone').onchange()
 assert.equal(id('mailTone').value,'sie');assert.match(id('mailBody').value,/ x$/)
 assert(id('mailSent').hidden)
 await id('copyMail').onclick()
 assert.equal(id('mailSent').hidden,false)
 assert.equal(saved.length,0)
 await id('sentYes').onclick()
 assert.equal(saved[0].p_phase,'contact')
 assert.match(saved[0].p_notiz,/^Mail gesendet: .+\nAn: info@example.org$/)
 assert.equal(saved[0].p_daten.aktion,'Mail nachfassen')
 assert(![0,6].includes(new Date(saved[0].p_daten.datum).getUTCDay()))
 assert.equal(id('mailbox').open,false)
 // An open lead cannot be saved without step and date.
 w.document.querySelector('.talkButton').click()
 id('done').click()
 const submit=()=>id('notes').onsubmit({preventDefault(){}})
 await submit()
 assert.match(id('noteError').textContent,/nächsten Schritt/)
 id('nextStep').value='Zurückrufen';id('nextStep').onchange()
 await submit()
 assert.match(id('dateError').textContent,/Datum/)
 assert.equal(saved.length,1)
 id('dateButton').click();id('tomorrow').click()
 await submit()
 assert.equal(saved.length,2);assert.equal(id('talk').open,false)
 // Mail from an open conversation keeps the typed note and a planned step.
 w.document.querySelector('.talkButton').click()
 id('entry').value='Notiz'
 id('contactMail').click()
 await id('copyMail').onclick()
 assert.match(id('mailFollow').selectedOptions[0].textContent,/Geplant lassen: Zurückrufen/)
 await id('sentYes').onclick()
 assert.equal(saved[2].p_daten.aktion,'Zurückrufen')
 assert(id('talk').open);assert.equal(id('entry').value,'Notiz')
 id('talk').close()
 w.document.querySelector('.talkButton').click()
 id('phase').value='later'
 id('phase').dispatchEvent(new w.Event('change'))
 id('dateButton').click()
 id('nextWeek').click()
 assert.match(id('notes').elements.datum.value,/^\d{4}-\d{2}-\d{2}$/)
 id('talk').close()
 // Demo needs a time and gives a calendar file in UTC.
 const fire=(node,name)=>node.dispatchEvent(new w.Event(name,{bubbles:true}))
 const set=(name,value)=>{const field=id('notes').elements[name];field.value=value;fire(field,'input');fire(field,'change')}
 w.document.querySelector('.talkButton').click()
 id('done').click()
 id('phase').value='booked';fire(id('phase'),'change')
 assert.equal(id('nextStep').value,'Demo durchführen')
 set('datum','2030-07-05')
 await submit()
 assert.match(id('noteError').textContent,/Uhrzeit/)
 assert(id('demoInvite').hidden)
 set('zeit','14:30')
 assert.equal(id('demoInvite').hidden,false)
 w.TextEncoder=TextEncoder
 let blob
 w.Blob=class{constructor(parts){blob=parts.join('')}}
 w.URL.createObjectURL=()=>'#';w.URL.revokeObjectURL=()=>{}
 id('demoInvite').click()
 assert.match(blob,/DTSTART:20300705T123000Z\r\nDTEND:20300705T124500Z/)
 set('datum','2030-01-07');id('demoInvite').click()
 assert.match(blob,/DTSTART:20300107T133000Z/)
 await submit()
 assert.equal(saved.at(-1).p_phase,'booked');assert.equal(saved.at(-1).p_daten.zeit,'14:30')
 assert.match(id('list').textContent,/07\.01\.2030, 14:30 Uhr/)
 w.document.querySelector('.compose').click()
 assert.match(id('mailBody').value,/Demo am Montag, 7\. Januar 2030 um 14:30 Uhr per Videocall\./)
 id('mailBack').click()
 // A trial needs an end, plans the closing talk before it and stays visible.
 w.document.querySelector('.talkButton').click()
 id('done').click()
 id('phase').value='trial';fire(id('phase'),'change')
 assert.equal(id('trialEnd').hidden,false)
 set('testende','2030-02-10')
 assert.equal(id('notes').elements.datum.value,'2030-02-01')
 assert.equal(id('nextStep').value,'Entscheid vor Ablauf abholen')
 set('datum','2030-02-11');await submit()
 assert.match(id('noteError').textContent,/nach dem Testende/)
 set('datum','2030-02-01');await submit()
 assert.equal(saved.at(-1).p_phase,'trial');assert.equal(saved.at(-1).p_daten.testende,'2030-02-10')
 assert.match(id('list').textContent,/Testphase endet · 10\.02\.2030/)
 w.document.querySelector('.compose').click()
 assert.match(id('mailBody').value,/endet am Sonntag, 10\. Februar 2030\./)
 // Offered slots: the link goes above the greeting and a newer one replaces it.
 await id('slotLink').onclick()
 assert.equal(demoCalls.length,0);assert.match(id('slotError').textContent,/Uhrzeit/)
 const at=w.document.querySelectorAll('.slot input[type=time]')
 at[0].value='10:00';at[2].value='14:30'
 await id('slotLink').onclick()
 assert.equal(demoCalls[0].p_zeiten.length,2)
 assert.match(id('mailBody').value,/direkt einen Termin wählen:\nhttps:\/\/prometheus\.coach\/termin\/#a{31}1\n\nBeste Grüsse/)
 await id('slotLink').onclick()
 assert.match(id('mailBody').value,/#a{31}2\n/);assert.doesNotMatch(id('mailBody').value,/#a{31}1/)
 id('mailTone').value='sie';id('mailTone').onchange()
 assert.match(id('mailBody').value,/Hier können Sie direkt einen Termin wählen:\n.*2\n\nFreundliche/)
 await id('slotUndo').onclick()
 assert.equal(demoCalls.at(-1).p_aktion,'zurueckziehen');assert.match(id('slotUndo').textContent,/wiederherstellen/)
 await id('slotUndo').onclick()
 id('mailBack').click()
 assert.match(id('list').textContent,/2 Termine zur Wahl gestellt/)
 // A booking through the link arrives without a reload.
 Object.defineProperty(w.document,'hidden',{value:false,configurable:true})
 fire(w.document,'visibilitychange')
 await ready();await ready()
 demoList={'1':{zeiten:demoCalls[0].p_zeiten,gewaehlt:'2030-03-04T10:00',zurueck:false,revision:'kunde',daten:{aktion:'Demo durchführen',datum:'2030-03-04',zeit:'10:00'},sales:{phase:'booked',log:[]}}}
 fire(w.document,'visibilitychange')
 await ready();await ready()
 Object.defineProperty(w.document,'hidden',{value:true,configurable:true})
 assert.match(id('status').textContent,/Demotermin gebucht: Teststudio/)
 assert.match(id('list').textContent,/04\.03\.2030, 10:00 Uhr/);assert.match(id('list').textContent,/Vom Kunden gebucht/)
 tab(1)
 await ready()
 await w.document.querySelector('[aria-pressed=false].studio').onclick()
 assert.equal(id('list').children.length,1)
 assert.match(id('error').textContent,/vergeben/)
 console.log('Studios · Anmeldung, Übernahme, Empfänger und Kalender OK')
})().finally(()=>w.close())
