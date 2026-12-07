import { useEffect, useMemo, useState } from 'react'
import { Head } from 'vite-react-ssg'
import { RotateCcw, Link2, Check, AlertTriangle, ArrowRight } from 'lucide-react'
import GateBackdrop from '../components/GateBackdrop'
import Konkurrenz from '../components/prognose/Konkurrenz'
import PasswordField from '../components/PasswordField'

/* /prognose/ — five-year forecast for taking over a strength & group-class
 * gym (owner, 2026-12-06): "ein berechnungstool auf web basis ... wo wir an
 * den stellschrauben drehen koennen". Readers: the owner, the investors and
 * the future gym manager.
 *
 * Internal working tool, not marketing: German, unlinked, noindex, Disallow in
 * robots.txt, not in the sitemap, behind an access code (hash below; the code
 * itself is with the owner). No third-party names on the page: landlord,
 * previous operator, investors and the subtenant stay generic.
 *
 * Everything runs in the browser. Values persist in localStorage and can be
 * shared as a link (#w=<base64 JSON of changed values).
 *
 * Sourced benchmarks (Swiss Active Eckdaten 2025/2026 via SRF, Südostschweiz,
 * cash.ch): 1.45 Mio members, CHF 83 per month on average, 1.4 visits a week.
 * Everything else is an assumption and is labelled as such on the page. */

const CODE_HASH = 'f6586e06f6dcaffdee4c35e04b0ff24e2078b60b78c1feaa6b4a1eeb5da20600'
const GATE_KEY = 'prognose-open-v2'
// v2: stores only the values that differ from DEFAULTS, so new defaults reach
// every browser (v1 stored everything and froze the old defaults).
const STORE_KEY = 'prognose-v2'
const YEARS = [1, 2, 3, 4, 5]
const VAT = 1.081

/* ---------------------------------------------------------------- defaults */

const DEFAULTS = {
  // Objekt
  area: 120,
  capacity: 18,
  classSize: 10,
  // Livit, mail 7.12.2026: net CHF 620/m²/yr × 309 m² = CHF 15'965/month,
  // NK akonto CHF 55/m²/yr = CHF 1'416/month (gross 675/m²/yr = CHF 17'381).
  rent: 15965,
  rentIndex: 1.0,
  subletOn: true,
  sublet: 10000,
  utilities: 2100,
  parkingOn: true,
  parkingCost: 2000,
  // Parking is for members; renting spots out on weekends is only an idea
  // (owner, 2026-12-07: "das ist wage"), so it starts at 0.
  parkingSpots: 0,
  parkingPrice: 40,
  buildMonths: 3,
  rentFreeMonths: 3,
  compOn: true,
  compSlow1: 15,
  compSlow2: 10,
  compEdu: 500,
  compChurn: 5,
  depositMonths: 6,
  depositPhysio: true,
  rentStepOn: false,
  rentStep1: 30,
  rentStep2: 20,
  rentStep3: 10,
  rentStep4: 0,
  rentStep5: 0,
  rentStepPhysio: true,
  // Investition
  capital: 400000,
  invFloor: 40000,
  invEquipment: 60000,
  invLight: 25000,
  invWet: 0,
  invTech: 20000,
  invOpening: 5000,
  // Daniele full time for 6 months of build-out at CHF 8'000 (owner, 2026-12-07:
  // "wenn sie mich 6 monate vollzeit haben wollen ... brauche ich auch einen vollen lohn").
  consultBuildMonths: 6,
  consultBuildSalary: 8000,
  consultFee: 0,
  // Daniele maintains the equipment himself, as always at this site; the
  // CHF 3'000 a year that would cost go to his fee (owner, 2026-12-07).
  // Running fee: CHF 3'500 a month plus a revenue share (owner: "muss umsatzabhängig
  // sein"); the share percentage is an assumption until agreed.
  consultMonthly: 3500,
  consultRevPct: 3,
  deprYears: 5,
  // Personal
  managerSalary: 6000,
  salaryMonths: 13,
  social: 15,
  // One employed trainer at the start, CHF 3'500 gross plus 40 % of each PT
  // session (owner, 2026-12-07). Classes are taught by Patrick and the trainer.
  staffOther: 3500,
  classPay: 0,
  // Abos (Jahrespreise in CHF inkl. MWST)
  priceFull: 2800,
  priceMorning: 1500,
  priceAfternoon: 1100,
  priceNight: 1900,
  priceGroup: 190,
  membersFull: 25,
  membersMorning: 45,
  membersAfternoon: 30,
  membersNight: 60,
  membersGroup: 60,
  classesPerWeek: 20,
  dropIns: 60,
  dropInPrice: 35,
  // PT
  ptModel: 'flat',
  extTrainers: 12,
  extSessions: 40,
  extSessionPrice: 45,
  tierStarter: 800,
  tierDay: 1200,
  tierFull: 1800,
  shareStarter: 0,
  shareDay: 45,
  shareFull: 55,
  mixFlatShare: 50,
  intSessions: 160,
  intRate: 165,
  intTrainerShare: 40,
  // Betrieb
  software: 249,
  // Patrick cleans himself in the afternoon (2 h a day) with a hot-water brush
  // cleaner; only supplies remain (owner, 2026-12-07).
  cleaning: 200,
  invCleaning: 6000,
  insuranceAdmin: 2500,
  maintenancePct: 0,
  // Marketing is done in-house (owner, 2026-12-07): own design, printed flyers
  // handed out by hand, talking to neighbours, corporate rates. No agencies, no ads.
  marketing: 500,
  cac: 50,
  payFee: 1.5,
  shopMargin: 1500,
  priceIncrease: 2,
  vatIncluded: true,
  // Nutzung
  visitsPerWeek: 2.0,
  visitHours: 1.5,
  peakFactor: 2.0,
  // Szenarien
  multLow: 75, churnLow: 35, ptLow: 70,
  multBase: 100, churnBase: 28, ptBase: 100,
  multHigh: 115, churnHigh: 22, ptHigh: 125,
}

const SCENARIOS = [
  { key: 'low', name: 'Vorsichtig', color: '#257de0', ramp: [0.45, 0.65, 0.8, 0.85, 0.9] },
  { key: 'base', name: 'Basis', color: '#f47230', ramp: [0.55, 0.75, 0.9, 0.95, 1] },
  { key: 'high', name: 'Ambitioniert', color: '#00b894', ramp: [0.65, 0.85, 1, 1, 1] },
]

const scenParams = (p, key) => ({
  low: { mult: p.multLow / 100, churn: p.churnLow / 100, pt: p.ptLow / 100 },
  base: { mult: p.multBase / 100, churn: p.churnBase / 100, pt: p.ptBase / 100 },
  high: { mult: p.multHigh / 100, churn: p.churnHigh / 100, pt: p.ptHigh / 100 },
}[key])

/* ------------------------------------------------------------------ model */

// Three flat tiers for external trainers (owner, 2026-12-06): Starter up to
// 20 sessions, Day 06–16 unlimited, Full 06–22 unlimited. The model uses the
// weighted average per trainer. At opening only experienced trainers (Day and
// Full), so Starter defaults to 0 % and stays as a lever for later.
const TIERS = [
  ['Starter', 'tierStarter', 'shareStarter', 'bis 20 Sessions pro Monat (erst nach dem Start)'],
  ['Day', 'tierDay', 'shareDay', '06–16 Uhr, unbegrenzt'],
  ['Full', 'tierFull', 'shareFull', '06–22 Uhr, unbegrenzt'],
]
// The room is free from October 2027 (owner, 2026-12-06); opening follows the build-out.
const MONTHS_DE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
function openingLabel(buildMonths) {
  const m = 9 + buildMonths // October 2027 = month index 9
  return `${MONTHS_DE[m % 12]} ${2027 + Math.floor(m / 12)}`
}

function flatAvg(p) {
  const total = TIERS.reduce((a, t) => a + p[t[2]], 0)
  return total ? TIERS.reduce((a, t) => a + p[t[1]] * p[t[2]], 0) / total : 0
}

