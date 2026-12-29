import { useEffect, useState } from 'react'
import { Head } from 'vite-react-ssg'
import { Demos, Fan } from '../components/enterprise/Demos'
import Calculator from '../components/enterprise/Calculator'
import PrometheusTeam from '../components/home/PrometheusTeam'
import { languages, translate } from '../components/enterprise/locale'
import { plans } from '../lib/gymPlans'
import { needsConsent, openConsentSettings } from '../lib/tracking'
import { GYM_APP, SOCIAL } from '../lib/links'
import '../components/enterprise/site.css'

const origin = 'https://prometheus.coach'
const anchors = {
  preise: 'pricing',
  rechner: 'pricing',
  wechsel: 'switch',
  umstieg: 'switch',
  migration: 'switch',
  included: 'rollen',
  tour: 'start',
  produkte: 'products',
}
function visitAnchor(event) {
  const id = location.hash.slice(1)
  if (!id || (event && !anchors[id])) return
  document.getElementById(anchors[id] || id)?.scrollIntoView({ behavior: 'instant' })
}

export default function HomePage({ lang = 'en', legacy = false }) {
  const t = translate(lang)
  const [menu, toggle] = useState(false)
  const [role, select] = useState(0)
  const names = [
    'HQ',
    t('Management', 'Management', 'Direction', 'Direzione'),
    t('Desk', 'Desk', 'Accueil', 'Reception'),
    'Coach',
  ]
  const { path, locale } = languages[lang]
  const title = t(
    'Gym management software',
    'Studiosoftware für Fitnesscenter',
    'Logiciel de gestion de salles de sport',
    'Software gestionale per palestre',
  ) + ' | Prometheus Enterprise'
  const intro = t(
    'Manage access, memberships, training and payments together. Call our team or send us a voice message on WhatsApp.',
    'Verwalte Zutritt, Abos, Training und Zahlungen an einem Ort. Ruf unser Team an oder schick uns eine Sprachnachricht per WhatsApp.',
    'Gérez les accès, les abonnements, les séances et les paiements au même endroit. Appelez notre équipe ou envoyez-nous un message vocal sur WhatsApp.',
    'Gestisci accessi, abbonamenti, allenamenti e pagamenti in un unico posto. Chiama il nostro team o inviaci un messaggio vocale su WhatsApp.',
  )
  const pricing = t('Pricing', 'Preise', 'Tarifs', 'Prezzi')
  const support = t('Support', 'Support', 'Assistance', 'Assistenza')
  const compare = t('Compare costs', 'Kosten vergleichen', 'Comparer les coûts', 'Confronta i costi')
  const demo = t('Request a demo', 'Demo anfragen', 'Demander une démo', 'Richiedi una demo')
  const login = t('Log in', 'Login', 'Connexion', 'Accedi')
  const mail = (subject) =>
    'mailto:management@prometheus.coach?subject=' + encodeURIComponent('Prometheus Enterprise · ' + subject)
  const contact = mail(compare) + '&body=' + encodeURIComponent(t(
    'Hello Prometheus team,\n\nCurrent software:\nCountry and gym type:\nLocations and active members:\nThree things we want to improve:\n\nPlease send us a short comparison video.',
    'Hallo Prometheus-Team\n\nBisherige Software:\nLand und Studiotyp:\nStandorte und aktive Mitglieder:\nDrei Dinge, die wir verbessern möchten:\n\nBitte schickt uns ein kurzes Vergleichsvideo.',
    'Bonjour,\n\nLogiciel actuel :\nPays et type de salle :\nSites et membres actifs :\nTrois points à améliorer :\n\nMerci de nous envoyer une courte vidéo comparative.',
    'Buongiorno,\n\nSoftware attuale:\nPaese e tipo di palestra:\nSedi e iscritti attivi:\nTre aspetti da migliorare:\n\nVorremmo ricevere un breve video di confronto.',
  ))
  const nav = {
    pricing,
    support,
    rollen: 'Enterprise',
    kalender: t('Calendar', 'Kalender', 'Planning', 'Calendario'),
    zutritt: t('Access', 'Zutritt', 'Accès', 'Accesso'),
    team: t('Team', 'Team', 'Équipe', 'Team'),
    switch: t('Switching', 'Wechsel', 'Transition', 'Passaggio'),
  }
  useEffect(() => {
    if (legacy) history.replaceState(history.state, '', path + location.search + location.hash)
    visitAnchor()
    let active = true
    if (location.hash) {
      document.fonts.ready.then(() => {
        if (active) visitAnchor()
      })
    }
    const esc = (e) => {
      if (e.key === 'Escape') toggle(false)
    }
    window.addEventListener('keydown', esc)
    window.addEventListener('hashchange', visitAnchor)
    return () => {
      active = false
      window.removeEventListener('keydown', esc)
      window.removeEventListener('hashchange', visitAnchor)
    }
  }, [path, legacy])
  function changeLanguage(e) {
    const id = location.hash.slice(1)
    location.assign(languages[e.target.value].path + location.search + (id ? '#' + (anchors[id] || id) : ''))
  }
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': origin + '/#org',
        name: 'Prometheus',
        legalName: 'Peakforce GmbH',
        url: origin + '/',
        logo: origin + '/images/flame.png',
        email: 'management@prometheus.coach',
        sameAs: SOCIAL.map((s) => s.href),
      },
      {
        '@type': 'WebSite',
        '@id': origin + '/#site',
        name: 'Prometheus',
        url: origin + '/',
        publisher: { '@id': origin + '/#org' },
        inLanguage: Object.values(languages).map((l) => l.locale),
      },
      {
        '@type': 'SoftwareApplication',
        name: 'Prometheus Enterprise',
        url: origin + path,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web, iOS, Android',
        description: intro,
        offers: plans.map((p) => ({
          '@type': 'Offer',
          name: p.name,
          price: p.price,
          priceCurrency: 'CHF',
          eligibleRegion: 'CH',
        })),
      },
    ],
  }
  return (
    <>
      <Head>
        <html lang={locale} />
        <title>{title}</title>
        <meta name='description' content={intro} />
        <link rel='canonical' href={origin + path} />
        {Object.values(languages).map((l) => (
          <link key={l.locale} rel='alternate' hrefLang={l.locale} href={origin + l.path} />
        ))}
        <link rel='alternate' hrefLang='x-default' href={origin + '/'} />
        <meta property='og:title' content={title} />
        <meta property='og:description' content={intro} />
        <meta property='og:type' content='website' />
        <meta property='og:url' content={origin + path} />
        <meta property='og:image' content={origin + '/images/gym/mb-floor.webp'} />
        <meta name='twitter:card' content='summary_large_image' />
        <script type='application/ld+json'>{JSON.stringify(schema)}</script>
      </Head>
      <div className='pf-enterprise' id='start' lang={locale}>
        <header className='topbar'>
          <div className='wrap row'>
            <a className='brand' href='#start'>
              <img src='/de/assets/flame.png' alt='' />Prometheus
            </a>
            <nav id='enterprise-nav' className={menu ? 'open' : ''} onClick={() => toggle(false)}>
              {Object.entries(nav).map(([id, label]) => <a href={'#' + id} key={id}>{label}</a>)}
              <a className='compact' href={GYM_APP}>{login}</a>
              <a className='compact' href={mail(demo)}>{demo} ↗</a>
            </nav>
            <div className='row tools'>
              <select
                aria-label={t('Language', 'Sprache', 'Langue', 'Lingua')}
                value={lang}
                onChange={changeLanguage}
              >
                {Object.entries(languages).map(([code, l]) => (
                  <option key={code} value={code} lang={code} aria-label={l.name} title={l.name}>
                    {code.toUpperCase()}
                  </option>
                ))}
              </select>
              <a className='sos' href='/sos/'>SOS IT</a>
              <a className='login' href={GYM_APP}>{login}</a>
              <a className='cta' href={mail(demo)}>{demo} ↗</a>
              <button
                id='menu'
                aria-controls='enterprise-nav'
                aria-expanded={menu}
                aria-label={t('Menu', 'Menü', 'Menu', 'Menu')}
                onClick={() => toggle(!menu)}
              >
                {menu ? '×' : '☰'}
              </button>
            </div>
          </div>
        </header>
        <main>
          <div className='hero'>
            <div className='wrap split'>
              <div className='intro'>
                <small>Prometheus Enterprise</small>
                <h1>
                  {t('Your gym.', 'Dein Studio.', 'Votre salle.', 'La tua palestra.')}
                  <br />
                  {t('One system.', 'Ein System.', 'Un seul outil.', 'Un solo sistema.')}
                  <br />
                  <em>
                    {t('Direct support.', 'Direkter Support.', 'Une équipe à vos côtés.', 'Supporto diretto.')}
                  </em>
                </h1>
                <p>{intro}</p>
                <div className='actions'>
                  <a className='cta orange' href='#pricing'>{compare} ↓</a>
                  <a href='#rollen'>
                    {t('Explore the gym', 'Studio erkunden', 'Explorer la salle', 'Esplora la palestra')} ↘
                  </a>
                </div>
              </div>
              <Fan
                names={names}
                t={t}
                choose={(i) => {
                  select(i)
                  document.getElementById('rollen').scrollIntoView()
                  document.querySelectorAll('#roleList button')[i].focus({ preventScroll: true })
                }}
              />
            </div>
          </div>
          <Calculator lang={lang} contact={contact} />
          <section className='mb-pair' id='support'>
            <div>
              <img
                src='/images/gym/mb-desk.webp'
                width='1448'
                height='1086'
                loading='lazy'
                alt={t(
                  'Reception with a blue punching bag',
                  'Empfang mit blauem Boxsack',
                  'Accueil et sac de frappe bleu',
                  'Reception con sacco da boxe blu',
                )}
              />
              <details>
                <summary>
                  {t(
                    'Why the blue punching bag?',
                    'Warum der blaue Boxsack?',
                    'Pourquoi ce sac de frappe bleu ?',
                    'Perché il sacco da boxe blu?',
                  )}
                </summary>
                <p>
                  {t(
                    'Passengers on trams 2 and 4 could see a blue punching bag through the window of our private gym in Zürich’s Seefeld district. It brought us more clients than all our press coverage.',
                    'Im Zürcher Seefeld sah man aus dem Tram 2 und 4 den blauen Boxsack in unserem Privatstudio. Er brachte uns mehr Kunden als alle Presseberichte zusammen.',
                    'À Zurich, les passagers des trams 2 et 4 voyaient le sac de frappe bleu de notre salle privée du Seefeld. Il nous a apporté plus de clients que tous nos articles de presse.',
                    'A Zurigo, dai tram 2 e 4 si vedeva il sacco blu della nostra palestra privata nel Seefeld. Ci ha portato più clienti di tutti gli articoli di giornale messi insieme.',
                  )}
                </p>
              </details>
            </div>
            <div>
              <small>{support} · {t('Switzerland', 'Schweiz', 'Suisse', 'Svizzera')}</small>
              <h2>
                {t(
                  'Who helps when the door stays locked?',
                  'Wer hilft dir, wenn die Tür zu bleibt?',
                  'Qui vous aide si la porte reste fermée ?',
                  'Chi ti aiuta se la porta resta chiusa?',
                )}
              </h2>
              <p>
                {t(
                  'It’s 6:55. A class starts in five minutes and a member’s QR code won’t work. Reception can open SOS IT with the gym name and a registered work email, even without a login.',
                  'Es ist 6.55 Uhr. In fünf Minuten beginnt der Kurs und der QR-Code eines Mitglieds funktioniert nicht. Dein Empfang öffnet SOS IT mit Studioname und hinterlegter Firmen-E-Mail, auch ohne Login.',
                  'Il est 6 h 55. Le cours commence dans cinq minutes et le code QR d’une adhérente ne fonctionne pas. L’accueil peut ouvrir SOS IT avec le nom de la salle et une adresse professionnelle enregistrée, même sans connexion.',
                  'Sono le 6.55. Il corso inizia tra cinque minuti e il codice QR di un’iscritta non funziona. La reception può aprire SOS IT con il nome del centro e un indirizzo email aziendale registrato, anche senza login.',
                )}
              </p>
              <p>
                {t(
                  'Ask our AI assistant or reach our team by phone or WhatsApp. Your case link shows when we take over and when the issue is resolved.',
                  'Frag die Prometheus KI oder erreich uns direkt per Telefon oder WhatsApp. Über deinen Falllink siehst du, wann wir übernehmen und wann die Störung behoben ist.',
                  'Interrogez notre assistant IA ou contactez-nous par téléphone ou WhatsApp. Suivez la prise en charge et la résolution du problème grâce au lien de suivi.',
                  'Chiedi al nostro assistente IA o contattaci per telefono o WhatsApp. Il link della segnalazione mostra quando interveniamo e quando il problema è risolto.',
                )}
              </p>
              <a className='cta' href='/sos/'>
                {t('Open SOS IT', 'SOS IT öffnen', 'Ouvrir SOS IT (EN/DE)', 'Apri SOS IT (EN/DE)')} ↗
              </a>
            </div>
          </section>
          <Demos names={names} t={t} role={role} select={select} />
          <PrometheusTeam lang={lang} />
          <section className='mb-end' id='switch'>
            <small>{nav.switch}</small>
            <h2>
              {t(
                'What takes up your time?',
                'Was kostet dich Zeit?',
                'Où perdez-vous du temps ?',
                'Cosa ti fa perdere tempo?',
              )}
            </h2>
            <p>
              {t(
                'Tell us three things you would change. We’ll send a short video showing what works today, where the gaps are, which data we can move and what switching costs. No meeting required.',
                'Nenne uns drei Dinge, die du ändern möchtest. Wir zeigen dir in einem kurzen Video, was heute geht, was fehlt, welche Daten wir übernehmen können und was der Wechsel kostet. Ohne Termin.',
                'Indiquez trois choses à améliorer. Dans une courte vidéo, nous expliquerons les possibilités, les limites, les données que nous pouvons reprendre et le coût du changement. Sans rendez-vous.',
                'Indicaci tre cose da migliorare. In un breve video ti mostreremo cosa funziona già, cosa manca, quali dati possiamo trasferire e quanto costa il passaggio. Senza appuntamento.',
              )}
            </p>
            <p>
              {t(
                'We set up your gym with you and help transfer your member list. Setup and migration are included.',
                'Wir richten dein Studio mit dir ein und helfen bei der Übernahme deiner Mitgliederliste. Einrichtung und Migration sind im Preis enthalten.',
                'Nous configurons votre salle avec vous et vous aidons à transférer votre liste de membres. La configuration et la migration sont comprises dans le prix.',
                'Configuriamo insieme la tua palestra e ti aiutiamo a trasferire la lista degli iscritti. Configurazione e migrazione sono incluse nel prezzo.',
              )}
            </p>
            <a className='cta orange' href={contact}>
              {t(
                'Request a comparison video',
                'Vergleichsvideo anfragen',
                'Demander une vidéo comparative',
                'Richiedi un video di confronto',
              )} ↗
            </a>
            <div>management@prometheus.coach</div>
          </section>
        </main>
        <footer id='products'>
          <div className='wrap'>
            <div className='row'>
              <b>Prometheus Enterprise</b>
              <a href='/studios/'>Studio Light</a>
              <a href='/coach/'>Prometheus Coach</a>
              <a href='/mindbody-alternative/'>
                {t('Switch from Mindbody', 'Von Mindbody wechseln', 'Quitter Mindbody', 'Passa da Mindbody')}
              </a>
              <a href='/pricing/'>{t('All products', 'Alle Produkte', 'Tous les produits', 'Tutti i prodotti')}</a>
              <a href='/faq/'>FAQ</a>
              <a href='/about/'>{t('About us', 'Über uns', 'À propos', 'Chi siamo')}</a>
              <a href='/contact/'>{t('Contact', 'Kontakt', 'Contact', 'Contatti')}</a>
              <a href={GYM_APP}>{login}</a>
            </div>
            <div className='row'>
              <span>© {new Date().getFullYear()} Peakforce GmbH · Zollikon</span>
              <a href='/impressum/'>{t('Imprint', 'Impressum', 'Mentions légales', 'Note legali')}</a>
              <a href='/privacy/'>{t('Privacy', 'Datenschutz', 'Confidentialité', 'Privacy')}</a>
              <a href='/terms/'>{t('Terms', 'AGB', 'Conditions générales', 'Condizioni generali')}</a>
              {needsConsent && (
                <button onClick={openConsentSettings}>
                  {t('Cookie settings', 'Cookie-Einstellungen', 'Paramètres des cookies', 'Impostazioni cookie')}
                </button>
              )}
            </div>
          </div>
        </footer>
      </div>
    </>
  )
}
