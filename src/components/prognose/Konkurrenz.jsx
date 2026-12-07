import { useEffect, useRef, useState } from 'react'
import 'leaflet/dist/leaflet.css'

/* Competition around the site for /prognose/ (owner, 2026-12-06): a map, the
 * degree of competition per gym, and what members actually pay for.
 *
 * Research 2026-12-06 from the providers' own websites (sources listed on the
 * page). Coordinates from OpenStreetMap Nominatim. Ratings (privacy and
 * community, strength, coaching, price overlap) are our assessment and are
 * labelled as such; "Lage" is computed from the distance.
 *
 * Leaflet is imported inside an effect: it touches window on import and the
 * page is prerendered in Node. */

const HOME = { lat: 47.3725405, lon: 8.5367946 }

const GRADE = {
  hoch: { label: 'hoch', color: '#0f4a96' },
  mittel: { label: 'mittel', color: '#338ced' },
  gering: { label: 'gering', color: '#9dc8f7' },
}

// privat = Privatsphäre und Community, kraft = Plattformen und Lifting-Coaching,
// coach = Coaching und PT, preis = Überschneidung mit unserem Preisniveau. 0–3.
export const COMPETITORS = [
  {
    name: 'Holmes Place Jelmoli', addr: 'Seidengasse 1', lat: 47.3740276, lon: 8.5373888, grade: 'hoch',
    kind: 'Premium-Club mit Spa, 3000 m²', price: 'Abo nicht publiziert, 50 % Rabatt bis März 2027',
    s: { privat: 1, kraft: 2, coach: 2, preis: 3 },
    paroli: 'Nebenan, Plattformen und Olympic Racks, Spa, Reformer, viele Kurse, Rabattaktion genau in unserer Startphase.',
    nicht: 'Grosser Lifestyle-Club, anonym, voll zu Stosszeiten. Plattformen ohne Lifting-Coaching.',
  },
  {
    name: 'Balboa', addr: 'Am Schanzengraben 19', lat: 47.3687197, lon: 8.5356605, grade: 'hoch',
    kind: 'Boutique: Kraft, Cardio, Yoga, Pilates, PT', price: '15 Klassen CHF 240/Mt., Jahr CHF 2’880 (180 Klassen), Einstieg 7 für CHF 77',
    s: { privat: 2, kraft: 1, coach: 2, preis: 3 },
    paroli: 'Direktester Gegner: Kraft, Yoga und PT unter einem Dach, starke Marke, gleiches Preisniveau.',
    nicht: 'Keine Plattformen, kein Powerlifting- oder Gewichtheber-Coaching, keine Zeitfenster-Abos.',
  },
  {
    name: 'INDIGO', addr: 'Münstergasse 4', lat: 47.370856, lon: 8.5445409, grade: 'mittel',
    kind: 'Premium-Boutique, Yoga, Spa', price: 'CHF 154/Mt., Off-Peak CHF 120/Mt. (Jahresabo); Aufnahmestopp',
    s: { privat: 2, kraft: 1, coach: 1, preis: 2 },
    paroli: 'Gleiches Publikum, Off-Peak-Modell mit Zeitfenstern, Yoga und Spa.',
    nicht: 'Voll, nur Warteliste: kann niemanden aufnehmen. Keine Plattformen, kein Lifting-Coaching.',
  },
  {
    name: 'Barry’s', addr: 'Talstrasse 83', lat: 47.3720996, lon: 8.5339134, grade: 'mittel',
    kind: 'HIIT-Kurse (Laufband + Kraft)', price: 'nicht publiziert',
    s: { privat: 1, kraft: 0, coach: 1, preis: 2 },
    paroli: 'Starke Marke, zahlungskräftige City-Kundschaft, 250 m entfernt.',
    nicht: 'Keine Langhantel, kein PT, kein Jahresabo, kein Open Gym.',
  },
  {
    name: 'BYTX Studio', addr: 'Beethovenstrasse 20', lat: 47.3664809, lon: 8.5367895, grade: 'mittel',
    kind: 'PT-Studio, Boxen, Kleingruppen', price: 'PT CHF 160, Coaching CHF 299–899/Mt.',
    s: { privat: 2, kraft: 1, coach: 3, preis: 3 },
    paroli: 'Gleiche PT-Kundschaft, offen ab 5:30.',
    nicht: 'Klein, keine Plattformen, kein breites Kursangebot.',
  },
  {
    name: 'Baur au Lac Fitness Club', addr: 'Talstrasse 1', lat: 47.3671121, lon: 8.5393433, grade: 'mittel',
    kind: 'Hotel-Gym mit externer Mitgliedschaft', price: 'Jahr CHF 1’600, PT CHF 180/h',
    s: { privat: 3, kraft: 0, coach: 2, preis: 2 },
    paroli: 'Privatsphäre und Luxus, Preise in unserer Spanne.',
    nicht: 'Sehr klein, keine Plattformen, keine Kurse.',
  },
  {
    name: 'CrossFit Zürich', addr: 'Hardstrasse 81', lat: 47.3814133, lon: 8.5124656, grade: 'mittel',
    kind: 'CrossFit, HYROX, Gewichtheben', price: 'ab CHF 220/Mt., Drop-in CHF 35',
    s: { privat: 2, kraft: 3, coach: 2, preis: 2 },
    paroli: 'Einziges Gewichtheben mit Coaching in der Stadt, starke Community.',
    nicht: '2 km entfernt, Gewichtheben nur im teuersten Abo, kein Powerlifting, keine City-Lage.',
  },
  {
    name: 'BLG Sports Club', addr: 'Heinrichstrasse 235', lat: 47.3884843, lon: 8.5231794, grade: 'mittel',
    kind: 'Kurse, PT, Yoga, Physio, freies Krafttraining (HYROX)', price: 'Jahr CHF 1’690–3’400, PT CHF 120–160',
    // Owner, 2026-12-07, knows them personally: free weights, but low competence in weightlifting.
    s: { privat: 2, kraft: 1, coach: 1, preis: 3 },
    paroli: 'Fast dasselbe Modell, gleiche Preise, freie Krafttrainingsfläche.',
    nicht: 'Kreis 5, 2 km entfernt. Keine Kompetenz im Gewichtheben, Kraftsport-Coaching auf tiefem Niveau.',
  },
  {
    name: 'F45 Zürich HB', addr: 'Reitergasse 1', lat: 47.3767237, lon: 8.5330589, grade: 'gering',
    kind: 'Franchise-Zirkeltraining', price: 'Einstieg 5 Klassen CHF 69',
    s: { privat: 1, kraft: 1, coach: 1, preis: 1 },
    paroli: 'Functional- und HYROX-Kundschaft, neu mit Gründerangeboten.',
    nicht: 'Standardisiert, keine schwere Langhantel, kein PT.',
  },
  {
    name: 'Fitnesspark Stockerhof', addr: 'Dreikönigstrasse 31A', lat: 47.3664736, lon: 8.5352069, grade: 'gering',
    kind: 'Grossclub mit Sole und Spa', price: 'Jahr CHF 1’270–1’400, PT CHF 130/h',
    s: { privat: 0, kraft: 1, coach: 1, preis: 1 },
    paroli: 'Spa und günstiges PT.',
    nicht: 'Massenbetrieb, keine Lifting-Spezialisierung.',
  },
  {
    name: 'Activ Fitness Stauffacher', addr: 'Badenerstrasse 9', lat: 47.3732227, lon: 8.5303418, grade: 'gering',
    kind: 'Discount, Geräte, EGYM', price: 'CHF 799/Jahr',
    s: { privat: 0, kraft: 0, coach: 0, preis: 0 },
    paroli: 'Preis, drei Studios in Gehdistanz.', nicht: 'Anderes Publikum, keine Langhantelkultur.',
  },
  {
    name: 'Activ Fitness Central', addr: 'Weinbergstrasse 5', lat: 47.3775498, lon: 8.5441133, grade: 'gering',
    kind: 'Discount', price: 'CHF 799/Jahr', s: { privat: 0, kraft: 0, coach: 0, preis: 0 },
    paroli: 'Preis.', nicht: 'Anderes Publikum.',
  },
  {
    name: 'Activ Fitness Bellevue', addr: 'Theaterstrasse 12b', lat: 47.3666382, lon: 8.5465328, grade: 'gering',
    kind: 'Discount', price: 'CHF 799/Jahr', s: { privat: 0, kraft: 0, coach: 0, preis: 0 },
    paroli: 'Preis.', nicht: 'Anderes Publikum.',
  },
  {
    name: 'update Fitness Central', addr: 'Neumühlequai 32', lat: 47.3806352, lon: 8.5415998, grade: 'gering',
    kind: 'Discount, 24/7', price: 'CHF 699/Jahr', s: { privat: 0, kraft: 0, coach: 0, preis: 0 },
    paroli: 'Preis, rund um die Uhr.', nicht: 'Kein Premium, kein Coaching.',
  },
  {
    name: 'EVO Enge', addr: 'Rieterstrasse 6', lat: 47.3606342, lon: 8.5254631, grade: 'gering',
    kind: 'Selbsttraining, Plattformen', price: 'CHF 768/Jahr', s: { privat: 0, kraft: 2, coach: 0, preis: 0 },
    paroli: 'Plattformen zum Discountpreis.', nicht: 'Kein Coaching, kaum Personal, keine Kurse.',
  },
  {
    name: 'Kieser Enge', addr: 'Lessingstrasse 5', lat: 47.3595418, lon: 8.5240481, grade: 'gering',
    kind: 'Maschinen, Rücken, 45+', price: 'CHF 1’050–1’200/Jahr', s: { privat: 1, kraft: 0, coach: 1, preis: 1 },
    paroli: 'Gesundheitssegment.', nicht: 'Keine Freihanteln, keine Kurse.',
  },
  {
    name: 'Open Ride', addr: 'Europaallee 13', lat: 47.378342, lon: 8.5341899, grade: 'gering',
    kind: 'Indoor-Cycling', price: 'nicht publiziert', s: { privat: 1, kraft: 0, coach: 0, preis: 1 },
    paroli: 'Abendslots, City-Budget.', nicht: 'Kein Kraftangebot.',
  },
  {
    name: 'Body Line Pilates', addr: 'Beethovenstrasse 43', lat: 47.3681306, lon: 8.5350575, grade: 'gering',
    kind: 'Reformer-Pilates', price: 'Reformer CHF 55, 10er CHF 450', s: { privat: 2, kraft: 0, coach: 2, preis: 1 },
    paroli: 'Reformer-Trend.', nicht: 'Kein Krafttraining.',
  },
  {
    name: 'Bikram Yoga', addr: 'Grüngasse 21', lat: 47.3734594, lon: 8.5247681, grade: 'gering',
    kind: 'Hot Yoga', price: 'Intro 2 Wochen CHF 89', s: { privat: 1, kraft: 0, coach: 1, preis: 1 },
    paroli: 'Etablierte Yoga-Gemeinschaft.', nicht: 'Reines Yoga, bei uns nur Ergänzung.',
  },
]

