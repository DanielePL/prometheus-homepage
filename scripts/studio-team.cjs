// Prometheus Sales, Severin: clubs, lead panel, mail, demo booking, session.
const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom')
const read=f=>fs.readFileSync('public/christian_leads/'+f,'utf8')
const {window:w}=new JSDOM(read('index.html'),{url:'https://example.test/christian_leads/?konto=severin',runScripts:'outside-only'})
const id=k=>w.document.getElementById(k),all=q=>Array.from(w.document.querySelectorAll(q))
const settle=async()=>{for(let i=0;i<6;i++)await new Promise(r=>setImmediate(r))}
const press=(text,root=w.document)=>{const b=Array.from(root.querySelectorAll('button')).find(b=>b.textContent===text);assert(b,'Knopf fehlt: '+text);return b.click()}
const go=v=>w.document.querySelector(`[data-view=${v}]`).click()
const zurich=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich'}),today=zurich.format(new Date())
w.scrollTo=()=>{};w.TextEncoder=TextEncoder
w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
w.HTMLDialogElement.prototype.close=function(){this.open=false}
const club={sport:'Eishockey',land:'CH',prioritaet:1,ligen:['Testliga'],teams:['A'],mail:'info@example.org',telefon:'+41 00 000 00 00',website:'javascript:alert(1)',
 personen:[{rolle:'Head Coach',name:'QA Muster',funktion:'Head Coach',team:'A',quelle:'https://example.org/'}],quellen:['https://example.org/'],stand:'2026-12-29'}
const list=[['1','Teststudio','Zürich','ZH',false,false,[]],['3','Testclub','Bern','BE',false,false,[]],
 ['4','Alter Verein','Bern','BE',false,true,[],{aktion:'Demo nachfassen',datum:'2026-01-16',druck:'9'},'v1']]
