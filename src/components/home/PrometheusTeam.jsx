import './PrometheusTeam.css'

export const team = [
  {
    name: 'Christopher Linter',
    role: 'Founder & Managing Director, Peakforce GmbH',
    bio: 'Christopher founded Peakforce GmbH. He brings a background in consulting and holds a degree from the University of St. Gallen (lic. oec. HSG).',
  },
  {
    name: 'Daniele Pauli',
    portrait: '/images/team/daniele-pauli.png',
    role: 'Founder of Prometheus · Product',
    bio: 'Daniele has been in fitness since the 1990s. He ran a private gym in Zürich, competed in strength sports and spent 22 years coaching. He also trained and examined the next generation of fitness professionals.',
  },
  {
    name: 'Christian Billinger',
    role: 'Gym operations & business development',
    bio: 'Christian has worked in fitness since the 1980s. A former gym owner and competitive athlete, he has helped open dozens of fitness facilities.',
  },
  {
    name: 'Thomas Bachmann',
    portrait: '/images/team/thomas-bachmann.webp',
    role: 'Technology & gym infrastructure',
    bio: 'Thomas ran his own gym and helped equip dozens more. He knows both sides of a technical issue at reception, from the equipment on site to the software behind it.',
  },
  {
    name: 'Dr. Basil Achermann',
    portrait: '/images/team/basil-achermann.webp',
    role: 'Sports science & IT',
    bio: 'Basil holds a PhD in sports science and is an IT specialist. His work connects how coaches measure performance with how software records and presents that data.',
  },
  {
    name: 'Matt Lisowsky',
    role: 'Prometheus sales',
    bio: 'Matt owns Tiger Fitness and equips gyms through LED Pro. He has helped fit out dozens of facilities, including military gyms. He launched Street Barbell and built outdoor fitness parks in Miami.',
  },
]

export default function PrometheusTeam({ about = false }) {
  const Heading = about ? 'h1' : 'h2'
  return (
    <section className={about ? 'pf-people pf-people-about' : 'pf-people'} id="team" aria-labelledby="team-heading">
      <div className="pf-people-inner">
        <header>
          <div>
            <span>The team behind Prometheus</span>
            <Heading id="team-heading">We built gyms<br />before we built <em>software.</em></Heading>
          </div>
          <p>Between them, Christian and Daniele have 50 years of experience running fitness businesses and more than 70 years of training. Both wanted a better way to manage their members.</p>
        </header>
        <ol aria-label="Our experience with gym software">
          <li><b>1986</b>Christian commissioned a custom member management system for his gym.</li>
          <li><b>2010</b>Daniele commissioned his own fitness CRM for his private gym in Zürich.</li>
          <li><b>Today</b>We bring that experience to Prometheus, from the first check-in to the last payment of the day.</li>
        </ol>
        <div className="pf-profiles">
          {team.map(person => (
            <article key={person.name}>
              <div className="pf-identity">
                {person.portrait ? (
                  <img src={person.portrait} width="84" height="84" loading="lazy" alt="" />
                ) : (
                  <span aria-hidden="true">{person.name.split(' ').map(word => word[0]).join('')}</span>
                )}
                <h3>{person.name}</h3>
              </div>
              <strong>{person.role}</strong>
              <p>{person.bio}</p>
            </article>
          ))}
        </div>
        {!about && <a href="/about/">More about Prometheus ↗</a>}
      </div>
    </section>
  )
}
