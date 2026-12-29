import { translate } from '../enterprise/locale'
import './PrometheusTeam.css'

function profiles(t) {
  return [
    {
      name: 'Christopher Linter',
      portrait: '/images/team/portraits/christopher-linter.webp',
      role: t(
        'Founder & Managing Director, Peakforce GmbH',
        'Gründer und Geschäftsführer der Peakforce GmbH',
        'Fondateur et directeur de Peakforce GmbH',
        'Fondatore e direttore di Peakforce GmbH',
      ),
      bio: t(
        'Christopher founded Peakforce GmbH. He brings a background in consulting and holds a degree from the University of St. Gallen (lic. oec. HSG).',
        'Christopher gründete die Peakforce GmbH. Er kommt aus der Unternehmensberatung und hat an der Universität St. Gallen abgeschlossen (lic. oec. HSG).',
        'Christopher a fondé Peakforce GmbH. Issu du conseil en entreprise, il est diplômé de l’Université de Saint-Gall (lic. oec. HSG).',
        'Christopher ha fondato Peakforce GmbH. Proviene dalla consulenza aziendale e si è laureato all’Università di San Gallo (lic. oec. HSG).',
      ),
    },
    {
      name: 'Daniele Pauli',
      portrait: '/images/team/portraits/daniele-pauli.webp',
      role: t(
        'Founder of Prometheus · Product Strategy',
        'Gründer von Prometheus · Produktstrategie',
        'Fondateur de Prometheus · Stratégie produit',
        'Fondatore di Prometheus · Strategia di prodotto',
      ),
      bio: t(
        'Daniele draws on 22 years of coaching, hands-on gym management and international competition in strength sports. He has trained fitness professionals and served as an examiner.',
        'Daniele verbindet 22 Jahre Coaching mit Erfahrung in der Studioleitung und im internationalen Kraftsport. Er hat Trainerinnen und Trainer ausgebildet und Prüfungen abgenommen.',
        'Daniele associe 22 ans de coaching à son expérience de la gestion de salles et des compétitions internationales de force. Il a formé de futurs entraîneurs et évalué leurs compétences lors des examens.',
        'Daniele unisce 22 anni di coaching all’esperienza nella gestione di palestre e nelle competizioni internazionali di forza. Ha formato futuri istruttori e ne ha valutato le competenze agli esami.',
      ),
    },
    {
      name: 'Christian Billinger',
      portrait: '/images/team/portraits/christian-billinger.webp',
      role: t(
        'Fitness Industry & Business Development',
        'Fitnessbranche und Geschäftsentwicklung',
        'Secteur du fitness et développement commercial',
        'Settore fitness e sviluppo commerciale',
      ),
      bio: t(
        'Active in fitness since the 1980s, Christian brings four decades of experience in gym operations, facility development and competitive sport. He has helped open dozens of gyms.',
        'Christian ist seit den 1980er-Jahren im Fitnessbereich tätig. Er bringt vier Jahrzehnte Erfahrung im Studiobetrieb, im Aufbau von Fitnessanlagen und im Wettkampfsport mit. Er hat bei der Eröffnung von Dutzenden Studios mitgewirkt.',
        'Actif depuis les années 1980, Christian cumule quatre décennies d’expérience dans la gestion et l’aménagement de salles ainsi que dans le sport de compétition. Il a participé à l’ouverture de dizaines de centres.',
        'Attivo nel fitness dagli anni Ottanta, Christian ha quattro decenni di esperienza nella gestione e nell’allestimento di palestre e nello sport agonistico. Ha contribuito all’apertura di decine di centri.',
      ),
    },
    {
      name: 'Thomas Bachmann',
      portrait: '/images/team/portraits/thomas-bachmann.webp',
      role: t(
        'Technology & gym infrastructure',
        'Technik und Studioinfrastruktur',
        'Technologie et infrastructure',
        'Tecnologia e infrastruttura',
      ),
      bio: t(
        'Thomas combines hands-on gym management with technical expertise. He has helped equip dozens of gyms and knows how access systems, hardware and software work together.',
        'Thomas verbindet praktische Erfahrung in der Studioleitung mit technischem Fachwissen. Er hat Dutzende Fitnessanlagen mit eingerichtet und weiss, wie Zutrittssysteme, Hardware und Software zusammenspielen.',
        'Thomas allie expérience de la gestion de salles et savoir-faire technique. Il a contribué à équiper des dizaines de centres et connaît les interactions entre contrôle d’accès, matériel et logiciels.',
        'Thomas unisce l’esperienza nella gestione di palestre alle competenze tecniche. Ha contribuito ad allestire decine di centri e sa come integrare controllo degli accessi, hardware e software.',
      ),
    },
    {
      name: 'Dr. Basil Achermann',
      portrait: '/images/team/portraits/basil-achermann.webp',
      role: t(
        'Sports science & IT',
        'Sportwissenschaft und IT',
        'Sciences du sport et informatique',
        'Scienze dello sport e informatica',
      ),
      bio: t(
        'Basil holds a PhD in sports science and is an IT specialist. His work connects how coaches measure performance with how software records and presents that data.',
        'Basil ist promovierter Sportwissenschaftler und IT-Spezialist. Er verbindet die Leistungsmessung im Training mit der Erfassung und Darstellung der Daten in der Software.',
        'Basil est titulaire d’un doctorat en sciences du sport et spécialiste en informatique. Il relie la mesure de la performance à l’enregistrement et à la visualisation des données.',
        'Basil ha un dottorato in scienze dello sport ed è specialista informatico. Collega le misurazioni delle prestazioni alla raccolta e alla visualizzazione dei dati.',
      ),
    },
    {
      name: 'Matt Lisowski',
      portrait: '/images/team/portraits/matt-lisowski.webp',
      role: t('Sales & Strategic Partnerships', 'Vertrieb und strategische Partnerschaften', 'Ventes et partenariats stratégiques', 'Vendite e partnership strategiche'),
      bio: t(
        'Matt has worked in fitness since 2010. He brought Streetbarbell strength equipment to Miami, sponsored Mr. Olympia and designed custom spaces for functional fitness. Since 2024, he has worked with LED Pro to design and install lighting for gyms across Europe and the US.',
        'Matt ist seit 2010 in der Fitnessbranche tätig. Er brachte Streetbarbell-Kraftgeräte nach Miami, war Sponsor von Mr. Olympia und entwickelte massgeschneiderte Raumkonzepte für Functional Fitness. Seit 2024 realisiert er mit LED Pro Lichtkonzepte für Fitnessstudios in Europa und den USA.',
        'Matt travaille dans le fitness depuis 2010. Il a introduit les appareils de musculation Streetbarbell à Miami, sponsorisé Mr. Olympia et conçu des espaces sur mesure pour l’entraînement fonctionnel. Depuis 2024, il réalise avec LED Pro des projets d’éclairage pour des salles de fitness en Europe et aux États-Unis.',
        'Matt lavora nel settore del fitness dal 2010. Ha portato a Miami le attrezzature per la forza di Streetbarbell, ha sponsorizzato Mr. Olympia e ha progettato spazi su misura per l’allenamento funzionale. Dal 2024 realizza con LED Pro progetti di illuminazione per palestre in Europa e negli Stati Uniti.',
      ),
    },
    {
      name: 'Severin Blindenbacher',
      portrait: '/images/team/portraits/severin-blindenbacher.webp',
      role: t('Head of Prometheus Teams', 'Leitung Prometheus Teams', 'Responsable de Prometheus Teams', 'Responsabile di Prometheus Teams'),
      link: t('/ice-hockey/', '/eishockey/', '/hockey-sur-glace/', '/hockey-su-ghiaccio/'),
      bio: t(
        'Severin represented Switzerland at three Winter Olympics and ten IIHF World Championships across the U18 and men’s competitions. He won U18 silver in 2001 and men’s silver in 2013. As a defenceman with the ZSC Lions, he won four Swiss titles.',
        'Severin vertrat die Schweiz an drei Olympischen Winterspielen und insgesamt zehn IIHF-Weltmeisterschaften der U18 und der Männer. 2001 gewann er mit der U18 Silber, 2013 mit der A-Nationalmannschaft. Als Verteidiger der ZSC Lions wurde er viermal Schweizer Meister.',
        'Severin a représenté la Suisse à trois Jeux olympiques d’hiver et à dix Mondiaux de l’IIHF dans les catégories U18 et seniors messieurs. Il a décroché l’argent avec les U18 en 2001 et avec la sélection nationale masculine en 2013. Défenseur des ZSC Lions, il a remporté quatre titres de champion de Suisse.',
        'Severin ha rappresentato la Svizzera a tre Olimpiadi invernali e a dieci Mondiali IIHF tra U18 e nazionale maggiore maschile. Ha vinto l’argento con la U18 nel 2001 e con la nazionale maggiore nel 2013. Con gli ZSC Lions ha conquistato quattro titoli svizzeri da difensore.',
      ),
    },
  ]
}
export const team = profiles(translate('en'))
export default function PrometheusTeam({ about = false, lang = 'en' }) {
  const t = translate(lang)
  const people = profiles(t)
  const Heading = about ? 'h1' : 'h2'
  return (
    <section
      className={about ? 'pf-people pf-people-about' : 'pf-people'}
      id='team'
      aria-labelledby='team-heading'
    >
      <div className='pf-people-inner'>
        <header>
          <div>
            <span>
              {t(
                'The team behind Prometheus',
                'Das Team hinter Prometheus',
                'L’équipe de Prometheus',
                'Il team di Prometheus',
              )}
            </span>
            <Heading id='team-heading'>
              {t('Decades in fitness.', 'Jahrzehnte im Fitnessbereich.', 'Des décennies dans le fitness.', 'Decenni nel fitness.')}
              <br />
              {t('Built into ', 'Heute in ', 'Au cœur de ', 'Oggi in ')}
              <em>Prometheus.</em>
            </Heading>
          </div>
          <p>
            {t(
              'Christian and Daniele bring a combined 50 years in gym operations and over 70 years of training. Our team pairs that experience with expertise in sports science, technology and international business development.',
              'Christian und Daniele bringen zusammen 50 Jahre Betriebserfahrung und über 70 Jahre Trainingserfahrung mit. Unser Team verbindet diese Praxis mit Sportwissenschaft, Technik und internationaler Geschäftsentwicklung.',
              'À eux deux, Christian et Daniele cumulent 50 ans de gestion de salles et plus de 70 ans d’entraînement. Notre équipe y associe ses compétences en sciences du sport, en technologie et en développement commercial international.',
              'Insieme, Christian e Daniele hanno 50 anni di esperienza nella gestione di palestre e oltre 70 di allenamento. Il nostro team unisce questa esperienza alle competenze in scienze dello sport, tecnologia e sviluppo commerciale internazionale.',
            )}
          </p>
        </header>
        <ol
          aria-label={t(
            'Our experience with gym software',
            'Unsere Erfahrung mit Studiosoftware',
            'Notre expérience des logiciels de gestion',
            'La nostra esperienza con i gestionali',
          )}
        >
          <li>
            <b>1986</b>
            {t(
              'Christian commissioned his first custom fitness CRM.',
              'Christian liess sein erstes eigenes Fitness-CRM entwickeln.',
              'Christian a fait développer son premier CRM sur mesure pour le fitness.',
              'Christian ha commissionato il suo primo CRM su misura per il fitness.',
            )}
          </li>
          <li>
            <b>2010</b>
            {t(
              'Daniele commissioned his first custom fitness CRM.',
              'Daniele liess sein erstes eigenes Fitness-CRM entwickeln.',
              'Daniele a fait développer son premier CRM sur mesure pour le fitness.',
              'Daniele ha commissionato il suo primo CRM su misura per il fitness.',
            )}
          </li>
          <li>
            <b>{t('Today', 'Heute', 'Aujourd’hui', 'Oggi')}</b>
            {t(
              'We bring that experience to Prometheus, from the first check-in to the last payment of the day.',
              'Diese Erfahrung steckt in Prometheus, vom ersten Check-in bis zur letzten Zahlung des Tages.',
              'Prometheus s’appuie sur cette expérience, de la première entrée au dernier paiement de la journée.',
              'Questa esperienza vive in Prometheus, dal primo ingresso all’ultimo pagamento della giornata.',
            )}
          </li>
        </ol>
        <div className='pf-profiles'>
          {people.map((person) => (
            <article key={person.name} className={person.link ? 'pf-team-sport' : undefined}>
              <div className='pf-identity'>
                {person.portrait
                  ? <img src={person.portrait} width='84' height='84' loading='lazy' alt='' />
                  : <span aria-hidden='true'>{person.name.split(' ').map((word) => word[0]).join('')}</span>}
                <h3>{person.name}</h3>
              </div>
              <strong>{person.role}</strong>
              <p>{person.bio}</p>
              {person.link && (
                <a href={person.link}>
                  {t('Prometheus for ice hockey', 'Prometheus für Eishockey', 'Prometheus pour le hockey sur glace', 'Prometheus per l’hockey su ghiaccio')} ↗
                </a>
              )}
            </article>
          ))}
        </div>
        {!about && (
          <a href='/about/'>
            {t(
              'More about Prometheus',
              'Mehr über Prometheus',
              'En savoir plus sur Prometheus',
              'Scopri Prometheus',
            )} ↗
          </a>
        )}
      </div>
    </section>
  )
}
