import { useCallback, useEffect, useState } from 'react'
import { Head } from 'vite-react-ssg'
import { ArrowRight, Check, Maximize2, X } from 'lucide-react'
import { Section, SectionHeader, Reveal } from '../components/site/Section'
import { HomeNav, HomeFooter } from '../components/home/HomeChrome'
import AskModal from '../components/site/AskModal'
import { SIGNUP_STUDIO } from '../lib/links'

/* /group/ — group training and workshops, step by step, German (du), CHF.
 *
 * Born 2026-12-31 for a 15-minute call with a coach who runs workshops for 20
 * to 30 people on site, and meant to be sent to the next one who asks. It is
 * walked through live, so the order is the order of the talk: set it up, they
 * sign up, full is full, they pay, the day itself, afterwards. Unlinked,
 * noindex, not in the sitemap (and not in robots.txt, see its header). ?fuer=<Name> greets in the browser only.
 *
 * Checked against prometheus_coach on 2027-01-01. Live since then: a one-time
 * date with price, confirmation and reminder mails (a switch per class, on for
 * one-time dates). Do NOT claim:
 * - booking without the app or an account (buyer needs a login),
 * - ticking off and posting the workout in the app, until the app versions with
 *   it are in both stores.
 * Card and TWINT are told as "set up with you": no real drop-in has been paid
 * yet (TESTING.md, "Book a class drop-in via Stripe test card" is open).
 * Price: 99, docs/PRICING_MODEL.md §9.
 *
 * The screens are the real app in German with invented names. */

const TOPICS = [
  { key: 'workshops', label: 'Workshops' },
  { key: 'classes', label: 'Regelmässige Kurse' },
  { key: 'groups', label: 'Training in kleinen Gruppen' },
  { key: 'questions', label: 'Nur ein paar Fragen' },
]

const COPY = {
  title: 'Erzähl uns von deinen Gruppen.',
  lead: 'Unverbindlich. Das Prometheus-Team meldet sich bei dir.',
  org: 'Studio oder Angebot',
  message: 'Was bietest du an, und wie viele Leute kommen jeweils?',
  thanks: 'Deine Anfrage ist bei uns. Das Prometheus-Team meldet sich bei dir.',
  error: 'Das hat nicht geklappt. Schreib uns direkt an',
  subject: 'Prometheus für Gruppen und Workshops',
}

const NAV = [
  { label: 'Anlegen', href: '#anlegen' },
  { label: 'Anmelden', href: '#anmelden' },
  { label: 'Bezahlen', href: '#bezahlen' },
  { label: 'Vor Ort', href: '#vor-ort' },
  { label: 'Danach', href: '#danach' },
  { label: 'Preis', href: '#preis' },
]

const INCLUDED = [
  'Kurse und Workshops mit Plätzen und Preis',
  'Warteliste, die von selbst nachrückt',
  'App für Teilnehmende, iPhone und Android',
  'Teilnehmerliste und Anwesenheit',
  'Einzelpreise, 10er-Karten und Abos',
  'Gruppenchat und geplante Nachrichten',
  'Trainings für die ganze Gruppe',
  'Kunden, Rechnungen und Buchhaltung',
]

