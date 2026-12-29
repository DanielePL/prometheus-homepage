import { useEffect, useRef, useState } from 'react'

const assets = '/de/assets/'
const shots = ['hq.webp', 'enterprise-hell.png', 'desk.png', 'coach-day.png']
const people = ['Mara', 'Luca', 'Elena', 'Noah']
const colours = ['#227bce', '#e67514', '#009c78', '#9959dc', '#d54769', '#717985']
const week = [0, 1, 2, 3, 4, 5, 6]
const events = []
for (const d of week) {
  for (const h of week) {
    if ((d + h * 2) % 5 === 1 || d >= 5 && h >= 4) continue
    events.push({ d, h, coach: (d + 3 * h) % 4, area: (d * 3 + h + Math.floor(d / 2)) % 6 })
  }
}

export function Fan({ names, t, choose, renderCard }) {
  const [paused, pause] = useState(null)
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => pause(motion.matches)
    update()
    motion.addEventListener('change', update)
    return () => motion.removeEventListener('change', update)
  }, [])
  return (
    <div className={'visual' + (paused === null ? '' : paused ? ' paused' : ' playing')}>
      <svg viewBox='0 0 900 540' id='wave' aria-hidden='true'>
        {Array.from(
          { length: 44 },
          (_, n) => (
            <path
              key={n}
              d={`M0 ${410 + n} C230 ${430 - 4 * n} 190 ${30 + n * 4} 430 ${220 + n * 5} S720 ${
                420 - 10 * n
              } 900 ${180 + n * 3}`}
              stroke='#ff792d'
              strokeWidth='.95'
              fill='none'
            />
          ),
        )}
      </svg>
      <div id='stack'>
        {names.map((name, i) => (
          <button
            className='layer'
            key={name}
            style={{ '--i': i }}
            onClick={() => choose(i)}
          >
            {renderCard ? renderCard(i) : <img src={assets + shots[i]} alt='' />}
            <b>{name} ↗</b>
          </button>
        ))}
      </div>
      <button
        id='motion'
        aria-label={paused ? t('Play', 'Abspielen', 'Lire', 'Riproduci') : t('Pause', 'Pause', 'Pause', 'Pausa')}
        onClick={() => pause(!paused)}
      >
        {paused ? '▶' : 'Ⅱ'}
      </button>
    </div>
  )
}

function Choices({ id, items, active, onChange, className = '' }) {
  return (
    <div id={id} className={className}>
      {items.map((item, i) => (
        <button key={i} aria-pressed={i === active} onClick={() => onChange(i)}>{item}</button>
      ))}
    </div>
  )
}