const US = { privat: 3, kraft: 3, coach: 3 }

function distM(a, b) {
  const R = 6371000, rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}
const lage = d => (d < 300 ? 3 : d < 700 ? 2 : d < 1200 ? 1 : 0)

function Dots({ n, of = 3 }) {
  return (
    <span className="inline-flex gap-0.5 pr-4" aria-label={`${n} von ${of}`}>
      {Array.from({ length: of }, (_, i) => (
        <span key={i} className={`w-2 h-2 rounded-full ${i < n ? 'bg-ink' : 'bg-line-strong'}`} />
      ))}
    </span>
  )
}

function Badge({ grade }) {
  const g = GRADE[grade]
  return (
    <span className="inline-flex items-center gap-1.5 text-xs whitespace-nowrap">
      <span className="w-2.5 h-2.5 rounded-full ring-1 ring-ink/30" style={{ background: g.color }} />{g.label}
    </span>
  )
}

function CompetitionMap({ rows }) {
  const ref = useRef(null)
  useEffect(() => {
    let map
    let cancelled = false
    import('leaflet').then(({ default: L }) => {
      if (cancelled || !ref.current) return
      map = L.map(ref.current, { scrollWheelZoom: false })
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map)
      L.circle([HOME.lat, HOME.lon], { radius: 1000, color: '#E67E22', weight: 1.5, fillOpacity: 0.04, dashArray: '4 4' }).addTo(map)
      rows.forEach(c => {
        const g = GRADE[c.grade]
        L.circleMarker([c.lat, c.lon], { radius: c.grade === 'hoch' ? 9 : c.grade === 'mittel' ? 7 : 6, color: '#111114', weight: 1, fillColor: g.color, fillOpacity: 1 })
          .addTo(map)
          .bindTooltip(`<b>${c.name}</b><br>${c.addr} · ${Math.round(c.d)} m<br>Konkurrenzgrad ${g.label}<br>${c.price}`)
      })
      L.circleMarker([HOME.lat, HOME.lon], { radius: 11, color: '#fff', weight: 3, fillColor: '#E67E22', fillOpacity: 1 })
        .addTo(map)
        .bindTooltip('<b>Unser Standort</b><br>St. Annagasse 9', { permanent: true, direction: 'right', offset: [10, 0] })
      // Circle.getBounds needs a map view first; a square around the site doesn't.
      map.fitBounds(L.latLng(HOME.lat, HOME.lon).toBounds(2400))
    })
    return () => { cancelled = true; if (map) map.remove() }
  }, [rows])
  return <div ref={ref} className="w-full h-[420px] rounded border border-line z-0" role="img" aria-label="Karte der Konkurrenz im Umkreis von 1 km" />
}

