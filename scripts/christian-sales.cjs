const {JSDOM}=require('jsdom'),assert=require('node:assert/strict'),fs=require('fs')
const read=file=>fs.readFileSync('public/christian_leads/'+file,'utf8')
const {window:w}=new JSDOM(read('index.html'),{runScripts:'outside-only'})
const $=id=>w.document.getElementById(id)
w.scrollTo=()=>{}
$('talk').showModal=()=>{$('talk').open=true}
$('talk').close=()=>{$('talk').open=false}
let conflict=false, saved
w.fetch=async(url,opts)=>{
 const p=JSON.parse(opts.body)
 let data
 if(p.p_pass)data={token:'qa',liste:[['1','Test','Zürich','ZH',false,true,[],{problem:'Alt',datum:'2020-01-01',druck:'9',offen:'8'},'rev'],['2','Zwei','Bern','BE',false,true,[],{},'rev'],['3','Privat','Bern','BE',false,false,[],null,null]]}
 else if(!p.p_id)data={ok:true,sales:{2:{phase:'offer',monthly:149}}}
 else {saved=p;data=conflict?{conflict:true}:{ok:true,revision:'next',sales:{phase:p.p_phase,monthly:p.p_monat,log:[{data:p.p_daten,note:p.p_notiz}]}}}
 return {ok:true,json:async()=>data}
}
;(async()=>{
 w.eval(read('app.js'))
 $("pw").value="test"
 await $('login').onsubmit({preventDefault(){},target:$('login')})
 assert.equal($('loginerror').hidden,false)
 w.document.querySelectorAll('nav button')[3].click()
 assert.equal($('list').children.length,2,$('loginerror').textContent)
 assert.match($('totals').textContent,/149/)
 $('filters').children[1].click()
 assert.equal($('list').children.length,1)
 $('row-1').querySelector('.talkButton').click()
 $('phase').value='won';$('monthly').value='249';$('entry').value='<i>ok</i>'
 const submit=()=>$('notes').onsubmit({preventDefault(){}})
 conflict=true;await submit()
 assert.equal($('talk').open,true)
 assert.match($('noteError').textContent,/geändert/)
 conflict=false;await submit()
 assert.equal(saved.p_daten.problem,'Alt')
 assert.equal(saved.p_daten.offen,'8')
 assert.equal(saved.p_daten.druck,'9')
 assert.equal(saved.p_revision,'rev')
 assert.equal($('list').children.length,0)
 assert.match($('totals').textContent,/Gewonnen CHF 249/)
 $('stageFilter').value='won';$('stageFilter').onchange()
 $('row-1').querySelector('.talkButton').click()
 assert.equal($('entry').value,'')
 assert.equal($('log').querySelector('i'),null)
 assert.match($('log').textContent,/ok/)
 $('cancel').click()
 w.document.querySelectorAll('nav button')[2].click()
 assert.equal($('work').hidden,true)
 assert.equal($('list').querySelector('.talkButton'),null)
 console.log('Sales UI OK')
})().finally(()=>w.close())
