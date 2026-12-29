import { useState } from 'react'
import { plans } from '../../lib/gymPlans'
import { translate } from './locale'
import '../../pages/compare/mindbody.css'

function Slider({ locale, label, value, set, min, max, prefix = '' }) {
  return (
    <label className='mb-range'>
      <span>
        {label} <strong>{prefix}{value.toLocaleString(locale)}{value === max && !prefix && '+'}</strong>
      </span>
      <input
        type='range'
        min={min}
        max={max}
        value={value}
        aria-label={label}
        aria-valuetext={prefix + value}
        onChange={(event) => set(Number(event.target.value))}
      />
    </label>
  )
}

export default function Calculator({ contact, lang = 'en', mindbody = false }) {
  const t = translate(lang)
  const locale = lang === 'en' ? 'en-US' : lang + '-CH'
  const [members, setMembers] = useState(300)
  const [region, setRegion] = useState(mindbody ? 'EUR' : 'CHF')
  const [costs, setCosts] = useState({ EUR: 900, CHF: 900 })
  const cost = costs[region] ?? 0
  const plan = plans.find((p) => members <= p.limit)
  const difference = cost - plan.price
  const prefix = region === 'EUR' ? '€' : 'CHF '
  const month = t('month', 'Monat', 'mois', 'mese')
  const limits = (p) =>
    p.perSite
      ? t('Unlimited members', 'Unbegrenzt viele Mitglieder', 'Membres illimités', 'Iscritti illimitati')
      : t(
        'Up to ' + p.limit.toLocaleString('en-US') + ' active members',
        'Bis ' + p.limit + ' aktive Mitglieder',
        'Jusqu’à ' + p.limit + ' membres actifs',
        'Fino a ' + p.limit + ' iscritti attivi',
      )
  return (
    <section id='pricing' className='mb-pair'>
      <div>
        <span className='mb-label'>
          {mindbody ? 'Mindbody alternative' : t('Pricing', 'Preise', 'Tarifs', 'Prezzi')}
        </span>
        <h2>
          {t(
            'What would your gym pay?',
            'Was kostet dein Studio?',
            'Quel tarif pour votre salle ?',
            'Quanto costa per la tua palestra?',
          )}
        </h2>
        <select
          aria-label={t('Gym location', 'Standort', 'Pays', 'Paese')}
          value={region}
          onChange={(e) => setRegion(e.target.value)}
        >
          <option value='CHF'>{t('Switzerland', 'Schweiz', 'Suisse', 'Svizzera')} · CHF</option>
          <option value='EUR'>
            {t('Germany & Austria', 'Deutschland & Österreich', 'Allemagne et Autriche', 'Germania e Austria')}
            {' '}
            · EUR
          </option>
          <option value='other'>{t('Another country', 'Anderes Land', 'Autre pays', 'Altro paese')}</option>
        </select>
        <Slider
          locale={locale}
          label={t('Active members', 'Aktive Mitglieder', 'Membres actifs', 'Iscritti attivi')}
          value={members}
          set={setMembers}
          min={1}
          max={1500}
        />
        {region !== 'other' && (
          <Slider
            locale={locale}
            label={t(
              'Your monthly software fee',
              'Heutige Softwarekosten pro Monat',
              'Coût mensuel actuel du logiciel',
              'Costo mensile attuale del software',
            )}
            prefix={prefix}
            value={cost}
            set={(value) => setCosts({ ...costs, [region]: value })}
            min={0}
            max={2000}
          />
        )}
        {!mindbody && region !== 'other' && (
          <details>
            <summary>{t('All plans', 'Alle Tarife', 'Tous les tarifs', 'Tutti i piani')}</summary>
            {plans.map((p) => (
              <p key={p.name}>
                <b>{p.name} · {prefix}{p.price} / {month}</b>
                <br />
                {limits(p)} · {p.perSite
                  ? t(
                    'Per location, including HQ',
                    'Pro Standort, inklusive HQ',
                    'Par site, siège inclus',
                    'Per sede, inclusa la direzione',
                  )
                  : t('One location', 'Ein Standort', 'Un site', 'Una sede')}
              </p>
            ))}
          </details>
        )}
      </div>
      <div className='mb-result' aria-live='polite'>
        <b>Prometheus Enterprise · {plan.name}</b>
        {region === 'other'
          ? (
            <>
              <h3>
                {t(
                  'Let’s check local pricing.',
                  'Dein Preis vor Ort',
                  'Tarif dans votre pays',
                  'Prezzo nel tuo paese',
                )}
              </h3>
              <p>
                {t(
                  'Tell us your country and how you collect membership fees. We’ll confirm availability, currency and costs.',
                  'Nenne uns dein Land und deine Zahlungsart. Wir klären Verfügbarkeit, Währung und Kosten.',
                  'Indiquez votre pays et vos moyens de paiement. Nous vérifierons la disponibilité, la devise et le tarif.',
                  'Indicaci il paese e i metodi di pagamento. Verificheremo disponibilità, valuta e costi.',
                )}
              </p>
              <a className='mb-link' href={contact}>
                {t('Request local pricing', 'Preis anfragen', 'Demander un tarif', 'Richiedi il prezzo')} ↗
              </a>
            </>
          )
          : (
            <>
              <div>
                <strong>{prefix}{plan.price}</strong> / {month}
              </div>
              <hr />
              <h3>
                {difference === 0
                  ? t('Same monthly cost', 'Gleiche Monatskosten', 'Même coût mensuel', 'Stesso costo mensile')
                  : prefix + Math.abs(difference).toLocaleString(locale) + ' ' + (difference > 0
                    ? t('less per month', 'weniger pro Monat', 'de moins par mois', 'in meno al mese')
                    : t('more per month', 'mehr pro Monat', 'de plus par mois', 'in più al mese'))}
              </h3>
              <p>
                {t('One location', 'Ein Standort', 'Un site', 'Una sede')} · {limits(plan)}. {t(
                  'Adjust the example to your own bill. Excludes payment processing and optional extra AI credits.',
                  'Passe das Beispiel an deine Rechnung an. Der Vergleich berücksichtigt nur Softwaregebühren, ohne Zahlungsabwicklung und zusätzliche KI-Guthaben.',
                  'Adaptez cet exemple à votre facture. Seul le logiciel est comparé, hors frais de paiement et crédits IA supplémentaires.',
                  'Adatta l’esempio alla tua fattura. Il confronto riguarda solo il software, escluse commissioni di pagamento e crediti IA aggiuntivi.',
                )}
              </p>
              <a className='mb-link' href='#switch'>
                {t(
                  'Compare the full cost',
                  'Gesamtkosten vergleichen',
                  'Comparer le coût total',
                  'Confronta i costi totali',
                )} ↓
              </a>
            </>
          )}
      </div>
    </section>
  )
}