// Positioning (owner, 2026-12-07): powerlifting and weightlifting make us unique
// but carry little revenue; Zurich buys trends, sees a high price and an empty
// room. Goal: turn weightlifting into a trend.
// Demand research (2026-12-07): Google Keyword Planner via the Forge's Google
// Ads connection (Switzerland, monthly searches) and Swiss Olympic's 2024
// federation survey. Result: nobody searches for powerlifting or weightlifting
// as a service; personal training is what people search for.
const SEARCHES = [
  ['„powerlifting zürich“', '10', 'Dienstleistung'],
  ['„gewichtheben zürich“', '10', 'Dienstleistung'],
  ['„gewichtheben kurs“', '10', 'Dienstleistung'],
  ['„krafttraining zürich“', '40', 'Dienstleistung'],
  ['„powerlifting gym“ (EN)', '70', 'teils Dienstleistung'],
  ['„powerlifting“', '880', 'Information, Ausrüstung, Wettkampf'],
  ['„gewichtheben“', '260', 'Information'],
  ['„olympisches gewichtheben“', '~50', 'Information'],
  ['„personal trainer zürich“ und Varianten', '~1’500–2’000', 'Dienstleistung'],
]

function Demand() {
  return (
    <div className="rounded border border-line p-4 text-sm space-y-3">
      <h3 className="font-semibold">Nachfrage: wer sucht Powerlifting und Gewichtheben als Dienstleistung?</h3>
      <p className="text-muted">
        Praktisch niemand. In Zürich bleiben rund 20 bis 60 Google-Suchen pro Monat mit Kaufabsicht.
        Gesucht wird Personal Training. Die Nachfrage nach Kraftsport muss das Studio selbst erzeugen.
      </p>
      <table className="w-full text-xs">
        <thead><tr className="text-left text-muted"><th className="py-1 font-medium">Suchbegriff</th><th className="py-1 font-medium text-right">Suchen pro Monat (CH)</th><th className="py-1 pl-3 font-medium">Absicht</th></tr></thead>
        <tbody>
          {SEARCHES.map(([k, n, a]) => (
            <tr key={k} className="border-t border-line"><td className="py-1">{k}</td><td className="py-1 text-right tabular-nums">{n}</td><td className="py-1 pl-3 text-muted">{a}</td></tr>
          ))}
        </tbody>
      </table>
      <ul className="list-disc pl-5 text-muted space-y-0.5">
        <li>Gewichtheben: Schweizerischer Gewichtheberverband 24 Vereine, 360 Aktive, 679 Mitglieder in der ganzen Schweiz (Swiss Olympic 2024). In Zürich vor allem VZG Zürich und GKS Zürich.</li>
        <li>Powerlifting: Swiss Powerlifting (Sitz Sierre) ist nicht bei Swiss Olympic, keine offizielle Mitgliederzahl. OpenPowerlifting führt rund 2’000 Schweizer Wettkämpfer über alle Jahre.</li>
        <li>Folgerung: Kraftsport ist das Aushängeschild, Neukunden kommen über Personal Training. Die kleine Szene lässt sich vollständig abholen, weil in der Innenstadt niemand Coaching dafür anbietet.</li>
      </ul>
      <p className="text-xs text-muted">Quellen: Google Keyword Planner (Schweiz, gerundet, ähnliche Begriffe zusammengefasst), Stand Dezember 2026; Swiss Olympic, Vereine und Mitglieder pro Verband 2024; OpenPowerlifting.</p>
    </div>
  )
}