function Hero({ name, onAsk }) {
  return (
    <section className="relative isolate overflow-hidden bg-night text-white">
      <div className="grid lg:grid-cols-[1.15fr_1fr] lg:min-h-[92svh]">
        <div className="flex items-center px-5 sm:px-8 pt-32 pb-14 lg:py-32 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pr-16">
          <div className="max-w-2xl hero-rise">
            <h1>
              <span className="eyebrow eyebrow-photo">Kurse, Workshops, Gruppentraining</span>
              <span className="block display text-[2.6rem] leading-[1.05] sm:text-6xl">
                30 Leute im Workshop.{' '}
                <span className="text-white/50 font-medium">Keine Liste, die du selbst führst.</span>
              </span>
            </h1>
            <p className="mt-7 text-lg sm:text-xl text-white/75 leading-relaxed">
              Du legst den Termin an. Deine Teilnehmenden buchen ihren Platz in der App.
              Du siehst jederzeit, wer kommt.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-3">
              <a href="#anlegen" className="btn btn-primary btn-lg">So läuft es ab <ArrowRight size={18} /></a>
              <button type="button" onClick={onAsk} className="btn btn-ghost-light btn-lg">Gespräch vereinbaren</button>
            </div>
            {name && <p className="mt-10 text-white/55">Zusammengestellt für {name}.</p>}
          </div>
        </div>
        <div className="relative min-h-[22rem]">
          <img src="/images/photos/class-community.webp" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover object-[center_60%]" />
          <div className="absolute inset-0 bg-gradient-to-b from-night via-transparent to-transparent lg:bg-gradient-to-r" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}

function Shot({ src, alt, onZoom, tall }) {
  return (
    <button type="button" onClick={() => onZoom({ src, alt })} aria-label={`${alt}, gross anzeigen`} className={`group relative block w-full cursor-zoom-in ${tall ? 'max-w-md mx-auto' : ''}`}>
      <img src={src} alt={alt} loading="lazy" className="shot w-full rounded-2xl" />
      <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-night/80 px-3 py-1.5 text-xs font-medium text-white opacity-80 group-hover:opacity-100" aria-hidden="true">
        <Maximize2 size={13} /> Gross anzeigen
      </span>
    </button>
  )
}

/* One step of the walk-through; even steps swap sides on wide screens. */
function Step({ n, id, eyebrow, title, accent, media, children }) {
  const flip = n % 2 === 0
  return (
    <Section id={id} tone={flip ? 'raised' : 'default'}>
      <div className={`grid lg:grid-cols-2 gap-10 lg:gap-16 items-center ${flip ? 'lg:[&>*:first-child]:order-2' : ''}`}>
        <div>
          <SectionHeader align="left" eyebrow={eyebrow} title={title} accent={accent} />
          <Reveal delay={0.08}>
            <div className="mt-6 space-y-4 text-lg text-muted leading-relaxed max-w-xl">{children}</div>
          </Reveal>
        </div>
        <Reveal>{media}</Reveal>
      </div>
    </Section>
  )
}

function Payment() {
  const ways = [
    ['Einzelplatz', 'CHF 65', 'Für einen Workshop oder zum Reinschnuppern.'],
    ['10er-Karte', '10 Eintritte', 'Jede Buchung zieht einen Eintritt ab.'],
    ['Abo', 'Jeden Monat', 'Für alle, die regelmässig kommen.'],
  ]
  return (
    <div className="space-y-3">
      {ways.map(([label, big, text]) => (
        <div key={label} className="card rounded-2xl p-6 flex items-center justify-between gap-6">
          <div>
            <p className="font-semibold text-ink">{label}</p>
            <p className="mt-1 text-muted">{text}</p>
          </div>
          <p className="display text-2xl shrink-0">{big}</p>
        </div>
      ))}
      <p className="text-sm text-muted pt-1">Beispiele. Deine Preise legst du selbst fest.</p>
    </div>
  )
}

function Price({ onAsk }) {
  return (
    <Section id="preis" tone="default">
      <SectionHeader eyebrow="Preis" title="Ein Preis." accent="Alles drin." subline="Egal, wie viele Kurse und Workshops du anbietest." />
      <div className="grid md:grid-cols-[1fr_1.3fr] gap-4 mt-14 max-w-5xl mx-auto">
        <Reveal className="card rounded-3xl p-8 ring-2 ring-accent">
          <p className="text-sm font-medium text-muted">Studio Light</p>
          <p className="display text-6xl mt-3">CHF 99</p>
          <p className="text-muted mt-1">im Monat, ein Standort</p>
          <p className="mt-4 text-ink">oder CHF 990 im Jahr</p>
          <button type="button" onClick={onAsk} className="btn btn-primary mt-7 w-full justify-center">Gespräch vereinbaren <ArrowRight size={16} /></button>
          <a href={SIGNUP_STUDIO} className="btn btn-secondary mt-3 w-full justify-center">14 Tage testen</a>
        </Reveal>
        <Reveal delay={0.06} className="card rounded-3xl p-8">
          <p className="text-sm font-medium text-muted">Inbegriffen</p>
          <ul className="mt-5 grid sm:grid-cols-2 gap-x-6 gap-y-4">
            {INCLUDED.map((x) => (
              <li key={x} className="flex items-start gap-2 text-ink"><Check size={18} className="text-accent mt-0.5 shrink-0" /> {x}</li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  )
}

function Zoom({ shot, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])
  return (
    <div onClick={onClose} role="dialog" aria-modal="true" aria-label={shot.alt} className="modal-scrim fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-3 sm:p-8 cursor-zoom-out overflow-auto">
      <button type="button" onClick={onClose} aria-label="Schliessen" className="fixed top-4 right-4 w-11 h-11 rounded-full flex items-center justify-center bg-white/10 text-white hover:bg-white/20">
        <X size={22} />
      </button>
      <img src={shot.src} alt={shot.alt} className="max-w-full max-h-[94svh] w-auto rounded-xl shadow-2xl" />
    </div>
  )
}

export default function GroupPage() {
  const [ask, setAsk] = useState(false)
  const [zoom, setZoom] = useState(null)
  const [name, setName] = useState('')
  const closeAsk = useCallback(() => setAsk(false), [])
  const closeZoom = useCallback(() => setZoom(null), [])
  const onAsk = () => setAsk(true)
  /* In an effect, never during render: the prerendered HTML carries no name. */
  useEffect(() => {
    const n = new URLSearchParams(window.location.search).get('fuer')
    if (n) setName(n.replace(/[^\p{L}\p{N}\s.'&-]/gu, '').trim().slice(0, 60))
  }, [])

  return (
    <>
      <Head>
        <html lang="de-CH" />
        <title>Kurse, Workshops und Gruppentraining | Prometheus</title>
        <meta name="description" content="Workshop anlegen, Plätze buchen lassen, Warteliste, Bezahlung und Anwesenheit: Gruppentraining mit Prometheus, Schritt für Schritt." />
        <meta name="robots" content="noindex, nofollow" />
        <link rel="canonical" href="https://prometheus.coach/group/" />
        <meta property="og:site_name" content="Prometheus" />
        <meta property="og:title" content="30 Leute im Workshop. Keine Liste, die du selbst führst." />
        <meta property="og:description" content="Gruppentraining und Workshops mit Prometheus, Schritt für Schritt." />
        <meta property="og:image" content="https://prometheus.coach/group/og.jpg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>

      <HomeNav overDark links={NAV} loginLabel="Login" signup="#kontakt" signupLabel="Kontakt" />
      <main>
        <Hero name={name} onAsk={onAsk} />

        <Step n={1} id="anlegen" eyebrow="1 · Anlegen" title="Name, Zeit, Plätze, Preis." accent="Dein Workshop steht."
          media={<Shot tall src="/group/anlegen.webp" alt="Workshop mit Uhrzeit, Dauer, 30 Plätzen und Preis" onZoom={setZoom} />}>
          <p>Du bestimmst, wie viele Leute Platz haben und was der Workshop kostet. Wer ihn leitet, steht gleich dabei.</p>
          <p>Kurse, die jede Woche stattfinden, legst du genau gleich an. Einmal erfassen, und sie stehen im Kalender.</p>
        </Step>

        <Step n={2} id="anmelden" eyebrow="2 · Anmelden" title="Sie buchen selbst." accent="Du siehst, wie es sich füllt."
          media={<Shot src="/group/kalender.webp" alt="Wochenkalender mit Kursen und belegten Plätzen" onZoom={setZoom} />}>
          <p>Deine Teilnehmenden sehen deine Termine in der Prometheus-App auf iPhone und Android und buchen ihren Platz. Danach bekommen sie eine Bestätigung per E-Mail und am Tag davor eine Erinnerung.</p>
          <p>Im Kalender steht bei jedem Termin, wie viele Plätze belegt sind. Ruft jemand an, trägst du die Person selbst ein.</p>
        </Step>

        <Step n={3} id="warteliste" eyebrow="3 · Ausgebucht" title="Voll ist voll." accent="Der Rest wartet in der richtigen Reihenfolge."
          media={<Shot tall src="/group/warteliste.webp" alt="Warteliste mit drei Personen in Reihenfolge" onZoom={setZoom} />}>
          <p>Sind alle Plätze weg, kommt die nächste Person auf die Warteliste. Sagt jemand ab, rückt sie nach und bekommt eine E-Mail.</p>
          <p>Bis wann man absagen darf, legst du fest.</p>
        </Step>

        <Step n={4} id="bezahlen" eyebrow="4 · Bezahlen" title="Einzeln, mit Karte" accent="oder im Abo."
          media={<Payment />}>
          <p>Du entscheidest, wie deine Gruppen bezahlen. Einen einzelnen Workshop, eine 10er-Karte oder ein Abo.</p>
          <p>Das Geld geht auf dein eigenes Konto. Kreditkarte und TWINT richten wir mit dir ein.</p>
        </Step>

        <Step n={5} id="vor-ort" eyebrow="5 · Vor Ort" title="Antippen, wer da ist." accent="Dann geht es los."
          media={<Shot tall src="/group/teilnehmer.webp" alt="Teilnehmerliste mit 30 von 30 Plätzen und Anwesenheit" onZoom={setZoom} />}>
          <p>Am Workshop hast du alle Namen auf einer Liste, auf dem Handy, dem Tablet oder dem Laptop. Ein Tipp, und die Person ist als anwesend erfasst.</p>
          <p>Wer nicht erschienen ist, siehst du nachher auch.</p>
        </Step>

        <Step n={6} id="danach" eyebrow="6 · Danach" title="Der Workshop ist vorbei." accent="Der Kontakt bleibt."
          media={<Shot src="/group/gruppe.webp" alt="Eine Gruppe mit Mitgliedern, Trainings, Kalender und Nachrichten" onZoom={setZoom} />}>
          <p>Aus deinen Teilnehmenden machst du eine Gruppe. Du schreibst allen auf einmal, sofort oder zu einem Zeitpunkt, den du wählst.</p>
          <p>Du gibst der ganzen Gruppe ein Training für zu Hause. Jede Person hat ihren eigenen Verlauf. So wird aus einem Workshop eine Kundin oder ein Kunde.</p>
        </Step>

        <Price onAsk={onAsk} />

        <Section id="kontakt" tone="night" width="narrow" className="text-center">
          <Reveal>
            <h2 className="display text-4xl sm:text-5xl lg:text-6xl text-white">{name ? `${name}, wann ist dein nächster Workshop?` : 'Wann ist dein nächster Workshop?'}</h2>
            <p className="mt-6 text-lg text-white/70 leading-relaxed max-w-xl mx-auto">
              Wir richten Prometheus mit dir ein und legen deinen ersten Termin gemeinsam an.
            </p>
            <button type="button" onClick={onAsk} className="btn btn-primary btn-lg mt-9">Gespräch vereinbaren <ArrowRight size={18} /></button>
          </Reveal>
        </Section>
      </main>
      <HomeFooter de />
      {zoom && <Zoom shot={zoom} onClose={closeZoom} />}
      {ask && <AskModal topics={TOPICS} source="prometheus.coach/group" copy={COPY} onClose={closeAsk} />}
    </>
  )
}
