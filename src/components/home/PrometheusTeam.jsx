import { translate } from '../enterprise/locale'
import './PrometheusTeam.css'

function profiles(t) {
  return [
    {
      name: 'Christopher Linter',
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
      portrait: '/images/team/daniele-pauli.png',
      role: t(
        'Founder of Prometheus · Product',
        'Gründer von Prometheus · Produkt',
        'Fondateur de Prometheus · Produit',
        'Fondatore di Prometheus · Prodotto',
      ),
      bio: t(
        'Daniele has been in fitness since the 1990s. He ran a private gym in Zürich, competed in strength sports and spent 22 years coaching. He also trained and examined the next generation of fitness professionals.',
        'Daniele ist seit den 1990er-Jahren im Fitnessbereich tätig. Er betrieb ein Privatstudio in Zürich, bestritt Kraftsportwettkämpfe und war 22 Jahre als Coach tätig. Er bildete Trainer aus und nahm Prüfungen ab.',
        'Actif depuis les années 1990, Daniele a dirigé une salle privée à Zurich et participé à des compétitions de force. Coach pendant 22 ans, il a aussi formé et évalué de futurs entraîneurs.',
        'Attivo dagli anni Novanta, Daniele ha gestito una palestra privata a Zurigo e ha gareggiato negli sport di forza. Ha lavorato per 22 anni come coach, formando ed esaminando futuri istruttori.',
      ),
    },
    {
      name: 'Christian Billinger',
      role: t(
        'Gym operations & business development',
        'Studiobetrieb und Geschäftsentwicklung',
        'Exploitation et développement commercial',
        'Gestione e sviluppo commerciale',
      ),
      bio: t(
        'Christian has worked in fitness since the 1980s. A former gym owner and competitive athlete, he has helped open dozens of fitness facilities.',
        'Christian ist seit den 1980er-Jahren in der Branche. Er betrieb eigene Studios, nahm an Wettkämpfen teil und half beim Aufbau von Dutzenden Fitnessanlagen.',
        'Christian travaille dans le fitness depuis les années 1980. Ancien compétiteur et propriétaire de salles, il a contribué à l’ouverture de dizaines de centres.',
        'Christian lavora nel fitness dagli anni Ottanta. Ex agonista e proprietario di palestre, ha contribuito all’apertura di decine di centri.',
      ),
    },
    {
      name: 'Thomas Bachmann',
      portrait: '/images/team/thomas-bachmann.webp',
      role: t(
        'Technology & gym infrastructure',
        'Technik und Studioinfrastruktur',
        'Technologie et infrastructure',
        'Tecnologia e infrastruttura',
      ),
      bio: t(
        'Thomas ran his own gym and helped equip dozens more. He knows both sides of a technical issue at reception, from the equipment on site to the software behind it.',
        'Thomas führte selbst ein Studio und richtete Dutzende weitere mit ein. Er kennt die Technik vor Ort ebenso wie die Software am Empfang.',
        'Thomas a dirigé sa propre salle et participé à l’équipement de dizaines d’autres. Il connaît aussi bien les installations sur place que le logiciel à l’accueil.',
        'Thomas ha gestito una palestra e ha contribuito ad allestirne decine di altre. Conosce sia gli impianti sul posto sia il software alla reception.',
      ),
    },
    {
      name: 'Dr. Basil Achermann',
      portrait: '/images/team/basil-achermann.webp',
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
      name: 'Matt Lisowsky',
      role: t('Prometheus sales', 'Vertrieb Prometheus', 'Ventes Prometheus', 'Vendite Prometheus'),
      bio: t(
        'Matt owns Tiger Fitness and equips gyms through LED Pro. He has helped fit out dozens of facilities, including military gyms. He launched Street Barbell and built outdoor fitness parks in Miami.',
        'Matt ist Inhaber von Tiger Fitness und richtet mit LED Pro Fitnessanlagen ein. Er hat Dutzende Studios ausgestattet, auch für Armeen. Er rief Street Barbell ins Leben und baute Outdoor-Fitnessparks in Miami.',
        'Matt est propriétaire de Tiger Fitness et équipe des salles avec LED Pro. Il a aménagé des dizaines de centres, dont des installations militaires. Il a lancé Street Barbell et construit des parcs de fitness en plein air à Miami.',
        'Matt è titolare di Tiger Fitness e allestisce palestre con LED Pro. Ha attrezzato decine di centri, anche militari. Ha lanciato Street Barbell e realizzato parchi fitness all’aperto a Miami.',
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
              {t('We built gyms', 'Wir bauten Studios,', 'Avant de créer ce logiciel,', 'Prima del software')}
              <br />
              {t('before we built ', 'bevor wir ', 'nous avons ouvert ', 'abbiamo realizzato ')}
              <em>{t('software.', 'Software entwickelten.', 'des salles de sport.', 'palestre.')}</em>
            </Heading>
          </div>
          <p>
            {t(
              'Between them, Christian and Daniele have 50 years of experience running fitness businesses and more than 70 years of training. Both wanted a better way to manage their members.',
              'Christian und Daniele bringen zusammen 50 Jahre Betriebserfahrung und über 70 Jahre Trainingserfahrung mit. Beide wollten ihre Mitglieder einfacher verwalten.',
              'À eux deux, Christian et Daniele cumulent 50 ans de gestion de salles et plus de 70 ans d’entraînement. Tous deux voulaient simplifier la gestion des adhésions.',
              'Insieme, Christian e Daniele hanno 50 anni di esperienza nella gestione di palestre e oltre 70 di allenamento. Entrambi volevano semplificare la gestione degli iscritti.',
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
              'Christian commissioned a custom member management system for his gym.',
              'Christian liess für sein Studio eine eigene Mitgliederverwaltung entwickeln.',
              'Christian a fait développer un logiciel de gestion des membres pour sa salle.',
              'Christian ha commissionato un software su misura per gestire gli iscritti della sua palestra.',
            )}
          </li>
          <li>
            <b>2010</b>
            {t(
              'Daniele commissioned his own fitness CRM for his private gym in Zürich.',
              'Daniele liess ein eigenes Fitness-CRM für sein Zürcher Privatstudio entwickeln.',
              'Daniele a fait développer son propre CRM pour sa salle privée à Zurich.',
              'Daniele ha commissionato un CRM per la sua palestra privata a Zurigo.',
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
            <article key={person.name}>
              <div className='pf-identity'>
                {person.portrait
                  ? <img src={person.portrait} width='84' height='84' loading='lazy' alt='' />
                  : <span aria-hidden='true'>{person.name.split(' ').map((word) => word[0]).join('')}</span>}
                <h3>{person.name}</h3>
              </div>
              <strong>{person.role}</strong>
              <p>{person.bio}</p>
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
