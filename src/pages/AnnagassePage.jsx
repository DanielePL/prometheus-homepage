import { Head } from 'vite-react-ssg'

/* /annagasse — short concept for the landlord's agent (Livit) for the ground
 * floor at St. Annagasse 9 (owner, 2026-12-07: "homepage lohnt sich nicht aber
 * wir koennten eine bauen um ihnen zu zeigen was wir machen wollen").
 * Reader: the letting team. Says WHAT the studio is, never HOW we build or
 * finance it: no figures, no rent, no investor structure, no forecast.
 * "A9" is a working title until the name is decided.
 * Unlinked, noindex, Disallow in robots.txt, not in the sitemap. */

const OFFER = [
  {
    t: 'Kraft und Gewichtheben',
    d: 'Ein Kraftbereich, wie es ihn in der Innenstadt nicht gibt: vier Gewichtheber-Plattformen in Wettkampfmass, bündig im Boden und gedämpft, dazu Langhanteln, Kurzhanteln und ausgewählte Kraftgeräte. Training nach System, angeleitet von Trainern mit Wettkampferfahrung bis auf Weltmeisterniveau.',
  },
  {
    t: 'Gruppentraining',
    d: 'Ein durchgehender Stundenplan vom frühen Morgen bis in den Abend: Athletik, Kraft, Kondition und Mobilität. Programme, die aufeinander aufbauen, geleitet von ausgebildeten Trainerinnen und Trainern, für Einsteiger wie für Leistungssportler.',
  },
  {
    t: 'Personal Training',
    d: 'Persönliche Betreuung durch unser festes Trainerteam: Leistungsaufbau, Rückkehr nach Verletzungen, Vorbereitung auf Wettkampf und Saison.',
  },
  {
    t: 'Plattform für Coaches',
    d: 'Ausgewählte selbständige Personal Trainer und Coaches arbeiten mit ihren Kundinnen und Kunden bei uns: in einem professionellen Umfeld an bester Lage, mit Ausstattung, die sie sonst nirgends finden. Aufgenommen wird, wer unseren Anspruch an Qualität teilt.',
  },
  {
    wide: true,
    t: 'Physiotherapie im Haus',
    d: 'Eine Physiotherapie-Praxis als Partner auf derselben Fläche. Von der Behandlung direkt ins begleitete Training, abgestimmt zwischen Therapie und Trainer.',
  },
]

const HOUSE = [
  ['Weiterführung der Nutzung', 'Die Fläche wird wieder als Trainingsstudio genutzt. Der bestehende Ausbau mit Garderoben, Duschen, Kühlung und Lüftung wird übernommen.'],
  ['Geordneter Betrieb', 'Feste Trainingszeiten und betreute Abläufe statt anonymem Kommen und Gehen rund um die Uhr. Voll ausgelastet, nie überfüllt.'],
  ['Rücksicht auf das Haus', 'Gedämpfte Plattformen für die Hantelarbeit, damit Schall und Erschütterungen im Haus bleiben, wo sie hingehören: im Boden.'],
  ['Gepflegt und betreut', 'Studioleitung vor Ort, tägliche Reinigung, ein Studio, das man gerne betritt und dem man den Wert der Liegenschaft ansieht.'],
]

const PROFILE = [
  ['Das Aushängeschild', 'Gewichtheben und Powerlifting mit Coaching auf Wettkampfniveau. In der Zürcher Innenstadt bietet das sonst niemand an. Es macht das Studio einzigartig und glaubwürdig.'],
  ['Das Fundament', 'Gruppentraining, klassisches Krafttraining, Functional Training und Personal Training. Hier trainiert die grosse Mehrheit der Mitglieder, jeden Tag.'],
  ['Gewichtheben für alle', 'Einsteigerkurse für Reissen und Stossen in der Gruppe, so einfach zu buchen wie jede andere Klasse. Gewichtheben wird zur Gemeinschaft, nicht zur Nische.'],
  ['Ein Ort, an dem etwas passiert', 'Offene Trainings zu festen Zeiten, Lifting-Abende und Wettkämpfe im Haus. Im Erdgeschoss an der St. Annagasse sieht man von der Gasse aus, dass hier trainiert wird.'],
]

const SOLID = [
  ['Eigene Mietergesellschaft', 'Mieterin wird eine neu gegründete GmbH, die nur dieses Studio betreibt.'],
  ['Finanzierung durch Eigenkapital', 'Ausbau und Anlaufphase sind durch Eigenkapital der Familie Maurer finanziert, nicht durch künftige Einnahmen.'],
  ['Mehrere Standbeine', 'Mitgliedschaften, Personal Training, Gruppentraining, externe Coaches und die Physiotherapie als Untermieterin. Das Studio hängt nicht an einer einzigen Einnahme.'],
  ['Effizienter Betrieb', 'Studioleitung vor Ort, eingespieltes Team, tragbare Fixkosten.'],
]

const TEAM = [
  {
    n: 'Daniele Pauli',
    r: 'Konzept und Training',
    d: '32 Jahre im Kraftsport und im Coaching. IPF Masters Weltmeister im Powerlifting, Masters Vizeweltmeister und zweifacher Masters Europameister im Gewichtheben, zehnfacher Schweizer Meister. Coach vieler Profisportlerinnen und Profisportler in der Schweiz.',
    img: '/images/team/daniele-pauli.png',
  },
  { n: 'Patrick Maurer', r: 'Studioleitung', d: 'Seit 30 Jahren in der Fitnessbranche. Führt das Studio und ist im Betrieb vor Ort, Ansprechpartner für Mitglieder, Trainer und Vermieterin.' },
  { n: 'Fritz Maurer', r: 'Finanzierung und Ausbau', d: 'War in der Direktion von Swiss Life tätig. Verantwortet Finanzierung, Ausbau und die Zusammenarbeit mit der Vermieterin.' },
]

