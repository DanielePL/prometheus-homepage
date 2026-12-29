import { translate } from '../enterprise/locale'
import { useEffect, useState } from 'react'
import { GA4_ID, META_PIXEL_ID, readConsent, saveConsent } from '../../lib/tracking'

/* The cookie banner. Shown only when GA4 or the Meta Pixel is configured
 * (lib/tracking.js) and the visitor has not chosen yet; reopened from the
 * footer link "Cookie settings".
 *
 * Mounted as its own React root from main.jsx, outside the prerendered page:
 * it depends on localStorage, which does not exist at build time, and a
 * banner baked into the HTML would flash for visitors who already chose.
 *
 * "Reject" is as prominent as "Accept" on purpose — EU regulators treat a
 * hidden or weaker reject as invalid consent.
 */
export default function CookieBanner() {
  const t = translate(location.pathname.match(/^\/(de|fr|it)(?:\/|$)/)?.[1] || 'en')
  const [open, setOpen] = useState(false)
  const [details, setDetails] = useState(false)
  const [analytics, setAnalytics] = useState(false)
  const [marketing, setMarketing] = useState(false)

  useEffect(() => {
    const c = readConsent()
    /* A presentation on a beamer must not carry the banner over its slides.
       Tracking stays off here as well, because no choice was made. */
    if (!c) {
      if (!window.location.pathname.startsWith('/praesentation')) setOpen(true)
    } else {
      setAnalytics(!!c.analytics)
      setMarketing(!!c.marketing)
    }
    const reopen = () => {
      setDetails(true)
      setOpen(true)
    }
    window.addEventListener('prometheus:open-consent', reopen)
    return () => window.removeEventListener('prometheus:open-consent', reopen)
  }, [])

  if (!open) return null

  const choose = (c) => {
    saveConsent(c)
    setOpen(false)
  }

  return (
    <div
      role='dialog'
      aria-label={t('Cookie settings', 'Cookie-Einstellungen', 'Paramètres des cookies', 'Impostazioni cookie')}
      className='fixed inset-x-3 bottom-3 sm:inset-x-auto sm:right-5 sm:bottom-5 z-[100] sm:max-w-md rounded-2xl border border-line bg-paper text-ink shadow-2xl p-5 font-body'
    >
      <p className='font-semibold'>
        {t(
          'Cookies, only if you agree',
          'Cookies nur mit deiner Zustimmung',
          'Cookies avec votre accord',
          'Cookie solo con il tuo consenso',
        )}
      </p>
      <p className='mt-2 text-sm text-muted leading-relaxed'>
        {GA4_ID &&
          t(
            'Google Analytics tells us which pages help. ',
            'Google Analytics zeigt uns, welche Seiten helfen. ',
            'Google Analytics nous indique les pages utiles. ',
            'Google Analytics ci indica quali pagine sono utili. ',
          )}
        {META_PIXEL_ID &&
          t(
            'Meta Pixel lets us show our ads to previous visitors. ',
            'Mit dem Meta-Pixel zeigen wir früheren Besuchern Werbung. ',
            'Le pixel Meta permet de montrer nos publicités aux visiteurs précédents. ',
            'Il pixel di Meta ci permette di mostrare annunci a chi ha già visitato il sito. ',
          )}
        {t(
          'Only with your consent will cookies be set and data sent to ',
          'Nur mit deiner Zustimmung werden Cookies gesetzt und Daten übermittelt an ',
          'Avec votre accord uniquement, des cookies seront déposés et des données envoyées à ',
          'Solo con il tuo consenso verranno impostati cookie e inviati dati a ',
        )}
        {[GA4_ID && 'Google', META_PIXEL_ID && 'Meta'].filter(Boolean).join(' / ')}. {t(
          'Our own visit counter uses no cookies and runs either way.',
          'Unser eigener Besucherzähler läuft unabhängig davon ohne Cookies.',
          'Notre compteur de visites fonctionne dans tous les cas sans cookies.',
          'Il nostro contatore di visite funziona comunque senza cookie.',
        )}{' '}
        <a href='/privacy/' className='underline underline-offset-2'>
          {t('Privacy policy', 'Datenschutz', 'Politique de confidentialité', 'Informativa sulla privacy')}
        </a>
      </p>

      {details && (
        <div className='mt-4 space-y-2 text-sm'>
          {GA4_ID && (
            <label className='flex items-center justify-between gap-3 rounded-lg bg-tint px-3 py-2'>
              <span>
                {t(
                  'Statistics (Google Analytics)',
                  'Statistik (Google Analytics)',
                  'Statistiques (Google Analytics)',
                  'Statistiche (Google Analytics)',
                )}
              </span>
              <input
                type='checkbox'
                checked={analytics}
                onChange={(e) => setAnalytics(e.target.checked)}
                className='h-4 w-4 accent-[#E67E22]'
              />
            </label>
          )}
          {META_PIXEL_ID && (
            <label className='flex items-center justify-between gap-3 rounded-lg bg-tint px-3 py-2'>
              <span>Marketing (Meta Pixel)</span>
              <input
                type='checkbox'
                checked={marketing}
                onChange={(e) => setMarketing(e.target.checked)}
                className='h-4 w-4 accent-[#E67E22]'
              />
            </label>
          )}
        </div>
      )}

      <div className='mt-4 grid grid-cols-2 gap-2'>
        <button
          type='button'
          onClick={() => choose({ analytics: false, marketing: false })}
          className='btn btn-secondary h-11 text-sm'
        >
          {t('Reject', 'Ablehnen', 'Refuser', 'Rifiuta')}
        </button>
        <button
          type='button'
          onClick={() => choose({ analytics: true, marketing: true })}
          className='btn btn-primary h-11 text-sm'
        >
          {t('Accept all', 'Alle akzeptieren', 'Tout accepter', 'Accetta tutti')}
        </button>
      </div>
      {details
        ? (
          <button
            type='button'
            onClick={() => choose({ analytics, marketing })}
            className='mt-2 w-full text-sm font-medium underline underline-offset-2'
          >
            {t('Save my choice', 'Auswahl speichern', 'Enregistrer mon choix', 'Salva la scelta')}
          </button>
        )
        : (
          <button
            type='button'
            onClick={() => setDetails(true)}
            className='mt-2 w-full text-sm text-muted underline underline-offset-2'
          >
            {t('Choose', 'Auswählen', 'Personnaliser', 'Personalizza')}
          </button>
        )}
    </div>
  )
}
