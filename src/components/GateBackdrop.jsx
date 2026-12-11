import { useEffect, useState } from 'react'

/* The gym photo sequence from the Prometheus Coach sign-in, behind the code
   field (owner, 2026-12-04: "die Leute lieben das"). Same photos, order and
   timing as prometheus_coach/webapp/src/components/Auth/LoginBackdrop.tsx;
   our own renders, no people. Only current and next photo are mounted. */
const GATE_SLIDES = [
  '/login/garage-mountains.jpg',
  '/login/nordic-gymhall.jpg',
  '/login/container-coast.jpg',
  '/login/tokyo-night.jpg',
  '/login/barn-prairie.jpg',
  '/login/midwest-box.jpg',
  '/login/rooftop-city.jpg',
  '/login/capetown-garage.jpg',
  '/login/cabin-lake.jpg',
  '/login/bangkok-muaythai.jpg',
  '/login/rio-beach.jpg',
]
const GATE_SLIDE_MS = 8000

/* images: a deck may bring its own photo, e.g. the prospect's own studio
   (Z4P, owner 2026-12-11). Default is the sign-in sequence. */
export default function GateBackdrop({ images = GATE_SLIDES }) {
  const [reduced, setReduced] = useState(false)
  const [active, setActive] = useState(0)
  const [started, setStarted] = useState(false)
  const [mounted, setMounted] = useState(2)
  const previous = started ? (active - 1 + images.length) % images.length : -1

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const onChange = (e) => setReduced(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (reduced) return
    const id = window.setInterval(() => {
      setStarted(true)
      setActive((a) => (a + 1) % images.length)
    }, GATE_SLIDE_MS)
    return () => window.clearInterval(id)
  }, [reduced])

  useEffect(() => {
    setMounted((m) => Math.max(m, Math.min(images.length, active + 2)))
  }, [active])

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-black">
      <style>{'@keyframes gateDrift{from{transform:scale(1)}to{transform:scale(1.06)}}'}</style>
      {images.slice(0, mounted).map((src, i) => (
        <div
          key={src}
          className="absolute inset-0 transition-opacity ease-in-out"
          style={{ opacity: i === active ? 1 : 0, transitionDuration: '1500ms' }}
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url('${src}')`,
              animation: (i === active || i === previous) && !reduced ? 'gateDrift 60s linear forwards' : 'none',
            }}
          />
        </div>
      ))}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.3)_0%,rgba(0,0,0,0.55)_100%)]" />
    </div>
  )
}
