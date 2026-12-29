import ClassPhone from './ClassPhone'
import { useRef, useState } from 'react'
import { Fan } from '../enterprise/Demos'
import { SIGNUP_STUDIO } from '../../lib/links'
import '../enterprise/site.css'
import './StudioDay.css'

const screens = [
  ['Booking rules', 'Booking', 'Cancellation window and automatic waitlist promotion settings'],
  ['Front desk', 'StudioClients', 'Member search and check-in at reception'],
  ['Group classes', 'StudioClasses', 'Class templates with instructors, times and capacities'],
  ['Calendar', 'Calendar-v3', 'Weekly group classes with instructors, times and booked places'],
]
const imagePath = i => '/images/studio/' + screens[i][1] + '-bright.webp'

const steps = [
  ['Class schedule', 'Six classes before lunch.', 'See which classes are filling up and where a second session might help. Each class has its own capacity, instructor and waiting list.', [
    ['06:00', 'Power yoga', '16 / 18'], ['06:30', 'Reformer', '10 / 10'], ['07:00', 'Strength', '12 / 16'], ['08:00', 'Reformer', '10 / 10'], ['09:00', 'Barre', '14 / 16'], ['10:30', 'Mat Pilates', '18 / 20']]],
  ['Mobile booking', 'Book a group class on your phone.', 'Try Tuesday at 06:00. Book a spot in Power yoga or join the waitlist for Reformer at 06:30. Open My classes to see both.', [
    ['06:00', 'Power yoga', '2 places'], ['06:30', 'Reformer', 'Join waitlist'], ['07:00', 'Strength', '4 places']]],
  ['Front desk', 'Two letters bring up Mia.', 'Your receptionist can check Mia in, see her membership and spot an open balance while the instructor gets the room ready.', [
    ['06:18', 'Ella Chen', 'Checked in'], ['06:20', 'Mia Reed', 'Active pack'], ['06:21', 'Lara Diaz', 'Checked in']]],
  ['Waitlist', 'One cancellation at 05:40.', 'The 06:30 reformer class is full. Mia is first on the waitlist with three credits left. Try a cancellation while automatic promotion is open.', [
    ['01', 'Mia Reed', '3 credits'], ['02', 'Anna Park', '5 credits'], ['03', 'Leo Cruz', '2 credits']]],
]
const names = steps.map(s => s[0])
function Preview({ index, moved = false }) {
  const rows = steps[index][3]
  return <span className="sd-board" aria-hidden="true">
    <span className="sd-top">{index < 2 ? 'Tuesday · AM' : '06:30 · Reformer'}</span>
    {rows.map(([time, name, status], i) => <span className="sd-row" key={name}>
      <span>{moved ? ['✓','01','02'][i] : time}</span><strong>{name}</strong>
      <span>{moved && !i ? 'Confirmed' : status}</span>
    </span>)}
    {index===3 && <span className="sd-capacity">
      <span>10 / 10 booked · {moved ? 2 : 3} waiting</span>
      <span className="sd-seats">{Array.from({length:10},(_,i)=><i key={i}/>)}</span>
    </span>}
  </span>
}

export default function StudioDay() {
  const viewer = useRef(null)
  const [screen, setScreen] = useState(0)
  const [active, select] = useState(3)
  const [moved, move] = useState(false)
  function show(i) {
    select(i)
    move(false)
  }
  function choose(i) {
    setScreen(i)
    viewer.current.showModal()
  }
  return <>
    <div className="pf-enterprise sd-hero">
      <div className="hero"><div className="wrap split">
        <div className="intro">
          <small>Prometheus Studio Light</small>
          <h1>Back-to-back<br/>classes.<br/><em>Time to coach.</em></h1>
          <p>Members book on their phones. Your waitlist fills open spots. Your team sees who’s coming before the next class walks in.</p>
          <div className="actions">
            <a className="cta orange" href={SIGNUP_STUDIO}>Try free for 14 days ↗</a>
            <a href="#studio-day">Explore a class ↓</a>
          </div>
          <div className="sd-price">$99 a month · One location · No card required</div>
        </div>
        <Fan names={screens.map(s => s[0])} t={en => en} choose={choose}
          renderCard={i => <img src={imagePath(i)} alt="" />}/>
      </div></div>
    </div>
    <dialog ref={viewer} className="sd-viewer" aria-labelledby="sd-screen-title"
      onClick={e => { if (e.target === e.currentTarget) viewer.current.close() }}>
      <div>
        <strong id="sd-screen-title">{screens[screen][0]} · Studio Light</strong>
        <button onClick={() => viewer.current.close()}>Close ×</button>
      </div>
      <img src={imagePath(screen)} alt={screens[screen][2]} />
      <div>
        <button onClick={() => setScreen((screen + screens.length - 1) % screens.length)}>← Previous</button>
        <span>Demo data · {screen + 1} / {screens.length}</span>
        <button onClick={() => setScreen((screen + 1) % screens.length)}>Next →</button>
      </div>
    </dialog>
    <section className="sd-day" id="studio-day" tabIndex={-1} aria-label="Interactive studio example">
      <div className="sd-tabs">{names.map((name,i) => <button key={name} aria-pressed={i===active} onClick={() => show(i)}>{name}</button>)}</div>
      {active!==1 && <div className="sd-grid">
        <div aria-live="polite">
          <span className="eyebrow">Studio Light · Example</span>
          <h2>{moved ? 'Mia gets the last spot.' : steps[active][1]}</h2>
          <p>{moved ? 'Mia moves onto the class list. Her pack now has two credits left. Anna moves to the front of the waitlist. The class is back to ten.' : steps[active][2]}</p>
          {active===3 && <button className="btn btn-primary" onClick={()=>move(!moved)}>{moved ? 'Reset example' : 'Simulate a cancellation'}</button>}
        </div>
        <div className="sd-panel"><Preview index={active} moved={moved}/></div>
      </div>}
      <div className="sd-grid studio-pocket">
        <div>
          <span className="eyebrow">Mobile booking · iPhone and Android</span>
          <h2>{steps[1][1]}</h2>
          <p>{steps[1][2]}</p>
        </div>
        <ClassPhone />
      </div>
    </section>
  </>
}