function Positioning() {
  return (
    <div className="rounded border border-line p-4 text-sm space-y-3">
      <h3 className="font-semibold">Positionierung: wer den Umsatz trägt, was uns einzigartig macht</h3>
      <div className="grid md:grid-cols-2 gap-3">
        <div className="rounded bg-tint p-3">
          <div className="font-medium">Umsatzträger</div>
          <p className="text-muted text-xs mt-1">Group-Klassen, klassisches Krafttraining, Functional, Personal Training. Damit füllt sich der Raum, damit zahlt sich die Miete.</p>
        </div>
        <div className="rounded bg-tint p-3">
          <div className="font-medium">Alleinstellung</div>
          <p className="text-muted text-xs mt-1">Powerlifting und Gewichtheben mit Coaching auf Wettkampfniveau. Kleiner Anteil am Umsatz, aber kein anderes Studio in der Innenstadt bietet das.</p>
        </div>
      </div>
      <div>
        <div className="font-medium">Was gegen uns spricht</div>
        <ul className="list-disc pl-5 text-muted mt-1 space-y-0.5">
          <li>Wer zum ersten Mal hereinschaut, sieht einen hohen Abopreis und wenig Geräte. „Viele Maschinen, viel Platz“ gilt in Zürich noch als gutes Angebot.</li>
          <li>Dass eine Langhantel mit Coaching wirksamer ist als ein Gerätepark, versteht die Mehrheit noch lange nicht.</li>
          <li>Trend-Klassen schlagen Trainingslogik und Kompetenz. Volle Klassen mit schwachem Inhalt (z. B. Reformer, beworben als „Athletik“) lassen sich nicht frontal bekämpfen.</li>
        </ul>
      </div>
      <div>
        <div className="font-medium">Chance: Gewichtheben zum Trend machen</div>
        <ul className="list-disc pl-5 text-muted mt-1 space-y-0.5">
          <li>Snatch und Clean &amp; Jerk ziehen Blicke an: Wer Daniele heute im Next Level trainieren sieht, will mehr wissen.</li>
          <li>Von der Gasse sieht man nicht ins Studio: Sichtbarkeit muss über offene Trainings, Anlässe und Clips entstehen, nicht über das Schaufenster.</li>
          <li>Einstieg in der Gruppe statt Einzelstunde: kurze Kurse („Snatch in 6 Wochen“) mit Abschluss, an vier Plattformen gleichzeitig.</li>
          <li>Fortschritt sichtbar machen: Hantelgeschwindigkeit und Bestleistung jeder Wiederholung auf dem Bildschirm.</li>
          <li>Offene Trainings zu festen Zeiten, dazu kurze Clips davon: Was die Leute sehen, verkauft mehr als ein Abopreis, der erklärt werden muss.</li>
          <li>Anlässe: Lifting-Abende und kleine interne Wettkämpfe für die Community.</li>
          <li>Gelingt der Trend, ist das Studio fachlich und als Erlebnis kaum zu schlagen. Gelingt er nicht, tragen Klassen und PT den Betrieb trotzdem.</li>
        </ul>
      </div>
    </div>
  )
}