function compute(p, scen) {
  const s = scenParams(p, scen.key)
  const vat = p.vatIncluded ? VAT : 1
  const capex = p.invFloor + p.invEquipment + p.invLight + p.invWet + p.invTech + (p.invCleaning || 0)
  const oneOff = p.invOpening + p.consultFee + p.consultBuildMonths * p.consultBuildSalary
  const invest = capex + oneOff
  const depr = invest / Math.max(1, p.deprYears)
  const socialF = 1 + p.social / 100
  const managerYear = p.managerSalary * p.salaryMonths * socialF

  // Months between handover and opening: utilities and the manager run,
  // nothing comes in. Rent-free months (owner, 2026-12-07: "rechne mit 3 monaten
  // mietfreiem umbau") cover the build-out first; free months beyond it lower
  // the rent in year 1. While rent-free, the gym's net rent share is zero.
  const freeBuild = Math.min(p.rentFreeMonths, p.buildMonths)
  const freeYear1 = Math.min(12, p.rentFreeMonths - freeBuild)
  const rentNetMonth = Math.max(0, p.rent - (p.subletOn ? p.sublet : 0))
  const preOpening = (p.buildMonths - freeBuild) * rentNetMonth + p.buildMonths * (
    p.utilities + (p.parkingOn ? p.parkingCost : 0)
    + p.managerSalary * socialF
  )

  const tiers = [
    { key: 'Full', name: 'Full Access 05–23', price: p.priceFull, target: p.membersFull, annual: true },
    { key: 'Morning', name: 'Morning 06–12', price: p.priceMorning, target: p.membersMorning, annual: true },
    { key: 'Afternoon', name: 'Afternoon 12–17', price: p.priceAfternoon, target: p.membersAfternoon, annual: true },
    { key: 'Night', name: 'Night 17–22', price: p.priceNight, target: p.membersNight, annual: true },
    { key: 'Group', name: 'Group-Abo', price: p.priceGroup * 12, target: p.membersGroup, annual: false },
  ]

  let prevMembers = 0
  let cum = -(invest + preOpening)
  const rows = YEARS.map((year, y) => {
    // Competence over trend (owner, 2026-12-07: "das wird uns am anfang geld
    // kosten"): slower ramp in years 1–2, education costs (intro courses, open
    // lifting evenings), lower churn from year 3 once people stay for results.
    const slow = p.compOn ? (y === 0 ? p.compSlow1 : y === 1 ? p.compSlow2 : 0) / 100 : 0
    const ramp = scen.ramp[y] * (1 - slow)
    const churn = Math.max(0, s.churn - (p.compOn && y >= 2 ? p.compChurn / 100 : 0))
    const infl = Math.pow(1 + p.priceIncrease / 100, y)
    const costInfl = Math.pow(1 + p.priceIncrease / 100, y)

    const tierRows = tiers.map(t => {
      const members = Math.round(t.target * s.mult * ramp)
      return { ...t, members, revenue: members * t.price * infl / vat }
    })
    const members = tierRows.reduce((a, t) => a + t.members, 0)
    const revAbos = tierRows.filter(t => t.key !== 'Group').reduce((a, t) => a + t.revenue, 0)
    const revGroup = tierRows.find(t => t.key === 'Group').revenue
    const revDropIn = p.dropIns * ramp * p.dropInPrice * 12 * infl / vat

    const trainers = Math.round(p.extTrainers * s.pt)
    const extSession = trainers * p.extSessions * 12 * p.extSessionPrice * infl / vat
    const extFlat = trainers * flatAvg(p) * 12 * infl / vat
    const revPtExt = p.ptModel === 'session' ? extSession
      : p.ptModel === 'flat' ? extFlat
        : extFlat * p.mixFlatShare / 100 + extSession * (1 - p.mixFlatShare / 100)

    const revPtInt = p.intSessions * ramp * s.mult * 12 * p.intRate * infl / vat
    const revParking = p.parkingOn ? p.parkingSpots * p.parkingPrice * 12 : 0
    const revSublet = p.subletOn ? p.sublet * 12 * Math.pow(1 + p.rentIndex / 100, y) : 0
    const revShop = p.shopMargin * 12 * ramp

    // The physio's share is netted against the rent, not booked as revenue:
    // the gym carries rent minus sublet (owner, 2026-12-06: "die miete ist 10k").
    const revenue = revAbos + revGroup + revDropIn + revPtExt + revPtInt + revParking + revShop

    const newMembers = Math.max(0, members - prevMembers) + (y === 0 ? 0 : churn * prevMembers)
    prevMembers = members

    // Graduated rent (owner, 2026-12-07: "erstes jahr 30% rabatt, zweites jahr 20%
    // usw"): discount on the full rent; with rentStepPhysio the physio gets the
    // same discount on his share, otherwise he keeps paying the full sublet.
    const disc = p.rentStepOn ? (p[`rentStep${y + 1}`] || 0) / 100 : 0
    const subletPaid = revSublet * (p.rentStepPhysio ? 1 - disc : 1)
    const costRent = Math.max(0, p.rent * 12 * Math.pow(1 + p.rentIndex / 100, y) * (1 - disc) - subletPaid) * (y === 0 ? (12 - freeYear1) / 12 : 1)
    const costParking = p.parkingOn ? p.parkingCost * 12 : 0
    const costUtilities = p.utilities * 12 * costInfl
    const costStaff = (managerYear + p.staffOther * p.salaryMonths * socialF) * costInfl
    const costClasses = p.classesPerWeek * 50 * p.classPay * costInfl
    const costPtInt = revPtInt * p.intTrainerShare / 100
    const costConsult = p.consultMonthly * 12 * costInfl + revenue * p.consultRevPct / 100
    const costSoftware = p.software * 12
    const costCleaning = p.cleaning * 12 * costInfl
    const costAdmin = p.insuranceAdmin * 12 * costInfl
    const costMaintenance = p.invEquipment * p.maintenancePct / 100
    const costMarketing = p.marketing * 12 + newMembers * p.cac + (p.compOn && y < 2 ? p.compEdu * 12 : 0)
    const costFees = (revenue - revParking) * p.payFee / 100

    const costs = {
      'Miete Gym (nach Anteil Physio)': costRent,
      'Parkplätze': costParking,
      'Nebenkosten, Energie': costUtilities,
      'Personal (Leitung, Trainer/in)': costStaff,
      'Group-Instruktoren': costClasses,
      'Interne PT-Trainer': costPtInt,
      'Honorar Daniele': costConsult,
      'Software Prometheus': costSoftware,
      'Reinigung': costCleaning,
      'Versicherung, Verwaltung': costAdmin,
      'Unterhalt Geräte': costMaintenance,
      'Marketing, Akquise': costMarketing,
      'Zahlungsgebühren': costFees,
    }
    const totalCost = Object.values(costs).reduce((a, b) => a + b, 0)
    const ebitda = revenue - totalCost
    const ebit = ebitda - (y < p.deprYears ? depr : 0)
    cum += ebitda

    return {
      year, ramp, members, tierRows, trainers, newMembers,
      rev: {
        'Jahresabos (Zeitfenster)': revAbos,
        'Group-Abos': revGroup,
        'Einzeleintritte, Probetrainings': revDropIn,
        'PT extern (Raummiete Trainer)': revPtExt,
        'PT intern': revPtInt,
        'Parkplätze (Wochenendvermietung)': revParking,
        'Shop, Getränke (Marge)': revShop,
      },
      extSession, extFlat,
      revenue, costs, totalCost, ebitda, ebit, cum,
      rentNet: costRent,
      staffAll: costStaff + costClasses + costPtInt,
    }
  })

  // Rent deposit (owner, 2026-12-07: "bis 6 monate mietzinsdepot"): tied up for
  // the whole lease, returned at the end. It raises the capital need but not the
  // payback of the investment. With depositPhysio the physio deposits his share.
  const deposit = p.depositMonths * Math.max(0, p.rent - (p.subletOn && p.depositPhysio ? p.sublet : 0))

  // Capital need = deposit + investment + pre-opening + deepest operating dip.
  let run = -(invest + preOpening + deposit)
  let low = run
  rows.forEach(r => { run += r.ebitda; low = Math.min(low, run) })

  // Payback: month in which the cumulative cash crosses zero.
  let payback = null
  let prev = -(invest + preOpening)
  for (const r of rows) {
    if (prev < 0 && r.cum >= 0) {
      payback = (r.year - 1) * 12 + Math.ceil(12 * (-prev) / (r.cum - prev))
      break
    }
    prev = r.cum
  }

  return { rows, invest, capex, preOpening, deposit, capitalNeed: -low, payback, depr }
}

/* ------------------------------------------------------------- formatting */

const chf = v => {
  const n = Math.round(v) || 0
  const s = Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '’')
  return (n < 0 ? '−' : '') + s
}
const kchf = v => {
  const n = Math.round(v / 1000)
  return (n < 0 ? '−' : '') + Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '’') + 'k'
}
const pct = v => (Number.isFinite(v) ? `${(v * 100).toFixed(1)} %` : '–')

/* ------------------------------------------------------------- controls */

function Knob({ p, set, k, label, min, max, step = 1, unit = '', note }) {
  const v = p[k]
  return (
    <label className="block py-2">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-ink">{label}</span>
        <span className="flex items-baseline gap-1">
          <input
            type="number" value={v} step={step}
            onChange={e => set(k, e.target.value === '' ? 0 : Number(e.target.value))}
            className="w-24 text-right tabular-nums border border-line rounded px-1.5 py-0.5 bg-white"
          />
          <span className="text-muted w-10 text-xs">{unit}</span>
        </span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={Math.min(max, Math.max(min, v))}
        onChange={e => set(k, Number(e.target.value))}
        className="w-full accent-[#E67E22] mt-1"
      />
      {note && <p className="text-xs text-muted mt-0.5">{note}</p>}
    </label>
  )
}

// Capital urgency (owner, 2026-12-07: "hast du die dringlichkeit mehr kapital zu
// haben gekennzeichnet?"). Recommended = base-case need plus three months of
// fixed costs (year 1) as a buffer; variable costs fall with revenue.
const FIXED_COSTS = ['Miete Gym (nach Anteil Physio)', 'Parkplätze', 'Nebenkosten, Energie', 'Personal (Leitung, Trainer/in)',
  'Software Prometheus', 'Reinigung', 'Versicherung, Verwaltung', 'Unterhalt Geräte']
