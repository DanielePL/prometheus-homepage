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
 else if(m==='studio_alle')d={ok:true,kopie:'kopie@example.org',team:[card('a','Daniele','contact',{selbst:false}),card('b','Severin','offer'),card('c','Chloé','')]}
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
 assert.equal(all('.entry').length,4);assert.equal(all('.deal').length,2);assert.match(id('lead-team-b').textContent,/Severin/);assert.doesNotMatch(id('lead-team-a').textContent,/Daniele/)
 assert(!id('who').hidden);assert.deepEqual(Array.from(id('who').options,o=>o.text),['Alle Personen','Daniele','Severin','Chloé']);id('who').value='Chloé';id('who').onchange();assert.equal(all('.deal').length,1);assert.match(all('.lane')[0].textContent,/Karte c/)
 id('who').value='Daniele';id('who').onchange();assert.equal(all('.deal').length,1);id('who').value='';id('who').onchange()
 id('lead-team-b').click();Array.from(all('#contactBar button')).find(b=>b.textContent==='Mail').click();await settle()
 assert.equal(id('mailTo').value,'b@example.org');assert.match(id('mailBody').value,/Daniele Pauli\nGründer\nPeakforce GmbH/);assert(id('slotBox').hidden);assert.match(id('copyInfo').textContent,/Severin/)
 id('mailClose').click();Array.from(all('#outcomes button')).find(b=>b.textContent==='Noch kein Entscheid').click();await settle()
 assert.equal(saved[0].p_id,'b');assert.equal(saved[0].p_phase,'decision');assert(!id('lead').open)
 console.log('Sales Leitung OK')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>w.close())