const TIMELINE = [
  ['1. Oktober 2027', 'Übernahme der Fläche'],
  ['Herbst 2027', 'Ausbau und Einrichtung'],
  ['Anfang 2028', 'Eröffnung'],
]

export default function AnnagassePage() {
  return (
    <main className="min-h-screen bg-[#111214] text-white">
      <Head>
        <title>A9 Kraft & Athletik · Konzept St. Annagasse 9</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <header className="mx-auto max-w-5xl px-6 pt-16 pb-14 sm:pt-24">
        <p className="text-xs uppercase tracking-[0.25em] text-white/50">Nutzungskonzept · St. Annagasse 9, 8001 Zürich</p>
        <h1 className="mt-5 text-5xl font-semibold tracking-tight sm:text-7xl">
          A9 <span className="text-red-500">Kraft</span> & Athletik
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75">
          Ein Studio für ernsthaftes Krafttraining im Zentrum von Zürich: Gewichtheben, Krafttraining,
          Gruppentraining und Personal Training auf der Erdgeschossfläche der St. Annagasse 9.
        </p>
        <div className="mt-8 h-1 w-24 bg-red-500" />
      </header>

      <section className="border-t border-white/10">
        <div className="mx-auto max-w-5xl px-6 py-14">
          <h2 className="text-2xl font-semibold">Geplante Nutzung</h2>
          <p className="mt-4 max-w-3xl leading-relaxed text-white/75">
            Fitness- und Krafttrainingsstudio mit Personal Training und Gruppentraining, ergänzt durch eine
            Physiotherapie-Praxis. Die Fläche bleibt, was sie heute ist: ein Ort zum Trainieren.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {OFFER.map(o => (
              <div key={o.t} className={`rounded-2xl border border-white/10 bg-white/[0.03] p-6 ${o.wide ? 'sm:col-span-2' : ''}`}>
                <h3 className="font-semibold">{o.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{o.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/10">
        <div className="mx-auto max-w-5xl px-6 py-14">
          <h2 className="text-2xl font-semibold">Was das Studio ausmacht</h2>
          <dl className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {PROFILE.map(([t, d]) => (
              <div key={t}>
                <dt className="font-semibold"><span className="mr-2 text-red-500">—</span>{t}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-white/70">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-white/10">
        <div className="mx-auto max-w-5xl px-6 py-14">
          <h2 className="text-2xl font-semibold">Für wen</h2>
          <p className="mt-4 max-w-3xl leading-relaxed text-white/75">
            Berufstätige aus der Innenstadt, Sportlerinnen und Sportler, die gezielt stärker werden wollen,
            und Menschen, die nach einer Verletzung begleitet zurück ins Training finden. Jedes Mitglied
            trainiert nach Plan und wird betreut, vom ersten Probetraining bis zum Wettkampf.
          </p>
        </div>
      </section>

      <section className="border-t border-white/10">
        <div className="mx-auto max-w-5xl px-6 py-14">
          <h2 className="text-2xl font-semibold">Für die Liegenschaft</h2>
          <dl className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {HOUSE.map(([t, d]) => (
              <div key={t}>
                <dt className="font-semibold"><span className="mr-2 text-red-500">—</span>{t}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-white/70">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-white/10">
        <div className="mx-auto max-w-5xl px-6 py-14">
          <h2 className="text-2xl font-semibold">Warum es trägt</h2>
          <dl className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {SOLID.map(([t, d]) => (
              <div key={t}>
                <dt className="font-semibold"><span className="mr-2 text-red-500">—</span>{t}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-white/70">{d}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 text-sm text-white/60">
            Betreibungsauszug, Finanzierungsnachweis und Mietdepot oder Bankgarantie stellen wir gerne zur Verfügung.
          </p>
        </div>
      </section>

      <section className="border-t border-white/10">
        <div className="mx-auto max-w-5xl px-6 py-14">
          <h2 className="text-2xl font-semibold">Team</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {TEAM.map(m => (
              <div key={m.n} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                {m.img && <img src={m.img} alt={m.n} className="mb-4 h-20 w-20 rounded-full object-cover" />}
                <h3 className="font-semibold">{m.n}</h3>
                <p className="text-sm text-red-400">{m.r}</p>
                <p className="mt-3 text-sm leading-relaxed text-white/70">{m.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/10">
        <div className="mx-auto max-w-5xl px-6 py-14">
          <h2 className="text-2xl font-semibold">Zeitplan</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-3">
            {TIMELINE.map(([w, t]) => (
              <li key={w} className="border-l-2 border-red-500 pl-4">
                <div className="text-sm text-white/50">{w}</div>
                <div className="mt-1 font-semibold">{t}</div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer className="border-t border-white/10">
        <div className="mx-auto max-w-5xl px-6 py-10 text-sm text-white/50">
          Kontakt: Patrick Maurer, Studioleitung. „A9“ ist ein Arbeitstitel. Stand Dezember 2026.
        </div>
      </footer>
    </main>
  )
}
