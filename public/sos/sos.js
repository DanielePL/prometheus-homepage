const el = (id) => document.getElementById(id)
const params = new URLSearchParams(location.hash.slice(1))
const staff = params.get('team')
let ticket = params.get('case'),
  de = staff || navigator.language.startsWith('de'),
  timer,
  lastBody,
  requestId
const t = (a, b) => (de ? a : b)
const form = el('request')
const endpoint = 'https://api.prometheus.coach/functions/v1/sos-it'
async function api(data) {
  const r = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(16000),
  })
  if (!r.ok) throw Error(String(r.status))
  return r.json()
}
const gate = el('gate')
let contact = null
function render() {
  document.documentElement.lang = de ? 'de' : 'en'
  el('lang').textContent = de ? 'EN' : 'DE'
  el('lang').hidden = !!staff
  gate.hidden = !!ticket || !!staff
  el('direct').hidden = gate.hidden || !contact
  el('team').hidden = !staff
  el('status').hidden = !ticket || !!staff
  form.hidden = gate.hidden || !contact
  el('title').textContent = staff
    ? 'SOS IT · Interne Bearbeitung'
    : ticket
      ? t('Deine Meldung', 'Your request')
      : t('Wie können wir helfen?', 'How can we help?')
  el('intro').textContent = staff
    ? 'Nur bestätigen, wenn du den Fall tatsächlich übernimmst oder das Problem behoben ist.'
    : ticket
      ? ''
      : t(
          'Bei einer Betriebsstörung erreichst du unser Team direkt, auch ohne Login.',
          'For urgent disruptions, alert our team directly. No login required.',
        )
  el('assist').hidden = el('skip').hidden = gate.hidden
  el('skip').textContent = t('Dringend? Direkt zu SOS IT ↓', 'Urgent? Go straight to SOS IT ↓')
  el('gateTitle').textContent = t('SOS IT und WhatsApp', 'SOS IT and WhatsApp')
  el('gateNote').textContent = t(
    'Gib den Studionamen und eine dir bekannte Firmenadresse ein, die bei Prometheus hinterlegt ist. Auch die Adresse des Empfangs ist möglich. Wir antworten an diese Adresse.',
    'Enter your gym name and a business email registered with Prometheus. A reception address works too. We will reply to that address.',
  )
  el('verify').textContent = contact ? t('Angaben ändern', 'Change details') : t('Weiter', 'Continue')
  el('fallback').textContent = t('Zugang klappt nicht? Kontakt aufnehmen', 'Having trouble? Contact us')
  el('urgent').textContent = t('SOS IT · Störung melden', 'SOS IT · Report an incident')
  el('questionLabel').textContent = t('Prometheus KI · Deine Frage', 'Prometheus AI · Your question')
  el('question').placeholder = t('Wo sehe ich abgelehnte Zutritte?', 'Where can I see denied entries?')
  el('aiNote').textContent = t(
    'Nur allgemeine Fragen zu Enterprise. Die KI von Anthropic sieht keine Studiokonten. Keine Namen, Passwörter oder Mitgliederdaten eingeben.',
    'General Enterprise questions only. Anthropic AI has no account access. Omit names, passwords and member data.',
  )
  el('ask').textContent = t('KI fragen', 'Ask AI')
  el('use').textContent = t('Frage ins SOS-Formular übernehmen', 'Copy question to SOS form')
  el('voice').textContent = t(
    'Du kannst uns auch eine Sprachnachricht per WhatsApp schicken. Diese Nummer ist nur für WhatsApp.',
    'Prefer a voice message? This number is for WhatsApp only.',
  )
  el('privacy').textContent = t('Datenschutz', 'Privacy')
  el('l1').textContent = t('Dein Studio', 'Your gym')
  el('l2').textContent = t('Geschäftliche E-Mail-Adresse', 'Business email address')
  el('l3').textContent = t('Was ist betroffen?', 'What is affected?')
  const labels = de
    ? [
        'Bitte auswählen',
        'Zutritt',
        'Login',
        'Zahlungen oder Kasse',
        'System nicht erreichbar',
        'Anderes dringendes Problem',
      ]
    : [
        'Choose an issue',
        'Door access',
        'Login',
        'Payments or till',
        'System unavailable',
        'Other urgent issue',
      ]
  Array.from(form.elements.issue.options).forEach((o, i) => {
    if (!o.hasAttribute('value')) o.value = o.textContent
    o.textContent = labels[i]
  })
  el('l4').textContent = t('Was passiert und seit wann?', 'What happened and when did it start?')
  el('hint').textContent = t(
    'Wir senden deine Angaben per E-Mail an unser Team. Bitte keine Passwörter, Zahlungsdaten oder Mitgliederdaten angeben.',
    'Your report goes to our team by email. Leave out passwords, payment details and member data.',
  )
  el('send').textContent = t('Team alarmieren', 'Alert the team')
  el('fresh').textContent = t('Neue Störung melden', 'Report another issue')
  el('save').textContent = t(
    'Speichere diesen privaten Link. Der Status aktualisiert sich automatisch.',
    'Save this private link. The status updates automatically.',
  )
  if (ticket && !staff) {
    el('number').textContent = 'SOS · ' + ticket.slice(0, 12)
    clearTimeout(timer)
    refresh()
  }
}
async function refresh() {
  try {
    const s = await api({ op: 'status', id: ticket })
    const list = []
    for (const [stamp, label] of [
      [s.sent_at, t('Alarm vom Maildienst angenommen', 'Alert accepted by email service')],
      [s.claimed_at, t('Team hat den Fall übernommen', 'Team is handling your case')],
      [s.closed_at, t('Als behoben markiert', 'Marked as resolved')],
    ]) {
      if (stamp) {
        const li = document.createElement('li')
        li.textContent = label + ' · ' + new Date(stamp).toLocaleString(de ? 'de-CH' : 'en-GB')
        list.push(li)
      }
    }
    el('timeline').replaceChildren(...list)
    el('error').textContent = list.length
      ? ''
      : t('Versand nicht bestätigt. Bitte öffne SOS IT erneut.', 'Alert unconfirmed. Please reopen SOS IT.')
    if (s.closed_at) return
  } catch {
    el('error').textContent = t(
      'Status nicht abrufbar. Bitte öffne SOS IT erneut.',
      'Status unavailable. Please reopen SOS IT.',
    )
  }
  clearTimeout(timer)
  timer = setTimeout(refresh, 20000)
}
const question = el('question')
let asked = ''
question.oninput = () => {
  el('use').hidden = true
  el('answer').textContent = ''
}
el('questionForm').onsubmit = async (e) => {
  e.preventDefault()
  if (el('ask').disabled) return
  asked = question.value.trim()
  el('ask').disabled = question.disabled = true
  el('answer').textContent = t('Antwort wird vorbereitet …', 'Preparing your answer …')
  el('use').hidden = true
  try {
    const result = await api({ op: 'help', id: crypto.randomUUID(), lang: de ? 'de' : 'en', question: asked })
    if (!result.answer) throw Error()
    el('answer').textContent = result.answer.replaceAll('**', '')
    el('use').hidden = false
  } catch (err) {
    el('answer').textContent =
      err.message === '400'
        ? t(
            'Bitte stelle eine allgemeine Frage ohne persönliche Angaben.',
            'Ask a general question without personal details.',
          )
        : t(
            'KI gerade nicht verfügbar. WhatsApp und SOS IT bleiben erreichbar.',
            'AI unavailable. You can still use WhatsApp and SOS IT.',
          )
  } finally {
    el('ask').disabled = question.disabled = false
  }
}
el('use').onclick = () => {
  const details = form.elements.details
  const next = [details.value.trim(), asked].filter(Boolean).join('\n')
  if (next.length <= details.maxLength && !details.value.includes(asked)) details.value = next
  el('use').hidden = true
  ;(contact ? form : gate).scrollIntoView()
  ;(contact ? form.elements.issue : gate.elements.studio).focus({ preventScroll: true })
}
function lock() {
  contact = null
  gate.elements.studio.readOnly = gate.elements.email.readOnly = false
  el('whatsapp').removeAttribute('href')
  el('error').textContent = ''
  render()
}
gate.onsubmit = async (e) => {
  e.preventDefault()
  if (contact) {
    lock()
    gate.elements.studio.focus()
    return
  }
  if (el('verify').disabled) return
  el('verify').disabled = true
  el('denied').textContent = ''
  const data = { studio: gate.elements.studio.value.trim(), email: gate.elements.email.value.trim() }
  gate.elements.studio.readOnly = gate.elements.email.readOnly = true
  try {
    const result = await api({ ...data, op: 'verify', id: crypto.randomUUID() })
    if (!/^\d{8,15}$/.test(result.phone)) throw Error()
    contact = data
    el('whatsapp').href = 'https://wa.me/' + result.phone
    render()
    el('direct').scrollIntoView()
  } catch {
    lock()
    el('denied').textContent = t(
      'Zugang nicht bestätigt. Bitte prüfe beide Angaben oder kontaktiere uns.',
      'Access not confirmed. Check both details or contact us.',
    )
  } finally {
    el('verify').disabled = false
  }
}
if (location.hash === '#enterprise' && window.opener) {
  const origin = 'https://enterprise.prometheus.coach'
  const receive = (e) => {
    if (e.origin !== origin || e.source !== window.opener || e.data?.type !== 'sos-contact') return
    window.removeEventListener('message', receive)
    if (gate.elements.studio.value || gate.elements.email.value) return
    gate.elements.studio.value = e.data.studio || ''
    gate.elements.email.value = e.data.email || ''
    if (gate.checkValidity()) gate.requestSubmit()
  }
  window.addEventListener('message', receive)
  window.opener.postMessage('sos-ready', origin)
}
form.onsubmit = async (e) => {
  e.preventDefault()
  if (!contact || el('send').disabled) return
  el('error').textContent = ''
  el('send').disabled = el('verify').disabled = true
  try {
    const fields = { ...contact, ...Object.fromEntries(new FormData(form)) }
    const body = JSON.stringify(fields)
    if (body !== lastBody) {
      requestId = crypto.randomUUID()
      lastBody = body
    }
    const state = await api({ ...fields, op: 'open', id: requestId })
    if (!state.sent_at && !state.claimed_at) throw Error()
    ticket = requestId
    history.replaceState(null, '', '#case=' + ticket)
    form.reset()
    gate.reset()
    lock()
    el('status').scrollIntoView()
  } catch {
    el('error').textContent = t(
      'Alarm nicht bestätigt. Bitte sende uns jetzt eine WhatsApp-Nachricht.',
      'Alert not confirmed. Please message us on WhatsApp now.',
    )
  } finally {
    el('send').disabled = el('verify').disabled = false
  }
}
for (const op of ['claim', 'close'])
  el(op).onclick = async () => {
    if (!staff || !confirm(el(op).textContent + '?')) return
    try {
      await api({ op, id: staff })
      el('confirmed').textContent = op === 'claim' ? 'Übernahme bestätigt.' : 'Fall abgeschlossen.'
      el(op).disabled = true
      el('error').textContent = ''
    } catch {
      el('error').textContent =
        'Keine Änderung bestätigt. Prüfe den Link und den bisherigen Bearbeitungsstand.'
    }
  }
el('lang').onclick = () => {
  de = !de
  render()
}
render()
el('send').disabled = false
