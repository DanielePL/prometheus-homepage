import PrometheusTeam from '../../components/home/PrometheusTeam'
import { useState } from 'react'
import { Head } from 'vite-react-ssg'
import { ArrowRight, CirclePlay } from 'lucide-react'
import { HomeNav, HomeFooter } from '../../components/home/HomeChrome'
import EnterpriseTour from '../../components/home/EnterpriseTour'
import { GYM_APP } from '../../lib/links'
import { plans } from '../../lib/gymPlans'
import './mindbody.css'

const title = 'Mindbody alternative for gyms | Prometheus Enterprise'
const description = 'Compare Mindbody with Prometheus Enterprise. Check the monthly price for your gym, explore the front desk and ask our team about moving your memberships.'
const url = 'https://prometheus.coach/mindbody-alternative/'
const links = [
  { label: 'Product', href: '#included' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Support', href: '#support' },
  { label: 'Team', href: '#team' },
  { label: 'Switching', href: '#switch' },
]
const schema = {
  '@context': 'https://schema.org', '@type': 'WebPage', name: title, description, url,
  publisher: { '@type': 'Organization', name: 'Peakforce GmbH' },
}

function Slider({ label, value, set, min, max, prefix = '' }) {
  return <label className="mb-range">
    <span>{label} <strong>{prefix}{value.toLocaleString('en-US')}{value === max && !prefix && '+'}</strong></span>
    <input type="range" min={min} max={max} value={value}
      aria-label={label} aria-valuetext={prefix + value}
      onChange={event => set(Number(event.target.value))} />
  </label>
}

function Calculator({ contact }) {
  const [members, setMembers] = useState(300)
  const [region, setRegion] = useState('EUR')
  const [costs, setCosts] = useState({ EUR: 900, CHF: 900 })
  const cost = costs[region] ?? 0
  const plan = plans.find(p => members <= p.limit)
  const difference = cost - plan.price
  const prefix = region === 'EUR' ? '€' : 'CHF '
  return <section id="pricing" className="mb-pair">
    <div>
      <span className="mb-label">Mindbody alternative</span>
      <h2>What would<br />your gym pay?</h2>
      <select aria-label="Gym location" value={region} onChange={e => setRegion(e.target.value)}>
        <option value="EUR">Germany &amp; Austria · EUR</option>
        <option value="CHF">Switzerland · CHF</option>
        <option value="other">Another country</option>
      </select>
      <Slider label="Active members" value={members} set={setMembers} min={1} max={1500} />
      {region !== 'other' && <Slider label="Your monthly software fee" prefix={prefix} value={cost} set={value => setCosts({ ...costs, [region]: value })} min={0} max={2000} />}
    </div>
    <div className="mb-result" aria-live="polite">
      <b>Prometheus Enterprise · {plan.name}</b>
      {region === 'other' ? <>
        <h3>Let’s check local pricing.</h3>
        <p>Tell us your country and how you collect membership fees. We’ll confirm availability, currency and costs.</p>
        <a className="mb-link" href={contact}>Request local pricing ↗</a>
      </> : <>
        <div><strong>{prefix}{plan.price}</strong> / month</div>
        <hr />
        <h3>{difference === 0 ? 'Same monthly cost' : prefix + Math.abs(difference).toLocaleString('en-US') + (difference > 0 ? ' less' : ' more') + ' per month'}</h3>
        <p>One location · {plan.members}. Adjust the example to your own bill. Excludes payment processing, migration and optional extra AI credits.</p>
        <a className="mb-link" href="#switch">Compare the full cost ↓</a>
      </>}
    </div>
  </section>
}

export default function MindbodyAlternative() {
  const contact = 'mailto:management@prometheus.coach?subject=Mindbody%20comparison&body=' + encodeURIComponent(
    `Hi Prometheus team,

We’re comparing Mindbody with Prometheus Enterprise.
Country and currency:
Locations and active members:
Monthly software cost (optional):
What we’d like to improve:

Please send us a cost comparison and a short video.`
  )
  return <div className="mb-page">
    <Head>
      <html lang="en" />
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:image" content="https://prometheus.coach/images/gym/mb-floor.webp" />
      <meta name="twitter:card" content="summary_large_image" />
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Head>
    <HomeNav links={links} login={GYM_APP} signup="#pricing" signupLabel="Compare costs" />
    <main>
      <div className="mb-hero">
        <EnterpriseTour>
          <h1>Your gym<br />deserves<br /><em>better software.</em></h1>
          <p>Moving from Mindbody? See how a member’s check-in reaches the front desk, the coach and the owner. One scan, one system.</p>
          <div className="et-actions">
            <a href="#pricing">Compare costs <ArrowRight size={18} /></a>
            <a href="#included"><CirclePlay size={22} /> Explore Enterprise</a>
          </div>
        </EnterpriseTour>
      </div>
      <Calculator contact={contact} />
      <section id="support" className="mb-pair">
        <div>
          <img src="/images/gym/mb-desk.webp" width="1448" height="1086" loading="lazy" alt="Gym reception with a blue punching bag by the window" />
          <details>
            <summary>Why the blue punching bag?</summary>
            <p>In Zürich’s Seefeld district, passengers on trams 2 and 4 could see a blue punching bag through the window of the private gym we ran. That one bag brought us more clients than our press coverage ever did.</p>
            <p>We kept it in the picture as a reminder of how people found us. Back then, we walked over to buzz them in thousands of times. That’s why we care about something as simple as a check-in.</p>
          </details>
        </div>
        <div>
          <span className="mb-label">Direct support</span>
          <h2>Real people.<br /><em>Real support.</em></h2>
          <p>It’s 6:55. A member is at the door, her class starts in five minutes and her QR code won’t work.</p>
          <p>Reception can open SOS IT with a registered gym email, call our team or send a WhatsApp voice message. No need to track down the owner.</p>
          <a className="mb-link" href="/sos/">Open SOS IT ↗</a>
        </div>
      </section>
      <section id="included" className="mb-pair">
        <div>
          <span className="mb-label">Inside Enterprise · Head office</span>
          <h2>Four gyms.<br />One morning.</h2>
          <p>Is the busiest location also the one bringing in the most revenue? Compare visits, active members and sales side by side.</p>
          <a className="mb-link" href="#tour">Back to the interactive tour ↑</a>
        </div>
        <a href="/images/enterprise/hq.webp" target="_blank" rel="noreferrer">
          <img src="/images/enterprise/hq.webp" width="1600" height="1000" alt="Open the full Enterprise location comparison with demo data" loading="lazy" />
          <small>Enterprise · Demo data · View full screen ↗</small>
        </a>
      </section>
      <PrometheusTeam />
      <section id="switch" className="mb-end">
        <div id="migration">
          <span className="mb-label">Moving from Mindbody</span>
          <h2>What slows you down?</h2>
          <p>Tell us three things you’d change. We’ll record a short video showing how Enterprise handles them, what’s missing and which data we can move. We’ll separate software, payment fees and setup costs so you can compare the full bill.</p>
          <details>
            <summary>What should we check before switching?</summary>
            <p>Bring a sample export without personal data, your payment provider’s name and a list of door systems you use. We’ll review compatibility before you commit. Enterprise has no public API or integration marketplace and is not certified for German fiscal cash-register rules (KassenSichV / TSE).</p>
          </details>
          <a href={contact}>Request a comparison video <ArrowRight size={18} /></a>
          <small>management@prometheus.coach</small>
        </div>
      </section>
    </main>
    <HomeFooter enterprise />
  </div>
}