export default function Konkurrenz() {
  const [sortBy, setSortBy] = useState('grade')
  const rows = COMPETITORS.map(c => ({ ...c, d: distM(HOME, c) }))
  const order = { hoch: 0, mittel: 1, gering: 2 }
  const sorted = [...rows].sort((a, b) => sortBy === 'grade' ? (order[a.grade] - order[b.grade]) || a.d - b.d : a.d - b.d)
  const counts = rows.reduce((a, c) => ({ ...a, [c.grade]: (a[c.grade] || 0) + 1 }), {})
  const inRing = rows.filter(r => r.d <= 1000).length

  return (
    <div className="rounded-lg border border-line bg-white p-4 space-y-5">
      <div>
        <h2 className="font-semibold">Konkurrenz im Umkreis von 1 km</h2>
        <p className="text-xs text-muted mt-1">
          {inRing} Anbieter im Umkreis, {rows.length - inRing} knapp oder klar ausserhalb. Konkurrenzgrad: {counts.hoch || 0} hoch, {counts.mittel || 0} mittel, {counts.gering || 0} gering.
          Stand 6. Dezember 2026, Preise von den Websites der Anbieter.
        </p>
      </div>

      <div className="rounded bg-tint p-4">
        <h3 className="font-semibold text-sm">Wofür unsere Mitglieder zahlen: das Gesamtpaket</h3>
        <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-3 mt-3 text-sm">
          {[
            ['Lage', 'Bahnhofstrasse, zwischen Büro und Zuhause.'],
            ['Privatsphäre', 'Begrenzte Mitgliederzahl, Zeitfenster verhindern Überfüllung.'],
            ['Community', 'Man kennt sich, tauscht sich aus, macht Geschäfte.'],
            ['Kompetenz', 'Coaching im Kraftsport auf Wettkampfniveau, PT im Haus.'],
            ['Ausstattung', '4 versenkte Plattformen, Functional, Yoga, Physio im Haus.'],
          ].map(([t, d]) => (
            <div key={t}><div className="font-medium">{t}</div><div className="text-muted text-xs mt-0.5">{d}</div></div>
          ))}
        </div>
        <p className="text-xs text-muted mt-3">
          Grosse Clubs sind gross, anonym und zu Stosszeiten voll. Genau das suchen diese Mitglieder nicht.
          Kein Anbieter im Umkreis verbindet alle fünf Punkte.
        </p>
      </div>

      <div>
        <CompetitionMap rows={rows} />
        <div className="flex flex-wrap gap-4 text-xs text-muted mt-2">
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: '#E67E22' }} />Unser Standort</span>
          {Object.entries(GRADE).map(([k, g]) => (
            <span key={k} className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full ring-1 ring-ink/30" style={{ background: g.color }} />Konkurrenzgrad {g.label}</span>
          ))}
          <span>Gestrichelt: 1 km Umkreis. Punkt antippen für Details.</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-sm">Konkurrenzgrad und Vergleich</h3>
          <div className="flex gap-1">
            {[['grade', 'Nach Grad'], ['dist', 'Nach Distanz']].map(([k, l]) => (
              <button key={k} onClick={() => setSortBy(k)}
                className={`rounded border px-2 py-1 text-xs ${sortBy === k ? 'bg-ink text-white border-ink' : 'border-line'}`}>{l}</button>
            ))}
          </div>
        </div>
        <table className="w-full text-sm min-w-[860px]">
          <thead>
            <tr className="text-xs text-muted border-b border-line text-left">
              <th className="font-normal py-1.5">Anbieter</th>
              <th className="font-normal">Distanz</th>
              <th className="font-normal">Grad</th>
              <th className="font-normal pr-4">Lage</th>
              <th className="font-normal">Privatsphäre, Community</th>
              <th className="font-normal">Kraftsport</th>
              <th className="font-normal">Coaching, PT</th>
              <th className="font-normal">Preise</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-line bg-accent/5 font-medium">
              <td className="py-2">Wir, St. Annagasse 9</td><td>0 m</td><td>–</td>
              <td><Dots n={3} /></td><td><Dots n={US.privat} /></td><td><Dots n={US.kraft} /></td><td><Dots n={US.coach} /></td>
              <td className="text-xs">Jahresabos mit Zeitfenstern, Group, PT</td>
            </tr>
            {sorted.map(c => (
              <tr key={c.name} className="border-b border-line/60 align-top">
                <td className="py-2 pr-2">
                  <div className="font-medium">{c.name}</div>
                  <div className="text-xs text-muted">{c.kind}</div>
                </td>
                <td className="tabular-nums whitespace-nowrap">{c.d < 1000 ? `${Math.round(c.d / 10) * 10} m` : `${(c.d / 1000).toFixed(1)} km`}</td>
                <td><Badge grade={c.grade} /></td>
                <td><Dots n={lage(c.d)} /></td>
                <td><Dots n={c.s.privat} /></td>
                <td><Dots n={c.s.kraft} /></td>
                <td><Dots n={c.s.coach} /></td>
                <td className="text-xs text-muted max-w-[220px]">{c.price}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-xs text-muted mt-2">
          Lage aus der Distanz berechnet. Privatsphäre, Kraftsport und Coaching sind unsere Einschätzung, 0 bis 3 Punkte.
          Konkurrenzgrad: wie stark ein Anbieter um dieselben Mitglieder zum selben Preis wirbt.
        </p>
      </div>

      <div>
        <h3 className="font-semibold text-sm mb-2">Wo sie uns Paroli bieten und wo nicht</h3>
        <div className="grid md:grid-cols-2 gap-3">
          {sorted.filter(c => c.grade !== 'gering').map(c => (
            <div key={c.name} className="rounded border border-line p-3 text-sm">
              <div className="flex justify-between gap-2"><span className="font-medium">{c.name}</span><Badge grade={c.grade} /></div>
              <p className="mt-1.5"><span className="text-xs font-semibold uppercase tracking-wide text-rose-700">Paroli</span> {c.paroli}</p>
              <p className="mt-1"><span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Nicht</span> {c.nicht}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted mt-2">
          Konkurrenzgrad gering: Discount und Grossclubs (Activ Fitness, update, EVO, Fitnesspark, Kieser) sowie reine
          Spezialstudios (Cycling, Pilates, Hot Yoga). Sie werben um ein anderes Publikum.
        </p>
      </div>

      <div className="rounded bg-tint p-4 text-sm">
        <h3 className="font-semibold mb-2">Folgerungen für Preise und Modell</h3>
        <ul className="list-disc pl-5 space-y-1">
          <li>Plattformen mit Coaching für Powerlifting und Gewichtheben bietet im Umkreis niemand an. Holmes Place hat Plattformen, aber ohne Coaching.</li>
          <li>Full Access zu CHF 2’800 liegt am oberen Rand (Balboa CHF 2’880 mit Klassen, INDIGO CHF 1’848, Baur au Lac CHF 1’600). Tragen muss ihn das Gesamtpaket.</li>
          <li>Morning und Night liegen im Markt: INDIGO verlangt Off-Peak CHF 1’440 und Standard CHF 1’848 und ist voll.</li>
          <li>Das Group-Abo zu CHF 190 unbegrenzt ist günstig. Balboa verlangt CHF 240 für 15 Klassen.</li>
          <li>PT zu CHF 170 liegt in der Mitte: Fitnesspark CHF 130, BYTX und BLG CHF 160, Baur au Lac CHF 180.</li>
          <li>Externe Trainer: Pauschale statt CHF 45 pro Session. Mit dem Session-Modell hat der Vorbetreiber mehrere Trainer verloren.</li>
          <li>Risiko Startphase: Holmes Place gibt bis März 2027 50 % Rabatt.</li>
          <li>Chance: Die Warteliste von INDIGO und die bisherige Kundschaft am Standort sind sofort ansprechbar.</li>
        </ul>
      </div>

      <Positioning />
      <Demand />

      <details className="text-xs text-muted">
        <summary className="cursor-pointer">Quellen</summary>
        <ul className="mt-2 space-y-0.5 break-all">
          {[
            'https://origin.holmesplace.ch/en/services/jel-training-areas', 'https://origin.holmesplace.ch/angebot',
            'https://balboamove.ch/pricing', 'https://www.barrys.com/studio/zurich', 'https://www.indigofitness.ch/zuerich',
            'https://www.bytxcoaching.com/', 'https://www.bauraulac.ch/en/fitness-well-being/fitness-club-mitgliedschaft/fitness-club-membership.html',
            'https://www.crossfitzuerich.ch', 'https://www.blgsports.ch/prices', 'https://f45training.com/ch/studio/zurichhb/',
            'https://www.fitnesspark.ch/fitnessparks/zuerich-stockerhof/preise',
            'https://www.activfitness.ch/app/uploads/2025/09/AF_Abostruktur_Online_September_2025_d_v2.pdf',
            'https://www.update-fitness.ch/zuerich-central/', 'https://evofitness.ch/evo-zurich-enge',
            'https://www.kieser.com/ch-en/studios/prices', 'https://www.sportsnow.ch/go/body-line-pilates/classes/105889?locale=de',
            'https://www.bikramyoga.ch/', 'Karte und Koordinaten: OpenStreetMap',
          ].map(u => <li key={u}>{u.startsWith('http') ? <a href={u} target="_blank" rel="noreferrer" className="underline">{u}</a> : u}</li>)}
        </ul>
      </details>
    </div>
  )
}
