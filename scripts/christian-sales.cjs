// Prometheus Sales, Christian: studios only, suggestions, conflict, contract.
const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom')
const read=f=>fs.readFileSync('public/christian_leads/'+f,'utf8')
const {window:w}=new JSDOM(read('index.html'),{url:'https://example.test/christian_leads/',runScripts:'outside-only'})
const id=k=>w.document.getElementById(k),settle=async()=>{for(let i=0;i<6;i++)await new Promise(r=>setImmediate(r))}
const press=text=>{const b=Array.from(w.document.querySelectorAll('button')).find(b=>b.textContent===text);assert(b,text);b.click()}
w.scrollTo=()=>{};w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false}
let conflict=true,saved
const calls=[]
w.fetch=async(url,o)=>{
 const m=url.split('/').pop(),p=JSON.parse(o.body);calls.push(m);let d
 if(p.p_pass)d={token:'qa',liste:[['1','Fern','Genf','GE',false,false,[]],['2','Nah','Sargans','SG',false,false,[]]]}
 else if(m==='studio_profil')d={mail:'studio@example.org',telefon:'081 000 00 00'}
 else if(m==='studio_demo')d={ok:true,demos:{}}
 else if(m==='studio_sales'&&p.p_id){saved=p;d=conflict?{conflict:true}:{ok:true,revision:'n',sales:{phase:p.p_phase,monthly:p.p_monat,log:[{note:p.p_notiz,data:p.p_daten}]}}}
 else if(m==='studio_sales')d={ok:true,sales:{}}
 else if(p.p_wahl)d={ok:true,revision:'r',daten:{}}
 else if(m==='studio_vertragsentwurf')d={docx:'QQ=='}
 return {ok:true,json:async()=>structuredClone(d)}
}
;(async()=>{
 w.eval(read('app.js'));await settle()
 id('pw').value='x';await id('login').onsubmit({preventDefault(){}});await settle()
 assert(!calls.includes('studio_vereine'));assert(!id('contract').hidden)
 // An empty pipeline starts with addresses nearby, not with an empty page.
 assert.match(id('people').textContent,/Fern.*Nah/)
 id('p-2').querySelector('.add').click();await settle();id('lead-2').click();await settle();assert.equal(id('leadName').textContent,'Nah')
 assert.equal(id('contactBar').querySelector('a').href,'tel:0810000000')
 const submit=()=>id('log').onsubmit({preventDefault(){}})
 press('Interesse geweckt');await settle();assert(id('lead').open);assert.match(id('logError').textContent,/inzwischen geändert/)
 conflict=false;await submit();assert.equal(saved.p_revision,'r')
 id('lead-2').click();press('Mail');await settle()
 assert.equal(id('mailTone').value,'du');assert.equal(id('mailTo').value,'studio@example.org')
 assert.match(id('mailBody').value,/^Hoi zusammen\n/);assert.match(id('mailBody').value,/Christian Billinger\nGeschäftsentwicklung und Sales\nPeakforce GmbH/)
 id('mailClose').click();press('Offerte gesendet');id('monthly').value='249';await submit()
 w.document.querySelector('[data-view=pipeline]').click();assert.match(id('summary').textContent,/CHF 249 pro Monat/)
 id('lead-2').click();press('Zugesagt');await settle();assert.match(w.document.querySelector('.trays button').textContent,/Gewonnen 1/);assert.match(id('summary').textContent,/^0 offen$/)
 let file;w.Blob=class{constructor(p){file=p}};w.URL.createObjectURL=()=>'#';w.URL.revokeObjectURL=()=>{}
 await id('contract').onclick();assert(file)
 w.document.querySelector('[data-view=directory]').click();assert.equal(w.document.body.dataset.view,'directory');assert(id('who').hidden)
 console.log('Sales Christian OK')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>w.close())
