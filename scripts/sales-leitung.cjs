// Prometheus Sales, lead: ticket from the Werchbank, everybody's cards, own signature.
const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom')
const read=f=>fs.readFileSync('public/christian_leads/'+f,'utf8'),ticket='a'.repeat(64)
const {window:w}=new JSDOM(read('index.html'),{url:'https://example.test/christian_leads/#zutritt='+ticket,runScripts:'outside-only'})
const id=k=>w.document.getElementById(k),all=q=>Array.from(w.document.querySelectorAll(q)),settle=async()=>{for(let i=0;i<8;i++)await new Promise(r=>setImmediate(r))}
w.scrollTo=()=>{};w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false}
const card=(k,leitung,phase,x={})=>({id:k,name:'Karte '+k,produkt:'Studio',leitung,selbst:leitung==='Daniele',stand:'',revision:'r',daten:{aktion:'Schritt '+k,datum:'2026-01-05',zeit:''},sales:{phase,monthly:null},kontakt:{mail:k+'@example.org'},...x})
const saved=[]
w.fetch=async(url,o)=>{
 const m=url.split('/').pop(),p=JSON.parse(o.body);assert.equal(p.p_token,ticket);assert.equal(p.p_pass,undefined);let d
 if(m==='studio_web')d={token:ticket,liste:[['1','Frei','Bern','BE',false,false,[]],['a','Karte a','Bern','',true,false,[]]]}
 else if(m==='studio_vereine')d={ok:true,vereine:{},team:[]}
 else if(m==='studio_alle')d={ok:true,kopie:'kopie@example.org',team:[card('a','Daniele','contact',{selbst:false}),card('b','Severin','offer'),card('d','Chloé',''),card('c','Chloé','',{sales:{phase:'interest',monthly:null,log:[{at:'2026-01-05T10:00:00Z',phase:'contact',note:'Daniele: Nicht erreicht\nMailbox',data:{aktion:'Nochmals anrufen',datum:'2026-01-07'}},{at:new Date().toISOString(),phase:'interest',note:'Interesse geweckt',data:{aktion:'Nochmals anrufen',datum:'2026-01-07',offen:'7'}},{at:new Date().toISOString(),phase:'contact',note:'Daniele: Letzten Eintrag zurückgenommen',data:{}}]}})]}
 else if(m==='studio_team'){saved.push(p);d={ok:true,revision:'n',sales:{phase:p.p_phase,monthly:p.p_monat,log:[]}}}
 else if(m==='studio_demo')d={ok:true,demos:{}}
 else d={ok:true,sales:{}}
 return {ok:true,json:async()=>structuredClone(d)}
}
;(async()=>{
 w.eval(read('app.js'));await settle()
 // The ticket leaves the address bar at once.
 assert.equal(w.location.hash,'');assert.equal(w.location.search,'?konto=daniele');assert(!id('app').hidden);assert.equal(id('user').textContent,'Daniele')
 // Own deals appear once. Untouched contacts of others stay in the list.
 assert.equal(all('.entry').length,5);assert.equal(all('.deal').length,3);assert.match(id('lead-team-b').textContent,/Severin/);assert.match(id('lead-team-a').textContent,/Lead: DanieleSpricht: Daniele/)
 assert(!id('who').hidden);assert.deepEqual(Array.from(id('who').options,o=>o.text),['Alle Personen','Daniele','Severin','Chloé']);id('who').value='Chloé';id('who').onchange();assert.equal(all('.deal').length,2);assert.match(all('.lane')[2].textContent,/Karte c/)
 id('who').value='Daniele';id('who').onchange();assert.equal(all('.deal').length,1);id('who').value='';id('who').onchange()
 // The history reads as a timeline: newest first, what changed, taken back entries marked.
 id('lead-team-c').click();const past=all('#history article').map(a=>a.textContent);id('leadClose').click()
 assert.equal(past.length,2);assert.match(past[0],/^Interesse gewecktHeute, .*Interesse 7 von 10Zurückgenommen$/);assert.match(past[1],/^Nicht erreicht5\. Jan.*, 11:00 · DanieleMailbox.*Nächster Schritt · 07\.01\.2026Nochmals anrufen$/)
 id('lead-team-b').click();Array.from(all('#contactBar button')).find(b=>b.textContent==='Mail').click();await settle()
 assert.equal(id('mailTo').value,'b@example.org');assert.match(id('mailBody').value,/Daniele Pauli\nGründer\nPeakforce GmbH/);assert(id('slotBox').hidden);assert.match(id('copyInfo').textContent,/Severin/)
 id('mailClose').click();Array.from(all('#outcomes button')).find(b=>b.textContent==='Noch kein Entscheid').click();await settle()
 assert.equal(saved[0].p_id,'b');assert.equal(saved[0].p_phase,'decision');assert(!id('lead').open)
 // Who brought the lead and who talks to the customer are saved at once.
 id('lead-team-b').click();assert.equal(id('leadFrom').value,'Severin');id('note').value='Entwurf';id('talks').value='Severin und Daniele';await id('talks').onchange()
 assert.deepEqual([saved.at(-1).p_daten.lead,saved.at(-1).p_daten.spricht,saved.at(-1).p_phase],['Severin','Severin und Daniele','decision']);assert.equal(id('note').value,'Entwurf')
 assert.match(id('lead-team-b').textContent,/Lead: SeverinSpricht: Severin und Daniele/);assert.match(id('p-team-b').textContent,/Lead: Severin/)
 w.confirm=()=>true;id('leadClose').click();id('who').value='Daniele';id('who').onchange();assert.equal(all('.deal').length,2)
 console.log('Sales Leitung OK')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>w.close())