function CapitalAlert({ p, results }) {
  const [low, base] = results
  const fixedMonth = FIXED_COSTS.reduce((a, k) => a + (base.rows[0].costs[k] || 0), 0) / 12
  const buffer = fixedMonth * 3
  const recommended = Math.ceil((base.capitalNeed + buffer) / 10000) * 10000
  const gap = recommended - p.capital
  const reserveBase = p.capital - base.capitalNeed
  const level = reserveBase < 0 ? 'rot' : gap > 0 ? 'gelb' : 'grün'
  const cls = level === 'rot' ? 'border-rose-300 bg-rose-50 text-rose-900'
    : level === 'gelb' ? 'border-amber-300 bg-amber-50 text-amber-900'
      : 'border-emerald-300 bg-emerald-50 text-emerald-900'
  return (
    <div className={`rounded-lg border p-4 text-sm ${cls}`}>
      <div className="flex items-center gap-2 font-semibold">
        <AlertTriangle size={16} />
        {level === 'grün' ? 'Forecast: Kapitalrahmen deckt den Bedarf mit Puffer' : `Forecast: Kapitalbedarf liegt CHF ${chf(gap)} über dem Kapitalrahmen`}
      </div>
      <ul className="list-disc pl-5 mt-2 space-y-0.5">
        <li>Kapitalrahmen (Verhandlungsbasis, nicht zugesagt) CHF {chf(p.capital)}. Empfohlen laut Forecast CHF {chf(recommended)}: Bedarf Basis CHF {chf(base.capitalNeed)} plus 3 Monate Fixkosten als Puffer (CHF {chf(buffer)}).</li>
        <li>Reserve im Basisszenario: {reserveBase < 0 ? <b>Differenz CHF {chf(-reserveBase)}</b> : <>CHF {chf(reserveBase)}, das sind rund {(reserveBase / fixedMonth).toFixed(1)} Monate Fixkosten (CHF {chf(fixedMonth)} pro Monat)</>}.</li>
        <li>Vorsichtig braucht CHF {chf(low.capitalNeed)}{low.capitalNeed > p.capital ? <>, <b>CHF {chf(low.capitalNeed - p.capital)}</b> über dem Kapitalrahmen. Dieses Szenario lässt sich nicht mit Kapital retten, nur mit Trainer-Zusagen und Vorverkauf vor der Unterschrift.</> : '.'}</li>
      </ul>
    </div>
  )
}

// Trend versus competence (owner, 2026-12-07): "wir wollen kein zweites barry's
// oder auch kein balboa". Shows what the competence path costs in the base case.
function TrendVsKompetenz({ p, set }) {
  const base = SCENARIOS[1]
  const withC = compute({ ...p, compOn: true }, base)
  const without = compute({ ...p, compOn: false }, base)
  const line = (label, f, fmt = v => chf(v)) => {
    const a = f(without), b = f(withC)
    const d = typeof a === 'number' && typeof b === 'number' ? b - a : null
    return (
      <tr key={label} className="border-t border-line/60">
        <td className="py-1">{label}</td>
        <td className="text-right">{fmt(a)}</td>
        <td className="text-right">{fmt(b)}</td>
        <td className={`text-right ${d < 0 ? 'text-rose-700' : d > 0 ? 'text-emerald-700' : ''}`}>{d === null ? '–' : fmt(d)}</td>
      </tr>
    )
  }
  const cost2 = without.rows[1].cum - withC.rows[1].cum
  const diff5 = withC.rows[4].cum - without.rows[4].cum
  return (
    <div className="rounded-lg border border-line bg-white p-4 text-sm">
      <h2 className="font-semibold">Trend versus Kompetenz</h2>
      <p className="text-muted mt-1 max-w-3xl">
        Wir bauen auf Kompetenz, nicht auf einen Trend: kein zweites Barry’s, kein zweites Balboa. Trends schlagen am Anfang
        jede Trainingslogik. Wer das nicht mitmacht, füllt den Raum langsamer und muss erst erklären, was gutes Krafttraining ist.
        Das kostet Geld, bevor es sich auszahlt.
      </p>
      <div className="grid md:grid-cols-2 gap-3 mt-3">
        <div className="rounded bg-tint p-3">
          <div className="font-medium">Trend-Studio (Barry’s, Balboa)</div>
          <ul className="list-disc pl-5 text-muted text-xs mt-1 space-y-0.5">
            <li>Schnell voll durch Marketing, Musik und Eventcharakter.</li>
            <li>Volle Klassen, hoher Durchsatz, Inhalt zweitrangig.</li>
            <li>Kunden ziehen zum nächsten Trend weiter, das Angebot ist austauschbar.</li>
          </ul>
        </div>
        <div className="rounded bg-tint p-3">
          <div className="font-medium">Unser Weg</div>
          <ul className="list-disc pl-5 text-muted text-xs mt-1 space-y-0.5">
            <li>Langsamerer Start, Kunden müssen Krafttraining erst kennenlernen.</li>
            <li>Mehr Aufwand für Einsteigerkurse, offene Lifting-Abende, Probetrainings.</li>
            <li>Dafür Ergebnisse, Bindung und Weiterempfehlung. Nicht kopierbar ohne die Leute.</li>
          </ul>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-x-4 mt-3">
        <Toggle p={p} set={set} k="compOn" label="Im Modell einrechnen" note="gilt für alle Szenarien" />
        <Knob p={p} set={set} k="compSlow1" label="Langsamerer Anlauf Jahr 1" min={0} max={40} step={5} unit="%" note={<Assume />} />
        <Knob p={p} set={set} k="compSlow2" label="Langsamerer Anlauf Jahr 2" min={0} max={40} step={5} unit="%" note={<Assume />} />
        <Knob p={p} set={set} k="compEdu" label="Aufklärung Jahr 1–2" min={0} max={8000} step={250} unit="CHF/Mt." note="Kurse, Anlässe, Probetrainings" />
        <Knob p={p} set={set} k="compChurn" label="Tiefere Kündigungsquote ab Jahr 3" min={0} max={15} unit="Pp." note={<Assume />} />
      </div>
      <div className="overflow-x-auto mt-3">
        <table className="w-full tabular-nums min-w-[520px]">
          <thead><tr className="text-xs text-muted"><th className="text-left font-normal">Basis</th><th className="text-right font-normal">ohne Aufbaukosten</th><th className="text-right font-normal">mit Kompetenz-Aufbau</th><th className="text-right font-normal">Differenz</th></tr></thead>
          <tbody>
            {line('Mitglieder Jahr 1', r => r.rows[0].members, v => String(v))}
            {line('EBITDA Jahr 1', r => r.rows[0].ebitda)}
            {line('EBITDA Jahr 2', r => r.rows[1].ebitda)}
            {line('EBITDA Jahr 5', r => r.rows[4].ebitda)}
            {line('Kapitalbedarf', r => -r.capitalNeed)}
            {line('Kassenstand Jahr 5', r => r.rows[4].cum)}
            {line('Investition zurück (Monate)', r => r.payback ?? null, v => v === null ? 'nicht in 5 J.' : String(v))}
          </tbody>
        </table>
      </div>
      <p className="mt-3">
        Der Kompetenz-Weg kostet im Basisszenario bis Ende Jahr 2 rund <b>CHF {chf(cost2)}</b>.
        {diff5 >= 0 ? <> Bis Ende Jahr 5 ist das wieder eingespielt, mit CHF {chf(diff5)} Vorsprung.</> : <> Bis Ende Jahr 5 bleibt ein Rückstand von CHF {chf(-diff5)}; der Vorteil liegt danach in der Bindung.</>}
        {' '}Diesen Betrag muss der Kapitalrahmen zusätzlich abdecken.
      </p>
    </div>
  )
}

function Toggle({ p, set, k, label, note }) {
  return (
    <label className="flex items-start gap-2 py-2 text-sm cursor-pointer">
      <input type="checkbox" checked={!!p[k]} onChange={e => set(k, e.target.checked)} className="mt-1 accent-[#E67E22]" />
      <span>
        <span className="text-ink">{label}</span>
        {note && <span className="block text-xs text-muted">{note}</span>}
      </span>
    </label>
  )
}

function Group({ title, children, open = false }) {
  return (
    <details open={open} className="border-b border-line group">
      <summary className="cursor-pointer py-3 font-semibold text-ink list-none flex justify-between">
        {title}<span className="text-muted group-open:rotate-90 transition">›</span>
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  )
}

function Assume({ children }) {
  return <span className="inline-block text-[10px] uppercase tracking-wide rounded bg-amber-100 text-amber-800 px-1.5 py-0.5 ml-1 align-middle">{children || 'Annahme'}</span>
}

/* ----------------------------------------------------------------- chart */

