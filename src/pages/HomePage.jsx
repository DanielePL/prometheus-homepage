import { Head } from 'vite-react-ssg'
import {
  ArrowRight, Network, Monitor, ScanLine, ShoppingBag, CalendarDays,
  Users, Receipt, Check,
} from 'lucide-react'
import { Section, SectionHeader, Reveal } from '../components/site/Section'
import { HomeNav, HomeFooter } from '../components/home/HomeChrome'
import { FinalCta } from '../components/home/Closing'
import EnterpriseTour from '../components/home/EnterpriseTour'
import PhotoBreak from '../components/site/PhotoBreak'
import { Link } from 'react-router-dom'
import { SOCIAL, SIGNUP, SIGNUP_STUDIO, SIGNUP_GYM, GYM_APP } from '../lib/links'

/* / — the gym product first (owner, 2026-10-04).
 *
 * Why the homepage is the gym product: the first gym customer runs on it, and
 * the next gym owners will arrive by recommendation and google the brand.
 * They land here, and they have to see the gym product, not a coaching tool.
 * The coach product moved to /coach/ with all its SEO intact; its own search
 * traffic needs months of ads and content before it carries weight.
 *
 * Who it is for (owner, 2026-10-04): private gyms, small personal-training
 * studios and CrossFit boxes first — a single location is the normal case —
 * and chains with several sites. Not a pilot any more: one gym runs on it for
 * real, and the owner's verdict is that it does what it promises. So no
 * "pilot" anywhere on the page, and the price stands next to the product,
 * the way the coach page does it (price and performance in five seconds).
 *
 * Prices: Prometheus-Enterprise/src/config/plans.ts, wired to Stripe. EUR in
 * DE/AT, CHF in CH, same number. Every feature in every plan; plans differ
 * only by active members and multi-location. The one paid add-on there is
 * (AI credits, see the app's own pricing page) means this page never says
 * "no add-ons". No trial: every gym is set up with us personally (2026-12-11).
 *
 * Rules that apply here as everywhere: no invented numbers, no customer
 * names, nothing free beyond the trial, no compliance promises we have not
 * shipped. The screenshots (public/images/enterprise/) come from the demo
 * tenant "Studio Apex" with the app switched to English — fictional data, not
 * a customer.
 *
 * Product truth: Prometheus-Enterprise/src/App.tsx routes (desk, booking,
 * programming, leaderboard, memberships, pos, shifts, accounting/*, hq, ceo,
 * migration-center).
 */

/* The homepage nav points at the gym product; every other page keeps the
   default links in HomeChrome. */
const defaultComparison = 'mailto:management@prometheus.coach?subject=Personal%20software%20comparison&body=Hi%20Prometheus%20team%2C%0A%0AOur%20current%20software%3A%20%0AType%20of%20gym%20and%20country%3A%20%0ALocations%20and%20active%20members%3A%20%0A%0AWhat%20we%20would%20like%20to%20improve%3A%0A1.%20%0A2.%20%0A3.%20%0A%0APlease%20send%20me%20a%20short%20comparison%20video.%0A'

const NAV = [
  { label: 'What it does', href: '/#included' },
  { label: 'Pricing', href: '/#pricing' },
  { label: 'Support', href: '/#support' },
  { label: 'Deutsch', href: '/de/' },
]



/* In the order a gym owner meets them: the door and the desk, the floor, the
   money, the staff, the books — and the head office once there is a second
   site. */
const surfaces = [
  {
    icon: Monitor,
    title: 'Reception desk',
    body: 'The front desk on one screen: who is in, who needs cover today, the day’s takings and the facility checks that are due.',
  },
  {
    icon: ScanLine,
    title: 'Check-in and staff clock-in',
    body: 'Members check themselves in at the door. Staff clock in on an entrance tablet with a rotating QR code or a PIN.',
  },
  {
    icon: CalendarDays,
    title: 'Classes, programming, leaderboard',
    body: 'Class schedule and booking, the workout of the day, and a leaderboard the box can see on the screen by the rig.',
  },
  {
    icon: ShoppingBag,
    title: 'Memberships and point of sale',
    body: 'Recurring billing, renewals, drop-ins and the shop — all sold against the same member account.',
  },
  {
    icon: Users,
    title: 'Shifts, wages, payroll export',
    body: 'Planned hours become worked hours, variances get approved with a reason, and the month goes to your accountant as a file, not as a phone call.',
  },
  {
    icon: Receipt,
    title: 'Invoices and books',
    body: 'Invoicing, dunning and bookkeeping run as the month runs. Migration tools bring an existing member list across.',
  },
  {
    icon: Network,
    title: 'More than one site',
    body: 'A head-office view over every location — members, revenue, visits side by side — and the group’s numbers on the owner’s phone.',
  },
]