const saved=[],teamSaved=[],demoCalls=[],logs={}
let demoList={},answer=null,taken=false,loginMethod
w.fetch=async(url,o)=>{
 const m=url.split('/').pop(),p=JSON.parse(o.body);let d
 if(p.p_pass){loginMethod=m;assert.equal(p.p_token,undefined);d={token:'qa',liste:list}}
 else if(p.p_token!=='qa')d=null
 else if(m==='studio_vereine')d={ok:true,vereine:{3:club,4:{...club,sport:'Fussball'}},team:[{id:'5',name:'QA Partner',phase:'waiting',leitung:'Testleitung',stand:'Noch offen',aktion:'Rückmeldung prüfen',produkt:'Enterprise',revision:'t1',daten:{aktion:'Rückmeldung prüfen',datum:'',zeit:''},sales:{phase:'interest',monthly:null}}]}
 else if(m==='studio_team'){teamSaved.push(p);d={ok:true,revision:'t'+(teamSaved.length+1),sales:{phase:p.p_phase,monthly:p.p_monat,log:[]}}}
 else if(m==='studio_profil')d={mail:'studio@example.org'}
 else if(m==='studio_demo'){if(p.p_id){demoCalls.push(p);d={ok:true,code:'a'.repeat(31)+demoCalls.length}}else d={ok:true,link:'https://example.org/raum',demos:demoList}}
 else if(m==='studio_sales'&&p.p_id){
  if(answer){d=answer;answer=null;if(d==='expired')d=null}
  else{saved.push(p);(logs[p.p_id]??=[]).push({at:new Date().toISOString(),phase:p.p_phase,note:p.p_notiz,data:p.p_daten});d={ok:true,revision:'r'+saved.length,sales:{phase:p.p_phase,monthly:p.p_monat,deadline:p.p_frist,log:logs[p.p_id]}}}
 }else if(m==='studio_sales')d={ok:true,sales:{4:{phase:'demo'}}}
 else if(p.p_wahl===true)d=taken?{ok:false,belegt:true}:{ok:true,revision:'neu',daten:{}}
 else if(p.p_wahl===false)d={ok:true}
 else d={token:'qa',liste:list}
 return {ok:true,json:async()=>structuredClone(d)}
}
const show=v=>Object.defineProperty(w.document,'hidden',{value:!v,configurable:true})
const submit=()=>id('log').onsubmit({preventDefault(){}})
;(async()=>{
 w._virtualConsole?.removeAllListeners('jsdomError')
 show(true);w.eval(read('app.js'));await settle()
 assert(!id('login').hidden&&id('app').hidden);assert.equal(id('account').value,'severin')
 id('eye').click();assert.equal(id('pw').type,'text')
 id('pw').value='fixture';await id('login').onsubmit({preventDefault(){}});await settle()
 assert.equal(loginMethod,'studio_severin');assert.equal(id('pw').value,'')
 assert.deepEqual(JSON.parse(w.sessionStorage.getItem('prometheus.sales.session')),{account:'severin',token:'qa'})
 // The board opens first. The due filter leaves only what is late.
 assert.equal(id('due').textContent,'Fällig 1');id('due').click();assert.equal(all('.deal').length,1);assert.match(all('.deal')[0].textContent,/Alter VereinDemo nachfassenLead: SeverinSpricht: SeverinSeit 16\.01\.2026/)
 id('due').click();assert.equal(id('lead-team-5').draggable,true)
 id('lead-team-5').click();assert(!id('log').hidden&&id('take').hidden&&!id('remove').hidden);assert.match(id('next').textContent,/Noch offen/);assert.equal(id('leadFrom').value,'Testleitung');assert.equal(id('step').value,'Rückmeldung prüfen')
 id('leadClose').click()
 // Pipeline: six columns, shared lead under interest.
 go('pipeline');assert.deepEqual(all('.lane h3').map(h=>h.firstChild.textContent),['Neu','Kontakt','Interesse','Demo','Offerte','Testphase'])
 assert.match(all('.lane')[2].textContent,/QA Partner/);assert.match(all('.lane')[3].textContent,/Alter Verein/)
 // Contacts: search by person, open in place, take over without a window.
 id('search').value='muster testliga';id('search').oninput();assert.equal(all('.entry').length,2)
 id('kind').value='Eishockey';id('kind').oninput();assert.equal(all('.entry').length,1)
 id('p-3').querySelector('button').click();assert(!id('lead').open);assert.match(id('p-3').textContent,/QA Muster/);assert.equal(all('a[href^=javascript]').length,0)
 press('+');await settle();assert(!id('lead').open);assert.match(all('.lane')[0].textContent,/Testclub/)
 // Undone take-over is possible while nothing is recorded.
 press('Rückgängig');await settle();assert(!id('lead-3'));press('Rückgängig');await settle();assert(id('lead-3'))
 id('kind').value='';id('search').value='';id('search').oninput()
 id('lead-3').click();assert.equal(id('leadName').textContent,'Testclub');assert(!id('remove').hidden);assert.match(id('profile').textContent,/QA Muster/)
 // One tap fills phase, step and date.
 id('note').value='<i>Trainer</i>';await submit();assert.match(id('logError').textContent,/nächste Schritt/)
 const scale=n=>all('#offenScale button')[n-1].click()
 scale(7);assert.equal(all('#offenScale .on').length,7);scale(7);assert.equal(all('#offenScale .on').length,0);scale(8)
 press('Interesse geweckt');await settle()
 assert.equal(saved[0].p_phase,'interest');assert.equal(saved[0].p_notiz,'Interesse geweckt\n<i>Trainer</i>');assert.equal(saved[0].p_daten.aktion,'Demo vereinbaren');assert.equal(saved[0].p_daten.offen,'8');assert.match(id('lead-3').textContent,/Interesse 8/)
 assert(![0,6].includes(new Date(saved[0].p_daten.datum).getUTCDay()));assert(!id('lead').open)
 // Undo writes the earlier state back.
 press('Rückgängig');await settle();assert.equal(saved[1].p_phase,'');assert.equal(saved[1].p_daten.aktion,undefined)
 id('lead-3').click();assert.equal(all('#history i').length,0);assert.match(id('history').textContent,/<i>Trainer/)
 // The step menu always shows every step, also when one is filled in.
 id('step').value='Etwas anderes';id('stepOpen').click();assert(!id('stepList').hidden&&all('#stepList button').length>9)
 all('#stepList button')[2].click();assert(id('stepList').hidden);assert.equal(id('step').value,'Demo durchführen');id('step').value=''
 const drag=async(card,box)=>{
  const fire=(node,type)=>{const e=new w.Event(type,{bubbles:true,cancelable:true});e.dataTransfer={setData(){}};node.dispatchEvent(e);return e}
  fire(card,'dragstart');const over=fire(box,'dragover').defaultPrevented;if(over)fire(box,'drop');fire(card,'dragend');await settle();return over
 }
 // A card with a history goes back to the list and keeps it. Undo and + bring it back.
 press('Zurück in die Liste');await settle();assert(!id('lead').open);assert.equal(saved.at(-1).p_phase,'list');assert(!id('lead-3'));assert(id('p-3').querySelector('.add'))
 press('Rückgängig');await settle();assert(id('lead-3'));id('lead-3').querySelector('.back').click();await settle();assert(!id('lead-3'))
 id('p-3').querySelector('.add').click();await settle();assert.match(all('.lane')[0].textContent,/Testclub/);assert.equal(saved.at(-1).p_phase,'')
 // By dragging: board to list, list to column.
 const aside=w.document.querySelector('aside');id('lead-3').ondragstart({dataTransfer:{setData(){}}});let ok=false;aside.ondragover({preventDefault(){ok=true}});await aside.ondrop({preventDefault(){}});await settle();assert(ok&&!id('lead-3'))
 id('lead-3')||await drag(id('p-3'),all('.lane')[2]);await settle();assert.match(all('.lane')[2].textContent,/Testclub/)
 id('lead-3').querySelector('.back').click();await settle();id('p-3').querySelector('.add').click();await settle();id('lead-3').click()
 // Demo needs date and time, collisions are explained.
 press('Demo vereinbart');await submit();assert.match(id('logError').textContent,/Datum/)
 id('date').value='2030-07-05';await submit();assert.match(id('logError').textContent,/Uhrzeit/)
 id('time').value='14:30';answer={belegt:true};await submit();assert.match(id('logError').textContent,/bereits eine Demo/);assert(id('lead').open)
 await submit();assert.equal(saved.at(-1).p_phase,'booked');assert.equal(saved.at(-1).p_daten.zeit,'14:30')
 let blob;w.Blob=class{constructor(p){blob=p.join('')}};w.URL.createObjectURL=()=>'#';w.URL.revokeObjectURL=()=>{}
 id('lead-3').click();press('In den Kalender eintragen');assert.match(blob,/DTSTART:20300705T123000Z\r\nDTEND:20300705T124500Z[^]*LOCATION:https:\/\/example.org\/raum/)
 assert.equal(id('next').querySelector('a').href,'https://example.org/raum')
 press('Mail');assert.match(id('mailBody').value,/Demo am Freitag, 5\. Juli 2030 um 14:30 Uhr per Videocall\.[^]*zum Videocall:\nhttps:\/\/example\.org\/raum\n/);id('mailClose').click()
 // Trial ends, closing talk one week before.
 press('Demo durchgeführt');await settle();id('lead-3').click();press('Testphase gestartet')
 id('trial').value='2030-08-11';id('trial').onchange();assert.equal(id('date').value,'2030-08-02')
 id('date').value='2030-08-12';await submit();assert.match(id('logError').textContent,/nach dem Ende/)
 id('date').value='2030-08-02';id('monthly').value="1'190";await submit()
 assert.equal(saved.at(-1).p_monat,1190);assert.equal(saved.at(-1).p_daten.testende,'2030-08-11')
 go('pipeline');assert.match(all('.lane')[5].textContent,/Testclub/)
 // Lost needs a reason and clears the plan. It can be taken up again.
 id('lead-3').click();press('Kein Interesse');assert(id('plan').hidden);await submit();assert.match(id('logError').textContent,/Grund/)
 id('reason').value='Preis';id('reason').onchange();await settle();assert.equal(saved.at(-1).p_notiz,'Kein Interesse: Preis');assert.equal(saved.at(-1).p_daten.datum,'')
 assert.match(all('.trays button')[2].textContent,/Verloren 1/);all('.trays button')[2].click();assert.match(id('content').textContent,/Testclub/)
 id('lead-3').click();press('Wieder aufnehmen');await settle();assert.equal(saved.at(-1).p_phase,'contact');assert.equal(all('.lane').length,7);all('.trays button')[2].click();assert.equal(all('.lane').length,6)
 // Dragging: saves at once with step and date, undo restores, own column is inert.

 let n=saved.length
 // Shared cards move the same way, through their own endpoint.
 assert(await drag(id('lead-team-5'),all('.lane')[4]));assert.equal(saved.length,n);assert.equal(teamSaved[0].p_id,'5');assert.equal(teamSaved[0].p_revision,'t1');assert.equal(teamSaved[0].p_phase,'offer');assert.match(all('.lane')[4].textContent,/QA Partner/)
 press('Rückgängig');await settle();assert.equal(teamSaved[1].p_revision,'t2');assert.equal(teamSaved[1].p_phase,'interest');assert.equal(teamSaved[1].p_daten.aktion,'Rückmeldung prüfen')
 assert.equal(await drag(id('lead-3'),all('.lane')[1]),false);assert.equal(await drag(id('lead-3'),all('.lane')[1]),false);assert(await drag(id('lead-3'),all('.lane')[0]));assert.equal(saved.at(-1).p_phase,'');press('Rückgängig');await settle();assert.equal(id('lead-3').querySelector('a').href,'tel:+41000000000');assert.equal(saved.length,n+2)
 assert(await drag(id('lead-3'),all('.lane')[4]));assert.equal(saved.at(-1).p_phase,'offer');assert.equal(saved.at(-1).p_daten.aktion,'Offerte nachfassen');assert(saved.at(-1).p_daten.datum>today);assert.match(all('.lane')[4].textContent,/Testclub/)
 press('Rückgängig');await settle();assert.equal(saved.at(-1).p_phase,'contact');assert.match(all('.lane')[1].textContent,/Testclub/)
 // The date changes on the card itself.
 const chip=id('lead-3').querySelector('input[type=date]');chip.value='2030-05-06';chip.onchange();await settle();assert.equal(saved.at(-1).p_daten.datum,'2030-05-06');assert.equal(saved.at(-1).p_phase,'contact');assert(!id('lead').open)
 press('Rückgängig');await settle()
 // Demo and loss need details, so the panel opens and nothing is saved yet.
 n=saved.length;await drag(id('lead-3'),all('.lane')[3]);assert(id('lead').open);assert.equal(id('step').value,'Demo durchführen');assert.equal(saved.length,n)
 w.confirm=()=>true;id('leadClose').click();await drag(id('lead-3'),all('.trays button')[2]);assert(!id('reasonRow').hidden);id('leadClose').click();assert.equal(saved.length,n)
 // A refused move leaves the card where it was.
 answer={conflict:true};await drag(id('lead-3'),all('.lane')[4]);assert.match(id('notice').textContent,/inzwischen geändert/);assert.match(all('.lane')[1].textContent,/Testclub/)
 // Unknown stored answers stay untouched.
 id('lead-4').click();press('Offerte gesendet');await settle();assert(id('lead').open);id('monthly').value='99';await submit();assert.equal(saved.at(-1).p_daten.druck,'9')
 // Mail: every template formal and informal, own edits are protected.
 id('lead-3').click();press('Mail');await settle()
 assert.equal(id('mailTo').value,'info@example.org');assert.equal(id('mailTone').value,'sie');w.confirm=()=>true
 for(const o of Array.from(id('mailChoice').options)){id('mailChoice').value=o.value;id('mailChoice').onchange()
  assert.match(id('mailBody').value,/^Guten Tag\n/);assert.doesNotMatch(id('mailSubject').value+id('mailBody').value,/\b(du|dir|dich|dein\w*|ihr|euch|eure?\w*)\b|\{\w+\}/)}
 id('mailTone').value='du';id('mailTone').onchange()
 for(const o of Array.from(id('mailChoice').options)){id('mailChoice').value=o.value;id('mailChoice').onchange();assert.match(id('mailBody').value,/^Hoi zusammen\n/);assert.doesNotMatch(id('mailBody').value,/\{\w+\}|\bIhnen\b/)}
 assert.match(id('mailBody').value,/Severin Blindenbacher\nLeitung Prometheus Teams\nPeakforce GmbH\n/)
 id('mailPhone').value='+41 00 000 00 00';id('mailPhone').oninput();assert.match(id('mailBody').value,/8702 Zollikon\n\+41 00 000 00 00\nprometheus.coach$/)
 id('mailBody').value+=' x';w.confirm=()=>false;id('mailTone').value='sie';id('mailTone').onchange();assert.equal(id('mailTone').value,'du');assert.match(id('mailBody').value,/ x$/)
 id('mailClose').click();id('note').value='Getippt'
 // Offered slots, then the mail is recorded and typed text stays.
 press('Demo anbieten');assert(id('slotBox').open)
 await id('slotLink').onclick();assert.equal(demoCalls.length,0);assert.match(id('slotError').textContent,/Uhrzeit/)
 const at=all('.slot input[type=time]');at[0].value='10:00';at[2].value='14:30';await id('slotLink').onclick()
 assert.equal(demoCalls[0].p_zeiten.length,2);assert.match(id('mailBody').value,/direkt einen Termin wählen:\nhttps:\/\/prometheus\.coach\/termin\/#a{31}1\n\nFreundliche/)
 await id('slotLink').onclick();assert.match(id('mailBody').value,/#a{31}2\n/);assert.doesNotMatch(id('mailBody').value,/#a{31}1/)
 await id('slotUndo').onclick();assert.equal(demoCalls.at(-1).p_aktion,'zurueckziehen');await id('slotUndo').onclick()
 const before=saved.length;await id('copyMail').onclick();assert.equal(saved.length,before);assert(!id('mailSent').hidden)
 await id('sentYes').onclick();assert.match(saved.at(-1).p_notiz,/^Mail gesendet: .+\nAn: info@example.org$/)
 assert.equal(id('note').value,'Getippt');assert.equal(id('step').value,'Mail nachfassen')
 w.confirm=()=>true;id('leadClose').click()
 // A booking by the customer arrives without a reload.
 const visible=v=>Object.defineProperty(w.document,'hidden',{value:!v,configurable:true}),ping=async()=>{w.document.dispatchEvent(new w.Event('visibilitychange'));await settle()}
 visible(true);await ping()
 demoList={3:{zeiten:demoCalls[0].p_zeiten,gewaehlt:'2030-03-04T10:00',zurueck:false,revision:'kunde',daten:{aktion:'Demo durchführen',datum:'2030-03-04',zeit:'10:00'},sales:{phase:'booked',log:[]}}}
 await ping();visible(false)
 assert.match(id('toast').textContent,/Demo gebucht: Testclub/);assert.match(all('.lane')[3].textContent,/Vom Kunden gebucht/)
 // Typed text survives an expired session.
 id('lead-4').click();id('note').value='Nicht verlieren';answer='expired';await submit()
 const draft=JSON.parse(w.sessionStorage.getItem('prometheus.sales.draft'));assert.equal(draft.fields.note,'Nicht verlieren');assert.equal(w.sessionStorage.getItem('prometheus.sales.session'),null)
 id('pw').value='fixture';await id('login').onsubmit({preventDefault(){}});await settle();assert(id('lead').open);assert.equal(id('note').value,'Nicht verlieren')
 id('leadClose').click()
 // Straight from the list into a column. A contact taken by somebody else says so.
 w.confirm=()=>true;taken=true;await drag(id('p-1'),all('.lane')[1]);assert.match(id('notice').textContent,/vergeben/);assert(!id('p-1'))
 console.log('Sales Severin OK')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>w.close())
