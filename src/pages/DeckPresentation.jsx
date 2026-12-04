import { useCallback, useEffect, useRef, useState } from 'react'
import { Head } from 'vite-react-ssg'
import { ArrowRight, Maximize, X } from 'lucide-react'

/* /praesentation/?d=<slug> — a slide deck for one meeting, fullscreen, on our
 * own domain (owner, 2026-11-05: no claude.ai bar, fast, protected).
 *
 * public/decks/<slug>.json holds only ciphertext, made by
 * scripts/encrypt-deck.mjs. The access code derives the key here in the
 * browser, so the prerendered page and the static file carry no slide. The
 * code stays in this tab's sessionStorage so a reload in a meeting does not ask
 * again. Speaker notes never reach this page: the script removes them first.
 *
 * A deck written with --open (no code) is shown straight away; /balboa is one,
 * on its own path (owner, 2026-11-12).
 *
 * Unlisted, noindex, Disallow in robots.txt, not in the sitemap.
 *
 * Keys: → / space / PageDown (clickers send these) forward, ← / PageUp back,
 * F fullscreen, Home/End. Click the right part to go on, swipe on a tablet.
 *
 * A deck may carry its own stylesheet (`css`, from project/deck.css). Links in
 * a slide open in a new tab and do not turn the page (live demo, 2026-12-04).
 * An image with class "zoom" opens full screen on click; Escape, the X or a
 * click anywhere closes it.
 */

const WIDTH = 1920
const HEIGHT = 1080

const COPY = {
  de: { title: 'Präsentation', label: 'Zugangscode', open: 'Öffnen', wrong: 'Dieser Code stimmt nicht.', missing: 'Diese Präsentation gibt es nicht.', hint: 'Sie haben den Code von Ihrem Ansprechpartner erhalten.', fullscreen: 'Vollbild', close: 'Schliessen' },
  en: { title: 'Presentation', label: 'Access code', open: 'Open', wrong: 'That code is not right.', missing: 'This presentation does not exist.', hint: 'Your Prometheus contact gave you the code.', fullscreen: 'Fullscreen', close: 'Close' },
}

/* The slide format assumes these defaults; the site's reset removes them. */
const SLIDE_CSS = `
.deck-slide>section{position:absolute;left:0;top:0;width:${WIDTH}px;height:${HEIGHT}px;overflow:hidden;box-sizing:border-box}
.deck-slide h1,.deck-slide h2,.deck-slide h3,.deck-slide p,.deck-slide ul,.deck-slide table{margin:0}
.deck-slide ul{list-style:disc;padding-left:1.1em}
.deck-slide li+li{margin-top:.15em}
.deck-slide table{border-collapse:collapse}
.deck-slide th,.deck-slide td{padding:.35em .6em;text-align:left;border-bottom:1px solid #DCD8CF}
.deck-slide th{font-weight:600}
.deck-slide img{display:block;max-width:none}
`

const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

async function decrypt(file, code) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code.trim().toLowerCase()), 'PBKDF2', false, ['deriveKey'])
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromB64(file.salt), iterations: file.iterations },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  )
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(file.iv) }, key, fromB64(file.ct))
  return JSON.parse(new TextDecoder().decode(plain))
}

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