/* plans.ts, in the order of the public grid. `site` is the one line that
   differs; everything else is the same in every plan. */
const plans = [
  { name: 'Starter', price: 149, members: 'Up to 250 active members', site: 'One location' },
  { name: 'Studio', price: 249, members: 'Up to 1,000 active members', site: 'One location', popular: true },
  { name: 'Pro', price: 399, members: 'Unlimited members', site: 'Several locations, one head-office view', perSite: true },
]

const inEveryPlan = [
  'All core studio features, with optional additional AI credits',
  'Unlimited staff accounts',
  'No setup fee, no migration fee, no minimum term',
  'Set up with you, personally',
]

/* Named on purpose. An owner who has read four vendor pages believes the one
   that says what is missing. Everything here is a claim about us. */
const notYet = [
  'Not certified for German fiscal cash-register rules (KassenSichV / TSE)',
  'No public API and no integration marketplace — the closed system is deliberate',
  'Interface in German, English and French; other languages on request',
]

const LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://prometheus.coach/#org',
      name: 'Prometheus',
      legalName: 'Peakforce GmbH',
      identifier: 'CHE-438.502.677',
      address: { '@type': 'PostalAddress', streetAddress: 'Niederfelbenweg 4', postalCode: '8702', addressLocality: 'Zollikon', addressCountry: 'CH' },
      url: 'https://prometheus.coach/',
      logo: 'https://prometheus.coach/images/flame.png',
      email: 'management@prometheus.coach',
      sameAs: SOCIAL.map((s) => s.href),
    },
    {
      '@type': 'WebSite',
      '@id': 'https://prometheus.coach/#site',
      url: 'https://prometheus.coach/',
      name: 'Prometheus',
      publisher: { '@id': 'https://prometheus.coach/#org' },
      inLanguage: 'en',
    },
    {
      /* Same numbers as the visible pricing block, nothing more. */
      '@type': 'SoftwareApplication',
      name: 'Prometheus for gyms',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web, iOS, Android',
      url: 'https://prometheus.coach/',
      description:
        'Gym management software for private gyms, personal-training studios, CrossFit boxes and chains: reception desk, check-in and staff clock-in, classes and programming, memberships, point of sale, shifts with payroll export, invoices and books, and a head-office view across sites.',
      offers: plans.map((p) => ({
        '@type': 'Offer',
        name: p.name,
        price: String(p.price),
        priceCurrency: 'EUR',
        description: `${p.members}. ${p.site}.${p.perSite ? ' Price per location.' : ''}`,
      })),
      publisher: { '@id': 'https://prometheus.coach/#org' },
    },
  ],
}

