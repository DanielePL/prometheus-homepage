import { useCallback, useState } from 'react'
import { Head } from 'vite-react-ssg'
import {
  ArrowRight, Check, FolderOpen, ListChecks, Eye, CalendarCheck,
  Shuffle, SearchX, PauseCircle, TrendingDown, MapPin, Download, BadgeCheck,
} from 'lucide-react'
import { Section, SectionHeader, Reveal } from '../components/site/Section'
import { HomeNav, HomeFooter } from '../components/home/HomeChrome'
import { GYM_APP, SIGNUP_GYM } from '../lib/links'
import AskModal from '../components/site/AskModal'

/* /umzug/ — the move to Prometheus, told as a service, for Swiss studio owners.
 *
 * Born 2026-12-12 from the owner's sales debrief: owners do not doubt that
 * Prometheus is better, they doubt the climb (messy data, orphaned files, the
 * fear of ending up worse off). So this page sells no feature. It takes the
 * fears one by one and answers each with what the owner gets.
 *
 * Copy rules:
 * - WHAT, never HOW. No tools, no programs, no AI, no process internals.
 *   If someone asks how: "That's our job."
 * - Only promises that already stand elsewhere: migration at no extra cost,
 *   written into the contract (/schweiz/ Switching card); the owner checks
 *   everything before switching; data in Zürich, export any time.
 * - No customer names as references (owner, 2026-12-12).
 * - Nothing free beyond the move itself, no "pilot". */

const TOPICS = [
  { key: 'switch', label: 'Umstieg und Datenübernahme' },
  { key: 'sites', label: 'Mehrere Standorte' },
  { key: 'questions', label: 'Erst ein paar Fragen' },
]

const FEARS = [
  {
    icon: Shuffle,
    worry: '«Meine Daten sind ein Durcheinander.»',
    answer: 'Das ist der Normalfall. Alte Software, Excel-Listen, Ordner, Papier: Du gibst uns, was du hast. Ordnen ist unsere Arbeit, nicht deine.',
  },
  {
    icon: SearchX,
    worry: '«Ich weiss nicht, was dabei verloren geht.»',
    answer: 'Bevor etwas umzieht, bekommst du eine Übersicht: was wir gefunden haben, was übernommen wird, was doppelt ist und was fehlt. Nichts verschwindet stillschweigend.',
  },
  {
    icon: PauseCircle,
    worry: '«Während des Umzugs steht mein Studio still.»',
    answer: 'Dein bisheriges System läuft weiter, bis in Prometheus alles stimmt. Du kündigst es erst, wenn du sicher bist.',
  },
  {
    icon: TrendingDown,
    worry: '«Am Ende ist es schlechter als vorher.»',
    answer: 'Du siehst dein Studio mit deinen eigenen Mitgliedern und Tarifen in Prometheus, bevor du umstellst. Du prüfst alles, erst dann zählt es.',
  },
]

const STEPS = [
  {
    icon: FolderOpen,
    title: 'Du übergibst, was du hast.',
    text: 'Zugang zum bisherigen System, Listen, Ordner. Vollständig oder nicht, aufgeräumt oder nicht.',
  },
  {
    icon: ListChecks,
    title: 'Du bekommst die Übersicht.',
    text: 'Was da ist, was übernommen wird, was doppelt ist oder fehlt. Du entscheidest, was mitkommt.',
  },
  {
    icon: Eye,
    title: 'Du prüfst dein Studio in Prometheus.',
    text: 'Mit deinen Mitgliedern, Verträgen und Tarifen. Dein bisheriges System läuft weiter.',
  },
  {
    icon: CalendarCheck,
    title: 'Du bestimmst den Stichtag.',
    text: 'Ab diesem Tag arbeitest du mit Prometheus. Vorher ändert sich für dich und deine Mitglieder nichts.',
  },
]

const MOVES = [
  'Mitglieder mit Kontaktdaten',
  'Laufende Verträge',
  'Abos und Tarife',
]

