import { useEffect, useRef, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

/* Landing page for links in Supabase auth mails (sign-up confirmation and
 * password reset) sent by the Android app.
 *
 * Until 2026-12-14 this page only handed the session to the app via
 * prometheus://auth/callback. On a PC there is no app, so a reset link opened
 * there led nowhere, and an expired link showed "invalid" without saying why.
 *
 * Now:
 * - password reset: the new password can be set right here, on any device.
 *   On Android the app is still tried first, the form is the fallback.
 * - sign-up confirmation: Android opens the app as before, other devices see
 *   that the account is confirmed and are told to log in in the app.
 * - errors Supabase puts in the URL (expired / already used link) are shown
 *   with their real reason.
 */

const DEEP_LINK_BASE = 'prometheus://auth/callback'
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=prometheus.coach&pcampaignid=web_share'
const MIN_PASSWORD = 8

const TEXT = {
  en: {
    opening: 'Opening Prometheus app...',
    resetTitle: 'Set a new password',
    resetIntro: 'Choose a new password for your Prometheus account.',
    newPassword: 'New password',
    confirmPassword: 'Repeat new password',
    show: 'Show',
    hide: 'Hide',
    tooShort: `At least ${MIN_PASSWORD} characters.`,
    mismatch: 'The two passwords do not match.',
    save: 'Save password',
    saving: 'Saving...',
    savedTitle: 'Password changed',
    savedText: 'Log in to the Prometheus app with your new password.',
    openApp: 'Open Prometheus app',
    orInApp: 'Or set it in the app',
    verifiedTitle: 'Account confirmed',
    verifiedText: 'Your email is confirmed. Open the Prometheus app on your phone and log in.',
    getApp: "Don't have the app? Download on Google Play",
    expiredTitle: 'Link expired',
    expiredText: 'This link has expired or was already used. Request a new one in the app: Login → Forgot password.',
    invalidTitle: 'Invalid link',
    invalidText: 'This link is incomplete or invalid. Request a new one in the app: Login → Forgot password.',
    sessionError: 'This link is no longer valid. Request a new one in the app.',
    genericError: 'Could not save the password. Please try again.',
  },
  de: {
    opening: 'Prometheus-App wird geöffnet …',
    resetTitle: 'Neues Passwort setzen',
    resetIntro: 'Wähle ein neues Passwort für dein Prometheus-Konto.',
    newPassword: 'Neues Passwort',
    confirmPassword: 'Neues Passwort wiederholen',
    show: 'Zeigen',
    hide: 'Verbergen',
    tooShort: `Mindestens ${MIN_PASSWORD} Zeichen.`,
    mismatch: 'Die beiden Passwörter stimmen nicht überein.',
    save: 'Passwort speichern',
    saving: 'Wird gespeichert …',
    savedTitle: 'Passwort geändert',
    savedText: 'Melde dich in der Prometheus-App mit deinem neuen Passwort an.',
    openApp: 'Prometheus-App öffnen',
    orInApp: 'Oder in der App setzen',
    verifiedTitle: 'Konto bestätigt',
    verifiedText: 'Deine E-Mail ist bestätigt. Öffne die Prometheus-App auf deinem Handy und melde dich an.',
    getApp: 'Noch keine App? Bei Google Play laden',
    expiredTitle: 'Link abgelaufen',
    expiredText: 'Dieser Link ist abgelaufen oder wurde schon benutzt. Fordere in der App einen neuen an: Login → Passwort vergessen.',
    invalidTitle: 'Ungültiger Link',
    invalidText: 'Dieser Link ist unvollständig oder ungültig. Fordere in der App einen neuen an: Login → Passwort vergessen.',
    sessionError: 'Dieser Link ist nicht mehr gültig. Fordere in der App einen neuen an.',
    genericError: 'Das Passwort konnte nicht gespeichert werden. Bitte versuche es noch einmal.',
  },
}

function pickLang() {
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language || 'en']
  return langs.some((l) => l?.toLowerCase().startsWith('de')) ? 'de' : 'en'
}

/* Supabase puts tokens in the fragment (implicit flow) and errors either in
 * the fragment or in the query string. Read both. */
