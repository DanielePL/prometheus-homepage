import { ArrowRight } from 'lucide-react'
import HomePage from '../HomePage'

const comparison = 'mailto:management@prometheus.coach?subject=Mindbody%20comparison&body=' + encodeURIComponent(
  `Hi Prometheus team,

We’re comparing Mindbody with Prometheus Enterprise.

Country and currency:
Locations and active members:
Current monthly software cost (optional):
Payment fees, if known:

What we’d like to improve:

Please send us a cost comparison and a short video.`
)

const mindbody = {
  title: 'Mindbody alternative for gyms | Prometheus Enterprise',
  description: 'Compare Mindbody with Prometheus Enterprise for memberships, class bookings, payments and check-ins. Get a personalised cost breakdown and a short video.',
  url: 'https://prometheus.coach/mindbody-alternative/',
  comparison,
  links: [
    { label: 'Pricing', href: '#pricing' },
    { label: 'Support', href: '#support' },
    { label: 'Switching', href: '#switch' },
  ],
  intro: (price) => (
    <>
      <h1>Switching from Mindbody?<br /><em>Let’s compare.</em></h1>
      <p>For one gym with 300 active members, Enterprise costs <strong className="text-white">€{price} a month</strong> in Germany and Austria or <strong className="text-white">CHF {price}</strong> in Switzerland. That’s €{(price / 300).toFixed(2)} or CHF {(price / 300).toFixed(2)} per member, including bookings, billing and direct support.</p>
      <div className="et-actions">
        <a href={comparison}>Compare our costs <ArrowRight size={17} /></a>
        <a href="#pricing">See all plans ↓</a>
      </div>
      <div className="mt-4 max-w-sm text-sm text-white/70">Based elsewhere? Send us your country and member count for local pricing.</div>
    </>
  ),
}

export default function MindbodyAlternative() {
  return <HomePage campaign={mindbody} />
}