const SAFE = [
  { icon: BadgeCheck, title: 'Ohne Aufpreis', text: 'Der Umzug ist im Vertrag festgehalten und kostet dich nichts zusätzlich.' },
  { icon: MapPin, title: 'Daten in Zürich', text: 'Die Datenbank läuft in einem Rechenzentrum in Zürich.' },
  { icon: Download, title: 'Deine Daten gehören dir', text: 'Du kannst sie jederzeit vollständig exportieren.' },
]

function Hero({ onAsk }) {
  return (
    <section className="relative isolate overflow-hidden bg-night text-white min-h-[86svh] flex items-end">
      <img src="/images/gym/strength-dusk.webp" alt="" aria-hidden="true" className="absolute inset-0 -z-20 w-full h-full object-cover" />
      <div className="photo-scrim-hero absolute inset-0 -z-10" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 h-2/3 -z-10 bg-gradient-to-b from-transparent to-graphite" aria-hidden="true" />

      <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 pt-36 pb-20 lg:pb-28">
        <div className="max-w-[52rem] hero-rise">
          <h1>
            <span className="eyebrow eyebrow-photo">Umzug zu Prometheus</span>
            <span className="block display text-[2.6rem] leading-[1.03] sm:text-6xl lg:text-[4.4rem]">
              Du wechselst.{' '}
              <span className="text-white/50 font-medium">Den Umzug machen wir.</span>
            </span>
          </h1>
          <p className="mt-7 text-lg sm:text-xl text-white/75 leading-relaxed max-w-2xl">
            Deine Daten, so wie sie heute sind, auch wenn sie ein Durcheinander sind. Du arbeitest
            weiter wie bisher und stellst erst um, wenn in Prometheus alles stimmt.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-3">
            <button type="button" onClick={() => onAsk(['switch'])} className="btn btn-primary btn-lg">
              Umzug anfragen <ArrowRight size={18} />
            </button>
            <a href="#ablauf" className="btn btn-ghost-light btn-lg">So läuft es</a>
          </div>
        </div>
      </div>
    </section>
  )
}

