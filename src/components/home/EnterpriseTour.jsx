import {useState,useEffect,useRef} from 'react'
import {ArrowRight,Pause,Play,ScanLine,CalendarDays,Users,LayoutDashboard,Building2,CheckCircle2,RotateCcw,Dumbbell,Flame,ChevronRight} from 'lucide-react'
import './EnterpriseTour.css'

const roles=['Desk','Management','HQ','Coach']
const texts={
 de:[
 ['Am Empfang','Mia scannt ihren QR-Code im Studio Zürich West. Der Empfang sieht den erfolgreichen Check-in.','Check-in','Mia einchecken','Letzte Check-ins','Abo aktiv','Zutritt erlaubt','Heute','Kasse','Aufgaben'],
 ['Im Studio','Die Leitung sieht, wie viele Mitglieder in den letzten 90 Minuten eingecheckt haben und was heute ansteht.','Kommandozentrale','Live im Studio','Check-ins in 90 Min.','Termine','Mitglieder','Offene Aufgaben','Umsatz'],
 ['In der Zentrale','Der Besuch zählt auch im Monatsvergleich. Die Geschäftsleitung sieht alle vier Standorte zusammen.','Standortvergleich','Diesen Monat','Besuche','Standort','Mitglieder','Umsatz','Studios'],
 ['Beim Coach','Mia hat um 09:00 Uhr ein Einzeltraining gebucht. Der Coach sieht den nächsten Termin und den restlichen Tagesplan.','Meine Sessions','Als Nächstes','Heutige Termine','Einzeltraining','Erstgespräch']
 ],
 en:[
 ['At reception','Mia scans her QR code at Zürich West. The front desk sees her check-in go through.','Check-in','Check Mia in','Recent check-ins','Active membership','Access granted','Today','Sales','Tasks'],
 ['In the gym','The manager sees how many members checked in over the last 90 minutes and what’s on the agenda.','Command centre','Live in the gym','Check-ins in 90 min','Agenda','Members','Open tasks','Revenue'],
 ['At head office','Mia’s visit also counts in the monthly report. The owner can compare all four locations.','Studio comparison','This month','Visits','Location','Members','Revenue','Studios'],
 ['With the coach','Mia booked a personal training session for 09:00. Her coach sees the next appointment and the rest of the day.','My sessions','Next up','Today’s sessions','Personal training','Consultation']
 ]}
