import { useState } from 'react'
import { BatteryFull, Check, Signal, Wifi } from 'lucide-react'
import './ClassPhone.css'

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const classes = [
  ['06:00', 'Power yoga', 'Ella', 2],
  ['06:30', 'Reformer', 'Noah', 0],
  ['07:00', 'Strength', 'Luca', 4],
  ['08:00', 'Reformer', 'Noah', 0],
  ['09:00', 'Barre', 'Sara', 2],
  ['10:30', 'Mat Pilates', 'Ella', 2],
]

export default function ClassPhone() {
  const [day, choose] = useState(1)
  const [mine, filter] = useState(false)
  const [saved, save] = useState({})
  const [notice, announce] = useState('')
  const date = i => days[i] + ', Jan ' + (4+i)
  const bookings = Object.keys(saved).length
  return <section className="class-phone" aria-label="Group class booking demo">
    <div className="cp-status" aria-hidden="true">05:35<i/><Signal size={14}/><Wifi size={14}/><BatteryFull size={17}/></div>
    <div className="cp-head"><strong>Group classes</strong><span>January</span></div>
    <div className="cp-tabs">
      {['Schedule', 'My classes'].map((name,i) => <button key={name} aria-pressed={mine===!!i}
        onClick={() => {filter(!!i); announce('')}}>{name}{i ? ' ('+bookings+')' : ''}</button>)}
    </div>
    {!mine && <div className="cp-days">{days.map((name,i) =>
      <button key={name} aria-label={date(i)} aria-pressed={day===i} onClick={() => {choose(i); announce('')}}>
        {name}<strong>{i+4}</strong>
      </button>)}</div>}
    <div role="status" className="cp-notice">{notice || (mine ? 'Your week' : date(day)+' · Morning')}</div>
    <div className="cp-list" tabIndex={0} aria-label="Class list">
      {mine && !bookings && <p>Choose a class from the schedule to see it here.</p>}
      {days.map((_,d) => (mine || d===day) && classes.map(([time,name,coach,free],i) => {
        const key = d+'-'+i
        const status = saved[key]
        if (mine && !status) return null
        const places = d===1 ? free : (d+i)%5
        const action = status ? (places ? 'Cancel booking' : 'Leave waitlist') : places ? 'Book class' : 'Join waitlist'
        const detail = date(d)+' · '+time+' · '+name
        function toggle() {
          const next = {...saved}
          if (status) delete next[key]
          else next[key] = places ? 'Booked' : 'Waitlisted'
          save(next)
          announce((next[key] || (places ? 'Booking cancelled' : 'Left waitlist'))+' · '+name+' '+time)
        }
        return <div key={key} className="cp-card">
          <small>{mine && days[d]+' · '}{time} · {coach}</small>
          <strong>{name}</strong>
          <div><span>{status ? <><Check size={14}/>{status}</> : places ? places+(places===1?' spot':' spots') : 'Full'}</span>
            <button aria-label={action+' · '+detail} onClick={toggle} className={status || !places ? 'cp-outline' : ''}>{action}</button>
          </div>
        </div>
      }))}
    </div>
    <div className="cp-foot">Interactive demo · No live bookings</div>
  </section>
}