function Fears() {
  return (
    <Section>
      <SectionHeader
        eyebrow="Was dich zurückhält"
        title="Jeder Studiobesitzer hat dieselben Sorgen."
        accent="Hier sind unsere Antworten."
      />
      <div className="grid md:grid-cols-2 gap-4 mt-14 max-w-5xl mx-auto">
        {FEARS.map(({ icon: Icon, worry, answer }, i) => (
          <Reveal key={worry} delay={i * 0.05} className="card rounded-3xl p-7 sm:p-8">
            <span className="inline-flex w-11 h-11 items-center justify-center rounded-xl bg-accent/10 text-accent-dark">
              <Icon size={22} />
            </span>
            <h3 className="mt-5 text-2xl font-semibold text-ink leading-snug">{worry}</h3>
            <p className="mt-3 text-muted leading-relaxed">{answer}</p>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

function Steps() {
  return (
    <Section id="ablauf" tone="raised">
      <SectionHeader
        eyebrow="Ablauf"
        title="Vier Schritte."
        accent="In jedem entscheidest du."
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-14">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={i * 0.06} className="card rounded-2xl p-6">
            <div className="flex items-center gap-3">
              <span className="inline-flex w-10 h-10 items-center justify-center rounded-xl bg-accent/10 text-accent-dark">
                <Icon size={20} />
              </span>
              <span className="text-sm font-semibold text-muted">Schritt {i + 1}</span>
            </div>
            <h3 className="mt-4 text-lg font-semibold text-ink">{title}</h3>
            <p className="mt-2 text-muted leading-relaxed">{text}</p>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

function Moves() {
  return (
    <Section width="narrow">
      <Reveal className="text-center">
        <p className="eyebrow mx-auto">Was mitkommt</p>
        <p className="display text-3xl sm:text-5xl mt-6">
          Alles, was dein Studio heute trägt.{' '}
          <span className="display-soft">Du musst nichts neu eintippen.</span>
        </p>
      </Reveal>
      <ul className="mt-10 grid sm:grid-cols-3 gap-3 max-w-3xl mx-auto">
        {MOVES.map((t) => (
          <li key={t} className="flex gap-3 items-center card rounded-xl px-5 py-4 text-ink font-medium">
            <Check size={18} className="text-accent shrink-0" />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </Section>
  )
}

function Safe() {
  return (
    <Section tone="raised">
      <SectionHeader
        eyebrow="Ohne Risiko"
        title="Kein Risiko für dich."
        accent="Auch nicht nach dem Umzug."
      />
      <div className="grid md:grid-cols-3 gap-4 mt-14 max-w-5xl mx-auto">
        {SAFE.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={i * 0.05} className="card rounded-2xl p-6">
            <span className="inline-flex w-10 h-10 items-center justify-center rounded-xl bg-accent/10 text-accent-dark">
              <Icon size={20} />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-ink">{title}</h3>
            <p className="mt-2 text-muted leading-relaxed">{text}</p>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

function Closing({ onAsk }) {
  return (
    <Section tone="night" width="narrow" className="text-center overflow-hidden isolate lg:py-40">
      <img src="/images/gym/reception-dusk.webp" alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 -z-20 w-full h-full object-cover opacity-50" />
      <div
        className="absolute inset-0 -z-10"
        aria-hidden="true"
        style={{ background: 'linear-gradient(180deg, rgba(15,15,18,0.6) 0%, rgba(15,15,18,0.78) 55%, #0F0F12 100%)' }}
      />
      <Reveal className="relative">
        <span className="light-line mx-auto mb-8" aria-hidden="true" />
        <h2 className="display text-4xl sm:text-5xl lg:text-6xl text-white">Der erste Schritt dauert zwei Minuten.</h2>
        <p className="mt-6 text-lg text-white/70 leading-relaxed max-w-xl mx-auto">
          Schreib uns, welches System du heute hast und wie viele Mitglieder. Das Prometheus-Team
          meldet sich und bespricht mit dir den Umzug.
        </p>
        <div className="mt-9 flex flex-col sm:flex-row gap-3 justify-center">
          <button type="button" onClick={() => onAsk(['switch'])} className="btn btn-primary btn-lg">
            Umzug anfragen <ArrowRight size={18} />
          </button>
          <a href="/schweiz/" className="btn btn-ghost-light btn-lg">Prometheus ansehen</a>
        </div>
      </Reveal>
    </Section>
  )
}

export default function UmzugPage() {
  const [ask, setAsk] = useState(null)
  const close = useCallback(() => setAsk(null), [])
  const onAsk = (topics = []) => setAsk(topics)
  return (
    <>
      <Head>
        <html lang="de-CH" />
        <title>Umzug zu Prometheus: Wir übernehmen deine Daten | Prometheus</title>
        <meta name="description" content="Wechsel zu Prometheus ohne Risiko: Wir übernehmen Mitglieder, Verträge und Abos aus deinem bisherigen System, ohne Aufpreis. Du stellst erst um, wenn alles stimmt." />
        <link rel="canonical" href="https://prometheus.coach/umzug/" />
        <meta property="og:site_name" content="Prometheus" />
        <meta property="og:locale" content="de_CH" />
        <meta property="og:title" content="Du wechselst. Den Umzug machen wir." />
        <meta property="og:description" content="Wir übernehmen deine Studiodaten ohne Aufpreis. Du stellst erst um, wenn alles stimmt." />
        <meta property="og:image" content="https://prometheus.coach/club/og.jpg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>

      <HomeNav overDark links={[]} login={GYM_APP} signup={SIGNUP_GYM} loginLabel="Login" signupLabel="Termin vereinbaren" />
      <main>
        <Hero onAsk={onAsk} />
        <Fears />
        <Steps />
        <Moves />
        <Safe />
        <Closing onAsk={onAsk} />
      </main>
      <HomeFooter de />
      {ask && <AskModal topics={TOPICS} preset={ask} source="prometheus.coach/umzug" onClose={close} />}
    </>
  )
}