function Calendar({ t, show }) {
  const areas = [
    t('Classes', 'Kurse', 'Cours', 'Corsi'),
    'Personal Training',
    t('Trial', 'Probetraining', 'Essai', 'Prova'),
    t('Consultation', 'Beratung', 'Conseil', 'Consulenza'),
    t('Open gym', 'Freies Training', 'Accès libre', 'Allenamento libero'),
    'Outlook',
  ]
  const days = t(
    'Mon Tue Wed Thu Fri Sat Sun',
    'Mo Di Mi Do Fr Sa So',
    'Lun Mar Mer Jeu Ven Sam Dim',
    'Lun Mar Mer Gio Ven Sab Dom',
  ).split(' ').map((day, i) => day + ' ' + (14 + i))
  const month = t('December', 'Dezember', 'décembre', 'dicembre')
  const [grouped, group] = useState(0)
  const [hidden, hide] = useState([])
  function chips(id, items) {
    return (
      <div className='chips' id={id}>
        {items.map((name, i) => {
          const key = id + i
          const off = hidden.includes(key)
          return (
            <button
              key={key}
              style={{ '--c': colours[i] }}
              aria-pressed={!off}
              onClick={() =>
                hide(
                  off ? hidden.filter((x) => x !== key) : [...hidden, key],
                )}
            >
              {name}
            </button>
          )
        })}
      </div>
    )
  }
  const active = events.filter((e) => !hidden.includes('people' + e.coach) && !hidden.includes('areas' + e.area))
  const cols = grouped ? people.filter((_, i) => !hidden.includes('people' + i)) : days
  function appointment({ d, h, area, coach }) {
    const title = area === 1
      ? ['Mia Keller', 'Ben Graf', 'Lina Roth', 'Jan Meier'][(d + Math.floor(h / 6)) % 4]
      : area === 0
      ? ['Strength', 'Pilates', 'Mobility'][d % 3]
      : areas[area]
    const time = (8 + h) + ':00'
    return (
      <button
        key={d + '-' + h}
        style={{ '--c': colours[area] }}
        onClick={() =>
          show(
            <article>
              <small>{areas[area]}</small>
              <h2>{title}</h2>
              <p>
                {days[d]} {month} · {time} – {9 + h}:00<br />Coach {people[coach]} · Zürich West
              </p>
            </article>,
          )}
      >
        {grouped ? time + ' · ' : ''}
        {title}
        <span>{people[coach]} · {areas[area]}</span>
      </button>
    )
  }
  return (
    <div className='tint'>
      <section className='wrap' id='kalender'>
        <small>02 / {t('Calendar', 'Kalender', 'Planning', 'Calendario')}</small>
        <h2>
          {t('One week.', 'Eine Woche.', 'Une semaine.', 'Una settimana.')}{' '}
          <em>{t('Your view.', 'Deine Ansicht.', 'À votre façon.', 'A modo tuo.')}</em>
        </h2>
        <p>
          {t(
            'Pick a coach or a class type. Select a session to see the details.',
            'Blende Coaches und Bereiche ein oder aus. Wähle einen Termin für die Details.',
            'Filtrez par coach ou par activité. Sélectionnez une séance pour en voir les détails.',
            'Filtra per coach o attività. Seleziona un appuntamento per vedere i dettagli.',
          )}
        </p>
        <div className='planner'>
          <div className='row plannerHead'>
            <h3>14 – 20 {month} 2026</h3>
            <Choices
              items={[
                t('Week', 'Woche', 'Semaine', 'Settimana'),
                t('By coach', 'Nach Coach', 'Par coach', 'Per coach'),
              ]}
              active={grouped}
              onChange={group}
              className='switch'
            />
          </div>
          {chips('people', people)}
          {chips('areas', areas)}
          <div className='row count'>
            <span id='summary' aria-live='polite'>
              {active.length
                ? active.length + ' ' + t('sessions', 'Termine', 'séances', 'appuntamenti') + ' · ' +
                  active.filter((e) => e.area === 1).length + ' h PT'
                : t(
                  'No sessions. Select coaches and activities.',
                  'Keine Termine. Wähle Coaches und Bereiche aus.',
                  'Aucune séance. Sélectionnez des coachs et des activités.',
                  'Nessun appuntamento. Seleziona coach e attività.',
                )}
            </span>
            <button id='reset' onClick={() => hide([])}>
              {t('Show all', 'Alle einblenden', 'Tout afficher', 'Mostra tutto')} ↺
            </button>
          </div>
          <div className='scroll'>
            {active.length > 0 && (
              <div
                id='grid'
                style={{
                  gridTemplateColumns: '64px repeat(' + cols.length + ',minmax(0,1fr))',
                  minWidth: grouped ? 64 + cols.length * 140 : 820,
                }}
              >
                <div>{grouped ? t('Day', 'Tag', 'Jour', 'Giorno') : t('Time', 'Zeit', 'Heure', 'Ora')}</div>
                {cols.map((col) => <div key={col}>{col}</div>)}
                {week.map(
                  (r) => [
                    <div key={'r' + r}>{grouped ? days[r] : String(8 + r).padStart(2, '0') + ':00'}</div>,
                    ...cols.map((col, c) => (
                      <div className='slot' key={col}>
                        {active.filter((e) =>
                          grouped ? people[e.coach] === col && e.d === r : e.d === c && e.h === r
                        ).map(appointment)}
                      </div>
                    )),
                  ],
                )}
              </div>
            )}
          </div>
          <div className='row caption'>
            <span>{t('Sample week', 'Beispielwoche', 'Semaine type', 'Settimana di esempio')}</span>
            <button id='fullCalendar' onClick={() => show(assets + shots[3], month)}>
              {t('Original calendar', 'Originalkalender', 'Agenda original', 'Calendario originale')} ↗
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

function Access({ t }) {
  const [pass, setPass] = useState(0), [room, setRoom] = useState(null), [provider, select] = useState(0)
  const systems = [
    t(
      'We check the opening command with your Glutz eAccess installer.',
      'Wir prüfen den Öffnungsbefehl mit deinem Glutz-eAccess-Installateur.',
      'Nous vérifions la commande d’ouverture avec votre installateur Glutz eAccess.',
      'Verifichiamo il comando di apertura con il tuo installatore Glutz eAccess.',
    ),
    t(
      'You authorise the connection before we assign the doors in Kisi.',
      'Nach deiner Freigabe ordnen wir die Türen in Kisi zu.',
      'Une fois la connexion autorisée, nous associons les portes dans Kisi.',
      'Dopo la tua autorizzazione, associamo le porte in Kisi.',
    ),
    t(
      'Available doors depend on your SALTO system and its interface.',
      'Die verfügbaren Türen hängen vom SALTO-System und seiner Schnittstelle ab.',
      'Les portes disponibles dépendent du système SALTO et de son interface.',
      'Le porte disponibili dipendono dal sistema SALTO e dalla sua interfaccia.',
    ),
    t(
      'We check whether your installation supports a cloud connection or local Ambiance access.',
      'Wir prüfen, ob eine Cloud-Anbindung oder ein lokaler Ambiance-Zugang möglich ist.',
      'Nous vérifions si votre installation permet une connexion au cloud ou un accès local à Ambiance.',
      'Verifichiamo se il tuo impianto consente un collegamento cloud o un accesso locale ad Ambiance.',
    ),
    t(
      'We can check whether your controller accepts an opening command via webhook.',
      'Wir prüfen, ob deine Türsteuerung einen Öffnungsbefehl per Webhook annimmt.',
      'Nous vérifions si votre contrôleur accepte une commande d’ouverture par webhook.',
      'Verifichiamo se il controller accetta un comando di apertura tramite webhook.',
    ),
  ]
  const allowed = room === 0 || pass === 1
  const entrance = t('Main entrance', 'Haupteingang', 'Entrée principale', 'Ingresso principale')
  return (
    <section className='wrap' id='zutritt'>
      <small>03 / {t('Access', 'Zutritt', 'Accès', 'Accesso')}</small>
      <h2>
        {t(
          'Who can open which door?',
          'Wer darf durch welche Tür?',
          'Qui peut ouvrir quelle porte ?',
          'Chi può aprire quale porta?',
        )}
      </h2>
      <div className='split access'>
        <div>
          <p>
            {t(
              'Choose a membership, then try the entrance and the sauna.',
              'Wähle ein Abo und teste Haupteingang und Sauna.',
              'Choisissez un abonnement, puis testez l’entrée et le sauna.',
              'Scegli un abbonamento e prova l’ingresso e la sauna.',
            )}
          </p>
          <Choices
            id='pass'
            className='switch'
            items={['Fitness', 'Fitness + Sauna']}
            active={pass}
            onChange={(i) => {
              setPass(i)
              setRoom(null)
            }}
          />
          <div className='doors'>
            {[entrance, 'Sauna'].map((door, i) => (
              <button
                key={door}
                data-door={i}
                onClick={() => setRoom(i)}
              >
                {door} ↗
              </button>
            ))}
          </div>
        </div>
        <div className={'gate ' + (room === null ? '' : allowed ? 'allow' : 'deny')}>
          <div className='portal'>
            <div className='panel' />
          </div>
          <div>
            <small>{t('Simulation', 'Simulation', 'Simulation', 'Simulazione')}</small>
            <h3 id='zone'>{room ? 'Sauna' : entrance}</h3>
            <div role='status' id='permit'>
              {room === null
                ? t('Ready for check-in', 'Bereit für Check-in', 'Prêt pour le contrôle', 'Pronto per il check-in')
                : allowed
                ? t('Access granted', 'Zutritt gewährt', 'Accès autorisé', 'Accesso consentito')
                : t('Sauna not included', 'Sauna im Abo nicht enthalten', 'Sauna non inclus', 'Sauna non inclusa')}
            </div>
          </div>
        </div>
      </div>
      <div className='providers'>
        <h3>
          {t('Connect your doors', 'Deine Türanlage anbinden', 'Connecter vos portes', 'Collega le tue porte')}
        </h3>
        <Choices
          id='providers'
          className='chips'
          items={[
            'Glutz',
            'Kisi',
            'SALTO',
            'dormakaba',
            t('Other systems', 'Weitere Anlagen', 'Autres systèmes', 'Altri sistemi'),
          ]}
          active={provider}
          onChange={select}
        />
        <p id='explain'>{systems[provider]}</p>
      </div>
    </section>
  )
}

function Accounts({ t, show }) {
  const [page, set] = useState(2)
  const chapters = [
    t('Annual accounts', 'Jahresrechnung', 'Comptes annuels', 'Conti annuali'),
    t('Balance sheet', 'Bilanz', 'Bilan', 'Bilancio'),
    t('Net income', 'Jahresergebnis', 'Résultat annuel', 'Risultato annuale'),
    t('Visits', 'Studiobesuche', 'Fréquentation', 'Visite'),
    t('Notes', 'Anhang', 'Annexe', 'Allegato'),
  ]
  const values = [
    '2026',
    'CHF 426’090',
    'CHF 58’860',
    '29’720',
    t('Approval', 'Genehmigung', 'Approbation', 'Approvazione'),
  ]
  const src = assets + 'page-' + (page + 1) + '.png'
  return (
    <div className='tint'>
      <section id='abschluss' className='wrap split'>
        <div>
          <small>04 / {t('Accounting', 'Buchhaltung', 'Comptabilité', 'Contabilità')}</small>
          <h2>
            {t('A year at', 'Ein Jahr', 'Une année chez', 'Un anno con')}
            <br />Studio Apex.
          </h2>
          <p>
            {t(
              'Explore the 2026 accounts of our Zürich demo gym. The original report is in German.',
              'Blättere durch die Jahresrechnung 2026 unseres Zürcher Demostudios.',
              'Feuilletez les comptes 2026 de notre salle de démonstration à Zurich. Le rapport original est en allemand.',
              'Sfoglia i conti 2026 del nostro centro dimostrativo di Zurigo. Il documento originale è in tedesco.',
            )}
          </p>
          <Choices
            id='chapters'
            items={chapters.map((title, i) => (
              <>
                {title}
                <b>{values[i]}</b>
              </>
            ))}
            active={page}
            onChange={set}
          />
          <a className='cta' href={assets + 'apex.pdf'} target='_blank' rel='noopener'>
            {chapters[0]} <span>PDF ↗</span>
          </a>
        </div>
        <div className='paper'>
          <button id='doc' onClick={() => show(src, chapters[page])}>
            <img loading='lazy' id='page' key={page} src={src} alt={chapters[page]} />
          </button>
          <div className='row'>
            <button
              id='prev'
              onClick={() => set((page + 4) % 5)}
              aria-label={t('Previous page', 'Vorherige Seite', 'Page précédente', 'Pagina precedente')}
            >
              ←
            </button>
            <span id='folio' aria-live='polite'>{t('Page', 'Seite', 'Page', 'Pagina')} {page + 1} / 5</span>
            <button
              id='next'
              onClick={() => set((page + 1) % 5)}
              aria-label={t('Next page', 'Nächste Seite', 'Page suivante', 'Pagina successiva')}
            >
              →
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export function Demos({ t, names, role, select }) {
  const modal = useRef(null)
  const [detail, setDetail] = useState(null)
  const [big, zoom] = useState(false)
  function show(content, alt) {
    zoom(false)
    setDetail({ content, alt })
    modal.current.showModal()
    modal.current.scrollTo(0, 0)
  }
  const roles = [
    t(
      'Compare members, revenue and visits across locations. Open the gym that needs attention.',
      'Vergleiche Mitglieder, Umsatz und Besuche über alle Standorte. Öffne das Studio, das deine Aufmerksamkeit braucht.',
      'Comparez les effectifs, le chiffre d’affaires et les visites par site. Ouvrez la salle qui demande votre attention.',
      'Confronta iscritti, fatturato e visite tra le sedi. Apri il centro che richiede la tua attenzione.',
    ),
    t(
      'Which shifts need cover? Which payments are missing? See what needs a decision today.',
      'Welche Schicht ist offen? Wo fehlt eine Zahlung? Die Kommandozentrale zeigt dir, was heute ansteht.',
      'Quels créneaux restent à couvrir ? Quels paiements manquent ? Repérez les décisions à prendre aujourd’hui.',
      'Quali turni sono scoperti? Quali pagamenti mancano? Scopri dove intervenire oggi.',
    ),
    t(
      'Check members in, see today’s sales and review upcoming rounds.',
      'Checke Mitglieder ein, sieh die heutigen Verkäufe und prüfe die nächsten Kontrollgänge.',
      'Enregistrez les entrées, consultez les ventes du jour et vérifiez les prochaines rondes.',
      'Registra gli ingressi, consulta le vendite del giorno e verifica i prossimi giri di controllo.',
    ),
    t(
      'Plan personal training, trials and classes. Add other coaches’ schedules when you need them.',
      'Plane Personal Training, Probetrainings und Kurse. Blende bei Bedarf die Termine der anderen Coaches ein.',
      'Planifiez séances individuelles, essais et cours. Affichez les agendas des autres coachs si nécessaire.',
      'Pianifica allenamenti individuali, prove e corsi. Visualizza anche gli appuntamenti degli altri coach.',
    ),
  ]
  const open = () => show(assets + shots[role], names[role])
  return (
    <>
      <section id='rollen' className='wrap'>
        <small>01 / Enterprise</small>
        <h2>
          {t(
            'One gym. Four perspectives.',
            'Ein Studio. Vier Perspektiven.',
            'Une salle. Quatre points de vue.',
            'Una palestra. Quattro prospettive.',
          )}
        </h2>
        <div className='split roles'>
          <div>
            <p>
              {t(
                'Choose a role to see a day at the gym.',
                'Wähle eine Rolle und schau in den Studioalltag.',
                'Choisissez un rôle pour découvrir la journée dans la salle.',
                'Scegli un ruolo e scopri la giornata in palestra.',
              )}
            </p>
            <Choices
              id='roleList'
              active={role}
              onChange={select}
              items={roles.map((text, i) => (
                <>
                  {names[i]}
                  <b>↗</b>
                  {role === i && <span>{text}</span>}
                </>
              ))}
            />
          </div>
          <div>
            <button className='shot' id='screen' onClick={open}>
              <img id='shot' src={assets + shots[role]} alt={names[role]} />
              <span>⤢</span>
            </button>
            <div className='caption row'>
              <span>
                {t(
                  'Original screens · Demo data',
                  'Originalansicht · Demodaten',
                  'Écrans originaux · Données de démonstration',
                  'Schermate originali · Dati dimostrativi',
                )}
              </span>
              <button id='zoom' onClick={open}>{t('Enlarge', 'Vergrössern', 'Agrandir', 'Ingrandisci')} ↗</button>
            </div>
          </div>
        </div>
        <details>
          <summary>
            {t(
              'How do we spot members at risk of leaving?',
              'Wie erkennen wir, wenn ein Mitglied abspringen könnte?',
              'Comment repérer un risque de résiliation ?',
              'Come riconoscere chi rischia di abbandonare?',
            )}
          </summary>
          <p>
            {t(
              'If a regular stops coming, Prometheus flags the change so a coach can check in and record the conversation.',
              'Wenn ein Stammmitglied kaum noch kommt, weist Prometheus dein Team darauf hin. Ein Coach kann nachfragen und das Gespräch dokumentieren.',
              'Quand un habitué vient moins souvent, Prometheus le signale. Un coach peut prendre de ses nouvelles et consigner l’échange.',
              'Se un cliente abituale viene meno spesso, Prometheus lo segnala. Il coach può contattarlo e annotare la conversazione.',
            )}
          </p>
        </details>
      </section>
      <Calendar t={t} show={show} />
      <Access t={t} />
      <Accounts t={t} show={show} />
      <dialog
        ref={modal}
        aria-label={t('Details', 'Detailansicht', 'Détails', 'Dettagli')}
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close()
        }}
      >
        <form method='dialog'>
          <button aria-label={t('Close', 'Schliessen', 'Fermer', 'Chiudi')}>×</button>
        </form>
        <div id='detail'>
          {detail?.alt
            ? (
              <button className='zoom-image' onClick={() => zoom(!big)}>
                <img className={big ? 'big' : ''} src={detail.content} alt={detail.alt} />
              </button>
            )
            : detail?.content}
        </div>
      </dialog>
    </>
  )
}
