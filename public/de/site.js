const $=id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
function show(image,alt){
 const el=document.createElement('img')
 el.src=image;el.alt=alt
 el.onclick=()=>el.classList.toggle('big')
 $('detail').replaceChildren(el);dialog.showModal();dialog.scrollTo(0,0)
}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function menu(open){
 document.querySelector('nav').classList.toggle('open',open)
 $('menu').setAttribute('aria-expanded',open)
}
$('menu').onclick=()=>menu($('menu').getAttribute('aria-expanded')!=='true')
document.querySelector('nav').onclick=()=>menu(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
const roles=[
 ['HQ','hq.webp','Vergleiche Mitglieder, Umsatz und Besuche über alle Standorte. Öffne das Studio, das deine Aufmerksamkeit braucht.'],
 ['Management','enterprise-hell.png','Welche Schicht ist offen? Wo fehlt eine Zahlung? Die Kommandozentrale bündelt die Entscheidungen für deinen Standort.'],
 ['Desk','desk.png','Am Empfang checkst du Mitglieder ein, siehst die heutigen Verkäufe und prüfst die nächsten Kontrollgänge.'],
 ['Coach','coach-day.png','Plane Personal Training, Probetrainings und Kurse. Blende die Termine der anderen Coaches nach Bedarf ein.']
]
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
function choose(id,i){
 Array.from($(id).children).forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
}
function role(i){
 choose('roleList',i)
 roles.forEach((r,n)=>$('roleList').children[n].querySelector('span').hidden=i!==n)
 $('shot').src='assets/'+roles[i][1]
 $('shot').alt='Prometheus Enterprise · '+roles[i][0]
 if(!reduce.matches)$('shot').animate([{opacity:.4,transform:'translateY(9px)'},{opacity:1,transform:'none'}],350)
}
roles.forEach(([name,src,desc],i)=>{
 const card=document.createElement('button')
 card.className='layer';card.style.setProperty('--i',i)
 card.innerHTML='<img src="assets/'+src+'" alt=""><b>'+name+' ↗</b>'
 card.onclick=()=>{role(i);$('rollen').scrollIntoView();$('roleList').children[i].focus({preventScroll:true})}
 $('stack').append(card)
 const button=document.createElement('button')
 button.innerHTML=name+'<b>↗</b><span>'+desc+'</span>'
 button.onclick=()=>role(i)
 $('roleList').append(button)
})
role(0)
$('screen').onclick=$('zoom').onclick=()=>show($('shot').src,$('shot').alt)
$('fullCalendar').onclick=()=>show('assets/coach-day.png','Kalender im Coach-Tag')
const wave=$('wave')
for(let n=0;n<44;n++){
 const path=document.createElementNS('http://www.w3.org/2000/svg','path')
 path.setAttribute('d',`M0 ${410+n} C230 ${430-4*n} 190 ${30+n*4} 430 ${220+n*5} S720 ${420-10*n} 900 ${180+n*3}`)
 path.setAttribute('stroke','#ff792d');path.setAttribute('stroke-width','.95');path.setAttribute('fill','none')
 wave.append(path)
}
const flow=wave.animate([{transform:'translateY(-3%)'},{transform:'translateY(4%)'}],{duration:5000,direction:'alternate',iterations:Infinity,easing:'ease-in-out'})
function motion(paused){
 document.body.classList.toggle('paused',paused)
 if(paused)flow.pause();else flow.play()
 $('motion').textContent=paused?'▶':'Ⅱ'
 $('motion').setAttribute('aria-label',paused?'Animation starten':'Animation pausieren')
}
motion(reduce.matches)
$('motion').onclick=()=>motion(!document.body.classList.contains('paused'))
reduce.onchange=()=>motion(reduce.matches)

// The calendar is an isolated demo. Both views read the same appointments.
const people=['Mara','Luca','Elena','Noah']
const areas=['Kurse','Personal Training','Probetraining','Beratung','Freies Training','Outlook']
const colours=['#227bce','#e67514','#009c78','#9959dc','#d54769','#717985']
const days=['Mo 14.','Di 15.','Mi 16.','Do 17.','Fr 18.','Sa 19.','So 20.']
const titles=['Strength','Mia Keller','Erstbesuch','Abo-Beratung','Open Gym','Extern']
const events=[]
for(let d=0;d<7;d++)for(let h=0;h<7;h++){
 if((d+h*2)%5===1||d>=5&&h>=4)continue
 const coach=(d+3*h)%4,area=(d*3+h+Math.floor(d/2))%6
 const title=area===1?['Mia Keller','Ben Graf','Lina Roth','Jan Meier'][(d+Math.floor(h/6))%4]:area===0?['Strength','Pilates','Mobility'][d%3]:titles[area]
 events.push({d,h,coach,area,title})
}
const filters={}
let grouped=false
function chips(id,items){
 filters[id]=new Set(items.keys())
 items.forEach((name,i)=>{
 const b=document.createElement('button')
 b.style.setProperty('--c',colours[i]);b.textContent=name
 b.onclick=()=>{
 const selected=filters[id]
 if(selected.has(i))selected.delete(i);else selected.add(i)
 draw()
 }
 $(id).append(b)
 })
}
chips('people',people);chips('areas',areas)
function appointment(e){
 const hour=8+e.h
 $('detail').innerHTML=`<article><small>${areas[e.area]}</small><h2>${e.title}</h2><p>${days[e.d]} Dezember · ${hour}:00 – ${hour+1}:00<br>Coach ${people[e.coach]} · Zürich West</p></article>`
 dialog.showModal()
}
function draw(){
 for(const id of ['people','areas'])Array.from($(id).children).forEach((b,i)=>b.setAttribute('aria-pressed',filters[id].has(i)))
 const active=events.filter(e=>filters.people.has(e.coach)&&filters.areas.has(e.area))
 const cols=grouped?people.filter((_,i)=>filters.people.has(i)):days
 const grid=$('grid')
 grid.replaceChildren()
 if(!active.length){grid.style.minWidth='0';grid.style.display='none'}
 else grid.style.display='grid'
 grid.style.gridTemplateColumns='64px repeat('+cols.length+',minmax(0,1fr))'
 grid.style.minWidth=grouped?(64+cols.length*130)+'px':'800px'
 const cell=value=>{const el=document.createElement('div');el.textContent=value;grid.append(el);return el}
 cell(grouped?'Tag':'Zeit');cols.forEach(cell)
 for(let r=0;r<7;r++){
 cell(grouped?days[r]:String(8+r).padStart(2,'0')+':00')
 cols.forEach((_,c)=>{
 const slot=cell('');slot.className='slot'
 active.filter(e=>grouped?people[e.coach]===cols[c]&&e.d===r:e.d===c&&e.h===r).forEach(e=>{
 const b=document.createElement('button')
 b.style.setProperty('--c',colours[e.area])
 b.innerHTML=(grouped?(8+e.h)+':00 · ':'')+e.title+'<span>'+people[e.coach]+' · '+areas[e.area]+'</span>'
 b.onclick=()=>appointment(e);slot.append(b)
 })
 })
 }
 $('summary').textContent=active.length?active.length+' Termine · '+active.filter(e=>e.area===1).length+' PT-Stunden':'Keine Termine. Wähle Coaches und Bereiche aus.'
}
$('reset').onclick=()=>{filters.people=new Set(people.keys());filters.areas=new Set(areas.keys());draw()}
document.querySelectorAll('.plannerHead button').forEach((b,i)=>b.onclick=()=>{
 grouped=!!i;b.parentElement.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',el===b));draw()
})
draw()
let sauna=false
const gate=document.querySelector('.gate')
Array.from($('pass').children).forEach((button,i)=>button.onclick=()=>{
 sauna=!!i;choose('pass',i);gate.className='gate';$('permit').textContent='Bereit für Check-in'
})
document.querySelectorAll('[data-door]').forEach((button,i)=>button.onclick=()=>{
 const ok=i===0||sauna
 gate.className='gate '+(ok?'allow':'deny')
 $('zone').textContent=i?'Sauna':'Haupteingang'
 $('permit').textContent=ok?'Zutritt gewährt':'Sauna im Abo nicht enthalten'
})
const systems=[
 ['Glutz','Für Glutz eAccess prüfen wir mit deinem Installateur, welche RPC-Methode die Anlage zum Öffnen unterstützt. Die Einrichtung hängt von der konkreten Installation ab.'],
 ['Kisi','Türen werden über die Kisi-Schnittstelle zugeordnet. Für die Einrichtung benötigen wir die Freigabe für deine Anlage.'],
 ['SALTO','Welche Türen wir ansteuern können, hängt vom verwendeten SALTO-System und der verfügbaren Schnittstelle ab.'],
 ['dormakaba','Je nach Installation kommt eine Cloud-Anbindung oder eine lokal erreichbare Ambiance-Anlage infrage.'],
 ['Weitere Anlagen','Hat deine Türsteuerung einen passenden Webhook? Dann prüfen wir, ob sich darüber ein Öffnungsbefehl senden lässt.']
]
systems.forEach(([name,copy],i)=>{
 const b=document.createElement('button')
 b.textContent=name;b.onclick=()=>{choose('providers',i);$('explain').textContent=copy}
 $('providers').append(b)
})
$('providers').firstChild.click()
const pages=[['Jahresrechnung','2026'],['Bilanz','CHF 426’090'],['Jahresergebnis','CHF 58’860'],['Studiobesuche','29’720'],['Anhang','Genehmigung']]
let page=2
function read(i){
 page=(i+pages.length)%pages.length
 choose('chapters',page)
 $('page').src='assets/page-'+(page+1)+'.png'
 $('page').alt=pages[page].join(' · ')
 $('folio').textContent='Seite '+(page+1)+' / 5'
 if(!reduce.matches)$('page').animate([{transform:'perspective(900px) rotateY(-14deg)',opacity:.6},{transform:'none',opacity:1}],340)
}
pages.forEach(([title,value],i)=>{
 const b=document.createElement('button')
 b.innerHTML=title+'<b>'+value+'</b>';b.onclick=()=>read(i)
 $('chapters').append(b)
})
$('doc').onclick=()=>show($('page').src,$('page').alt)
$('prev').onclick=()=>read(page-1);$('next').onclick=()=>read(page+1);read(2)