function readParams() {
  const out = {}
  const add = (str) => new URLSearchParams(str).forEach((v, k) => { if (!(k in out)) out[k] = v })
  add(window.location.hash.replace(/^#/, ''))
  add(window.location.search.replace(/^\?/, ''))
  return out
}

const isAndroid = () => /android/i.test(navigator.userAgent)

function translateServerError(message, t, lang) {
  const m = (message || '').toLowerCase()
  if (m.includes('different from the old') || m.includes('same_password') || m.includes('should be different')) {
    return lang === 'de' ? 'Das neue Passwort muss sich vom alten unterscheiden.' : 'The new password must be different from the old one.'
  }
  if (m.includes('weak') || m.includes('at least') || m.includes('characters')) {
    return lang === 'de' ? 'Das Passwort ist zu schwach. Nimm ein längeres.' : 'This password is too weak. Use a longer one.'
  }
  if (m.includes('jwt') || m.includes('expired') || m.includes('session') || m.includes('invalid')) {
    return t.sessionError
  }
  return t.genericError
}

export default function AuthCallback() {
  const [lang, setLang] = useState('en')
  const t = TEXT[lang]

  // Everything that needs `window` happens after mount: the dev server (and
  // any future prerender) renders this component in Node.
  const [params, setParams] = useState({})
  const [fragment, setFragment] = useState('')
  const [android, setAndroid] = useState(false)
  const [view, setView] = useState('loading')
  // The URL is read once and cached: React's dev mode runs effects twice, and
  // the second run would otherwise see the already stripped URL.
  const parsed = useRef(null)

  useEffect(() => {
    if (!parsed.current) parsed.current = { p: readParams(), frag: window.location.hash }
    const { p, frag } = parsed.current
    const onAndroid = isAndroid()
    setLang(pickLang())
    setParams(p)
    setFragment(frag)
    setAndroid(onAndroid)
    // Strip the URL so tokens don't stay in the address bar, history or a screenshot.
    if (window.location.hash || window.location.search) {
      window.history.replaceState(null, '', window.location.pathname)
    }

    const hasTokens = Boolean(p.access_token && p.refresh_token)
    const recovery = p.type === 'recovery'
    const errorCode = p.error_code || p.error
    const expired = errorCode === 'otp_expired' || /expired/i.test(p.error_description || '')

    if (errorCode) { setView(expired ? 'expired' : 'invalid'); return }
    if (!hasTokens) { setView('invalid'); return }
    if (!onAndroid) { setView(recovery ? 'form' : 'verified'); return }

    // Android: try the app first, as before. If we are still here, the app is
    // not installed or did not take the link: show the web fallback.
    setView('redirecting')
    window.location.href = `${DEEP_LINK_BASE}${frag}`
    const timer = setTimeout(() => setView(recovery ? 'form' : 'verified'), 2500)
    return () => clearTimeout(timer)
  }, [])

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const tooShort = password.length > 0 && password.length < MIN_PASSWORD
  const mismatch = confirm.length > 0 && confirm !== password
  const canSave = password.length >= MIN_PASSWORD && confirm === password && !busy

  async function savePassword(e) {
    e.preventDefault()
    if (!canSave) return
    setBusy(true)
    setError(null)
    // Own client: no session in localStorage, nothing refreshed in the
    // background, and it must not read the URL itself.
    const supabase = createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_ANON_KEY,
      { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } },
    )
    try {
      const { error: sessionError } = await supabase.auth.setSession({
        access_token: params.access_token,
        refresh_token: params.refresh_token,
      })
      if (sessionError) throw sessionError
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) throw updateError
      await supabase.auth.signOut({ scope: 'local' }).catch(() => {})
      setPassword('')
      setConfirm('')
      setView('saved')
    } catch (err) {
      setError(translateServerError(err?.message, t, lang))
    } finally {
      setBusy(false)
    }
  }

  const inputClass =
    'w-full px-4 py-3 bg-[#1C1C1C] border border-white/10 rounded-lg text-white text-base placeholder-[#666] focus:outline-none focus:border-[#E67E22]/60'

  return (
    <div className="min-h-screen bg-[#141414] text-white flex flex-col items-center justify-center px-6 py-12 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-[#E67E22]/[0.06] rounded-full blur-[200px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#E67E22]/[0.04] rounded-full blur-[180px]" />

      <div className="relative z-10 text-center w-full max-w-md">
        <img src="/images/logo-white.png" alt="Prometheus" className="h-12 mx-auto mb-10" />

        {view === 'redirecting' && (
          <>
            <div className="w-12 h-12 border-2 border-[#E67E22]/20 border-t-[#E67E22] rounded-full animate-spin mx-auto mb-8" />
            <p className="text-[#999] text-sm">{t.opening}</p>
          </>
        )}

        {view === 'form' && (
          <>
            <h1 className="font-['Arimo'] text-2xl font-bold uppercase mb-3">{t.resetTitle}</h1>
            <p className="text-[#999] text-sm mb-8">{t.resetIntro}</p>
            <form onSubmit={savePassword} className="text-left space-y-4" noValidate>
              <div>
                <label htmlFor="new-password" className="block text-sm text-[#ccc] mb-1.5">{t.newPassword}</label>
                <div className="relative">
                  <input
                    id="new-password"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${inputClass} pr-20`}
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#999] hover:text-[#E67E22]"
                  >
                    {showPw ? t.hide : t.show}
                  </button>
                </div>
                <p className={`text-xs mt-1.5 ${tooShort ? 'text-red-400' : 'text-[#777]'}`}>{t.tooShort}</p>
              </div>
              <div>
                <label htmlFor="confirm-password" className="block text-sm text-[#ccc] mb-1.5">{t.confirmPassword}</label>
                <input
                  id="confirm-password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className={inputClass}
                />
                {mismatch && <p className="text-xs mt-1.5 text-red-400">{t.mismatch}</p>}
              </div>
              {error && (
                <p role="alert" className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={!canSave}
                className="w-full px-8 py-3.5 bg-[#E67E22] text-white font-bold rounded-lg text-sm transition-all duration-300 enabled:hover:-translate-y-0.5 enabled:hover:shadow-[0px_2px_18px_0px_#E67E22] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {busy ? t.saving : t.save}
              </button>
            </form>
            {android && (
              <a href={`${DEEP_LINK_BASE}${fragment}`} className="inline-block mt-6 text-sm text-[#999] hover:text-[#E67E22] transition-colors">
                {t.orInApp}
              </a>
            )}
          </>
        )}

        {view === 'saved' && (
          <>
            <SuccessIcon />
            <h1 className="font-['Arimo'] text-2xl font-bold uppercase mb-3">{t.savedTitle}</h1>
            <p className="text-[#999] text-sm">{t.savedText}</p>
          </>
        )}

        {view === 'verified' && (
          <>
            <SuccessIcon />
            <h1 className="font-['Arimo'] text-2xl font-bold uppercase mb-3">{t.verifiedTitle}</h1>
            <p className="text-[#999] text-sm mb-8">{t.verifiedText}</p>
            {android && (
              <a
                href={`${DEEP_LINK_BASE}${fragment}`}
                className="inline-block px-8 py-3.5 bg-[#E67E22] text-white font-bold rounded-lg text-sm mb-4"
              >
                {t.openApp}
              </a>
            )}
            <br />
            <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className="text-sm text-[#999] hover:text-[#E67E22] transition-colors">
              {t.getApp}
            </a>
          </>
        )}

        {(view === 'expired' || view === 'invalid') && (
          <>
            <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-8">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            </div>
            <h1 className="font-['Arimo'] text-2xl font-bold uppercase mb-3">
              {view === 'expired' ? t.expiredTitle : t.invalidTitle}
            </h1>
            <p className="text-[#999] text-sm mb-8">{view === 'expired' ? t.expiredText : t.invalidText}</p>
            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[#999] hover:text-[#E67E22] transition-colors"
            >
              {t.getApp}
            </a>
          </>
        )}
      </div>
    </div>
  )
}

function SuccessIcon() {
  return (
    <div className="w-16 h-16 bg-[#E67E22]/10 border border-[#E67E22]/20 rounded-2xl flex items-center justify-center mx-auto mb-8">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#E67E22" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    </div>
  )
}
