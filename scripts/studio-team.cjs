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
 id('mailBack').click()
 w.document.querySelector('.talkButton').click()
 id('phase').value='later'
 id('phase').dispatchEvent(new w.Event('change'))
 id('dateButton').click()
 id('nextWeek').click()
 assert.match(id('notes').elements.datum.value,/^\d{4}-\d{2}-\d{2}$/)
 id('talk').close()
 tab(1)
 await ready()
 await w.document.querySelector('[aria-pressed=false].studio').onclick()
 assert.equal(id('list').children.length,1)
 assert.match(id('error').textContent,/vergeben/)
 console.log('Studios · Anmeldung, Übernahme, Empfänger und Kalender OK')
})().finally(()=>w.close())