const gyms=[['Zürich West',3210],['Bern City',2980],['Basel Nord',2640],['Luzern',2180]]
const num=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'’')
function Board({role,t,done,check}){
 const count=n=><strong key={Number(done)} className={done?'et-up':''}>{num(n+Number(done))}</strong>
 const line=(a,b,c)=><div className="et-row" key={a}><span>{a}</span><span>{b}</span><span>{c}</span></div>
 const stats=items=><div className="et-stats">{items.map(([a,b])=><div key={a}>{a}<b>{b}</b></div>)}</div>
 return <div className="et-board" key={role}>
 <div className="et-rail" aria-hidden="true"><Flame fill="currentColor"/>{[LayoutDashboard,Building2,Users,CalendarDays,ScanLine,Dumbbell].map((Icon,i)=><Icon key={i} className={i===[4,0,1,5][role]?'selected':''}/>)}</div>
 <div className="et-body">
 <div className="et-top"><b>Studio Apex {role!==2&&' / Zürich West'}</b><span>{roles[role]}　·　08:54</span></div>
 <h3>{t[2]}</h3>
 {role===0&&<>
 <button className="et-scan" onClick={check} aria-disabled={done}>
 {done?<CheckCircle2/>:<ScanLine/>}<span>Mia Keller<small>{t[5]}</small></span><b>{done?t[6]:t[3]}</b></button>
 <div className="et-box"><b>{t[4]}</b>
 {done&&<div className="et-new">{line('08:54','Mia Keller','✓')}</div>}
 {line('08:51','Leo Frey','✓')}{line('08:48','Lina Roth','✓')}{!done&&line('08:45','Ben Graf','✓')}</div>
 {stats([[t[7],count(104)],[t[8],'CHF 284'],[t[9],3]])}</>}
 {role===1&&<>
 {stats([[t[6],'1’240'],[t[7],3],[t[8],'CHF 42’680']])}
 <div className="et-box"><b>{t[3]}</b><div className="et-live">{count(48)} {t[4]}</div>
 <div className="et-bars" aria-hidden="true">{[2,3,5,4,6,7,5,8,8+Number(done)].map((v,i)=><i key={i} style={{height:v*10+'%'}}/>)}</div></div>
 <div className="et-box"><b>{t[5]}</b>{line('09:00','Mia Keller','PT')}{line('10:00','Mobility','8 / 12')}</div></>}
 {role===2&&<>
 {stats([[t[6],'4’820'],[t[8],4],[t[4],count(gyms.reduce((s,g)=>s+g[1],0))]])}
 <div className="et-box"><b>{t[3]}</b>{line(t[5],'',t[4])}
 {gyms.map(([name,v],i)=>line(name,<i className="et-meter" style={{width:v/33+'%'}}/>,i?num(v):count(v)))}</div></>}
 {role===3&&<>
 <div className="et-box et-client"><b>{t[3]}　·　09:00 – 10:00</b><div><span>MK</span><strong>Mia Keller<small>{t[5]}</small></strong></div></div>
 <div className="et-box"><b>{t[4]}</b>{line('09:00','Mia Keller','60 min')}{line('10:00','Mobility','45 min')}{line('11:00',t[6],'30 min')}{line('12:00','Strength','50 min')}</div></>}
 </div></div>
}
export default function EnterpriseTour({signup,lang='en',children}){
 const de=lang==='de'
 const [role,setRole]=useState(0),[tick,setTick]=useState(0),[playing,setPlaying]=useState(false)
 const [visible,setVisible]=useState(false),ref=useRef(null)
 useEffect(()=>{
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 setPlaying(!motion.matches)
 const stop=()=>setPlaying(false)
 motion.addEventListener('change',stop)
 const watcher=new IntersectionObserver(([e])=>setVisible(e.isIntersecting))
 watcher.observe(ref.current)
 return ()=>{watcher.disconnect();motion.removeEventListener('change',stop)}
 },[])
 function go(i,auto=false){setRole(i%4);setTick(0);setPlaying(auto)}
 useEffect(()=>{
 if(!playing||!visible)return
 const id=setInterval(()=>setTick(n=>n+1),100)
 return ()=>clearInterval(id)
 },[playing,visible])
 useEffect(()=>{if(tick>=75)go(role+1,true)},[tick,role])
 const t=texts[lang][role],done=tick>=20
 const toggle=playing?'Pause':de?'Abspielen':'Play'
 return <section className="et" id="tour" lang={lang}>
 <div className="et-copy"><div className="et-eyebrow">Prometheus Enterprise</div>
 {children ?? <>
 <h1>{de?'Dein Studio.':'Your gym.'}<br/>{de?'Vier Perspektiven.':'Four perspectives.'}<br/><em>{de?'Ein System.':'One system.'}</em></h1>
 <p>{de?'Verbinde Empfang, Training und Studioleitung. Vergleiche mehrere Standorte direkt im HQ.':'Manage check-ins, memberships, coaching and payments together. Get personal support from the Prometheus team by phone or WhatsApp.'}</p>
 <div className="et-actions"><a href={signup}>{de?'Demo anfragen':'Request a demo'} <ArrowRight size={17}/></a><a href="#switch">{de?'Ab CHF 149 / Monat':'Compare your software ↘'}</a></div>
 <div className="et-options"><a href="#pricing">Gym pricing</a><a href="/studios/">PT studios &amp; boxes</a><a href="/coach/">Coaches</a></div>
 </>}</div>
 <div ref={ref} className={'et-stage'+(playing&&visible?'':' et-paused')}>
 <div className="et-tabs">{roles.map((r,i)=><button key={r} aria-pressed={role===i} onClick={()=>go(i)}>{r}{role===i&&<i style={{width:tick/75*100+'%'}}/>}</button>)}
 <button aria-label={toggle} title={toggle} onClick={()=>setPlaying(!playing)}>{playing?<Pause/>:<Play/>}</button></div>
 <Board role={role} t={t} done={done} check={()=>{if(!done)setTick(20)}}/>
 <div className="et-comment"><div><b>{t[0]}</b><p>{t[1]}</p></div>
 <button aria-label={de?'Nächste Rolle':'Next role'} onClick={()=>go(role+1)}>{role===3?<RotateCcw/>:<ChevronRight/>}</button></div>
 <small>{de?'Vereinfachte Produktansichten mit Demodaten':'Simplified product views with demo data'}</small>
 </div></section>
}