function CashChart({ results }) {
  const [hover, setHover] = useState(null)
  const W = 720, H = 280, L = 64, R = 16, T = 16, B = 34
  const pts = results.map(r => [-(r.invest + r.preOpening), ...r.rows.map(x => x.cum)])
  const all = pts.flat()
  const rawLo = Math.min(0, ...all), rawHi = Math.max(0, ...all)
  // Round steps (1, 2, 2.5, 5 × 10^n) so the axis reads 0, 500k, 1'000k …
  const rough = (rawHi - rawLo) / 4 || 1
  const mag = Math.pow(10, Math.floor(Math.log10(rough)))
  const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= rough)
  const lo = Math.floor(rawLo / step) * step, hi = Math.ceil(rawHi / step) * step
  const x = i => L + (i / 5) * (W - L - R)
  const y = v => T + (1 - (v - lo) / (hi - lo)) * (H - T - B)
  const ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step)
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img"
        aria-label="Kumulierter Cashflow nach Szenario, Jahr 0 bis 5"
        onMouseLeave={() => setHover(null)}>
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#E6E4DF" strokeWidth="1" />
            <text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#5F6472">{kchf(t)}</text>
          </g>
        ))}
        <line x1={L} x2={W - R} y1={y(0)} y2={y(0)} stroke="#111114" strokeWidth="1" />
        {[0, 1, 2, 3, 4, 5].map(i => (
          <text key={i} x={x(i)} y={H - 12} textAnchor="middle" fontSize="11" fill="#5F6472">
            {i === 0 ? 'Start' : `Jahr ${i}`}
          </text>
        ))}
        {hover != null && <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} stroke="#D6D3CC" />}
        {pts.map((ser, si) => (
          <g key={si}>
            <polyline fill="none" stroke={SCENARIOS[si].color} strokeWidth="2" strokeLinejoin="round"
              points={ser.map((v, i) => `${x(i)},${y(v)}`).join(' ')} />
            {ser.map((v, i) => (
              <circle key={i} cx={x(i)} cy={y(v)} r={hover === i ? 5 : 4} fill={SCENARIOS[si].color} stroke="#fff" strokeWidth="2" />
            ))}
            <text x={x(5) - 6} y={y(ser[5]) - 9} textAnchor="end" fontSize="11" fill="#111114">{SCENARIOS[si].name}</text>
          </g>
        ))}
        {[0, 1, 2, 3, 4, 5].map(i => (
          <rect key={i} x={x(i) - 30} y={T} width="60" height={H - T - B} fill="transparent"
            onMouseEnter={() => setHover(i)} />
        ))}
      </svg>
      {hover != null && (
        <div className="absolute top-2 bg-white border border-line rounded shadow-sm px-3 py-2 text-xs pointer-events-none"
          style={{ left: `${Math.min(70, (x(hover) / W) * 100)}%` }}>
          <div className="font-semibold mb-1">{hover === 0 ? 'Start (nach Investition)' : `Ende Jahr ${hover}`}</div>
          {pts.map((ser, si) => (
            <div key={si} className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: SCENARIOS[si].color }} />
              <span className="text-muted">{SCENARIOS[si].name}</span>
              <span className="ml-auto tabular-nums pl-3">CHF {chf(ser[hover])}</span>
            </div>
          ))}
        </div>
      )}
      <div className="flex gap-4 text-xs text-muted mt-1">
        {SCENARIOS.map(s => (
          <span key={s.key} className="flex items-center gap-1.5">
            <span className="w-3 h-0.5" style={{ background: s.color }} />{s.name}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ SWOT */

const SWOT = {
  standort: {
    title: 'Standort und Übernahme',
    s: ['Privatsphäre und Community an der Bahnhofstrasse: man kennt sich, tauscht sich aus, macht Geschäfte. Das bieten grosse Clubs nicht.', 'Fläche und Lage sind dem Team seit Jahren aus dem Betrieb bekannt, keine Blindübernahme.', 'Untermieter Physio deckt die halbe Miete und bringt Laufkundschaft (Reha → Training).', 'Bekannter Standort für Kraftsport in der Region, Kundschaft ist an die Adresse gewöhnt.'],
    w: ['Hohe Fixkosten ab Tag 1, vor allem die Miete.', 'Parkplätze nicht gesichert, Nachbarschaft hat sich wiederholt beschwert.', 'Umbau (versenkte Plattformen) bindet Kapital und Zeit vor der Eröffnung.'],
    o: ['Vorbetreiber hört auf: bestehende Nachfrage ist da, Kundschaft sucht neues Zuhause.', 'Klares Profil (Powerlifting, Weightlifting, Functional, Yoga) gegen Discount-Ketten.', 'Eigene Software mit Zutritt nach Zeitfenster macht neue Abo-Modelle möglich.'],
    t: ['Kundenkartei des Vorbetreibers wird nicht gekauft: Neuaufbau der Mitgliederbasis.', 'Mietvertrag, Parkplätze und Bewilligungen hängen vom Vermieter ab.', 'Lärm und Vibrationen durch Gewichtheben: Auflagen oder Beschwerden möglich.'],
  },
  low: {
    title: 'Szenario Vorsichtig',
    s: ['Planung auf Sicherheit: deckt die Fixkosten schon bei 75 % der Zielmitglieder?', 'Zeigt den echten Kapitalbedarf, falls der Anlauf zäh wird.'],
    w: ['Höhere Kündigungsquote (35 %) frisst Marketingbudget.', 'Weniger externe Trainer: Fläche tagsüber schlechter genutzt.'],
    o: ['Jede Verbesserung gegenüber diesem Szenario ist reiner Gewinn.', 'Preise können gezielt pro Zeitfenster angepasst werden.'],
    t: ['Unterschreitet der Ertrag die Fixkosten, braucht es frisches Kapital.', 'Premiumpreise schrecken ehemalige Kundschaft zu Beginn ab.'],
  },
  base: {
    title: 'Szenario Basis',
    s: ['Realistische Anlaufkurve: 55 % im ersten Jahr, Vollauslastung im fünften.', 'Mix aus Jahresabos, Group und PT verteilt das Risiko auf mehrere Ertragsquellen.'],
    w: ['Setzt voraus, dass die Preise deutlich über dem heutigen Niveau akzeptiert werden.', 'Abhängig von einer Leitungsperson im Tagesgeschäft.'],
    o: ['Zeitfenster-Abos entlasten die Spitzenzeiten, die früher überfüllt waren.', 'Interne PT-Stunden zu CHF 170 haben hohe Marge.'],
    t: ['Konkurrenz durch neue Studios in der Umgebung.', 'Trainerwechsel: externe Trainer nehmen Kundschaft mit.'],
  },
  high: {
    title: 'Szenario Ambitioniert',
    s: ['Schnelle Auslastung dank bekannter Adresse und Netzwerk der Gründer.', 'Mehr externe Trainer füllen die Randzeiten.'],
    w: ['Kapazität wird zum Engpass: Spitzenzeiten wieder überfüllt.', 'Wachstum braucht mehr Personal als geplant.'],
    o: ['Wartelisten erlauben weitere Preisstufen.', 'Grundlage für einen zweiten Standort.'],
    t: ['Überfüllung führt zu Kündigungen der Premiummitglieder.', 'Annahmen zu optimistisch: Ergebnis gegen Vorsichtig prüfen.'],
  },
  session: {
    title: 'PT extern: pro Session (heute CHF 45)',
    s: ['Trainer zahlen nur, was sie nutzen: niedrige Einstiegshürde.', 'Bekanntes Modell, keine Umstellung.'],
    w: ['Ertrag schwankt mit Ferien und Absagen.', 'Kontrolle und Abrechnung jeder Session nötig.', 'Bestraft Erfolg: wer mehr Kunden bringt, zahlt mehr. Der Vorbetreiber hat mit CHF 45 pro Session mehrere Trainer verloren.'],
    o: ['Mit der Software automatisch erfasst beim Zutritt mit Kunde.'],
    t: ['Trainer verlagern Sessions an günstigere Orte, Ertrag sinkt unbemerkt.'],
  },
  flat: {
    title: 'PT extern: Monatspauschale (empfohlen)',
    s: ['Belohnt Erfolg: jeder zusätzliche Kunde bringt dem Trainer mehr, nicht uns mehr Gebühren. Trainer haben Grund, Kunden mitzubringen.', 'Planbarer, fixer Ertrag jeden Monat.', 'Kein Zählen und Abrechnen einzelner Sessions.', 'Trainer mit vielen Stunden sind gebunden.'],
    w: ['Trainer mit wenig Stunden steigen aus, wenn die Pauschale zu hoch ist.'],
    o: ['Stufen (z. B. bis 40 / bis 80 / unbegrenzt) holen alle Trainer ab.', 'Zeitfenster pro Trainer steuern die Belegung.'],
    t: ['Vieltrainer belegen die Fläche zu Spitzenzeiten günstig.'],
  },
}

function SwotCard({ d }) {
  const box = (label, items, cls) => (
    <div className={`rounded p-3 ${cls}`}>
      <div className="text-xs font-semibold uppercase tracking-wide mb-1">{label}</div>
      <ul className="text-sm space-y-1 list-disc pl-4">{items.map((t, i) => <li key={i}>{t}</li>)}</ul>
    </div>
  )
  return (
    <div className="rounded-lg border border-line bg-white p-4">
      <h4 className="font-semibold mb-3">{d.title}</h4>
      <div className="grid sm:grid-cols-2 gap-2">
        {box('Stärken', d.s, 'bg-emerald-50')}
        {box('Schwächen', d.w, 'bg-rose-50')}
        {box('Chancen', d.o, 'bg-sky-50')}
        {box('Risiken', d.t, 'bg-amber-50')}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ gate */

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
}

// Same sign-in as the code-protected decks (/sportort): gym photo backdrop,
// dark card, password field so the browser offers to save the code
// (owner, 2026-12-07: "das selbe login hintergrund ablauf wie bei sportort").
function Gate({ onOpen }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  const submit = async e => {
    e.preventDefault()
    setBusy(true)
    const ok = (await sha256(code.trim().toLowerCase())) === CODE_HASH
    setBusy(false)
    if (!ok) { setError(true); return }
    try { sessionStorage.setItem(GATE_KEY, '1') } catch { /* private mode: ask again after a reload */ }
    onOpen()
  }
  return (
    <main className="fixed inset-0 isolate flex items-center justify-center bg-[#17181C] px-5 text-white">
      <GateBackdrop />
      <form onSubmit={submit} className="relative w-full max-w-md rounded-3xl border border-white/15 bg-black/45 p-8 backdrop-blur-xl">
        <img src="/images/flame.png" alt="" aria-hidden="true" width="500" height="500" className="h-10 w-10" />
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">Standort-Prognose</h1>
        <p className="mt-2 text-white/60">Vertraulich. Sie haben den Code von Ihrem Ansprechpartner erhalten.</p>
        <input type="text" name="username" autoComplete="username" value="prognose-annagasse" readOnly hidden />
        <label htmlFor="prognose-code" className="mt-6 block text-sm font-medium text-white/80">Zugangscode</label>
        <PasswordField
          id="prognose-code"
          name="password"
          value={code}
          onChange={e => { setCode(e.target.value); setError(false) }}
          autoFocus
          autoComplete="current-password"
          autoCapitalize="none"
          spellCheck={false}
          wrapperClassName="mt-2"
          className="h-12 w-full rounded-xl border border-white/15 bg-black/30 px-4 text-base text-white outline-none focus:border-accent"
        />
        {error && <p role="alert" className="mt-3 text-sm text-red-300">Dieser Code stimmt nicht.</p>}
        <button type="submit" disabled={busy || !code.trim()} className="btn btn-primary mt-5 w-full justify-center disabled:opacity-50">
          Öffnen <ArrowRight size={16} />
        </button>
      </form>
    </main>
  )
}

/* ------------------------------------------------------------------ page */

function Tool() {
  const [p, setP] = useState(DEFAULTS)
  const [scenKey, setScenKey] = useState('base')
  const [kpiYear, setKpiYear] = useState(3)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let loaded = null
    try {
      const m = window.location.hash.match(/w=([^&]+)/)
      if (m) loaded = JSON.parse(decodeURIComponent(escape(atob(m[1]))))
      else loaded = JSON.parse(localStorage.getItem(STORE_KEY) || 'null')
    } catch { /* ignore broken state */ }
    if (loaded) setP({ ...DEFAULTS, ...loaded })
  }, [])

  useEffect(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(Object.fromEntries(Object.entries(p).filter(([k, v]) => DEFAULTS[k] !== v)))) } catch { /* ignore */ }
  }, [p])

  const set = (k, v) => setP(prev => ({ ...prev, [k]: v }))
  const reset = () => { setP(DEFAULTS); history.replaceState(null, '', window.location.pathname) }
  const share = async () => {
    const diff = Object.fromEntries(Object.entries(p).filter(([k, v]) => DEFAULTS[k] !== v))
    const url = `${window.location.origin}${window.location.pathname}#w=${btoa(unescape(encodeURIComponent(JSON.stringify(diff))))}`
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { window.prompt('Link kopieren:', url) }
  }

  const results = useMemo(() => SCENARIOS.map(s => compute(p, s)), [p])
  const si = SCENARIOS.findIndex(s => s.key === scenKey)
  const R = results[si]
  const ky = R.rows[kpiYear - 1]

  const opRevenue = ky.revenue - ky.rev['Parkplätze (Wochenendvermietung)']
  const arpm = ky.members ? (ky.rev['Jahresabos (Zeitfenster)'] + ky.rev['Group-Abos']) * (p.vatIncluded ? VAT : 1) / ky.members / 12 : 0
  const churn = scenParams(p, scenKey).churn
  const ltv = churn ? arpm * 12 / churn : 0

  // Capacity per time slot (open-gym members; group classes use their own slots).
  const sm = scenParams(p, scenKey).mult * SCENARIOS[si].ramp[kpiYear - 1]
  // One room of 120 m² carries open gym, PT and classes. PT hours (trainer +
  // client = 2 people) spread by opening hours; classes sit mostly in the
  // evening (60 %) and morning (30 %).
  const ptSessionsWeek = (p.extTrainers * scenParams(p, scenKey).pt * p.extSessions + p.intSessions * sm) / 4.33
  const slots = [
    { name: 'Morgen 06–12', hours: 42, members: p.membersMorning, classShare: 0.3 },
    { name: 'Nachmittag 12–17', hours: 35, members: p.membersAfternoon, classShare: 0.1 },
    { name: 'Abend 17–22', hours: 35, members: p.membersNight, classShare: 0.6 },
  ].map(sl => {
    const share = sl.hours / 112
    const m = (sl.members + p.membersFull * share) * sm
    const gym = m * p.visitsPerWeek * p.visitHours / sl.hours
    const pt = ptSessionsWeek * share * 2 / sl.hours
    const cls = p.classesPerWeek * sl.classShare * p.classSize * sm / sl.hours
    const avg = gym + pt + cls
    return { ...sl, avg, gym, pt, cls, peak: avg * p.peakFactor }
  })

  // Room cost the external trainers should carry (owner, 2026-12-06: "das gym
  // kann nur ueberleben wenn die externen trainer die miete decken").
  const roomCost = ky.rentNet / 12 + p.utilities * Math.pow(1 + p.priceIncrease / 100, kpiYear - 1)
    + (p.parkingOn ? p.parkingCost - p.parkingSpots * p.parkingPrice : 0)
  const ptExtMonth = ky.rev['PT extern (Raummiete Trainer)'] / 12
  const perTrainer = ky.trainers ? ptExtMonth / ky.trainers : 0
  const trainersNeeded = perTrainer ? Math.ceil(roomCost / perTrainer) : null

  const KPI = [
    ['Mietdeckung durch Trainer', pct(ptExtMonth / roomCost), `${ky.trainers} Trainer · nötig ${trainersNeeded ?? '–'} für Miete, Nebenkosten, Parkplätze (CHF ${chf(roomCost)}/Mt.)`],
    ['Mitglieder total', ky.members.toString(), `${(ky.members / p.area).toFixed(2)} pro m²`],
    ['Umsatz pro m²', `CHF ${chf(opRevenue / p.area)}`, 'Betriebsumsatz ohne Parkplätze'],
    ['Ø Beitrag pro Mitglied', `CHF ${chf(arpm)} / Mt.`, 'Schweiz Ø CHF 83 / Mt. (Swiss Active 2025)'],
    ['Miete Gym in % Umsatz', pct(ky.rentNet / opRevenue), 'Faustregel unter 15–20 %'],
    ['Personal in % Umsatz', pct(ky.staffAll / opRevenue), 'Faustregel 25–35 %'],
    ['EBITDA-Marge', pct(ky.ebitda / ky.revenue), 'Faustregel 15–25 %'],
    ['Kündigungsquote', pct(churn), `${Math.round(ky.newMembers)} Neumitglieder nötig im Jahr`],
    ['LTV / CAC', ltv && p.cac ? (ltv / p.cac).toFixed(1) + '×' : '–', `LTV CHF ${chf(ltv)} · CAC CHF ${chf(p.cac)}`],
  ]

  const extBreakEven = p.extSessionPrice ? flatAvg(p) / p.extSessionPrice : 0

  return (
    <main className="bg-tint min-h-svh text-ink">
      <header className="max-w-[1400px] mx-auto px-5 pt-10 pb-6">
        <p className="text-xs uppercase tracking-widest text-muted">Prometheus · vertraulich · Stand {new Date().toLocaleDateString('de-CH')}</p>
        <h1 className="text-3xl sm:text-4xl font-semibold mt-2">Standort-Prognose: Kraft- und Group-Studio, 5 Jahre</h1>
        <p className="text-muted mt-2 max-w-3xl">
          Alle Werte links sind Stellschrauben. Die Rechnung läuft sofort mit, für alle drei Szenarien
          gleichzeitig. Beträge in CHF, ohne Steuern. Werte mit <Assume /> sind nicht belegt und müssen geprüft werden.
        </p>
        <p className="text-sm mt-2 max-w-3xl">
          <b>Zeitplan:</b> Raum frei ab Oktober 2027. Mit {p.buildMonths} Monaten Umbau Eröffnung im {openingLabel(p.buildMonths)}.
          Jahr 1 ist das erste Betriebsjahr. Livit bietet die Übernahme des bestehenden Fitness-Ausbaus an und will Nutzung und Kurzkonzept sehen, danach Besichtigung (Mail vom 7.12.2026). Offen ist, ob wir den Raum bekommen.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          <button onClick={share} className="inline-flex items-center gap-1.5 rounded border border-line bg-white px-3 py-1.5 text-sm">
            {copied ? <Check size={14} /> : <Link2 size={14} />} {copied ? 'Link kopiert' : 'Link mit diesen Werten kopieren'}
          </button>
          <button onClick={reset} className="inline-flex items-center gap-1.5 rounded border border-line bg-white px-3 py-1.5 text-sm">
            <RotateCcw size={14} /> Auf Ausgangswerte zurücksetzen
          </button>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto px-5 pb-16 grid lg:grid-cols-[360px_1fr] gap-6 items-start">
        {/* ------------------------------------------------ Stellschrauben */}
        <aside className="rounded-lg border border-line bg-white px-4 lg:sticky lg:top-4 lg:max-h-[calc(100svh-2rem)] lg:overflow-y-auto">
          <Group title="Abos und Preise" open>
            <p className="text-xs text-muted mb-1">Jahrespreise inkl. MWST. Zutritt pro Zeitfenster steuert die Software.</p>
            <Knob p={p} set={set} k="priceFull" label="Full Access 05–23 (auch allein ab 6 Uhr)" min={1500} max={4000} step={50} unit="CHF/J." />
            <Knob p={p} set={set} k="priceMorning" label="Morning 06–12" min={500} max={3000} step={50} unit="CHF/J." />
            <Knob p={p} set={set} k="priceAfternoon" label="Afternoon 12–17" min={500} max={3000} step={50} unit="CHF/J." />
            <Knob p={p} set={set} k="priceNight" label="Night 17–22 (Spitzenzeit)" min={500} max={3500} step={50} unit="CHF/J." />
            <Knob p={p} set={set} k="priceGroup" label="Group-Abo (Kurse unbegrenzt)" min={80} max={400} step={5} unit="CHF/Mt." />
            <Knob p={p} set={set} k="dropInPrice" label="Einzeleintritt / Probetraining" min={0} max={80} unit="CHF" />
            <Knob p={p} set={set} k="priceIncrease" label="Preis- und Kostenanstieg pro Jahr" min={0} max={6} step={0.5} unit="%" />
            <Toggle p={p} set={set} k="vatIncluded" label="Preise sind inkl. 8.1 % MWST" note="Umsatz wird netto gerechnet." />
          </Group>

          <Group title="Mitglieder bei Vollauslastung">
            <p className="text-xs text-muted mb-1">Ziel im Basisszenario. Jahr 1–5 laufen über die Anlaufkurve. <Assume /></p>
            <Knob p={p} set={set} k="membersFull" label="Full Access" min={0} max={200} />
            <Knob p={p} set={set} k="membersMorning" label="Morning" min={0} max={300} />
            <Knob p={p} set={set} k="membersAfternoon" label="Afternoon" min={0} max={300} />
            <Knob p={p} set={set} k="membersNight" label="Night" min={0} max={400} />
            <Knob p={p} set={set} k="membersGroup" label="Group-Abo" min={0} max={400} />
            <Knob p={p} set={set} k="classesPerWeek" label="Kurse pro Woche" min={0} max={80} />
            <Knob p={p} set={set} k="classSize" label="Teilnehmende pro Kurs" min={2} max={25} note={<Assume />} />
            <Knob p={p} set={set} k="dropIns" label="Einzeleintritte pro Monat" min={0} max={300} />
          </Group>

          <Group title="Personal Training">
            <div className="text-sm py-2">
              <div className="mb-1">Modell externe Trainer</div>
              <div className="grid grid-cols-3 gap-1">
                {[['session', 'Pro Session'], ['flat', 'Pauschale'], ['mix', 'Mix']].map(([k, l]) => (
                  <button key={k} onClick={() => set('ptModel', k)}
                    className={`rounded border px-2 py-1 text-xs ${p.ptModel === k ? 'bg-ink text-white border-ink' : 'border-line bg-white'}`}>{l}</button>
                ))}
              </div>
            </div>
            <Knob p={p} set={set} k="extTrainers" label="Externe Trainer" min={0} max={40} />
            <Knob p={p} set={set} k="extSessions" label="Sessions pro Trainer und Monat" min={0} max={160} note={<>Ø Nutzung <Assume /></>} />
            <Knob p={p} set={set} k="extSessionPrice" label="Preis pro Session (heute 45)" min={0} max={100} unit="CHF" />
            <div className="text-xs font-semibold mt-2">Pauschalen (Preis und Anteil der Trainer)</div>
            {TIERS.map(([n, kp, ks, d]) => (
              <div key={n} className="border-l-2 border-line pl-2 my-1">
                <Knob p={p} set={set} k={kp} label={`${n}: ${d}`} min={0} max={4000} step={50} unit="CHF/Mt." />
                <Knob p={p} set={set} k={ks} label={`Anteil ${n}`} min={0} max={100} step={5} unit="%" />
              </div>
            ))}
            <p className="text-sm py-1">Ø Pauschale pro Trainer: <b>CHF {chf(flatAvg(p))}</b> pro Monat, entspricht {extBreakEven.toFixed(0)} Sessions zu CHF {p.extSessionPrice}.</p>
            {p.ptModel === 'mix' && <Knob p={p} set={set} k="mixFlatShare" label="Anteil Trainer mit Pauschale" min={0} max={100} step={5} unit="%" />}
            <Knob p={p} set={set} k="intSessions" label="Interne PT-Stunden pro Monat (Ziel)" min={0} max={600} step={10} />
            <Knob p={p} set={set} k="intRate" label="Stundensatz intern" min={80} max={250} step={5} unit="CHF" />
            <Knob p={p} set={set} k="intTrainerShare" label="Anteil für den Trainer" min={30} max={80} unit="%" note={<>vom Nettoumsatz <Assume /></>} />
          </Group>

          <Group title="Miete und Objekt">
            <Knob p={p} set={set} k="area" label="Trainingsfläche" min={50} max={1000} step={10} unit="m²" note="Gesamt 310 m²: Physio 120, Garderoben und Durchgang 70, Training 120." />
            <Knob p={p} set={set} k="capacity" label="Personen gleichzeitig im Raum" min={5} max={60} note={<>4 Plattformen, 4 Geräte, freie Fläche <Assume /></>} />
            <Knob p={p} set={set} k="rent" label="Nettomiete (309 m², Erdgeschoss, ohne Parkplätze)" min={5000} max={40000} step={5} unit="CHF/Mt." note="Livit: CHF 620/m²/Jahr" />
            <Knob p={p} set={set} k="rentIndex" label="Mietanstieg pro Jahr (Index)" min={0} max={5} step={0.5} unit="%" />
            <Toggle p={p} set={set} k="subletOn" label="Physio als Untermieter" note="Bestätigung ausstehend." />
            {p.subletOn && <Knob p={p} set={set} k="sublet" label="Anteil Physio" min={0} max={20000} step={500} unit="CHF/Mt." />}
            <p className="text-sm py-1">Miete Gym: <b>CHF {chf(Math.max(0, p.rent - (p.subletOn ? p.sublet : 0)))}</b> pro Monat</p>
            <Knob p={p} set={set} k="utilities" label="Nebenkosten, Energie" min={0} max={10000} step={50} unit="CHF/Mt." note={<>Akonto NK Livit CHF 1’416 plus Strom rund CHF 700 <Assume /></>} />
            <Toggle p={p} set={set} k="parkingOn" label="Parkplätze dazu mieten (für Kunden)" note="Nicht gesichert, Vermieter entscheidet." />
            {p.parkingOn && <>
              <Knob p={p} set={set} k="parkingCost" label="Parkplätze Miete" min={0} max={5000} step={100} unit="CHF/Mt." />
              <Knob p={p} set={set} k="parkingSpots" label="Plätze am Wochenende vermietet" min={0} max={40} note={<>nur eine Idee, vage <Assume /></>} />
              <Knob p={p} set={set} k="parkingPrice" label="Ertrag pro Platz (Wochenenden)" min={0} max={300} step={10} unit="CHF/Mt." />
            </>}
            <Knob p={p} set={set} k="buildMonths" label="Umbau bis Eröffnung" min={0} max={9} unit="Mt." note="Leitung und Nebenkosten laufen, kein Ertrag." />
            <Knob p={p} set={set} k="rentFreeMonths" label="Mietfreie Monate" min={0} max={12} unit="Mt." note={<>zuerst für den Umbau, der Rest senkt die Miete im Jahr 1 <Assume /></>} />
            <Knob p={p} set={set} k="depositMonths" label="Mietzinsdepot" min={0} max={6} unit="Mt." note="gebunden, Rückzahlung bei Mietende" />
            {p.subletOn && <Toggle p={p} set={set} k="depositPhysio" label="Physio hinterlegt seinen Anteil" note={<Assume />} />}
            <Toggle p={p} set={set} k="rentStepOn" label="Mietstaffel (Rabatt in den ersten Jahren)" note="Verhandlungsziel, nicht zugesagt." />
            {p.rentStepOn && <div className="border-l-2 border-line pl-2 my-1">
              {[1, 2, 3, 4, 5].map(n => <Knob key={n} p={p} set={set} k={`rentStep${n}`} label={`Rabatt Jahr ${n}`} min={0} max={50} step={5} unit="%" />)}
              {p.subletOn && <Toggle p={p} set={set} k="rentStepPhysio" label="Physio erhält denselben Rabatt" note="aus: er zahlt weiter seinen vollen Anteil" />}
            </div>}
          </Group>

          <Group title="Investition und Honorar">
            <Knob p={p} set={set} k="capital" label="Kapitalrahmen (Verhandlungsbasis)" min={0} max={2000000} step={10000} unit="CHF" />
            <p className="text-xs text-muted mb-1">Ausbau Trainingsraum 1 (120 m²) und Geräte zusammen rund CHF 100’000 (Schätzung). Garderoben bleiben.</p>
            <Knob p={p} set={set} k="invFloor" label="Raum 1: Unterboden, 4 versenkte Plattformen, Fitnessboden" min={0} max={300000} step={1000} unit="CHF" note={<Assume />} />
            <Knob p={p} set={set} k="invEquipment" label="Geräte: Beinpresse, Latzug/Low Row, Chest/Shoulder Press, Leg Ext./Curl" min={0} max={400000} step={1000} unit="CHF" note={<Assume />} />
            <Knob p={p} set={set} k="invLight" label="Licht" min={0} max={100000} step={1000} unit="CHF" />
            <Knob p={p} set={set} k="invWet" label="Garderoben, Duschen" min={0} max={300000} step={5000} unit="CHF" note="Bestehen, bleiben." />
            <Knob p={p} set={set} k="invTech" label="Zutritt, IT, Audio" min={0} max={100000} step={1000} unit="CHF" />
            <Knob p={p} set={set} k="invCleaning" label="Bürstenreiniger mit Heisswassertank" min={0} max={20000} step={500} unit="CHF" note={<>Offerte fehlt <Assume /></>} />
            <Knob p={p} set={set} k="invOpening" label="Eröffnung (Flyer, Druck, Anlass)" min={0} max={150000} step={500} unit="CHF" />
            <Knob p={p} set={set} k="consultBuildMonths" label="Daniele Aus- und Aufbau Vollzeit" min={0} max={12} unit="Mt." note="Offen: Beteiligung und Sitz in der Geschäftsleitung im Gespräch." />
            <Knob p={p} set={set} k="consultBuildSalary" label="Lohn Daniele im Aus- und Aufbau" min={0} max={15000} step={250} unit="CHF/Mt." />
            <Knob p={p} set={set} k="consultFee" label="Weiteres Honorar einmalig" min={0} max={300000} step={1000} unit="CHF" />
            <Knob p={p} set={set} k="consultMonthly" label="Honorar Daniele laufend, fix (inkl. Geräteunterhalt)" min={0} max={10000} step={250} unit="CHF/Mt." />
            <Knob p={p} set={set} k="consultRevPct" label="Honorar Daniele laufend, Umsatzanteil" min={0} max={10} step={0.5} unit="% Umsatz" note={<Assume />} />
            <Knob p={p} set={set} k="deprYears" label="Abschreibung über" min={3} max={10} unit="Jahre" />
          </Group>

          <Group title="Personal und Betrieb">
            <Knob p={p} set={set} k="managerSalary" label="Lohn Geschäftsleitung" min={0} max={15000} step={250} unit="CHF/Mt." />
            <Knob p={p} set={set} k="salaryMonths" label="Monatslöhne pro Jahr" min={12} max={13} />
            <Knob p={p} set={set} k="social" label="Sozialabgaben Arbeitgeber" min={0} max={25} unit="%" note={<Assume />} />
            <Knob p={p} set={set} k="staffOther" label="Trainer/in angestellt (Grundlohn brutto)" min={0} max={30000} step={250} unit="CHF/Mt." note="dazu 40 % pro PT-Session; × Monatslöhne" />
            <Knob p={p} set={set} k="classPay" label="Externer Instruktor pro Kurs" min={0} max={150} step={5} unit="CHF" note="0: Klassen geben Patrick und Trainer/in" />
            <Knob p={p} set={set} k="software" label="Software Prometheus" min={0} max={1000} unit="CHF/Mt." note="Enterprise Studio, bis 1000 Mitglieder" />
            <Knob p={p} set={set} k="cleaning" label="Reinigung (Material)" min={0} max={10000} step={50} unit="CHF/Mt." note="Patrick reinigt selbst, 2 Std. pro Tag" />
            <Knob p={p} set={set} k="insuranceAdmin" label="Versicherung, Treuhand, Verwaltung" min={0} max={10000} step={100} unit="CHF/Mt." note={<Assume />} />
            <Knob p={p} set={set} k="maintenancePct" label="Unterhalt Geräte pro Jahr" min={0} max={15} unit="% Equip." note="0: macht Daniele, im Honorar" />
            <Knob p={p} set={set} k="marketing" label="Marketing laufend (Druck, Flyer)" min={0} max={15000} step={100} unit="CHF/Mt." note="selbst gestaltet, von Hand verteilt" />
            <Knob p={p} set={set} k="cac" label="Kosten pro Neumitglied" min={0} max={600} step={10} unit="CHF" note={<>Probetraining, Material <Assume /></>} />
            <Knob p={p} set={set} k="payFee" label="Zahlungsgebühren" min={0} max={4} step={0.1} unit="%" />
            <Knob p={p} set={set} k="shopMargin" label="Shop, Getränke (Marge)" min={0} max={10000} step={100} unit="CHF/Mt." />
          </Group>

          <Group title="Nutzung und Kapazität">
            <Knob p={p} set={set} k="visitsPerWeek" label="Besuche pro Mitglied und Woche" min={0.5} max={5} step={0.1} note="Schweiz Ø 1.4 (Swiss Active). Kraftsportler eher mehr." />
            <Knob p={p} set={set} k="visitHours" label="Dauer pro Besuch" min={0.5} max={3} step={0.25} unit="Std." />
            <Knob p={p} set={set} k="peakFactor" label="Spitze gegenüber Durchschnitt" min={1} max={4} step={0.1} unit="×" note={<Assume />} />
          </Group>

          <Group title="Szenarien">
            <p className="text-xs text-muted mb-1">Mitglieder und externe Trainer in % des Basisziels, Kündigungsquote pro Jahr. Anlaufkurven: Vorsichtig 45→90 %, Basis 55→100 %, Ambitioniert 65→100 %.</p>
            {[['Low', 'Vorsichtig'], ['Base', 'Basis'], ['High', 'Ambitioniert']].map(([k, n]) => (
              <div key={k} className="border-t border-line pt-1 mt-1">
                <div className="text-xs font-semibold mt-1">{n}</div>
                <Knob p={p} set={set} k={`mult${k}`} label="Mitglieder" min={40} max={160} step={5} unit="%" />
                <Knob p={p} set={set} k={`churn${k}`} label="Kündigungsquote" min={5} max={60} unit="%/J." />
                <Knob p={p} set={set} k={`pt${k}`} label="Externe Trainer" min={30} max={200} step={5} unit="%" />
              </div>
            ))}
          </Group>
        </aside>

        {/* ------------------------------------------------------- Ergebnis */}
        <section className="space-y-6 min-w-0">
          <CapitalAlert p={p} results={results} />
          <div className="grid sm:grid-cols-3 gap-3">
            {results.map((r, i) => {
              const y5 = r.rows[4]
              return (
                <button key={i} onClick={() => setScenKey(SCENARIOS[i].key)}
                  className={`text-left rounded-lg border bg-white p-4 ${scenKey === SCENARIOS[i].key ? 'border-ink ring-1 ring-ink' : 'border-line'}`}>
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: SCENARIOS[i].color }} />{SCENARIOS[i].name}
                  </div>
                  <div className="text-2xl font-semibold mt-2 tabular-nums">CHF {chf(r.capitalNeed)}</div>
                  <div className="text-xs text-muted">Kapitalbedarf (Investition, Umbauzeit, Anlaufverlust{r.deposit ? `, Depot ${chf(r.deposit)}` : ''})</div>
                  <div className={`text-xs mt-1 font-medium ${p.capital - r.capitalNeed < 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                    {p.capital - r.capitalNeed < 0 ? `CHF ${chf(r.capitalNeed - p.capital)} über` : `Reserve CHF ${chf(p.capital - r.capitalNeed)}`} bei CHF {chf(p.capital)} Kapitalrahmen
                  </div>
                  <dl className="grid grid-cols-2 gap-y-1 text-sm mt-3">
                    <dt className="text-muted">EBITDA Jahr 1</dt><dd className="text-right tabular-nums">{chf(r.rows[0].ebitda)}</dd>
                    <dt className="text-muted">EBITDA Jahr 5</dt><dd className="text-right tabular-nums">{chf(y5.ebitda)}</dd>
                    <dt className="text-muted">Kassenstand Jahr 5</dt><dd className="text-right tabular-nums">{chf(y5.cum)}</dd>
                    <dt className="text-muted">Investition zurück</dt><dd className="text-right">{r.payback ? `nach ${r.payback} Mt.` : 'nicht in 5 J.'}</dd>
                  </dl>
                </button>
              )
            })}
          </div>

          <TrendVsKompetenz p={p} set={set} />

          <div className="rounded-lg border border-line bg-white p-4">
            <h2 className="font-semibold">Kumulierter Cashflow vor Steuern</h2>
            <p className="text-xs text-muted mb-2">Start = Investition, Honorar und Umbaumonate. Danach EBITDA pro Jahr. Wo die Linie die Nulllinie kreuzt, ist das eingesetzte Geld zurück.</p>
            <CashChart results={results} />
          </div>

          <div className="rounded-lg border border-line bg-white p-4 overflow-x-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="font-semibold">Erfolgsrechnung, Szenario {SCENARIOS[si].name}</h2>
              <div className="flex gap-1">
                {SCENARIOS.map(s => (
                  <button key={s.key} onClick={() => setScenKey(s.key)}
                    className={`rounded border px-2 py-1 text-xs ${scenKey === s.key ? 'bg-ink text-white border-ink' : 'border-line'}`}>{s.name}</button>
                ))}
              </div>
            </div>
            <table className="w-full text-sm tabular-nums min-w-[640px]">
              <thead>
                <tr className="text-muted text-xs border-b border-line">
                  <th className="text-left font-normal py-1.5">CHF, netto</th>
                  {YEARS.map(y => <th key={y} className="text-right font-normal">Jahr {y}</th>)}
                </tr>
              </thead>
              <tbody>
                <tr className="text-xs text-muted"><td className="py-1">Auslastung / Mitglieder</td>{R.rows.map(r => <td key={r.year} className="text-right">{Math.round(r.ramp * 100)} % · {r.members}</td>)}</tr>
                {Object.keys(R.rows[0].rev).map(k => (
                  <tr key={k} className="border-t border-line/60"><td className="py-1">{k}</td>{R.rows.map(r => <td key={r.year} className="text-right">{chf(r.rev[k])}</td>)}</tr>
                ))}
                <tr className="border-t border-line font-semibold"><td className="py-1.5">Umsatz</td>{R.rows.map(r => <td key={r.year} className="text-right">{chf(r.revenue)}</td>)}</tr>
                {Object.keys(R.rows[0].costs).map(k => (
                  <tr key={k} className="border-t border-line/60 text-muted"><td className="py-1">{k}</td>{R.rows.map(r => <td key={r.year} className="text-right">{chf(-r.costs[k])}</td>)}</tr>
                ))}
                <tr className="border-t border-line font-semibold"><td className="py-1.5">Kosten total</td>{R.rows.map(r => <td key={r.year} className="text-right">{chf(-r.totalCost)}</td>)}</tr>
                <tr className="border-t-2 border-ink font-semibold"><td className="py-1.5">EBITDA</td>{R.rows.map(r => <td key={r.year} className={`text-right ${r.ebitda < 0 ? 'text-rose-700' : ''}`}>{chf(r.ebitda)}</td>)}</tr>
                <tr className="text-muted"><td className="py-1">Abschreibung ({p.deprYears} J.)</td>{R.rows.map(r => <td key={r.year} className="text-right">{chf(r.ebit - r.ebitda)}</td>)}</tr>
                <tr className="font-semibold"><td className="py-1">EBIT</td>{R.rows.map(r => <td key={r.year} className={`text-right ${r.ebit < 0 ? 'text-rose-700' : ''}`}>{chf(r.ebit)}</td>)}</tr>
                <tr className="border-t border-line"><td className="py-1">Kassenstand kumuliert</td>{R.rows.map(r => <td key={r.year} className={`text-right ${r.cum < 0 ? 'text-rose-700' : ''}`}>{chf(r.cum)}</td>)}</tr>
              </tbody>
            </table>
            <p className="text-xs text-muted mt-2">
              Investition CHF {chf(R.invest)} (davon Honorar Daniele CHF {chf(p.consultFee + p.consultBuildMonths * p.consultBuildSalary)}), Umbaumonate CHF {chf(R.preOpening)}. Ohne Gewinnsteuern, ohne Finanzierungskosten.
            </p>
          </div>

          <div className="rounded-lg border border-line bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="font-semibold">Fitness-Kennzahlen, {SCENARIOS[si].name}</h2>
              <div className="flex gap-1">
                {YEARS.map(y => (
                  <button key={y} onClick={() => setKpiYear(y)}
                    className={`rounded border px-2 py-1 text-xs ${kpiYear === y ? 'bg-ink text-white border-ink' : 'border-line'}`}>Jahr {y}</button>
                ))}
              </div>
            </div>
            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
              {KPI.map(([l, v, n]) => (
                <div key={l} className="rounded border border-line p-3">
                  <div className="text-xs text-muted">{l}</div>
                  <div className="text-xl font-semibold tabular-nums mt-1">{v}</div>
                  <div className="text-xs text-muted mt-1">{n}</div>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted mt-2">Faustregeln für Miete, Personal und Marge sind Branchenrichtwerte, nicht für die Schweiz belegt.</p>

            <h3 className="font-semibold mt-5 mb-2 text-sm">Belegung pro Zeitfenster (ein Raum, {p.area} m², Jahr {kpiYear})</h3>
            <div className="space-y-2">
              {slots.map(sl => {
                const ratio = sl.peak / p.capacity
                const tone = ratio > 1 ? 'bg-rose-500' : ratio > 0.85 ? 'bg-amber-500' : 'bg-emerald-600'
                return (
                  <div key={sl.name} className="text-sm">
                    <div className="flex justify-between">
                      <span>{sl.name}</span>
                      <span className="tabular-nums text-muted">Ø {sl.avg.toFixed(1)} (Gym {sl.gym.toFixed(1)}, PT {sl.pt.toFixed(1)}, Kurse {sl.cls.toFixed(1)}) · Spitze {sl.peak.toFixed(0)} von {p.capacity} Plätzen {ratio > 1 ? '· überbelegt' : ratio > 0.85 ? '· eng' : ''}</span>
                    </div>
                    <div className="h-2 rounded bg-tint-deep mt-1 overflow-hidden">
                      <div className={`h-full rounded ${tone}`} style={{ width: `${Math.min(100, ratio * 100)}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
            <p className="text-xs text-muted mt-2">Ein Raum für alles: Open Gym, PT (Trainer und Kunde zählen als zwei) und Kurse. Full Access und PT sind nach Öffnungsstunden verteilt, Kurse zu 30 % morgens, 10 % nachmittags, 60 % abends.</p>
          </div>

          <div className="rounded-lg border border-line bg-white p-4 overflow-x-auto">
            <h2 className="font-semibold mb-1">Externe Trainer: pro Session oder Pauschale</h2>
            <p className="text-xs text-muted mb-3">Ertrag pro Jahr netto, {SCENARIOS[si].name}, {R.rows[0].trainers} Trainer. Die Ø Pauschale von CHF {chf(flatAvg(p))} entspricht {extBreakEven.toFixed(0)} Sessions zu CHF {p.extSessionPrice}.</p>
            <table className="w-full text-sm tabular-nums min-w-[520px]">
              <thead><tr className="text-xs text-muted border-b border-line"><th className="text-left font-normal py-1">Modell</th>{YEARS.map(y => <th key={y} className="text-right font-normal">Jahr {y}</th>)}</tr></thead>
              <tbody>
                <tr><td className="py-1">Pro Session (CHF {p.extSessionPrice} × {p.extSessions})</td>{R.rows.map(r => <td key={r.year} className="text-right">{chf(r.extSession)}</td>)}</tr>
                <tr className="border-t border-line/60"><td className="py-1">Pauschalen (Ø CHF {chf(flatAvg(p))} / Mt.)</td>{R.rows.map(r => <td key={r.year} className="text-right">{chf(r.extFlat)}</td>)}</tr>
                <tr className="border-t border-line font-semibold"><td className="py-1">Differenz Pauschale</td>{R.rows.map(r => <td key={r.year} className={`text-right ${r.extFlat - r.extSession < 0 ? 'text-rose-700' : ''}`}>{chf(r.extFlat - r.extSession)}</td>)}</tr>
              </tbody>
            </table>
          </div>

          <Konkurrenz />

          <div>
            <h2 className="font-semibold mb-3">SWOT</h2>
            <div className="grid xl:grid-cols-2 gap-3">
              <SwotCard d={SWOT.standort} />
              <SwotCard d={SWOT[scenKey]} />
              <SwotCard d={SWOT.session} />
              <SwotCard d={SWOT.flat} />
            </div>
            <p className="text-xs text-muted mt-2">Die Szenario-SWOT folgt der Auswahl oben (Vorsichtig, Basis, Ambitioniert).</p>
          </div>

          <div className="rounded-lg border border-line bg-white p-4 text-sm">
            <h2 className="font-semibold mb-2">To-do</h2>
            <p className="mb-2 text-muted">Patrick ist bei jeder Aufgabe dabei: Es ist sein Studio.</p>
            <ul className="list-disc pl-5 space-y-1 text-muted">
              <li><b className="text-ink">Fritz Maurer mit Patrick:</b> Gespräch mit Livit / Swiss Life führen: Vergabe, Zeitplan, Konditionen. Fitness ist laut Livit wieder erwünscht.</li>
              <li><b className="text-ink">Fritz Maurer mit Patrick:</b> Livit antworten: geplante Nutzung und Kurzkonzept (oder Link), dann Besichtigung vereinbaren.</li>
              <li><b className="text-ink">Fritz Maurer mit Patrick:</b> Nebenkosten: Akonto CHF 55/m²/Jahr ist bekannt. Klären, was es deckt (Heizung, Wasser, Kühlung und Lüftung) und ob Strom separat läuft.</li>
              <li><b className="text-ink">Fritz Maurer mit Patrick:</b> Parkplätze klären: Inserat nennt 3 Abstellplätze vor der Liegenschaft (Modell: CHF 2’000 pro Monat).</li>
              <li><b className="text-ink">Fritz Maurer mit Patrick:</b> Mietvertrag verhandeln: Übernahme Mieterausbau (Garderoben, Duschen), mietfreie Umbauzeit, Mietstaffel, Laufzeit mit Option, Depot oder Bankgarantie, schriftliche Erlaubnis für Gewichtheben.</li>
              <li><b className="text-ink">Fritz Maurer und Daniele mit Patrick:</b> Physio: Untermiete CHF 10’000 und Anteil am Depot schriftlich.</li>
              <li><b className="text-ink">Fritz Maurer mit Patrick:</b> Vergütung Daniele klären: Lohn im Aus- und Aufbau, laufendes Honorar mit Umsatzanteil, Firmenanteil, Sitz in der Geschäftsleitung. Voraussetzung für Danieles Arbeit an Konzept und Ausbau.</li>
              <li><b className="text-ink">Daniele mit Patrick (nach Klärung Honorar):</b> Konzipierung, Ausbau und Umbau Raum 1: Offerten Plattformen und Geräte aus China (Schätzung CHF 100’000), LED Pro (CHF 25’000), Bürstenreiniger; Raumvisualisierung fertigstellen.</li>
              <li><b className="text-ink">Daniele mit Patrick (nach Klärung Honorar):</b> Interne Trainer/in: Profil, Auswahl, Vertrag (CHF 3’500 brutto plus 40 % pro PT-Session zu CHF 165); Klassenplan und realistische interne PT-Stunden (Modell 160 pro Monat).</li>
              <li><b className="text-ink">Daniele mit Patrick (nach Zusage Livit):</b> Externe Trainer: Angebot Day/Full und Zusagen (nötig rund 9 für die Raumkosten).</li>
              <li><b className="text-ink">Patrick:</b> Betrieb vorbereiten: Vorverkauf Jahresabos (Ziel 60–80 vor der Unterschrift), Reinigungsablauf, Öffnungszeiten.</li>
            </ul>
          </div>

          <p className="text-xs text-muted">
            Quellen Marktzahlen: Swiss Active, Eckdaten der Schweizer Fitnesswirtschaft 2025 (1,45 Mio. Mitglieder, CHF 83 pro Monat im Schnitt, 1,4 Besuche pro Woche), berichtet von SRF, Südostschweiz und cash.ch.
          </p>
        </section>
      </div>
    </main>
  )
}

export default function PrognosePage() {
  const [open, setOpen] = useState(null)
  useEffect(() => {
    let ok = false
    try { ok = sessionStorage.getItem(GATE_KEY) === '1' } catch { /* blocked storage */ }
    setOpen(ok)
  }, [])
  return (
    <>
      <Head>
        <title>Standort-Prognose · Prometheus</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      {open === null ? <main className="min-h-svh bg-tint" /> : open ? <Tool /> : <Gate onOpen={() => setOpen(true)} />}
    </>
  )
}