export default function HomePage({ campaign } = {}) {
  const comparison = campaign?.comparison ?? defaultComparison
  const url = campaign?.url ?? 'https://prometheus.coach/'
  const schema = campaign ? {
    ...LD,
    '@graph': LD['@graph'].map(item => item['@type'] === 'SoftwareApplication'
      ? { ...item, name: 'Prometheus Enterprise', url, description: campaign.description }
      : item),
  } : LD
  return (
    <>
      <Head>
        <html lang="en" />
        <title>{campaign?.title ?? 'Gym management software with personal support | Prometheus'}</title>
        <meta
          name="description"
          content={campaign?.description ?? 'Gym management software with personal support from the Prometheus team. Explore Enterprise, Studio Light and Coach or request a personal comparison video.'}
        />
        <link rel="canonical" href={url} />
        {!campaign && <link rel="alternate" hrefLang="de-CH" href="https://prometheus.coach/de/" />}
        <link rel="alternate" hrefLang="en" href={url} />
        <meta property="og:site_name" content="Prometheus" />
        <meta property="og:locale" content="en_GB" />
        <meta property="og:title" content={campaign?.title ?? 'Prometheus | Gym software with personal support'} />
        <meta
          property="og:description"
          content={campaign?.description ?? 'One system for the whole gym: check-in, reception desk, classes, memberships, point of sale, shifts and books. Every feature in every plan, set up with you personally.'}
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={url} />
        <meta property="og:image" content="https://prometheus.coach/images/og/home.jpg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Head>

      <div className="min-h-screen bg-paper text-ink font-body">
        <HomeNav overDark links={campaign?.links ?? NAV} login={GYM_APP} signup={campaign?.comparison ?? SIGNUP_GYM} signupLabel={campaign ? 'Compare costs' : 'Request a demo'} />

        <div className="zone-dark relative isolate">
          <EnterpriseTour signup={SIGNUP_GYM}>{campaign?.intro(plans.find(p => p.name === 'Studio').price)}</EnterpriseTour>

          <div className="relative isolate">
            <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none fade-y" aria-hidden="true">
                <img src="/images/gym/coaching-floor.webp" alt="" loading="lazy" className="w-full h-full object-cover object-[center_55%] opacity-[0.13]" />
              </div>
            <section id="support" className="pf-support">
              <div>
                <span>Personal support · Switzerland</span>
                <h2>Talk to the<br />Prometheus team.</h2>
                <p>A member can’t get through the door. Your reception team can report the issue without logging in and see when someone takes it on.</p>
                <a href="/sos/">Open SOS IT ↗</a>
              </div>
              <div className="pf-steps">
                <div><b>01</b><div><strong>Talk to us directly</strong><p>Call us or send us a voice message on WhatsApp. Your team can use a registered reception email.</p></div></div>
                <div><b>02</b><div><strong>Get help with everyday questions</strong><p>Ask Prometheus AI how to find a declined check-in. You can go straight to a person at any time.</p></div></div>
                <div><b>03</b><div><strong>Tell us what’s missing</strong><p>We’ll explain what we can configure today and which changes we’d consider building for other gyms too.</p></div></div>
              </div>
            </section>
            <section id="switch" className="pf-switch">
              {campaign ? <>
                <span>Mindbody cost comparison</span>
                <h2>Paying $900 a month?</h2>
                <p>That’s $10,800 a year. How much goes to software and how much goes to processing payments? We’ll compare both using your country, member count and payment volume. We’ll show any one-time migration costs separately.</p>
                <p>Tell us what slows your team down. We’ll send a short video showing what works today and where there are gaps. No meeting required.</p>
              </> : <>
              <span>Considering a switch?</span>
              <h2>What would you change about your current software?</h2>
              <p>Tell us three things that slow you down. We’ll send a short video showing how Prometheus handles them, what’s missing and what switching would cost. No meeting required.</p>
              </>}
              <a href={comparison}>{campaign ? 'Request a Mindbody comparison ↗' : 'Request my comparison by email ↗'}</a>
              <small>management@prometheus.coach</small>
            </section>

            {/* ── What is in it ────────────────────────────────────────────── */}
            <Section id="included">
              <SectionHeader
                align="left"
                eyebrow="What is in it"
                title="What runs today,"
                accent="in the order a gym meets it."
                subline="Running in a real gym now. None of it is a mock-up, and none of it is held back for a bigger plan."
              />

              <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* The phone is the third cell and spans two rows on desktop;
                    seven text cards then fill the grid as 2 + 2 + 3 without a
                    hole. */}
                {[...surfaces.slice(0, 2), 'phone', ...surfaces.slice(2)].map((s, i) =>
                  s === 'phone' ? (
                    <Reveal key="phone" delay={0.1} y={24} className="card-night rounded-3xl p-7 flex flex-col items-center justify-end overflow-hidden relative min-h-[24rem] lg:row-span-2">
                      <div className="absolute inset-x-[20%] top-[10%] bottom-0 bg-accent/25 blur-[70px] rounded-full pointer-events-none" aria-hidden="true" />
                      <div className="relative w-[62%] max-w-[230px] -mb-20">
                        <div className="phone-shell">
                          {/* No island here: this capture has no status bar, so the pill
                              would sit on the first line of text. */}
                          <div className="phone-screen">
                            <img
                              src="/images/enterprise/ceo.webp"
                              alt="The owner's view on a phone: the gym's numbers and the points that deserve a look (demo data)"
                              width="860" height="1864" loading="lazy"
                            />
                          </div>
                        </div>
                      </div>
                    </Reveal>
                  ) : (
                    <Reveal key={s.title} delay={i * 0.05} y={24} className="card rounded-3xl p-7 flex flex-col">
                      <div className="w-11 h-11 rounded-xl bg-accent/10 text-accent-dark flex items-center justify-center mb-5">
                        <s.icon size={21} />
                      </div>
                      <h3 className="text-xl font-semibold tracking-tight">{s.title}</h3>
                      <p className="mt-2 text-muted leading-relaxed">{s.body}</p>
                    </Reveal>
                  ),
                )}
              </div>

              <Reveal delay={0.1} y={24} className="mt-4 shot rounded-2xl overflow-hidden">
                <img
                  src="/images/enterprise/hq.webp"
                  alt="The head-office view: every location of a group side by side, with members, recurring revenue and visits (demo data)"
                  width="1600" height="1000" loading="lazy" className="w-full block"
                />
              </Reveal>
            </Section>

          </div>
        </div>
        <div className="dusk-to-day" aria-hidden="true" />

        {/* ── Pricing ──────────────────────────────────────────────────── */}
        <Section id="pricing" tone="raised">
          <SectionHeader
            eyebrow="Pricing"
            title="Enterprise from €149 a month."
            accent="Choose by size and location."
            subline="For gyms with a reception team or multiple locations. Prices below apply in Germany and Austria. In Switzerland the same figures apply in CHF."
          />

          {!campaign && <p className="mt-5 text-center text-base">
            One PT studio or CrossFit box? <Link className="underline" to="/studios/">Studio Light · $99/month</Link>
            {' · '}<Link className="underline" to="/coach/">Independent coach · from $19/month</Link>
          </p>}
          <div className="mt-12 grid lg:grid-cols-3 gap-4">
            {plans.map((p, i) => (
              <Reveal
                key={p.name}
                delay={i * 0.06}
                y={24}
                className={`rounded-3xl p-7 flex flex-col ${p.popular ? 'card-night' : 'card'}`}
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{campaign && p.popular ? 'Enterprise Studio' : p.name}</p>
                  {/* plans.ts marks Studio as the popular tier; with one gym
                      live, "most common" would be a claim we cannot back. */}
                  {p.popular && (
                    <span className="text-[0.6875rem] font-semibold uppercase tracking-wider text-accent-light">
                      {campaign ? 'Fits 300 members' : 'Established studios'}
                    </span>
                  )}
                </div>
                <p className="mt-4 text-5xl font-semibold tracking-tight">
                  €{p.price}
                  <span className={`text-base font-normal ${p.popular ? 'text-white/50' : 'text-muted'}`}>
                    {p.perSite ? ' /mo per location' : ' /mo'}
                  </span>
                </p>
                <ul className={`mt-5 space-y-1.5 text-sm flex-1 ${p.popular ? 'text-white/70' : 'text-muted'}`}>
                  <li>{p.members}</li>
                  <li>{p.site}</li>
                </ul>
                <a
                  href={SIGNUP_GYM}
                  className={`btn mt-6 w-full text-sm ${p.popular ? 'btn-primary' : 'btn-secondary'}`}
                >
                  Request a demo
                </a>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1} y={24} className="mt-4 card rounded-3xl p-8 lg:p-10">
            <div className="grid md:grid-cols-2 gap-x-10 gap-y-3">
              {inEveryPlan.map((l) => (
                <div key={l} className="flex items-start gap-3">
                  <span className="mt-0.5 w-5 h-5 rounded-full bg-accent/12 text-accent-dark flex items-center justify-center shrink-0">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <span className="text-ink/80 leading-snug">{l}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <a href={SIGNUP_GYM} className="btn btn-primary btn-lg">
                Request a demo <ArrowRight size={18} />
              </a>
            </div>

            <p className="mt-6 text-sm text-muted leading-relaxed">
              Prices in euros in Germany and Austria, in Swiss francs in Switzerland — the same number.
            </p>
          </Reveal>

          <Reveal delay={0.14} y={24} className="mt-4 card rounded-3xl p-8">
            <h3 className="text-xl font-semibold tracking-tight">What it does not do</h3>
            <p className="mt-2 text-muted leading-relaxed max-w-2xl">
              So that nobody finds out in month two.
            </p>
            <ul className="mt-5 grid md:grid-cols-3 gap-x-8 gap-y-3">
              {notYet.map((l) => (
                <li key={l} className="text-ink/75 leading-snug text-[0.95rem]">{l}</li>
              ))}
            </ul>
          </Reveal>
        </Section>

        {/* ── Coaches ───────────────────────────────────────────────────── */}
        {/* Coaches have their own product. Studio Light is the room a coach
            runs on the side, bought inside the coach account; a gym with its
            own desk and staff is the product above. */}
        {!campaign && <Section>
          <SectionHeader
            align="left"
            eyebrow="Not a gym?"
            title="Coaching first,"
            accent="the room second."
          />
          <div className="mt-12 grid md:grid-cols-2 gap-4">
            <Reveal delay={0.05} y={24} className="card rounded-3xl overflow-hidden flex flex-col">
              <div className="relative h-48 overflow-hidden">
                <img src="/images/gym/coaching-floor.webp" alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 w-full h-full object-cover object-[center_60%]" />
                <div className="absolute inset-0 photo-scrim-card" aria-hidden="true" />
                <p className="absolute left-7 bottom-5 text-white text-xl font-semibold tracking-tight">Personal trainers and online coaches</p>
              </div>
              <div className="p-7 flex flex-col flex-1">
                <p className="text-muted leading-relaxed flex-1">
                  Programming, nutrition, video review, calls and payments in one account,
                  with a free app for every client. From $19 a month by client count, every
                  feature in every plan.
                </p>
                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <a href={SIGNUP} className="btn btn-primary text-sm">Start free <ArrowRight size={16} /></a>
                  <Link to="/coach/" className="btn btn-secondary text-sm">The coach product</Link>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.1} y={24} className="card rounded-3xl overflow-hidden flex flex-col">
              <div className="relative h-48 overflow-hidden">
                <img src="/images/gym/front-desk.webp" alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 w-full h-full object-cover object-[center_45%]" />
                <div className="absolute inset-0 photo-scrim-card" aria-hidden="true" />
                <p className="absolute left-7 bottom-5 text-white text-xl font-semibold tracking-tight">Studio Light for PT studios and CrossFit boxes</p>
              </div>
              <div className="p-7 flex flex-col flex-1">
                <p className="text-muted leading-relaxed flex-1">
                  Check-in, class booking, memberships, point of sale and invoices for the
                  room you coach in — a switch inside the coaching account. $99 a month,
                  all in, 14-day trial without a card.
                </p>
                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <a href={SIGNUP_STUDIO} className="btn btn-primary text-sm">Start free <ArrowRight size={16} /></a>
                  <Link to="/studios/" className="btn btn-secondary text-sm">What Studio Light adds</Link>
                </div>
              </div>
            </Reveal>
          </div>
        </Section>}

        {/* Dark zone two: the reception at dusk runs edge to edge into
            graphite; "How it starts" stands in it and hands straight over to
            the closing photograph. */}
        <PhotoBreak
          bleed
          src="/images/gym/reception-dusk.webp"
          focus="60% center"
          statement="One desk, one door, one set of books."
          accent="However many sites you run."
        />
        <div className="zone-dark relative isolate">
            <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none fade-y" aria-hidden="true">
            <img src="/images/gym/front-desk.webp" alt="" loading="lazy" className="w-full h-full object-cover object-[center_45%] opacity-[0.12]" />
          </div>
        {/* ── How it starts ────────────────────────────────────────────── */}
          <Section id={campaign ? "migration" : undefined} width="narrow">
            <SectionHeader
              align="left"
              eyebrow="How it starts"
              title="Bring your member list."
              accent="We’ll help with the move."
            />
            <Reveal delay={0.06} className="mt-7 max-w-2xl space-y-5 text-lg text-muted leading-relaxed">
              <p>
                We set up your gym with you: your memberships, your staff
                and your member list, brought across from your old system.
              </p>
              <p>
                Rather have someone look at it with you? Write to us with what you run
                today. The same people who answer the email build the product.
              </p>
            </Reveal>
            <Reveal delay={0.1} className="mt-9 flex flex-col sm:flex-row gap-3">
              <a href={SIGNUP_GYM} className="btn btn-primary btn-lg">
                Request a demo <ArrowRight size={18} />
              </a>
            </Reveal>
          </Section>

        </div>
        <FinalCta
          title="Would switching make sense?"
          body="Tell us what you use today and what you want to improve. We’ll show you the differences in a personal video."
          href={comparison}
          cta="Request a comparison"
        />
        <HomeFooter enterprise={!!campaign} />
      </div>
    </>
  )
}