function GateBackdrop() {
  const [reduced, setReduced] = useState(false)
  const [active, setActive] = useState(0)
  const [started, setStarted] = useState(false)
  const [mounted, setMounted] = useState(2)
  const previous = started ? (active - 1 + GATE_SLIDES.length) % GATE_SLIDES.length : -1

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
      setActive((a) => (a + 1) % GATE_SLIDES.length)
    }, GATE_SLIDE_MS)
    return () => window.clearInterval(id)
  }, [reduced])

  useEffect(() => {
    setMounted((m) => Math.max(m, Math.min(GATE_SLIDES.length, active + 2)))
  }, [active])

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-black">
      <style>{'@keyframes gateDrift{from{transform:scale(1)}to{transform:scale(1.06)}}'}</style>
      {GATE_SLIDES.slice(0, mounted).map((src, i) => (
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

function Gate({ slug, copy, busy, error, onSubmit }) {
  const [code, setCode] = useState('')
  return (
    <main className="fixed inset-0 isolate flex items-center justify-center bg-[#17181C] px-5 text-white">
      <GateBackdrop />
      <form
        onSubmit={(e) => { e.preventDefault(); onSubmit(code) }}
        className="relative w-full max-w-md rounded-3xl border border-white/15 bg-black/45 p-8 backdrop-blur-xl"
      >
        <img src="/images/flame.png" alt="" aria-hidden="true" width="500" height="500" className="h-10 w-10" />
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">{copy.title}</h1>
        <p className="mt-2 text-white/60">{copy.hint}</p>
        {/* Username + password field so Chrome offers to save the code per deck
            and fills it next time (owner, 2026-12-04: needs the code at hand). */}
        <input type="text" name="username" autoComplete="username" value={`deck-${slug}`} readOnly hidden />
        <label htmlFor="deck-code" className="mt-6 block text-sm font-medium text-white/80">{copy.label}</label>
        <input
          id="deck-code"
          name="password"
          type="password"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          autoFocus
          autoComplete="current-password"
          autoCapitalize="none"
          spellCheck={false}
          className="mt-2 h-12 w-full rounded-xl border border-white/15 bg-black/30 px-4 text-base text-white outline-none focus:border-accent"
        />
        {error && <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}
        <button type="submit" disabled={busy || !code.trim()} className="btn btn-primary mt-5 w-full justify-center disabled:opacity-50">
          {copy.open} <ArrowRight size={16} />
        </button>
      </form>
    </main>
  )
}

function Slides({ deck, copy }) {
  const [i, setI] = useState(0)
  const [scale, setScale] = useState(0)
  const [zoom, setZoom] = useState(null)
  const total = deck.slides.length
  const go = useCallback((n) => setI((cur) => Math.max(0, Math.min(total - 1, typeof n === 'function' ? n(cur) : n))), [total])

  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / WIDTH, window.innerHeight / HEIGHT))
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  /* The slide number lives in the hash, so a reload returns to the same slide. */
  useEffect(() => {
    const start = parseInt(window.location.hash.slice(1), 10)
    if (start >= 1 && start <= total) setI(start - 1)
  }, [total])
  useEffect(() => {
    history.replaceState(null, '', `${window.location.pathname}${window.location.search}#${i + 1}`)
  }, [i])

  const fullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen?.()
    else document.documentElement.requestFullscreen?.()
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (zoom) { if (e.key === 'Escape') { e.preventDefault(); setZoom(null) } return }
      if (['ArrowRight', ' ', 'PageDown', 'Enter'].includes(e.key)) { e.preventDefault(); go((c) => c + 1) }
      else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); go((c) => c - 1) }
      else if (e.key === 'Home') go(0)
      else if (e.key === 'End') go(total - 1)
      else if (e.key === 'f' || e.key === 'F') fullscreen()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, total, fullscreen, zoom])

  const x0 = useRef(null)

  return (
    <main
      className="fixed inset-0 overflow-hidden bg-black select-none"
      onClick={(e) => {
        if (e.target.closest('button') || e.target.closest('a')) return
        const img = e.target.closest('img.zoom')
        if (img) { setZoom({ src: img.currentSrc || img.src, alt: img.alt || '' }); return }
        go((c) => c + (e.clientX > window.innerWidth / 3 ? 1 : -1))
      }}
      onTouchStart={(e) => { x0.current = zoom ? null : e.touches[0].clientX }}
      onTouchEnd={(e) => {
        if (x0.current === null) return
        const dx = e.changedTouches[0].clientX - x0.current
        if (Math.abs(dx) > 50) go((c) => c + (dx < 0 ? 1 : -1))
        x0.current = null
      }}
    >
      <style>{SLIDE_CSS}</style>
      {deck.css && <style>{deck.css}</style>}
      {scale > 0 && (
        <div
          className="deck-slide absolute left-1/2 top-1/2"
          style={{ width: WIDTH, height: HEIGHT, transform: `translate(-50%, -50%) scale(${scale})` }}
          dangerouslySetInnerHTML={{ __html: deck.slides[i] }}
        />
      )}
      {zoom && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoom.alt}
          className="fixed inset-0 z-50 flex cursor-zoom-out items-center justify-center bg-black/95 p-4"
          onClick={(e) => { e.stopPropagation(); setZoom(null) }}
        >
          <img src={zoom.src} alt={zoom.alt} className="max-h-full max-w-full object-contain" />
          <button
            type="button"
            aria-label={copy.close}
            title={copy.close}
            onClick={(e) => { e.stopPropagation(); setZoom(null) }}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
          >
            <X size={28} />
          </button>
        </div>
      )}
      <div className="absolute right-3 top-3 flex items-center gap-2 rounded-full bg-black/40 px-3 py-1.5 text-xs text-white/60 opacity-0 transition-opacity hover:opacity-100 focus-within:opacity-100">
        <span className="tabular-nums">{i + 1} / {total}</span>
        <button type="button" aria-label={copy.fullscreen} title={copy.fullscreen} onClick={fullscreen} className="rounded-full p-1 hover:text-white">
          <Maximize size={15} />
        </button>
      </div>
    </main>
  )
}

export default function DeckPresentation({ slug: fixedSlug }) {
  const [file, setFile] = useState(null)
  const [deck, setDeck] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [missing, setMissing] = useState(false)
  const [slug, setSlug] = useState('')
  const copy = COPY[file?.lang] || COPY.de

  /* Read in an effect: the prerendered page knows no deck. */
  useEffect(() => {
    const s = fixedSlug || new URLSearchParams(window.location.search).get('d') || ''
    if (!/^[a-z0-9-]{1,60}$/.test(s)) { setMissing(true); return }
    setSlug(s)
    fetch(`/decks/${s}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('missing'))))
      .then(async (f) => {
        setFile(f)
        if (f.open) { setDeck({ title: f.title, slides: f.slides, css: f.css }); return }
        let saved = null
        try { saved = sessionStorage.getItem(`deck:${s}`) } catch { /* blocked storage: ask for the code */ }
        if (saved) {
          try { setDeck(await decrypt(f, saved)) } catch { /* a changed code: ask again */ }
        }
      })
      .catch(() => setMissing(true))
  }, [fixedSlug])

  const unlock = async (code) => {
    setBusy(true)
    setError('')
    try {
      const d = await decrypt(file, code)
      try { sessionStorage.setItem(`deck:${slug}`, code) } catch { /* private mode: ask again after a reload */ }
      setDeck(d)
    } catch {
      setError(copy.wrong)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Head>
        <title>Prometheus</title>
        <meta name="robots" content="noindex, nofollow" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Archivo:wdth,wght@62..125,400..700&family=IBM+Plex+Mono:wght@400;500&display=swap" />
      </Head>
      {deck ? (
        <Slides deck={deck} copy={copy} />
      ) : missing ? (
        <main className="fixed inset-0 flex items-center justify-center bg-[#17181C] text-white/70">{copy.missing}</main>
      ) : file ? (
        <Gate slug={slug} copy={copy} busy={busy} error={error} onSubmit={unlock} />
      ) : (
        <main className="fixed inset-0 bg-[#17181C]" />
      )}
    </>
  )
}
