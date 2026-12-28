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
let channel = 'incident'
for (const id of ['incident', 'chat', 'wa'])
  el(id).onclick = () => {
    channel = id
    render()
  }
function render() {
  document.documentElement.lang = de ? 'de' : 'en'
  el('lang').textContent = de ? 'EN' : 'DE'
  el('lang').hidden = !!staff
  const ready = !!contact && !staff && !ticket
  gate.hidden = !!ticket || !!staff || ready
  el('choices').hidden = !ready
  el('direct').hidden = !ready || channel !== 'wa'
  el('assist').hidden = !ready || channel !== 'chat'
  form.hidden = !ready || channel !== 'incident'
  el('team').hidden = !staff
  el('status').hidden = !ticket || !!staff
  el('title').textContent = staff
    ? 'Interne Bearbeitung'
    : ticket
      ? t('Deine Meldung', 'Your request')
      : ready
        ? t('Wie können wir helfen?', 'How can we help?')
        : t('Dein Studio bestätigen', 'Confirm your gym')
  el('intro').textContent = staff
    ? 'Nur bestätigen, wenn du den Fall tatsächlich übernimmst oder das Problem behoben ist.'
    : ticket || ready
      ? ''
      : t(
          'Gib den Studionamen und eine bei Prometheus hinterlegte Firmenadresse ein. Auch die Adresse des Empfangs funktioniert.',
          'Enter your gym name and a business email registered with Prometheus. Your reception email works too.',
        )
  el('identity').textContent = contact?.studio || ''
  el('incident').textContent = t('Störung', 'Incident')
  el('chat').textContent = t('KI-Hilfe', 'AI help')
  el('change').textContent = t('Ändern', 'Change')
  for (const id of ['incident', 'chat', 'wa']) el(id).setAttribute('aria-pressed', String(channel === id))
  el('verify').textContent = t('Weiter zum Support', 'Continue to support')
  el('fallback').textContent = t('Probleme beim Zugang? Kontakt aufnehmen', 'Having trouble? Contact us')
  el('urgent').textContent = t('SOS IT · Störung melden', 'SOS IT · Report an incident')
  el('questionLabel').textContent = t('Prometheus KI · Deine Frage', 'Prometheus AI · Your question')
  el('question').placeholder = t('Wo sehe ich abgelehnte Zutritte?', 'Where can I see denied entries?')
  el('aiNote').textContent = t(
    'Nur allgemeine Fragen zu Enterprise. Die KI von Anthropic sieht keine Studiokonten. Keine Namen, Passwörter oder Mitgliederdaten eingeben.',
    'General Enterprise questions only. Anthropic AI has no account access. Omit names, passwords and member data.',
  )
  el('ask').textContent = t('KI fragen', 'Ask AI')
  el('use').textContent = t('Frage ins SOS-Formular übernehmen', 'Copy question to SOS form')
  el('teamLabel').textContent = t('Prometheus-Team', 'Prometheus team')
  el('callLabel').textContent = t('Prometheus-Team anrufen', 'Call the Prometheus team')
  el('voice').textContent = t(
    'Schick uns eine Nachricht oder erkläre dein Anliegen per Sprachnachricht.',
    'Send us a message or describe the issue in a voice note.',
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
  if (!contact || el('ask').disabled || el('assist').hidden) return
  const current = contact
  asked = question.value.trim()
  el('ask').disabled = question.disabled = true
  el('answer').textContent = t('Antwort wird vorbereitet …', 'Preparing your answer …')
  el('use').hidden = true
  try {
    const result = await api({
      ...current,
      op: 'help',
      id: crypto.randomUUID(),
      lang: de ? 'de' : 'en',
      question: asked,
    })
    if (current !== contact) return
    if (!result.answer) throw Error()
    el('answer').textContent = result.answer.replaceAll('**', '')
    el('use').hidden = false
  } catch (err) {
    if (current !== contact) return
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
  if (!contact) return
  channel = 'incident'
  render()
  const details = form.elements.details
  const next = [details.value.trim(), asked].filter(Boolean).join('\n')
  if (next.length <= details.maxLength && !details.value.includes(asked)) details.value = next
  el('use').hidden = true
  ;(contact ? form : gate).scrollIntoView()
  ;(contact ? form.elements.issue : gate.elements.studio).focus({ preventScroll: true })
}
function lock() {
  contact = null
  channel = 'incident'
  form.reset()
  question.value = asked = ''
  el('answer').textContent = ''
  el('use').hidden = true
  gate.elements.studio.readOnly = gate.elements.email.readOnly = false
  el('call').hidden = true
  el('call').removeAttribute('href')
  el('numberToCall').textContent = ''
  el('whatsapp').removeAttribute('href')
  el('error').textContent = ''
  render()
}
el('change').onclick = () => {
  lock()
  gate.elements.studio.focus()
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
    const voice = result.voice
    if (typeof voice === 'string' && /^\d{8,15}$/.test(voice) && voice !== result.phone) {
      el('call').href = 'tel:+' + voice
      el('numberToCall').textContent =
        '+' + voice.replace(/^(41)(\d{2})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4 $5')
      el('call').hidden = false
    }
    el('whatsapp').href = 'https://wa.me/' + result.phone
    render()
    el('incident').focus({ preventScroll: true })
    window.scrollTo(0, 0)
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
  el('send').disabled = el('change').disabled = el('verify').disabled = true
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
    el('send').disabled = el('change').disabled = el('verify').disabled = false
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
