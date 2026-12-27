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
function render() {
  document.documentElement.lang = de ? 'de' : 'en'
  el('lang').textContent = de ? 'EN' : 'DE'
  el('lang').hidden = !!staff
  el('direct').hidden = !!staff
  el('team').hidden = !staff
  el('status').hidden = !ticket || !!staff
  form.hidden = !!ticket || !!staff
  el('title').textContent = staff
    ? 'SOS IT · Interne Bearbeitung'
    : ticket
      ? t('Deine Meldung', 'Your request')
      : t('Steht dein Betrieb still?', 'Is your gym unable to operate?')
  el('intro').textContent = staff
    ? 'Nur bestätigen, wenn du den Fall tatsächlich übernimmst oder das Problem behoben ist.'
    : ticket
      ? ''
      : t(
          'Bei einer dringenden Störung alarmierst du hier direkt unser Team. Du brauchst kein Login.',
          'For urgent disruptions, alert our team directly. No login required.',
        )
  el('voice').textContent = t(
    'Du kannst uns auch eine Sprachnachricht per WhatsApp schicken. Diese Nummer ist nur für WhatsApp.',
    'Prefer a voice message? This number is for WhatsApp only.',
  )
  el('privacy').textContent = t('Datenschutz', 'Privacy')
  el('l1').textContent = t('Studio oder Firma', 'Gym or company')
  el('l2').textContent = t('E-Mail für unsere Antwort', 'Email for our reply')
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
      : t('Versand nicht bestätigt. Bitte WhatsApp nutzen.', 'Alert unconfirmed. Please use WhatsApp.')
    if (s.closed_at) return
  } catch {
    el('error').textContent = t(
      'Status nicht abrufbar. Bitte nutze WhatsApp.',
      'Status unavailable. Please use WhatsApp.',
    )
  }
  clearTimeout(timer)
  timer = setTimeout(refresh, 20000)
}
form.onsubmit = async (e) => {
  e.preventDefault()
  el('error').textContent = ''
  el('send').disabled = true
  try {
    const fields = Object.fromEntries(new FormData(form))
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
    render()
  } catch {
    el('error').textContent = t(
      'Alarm nicht bestätigt. Bitte sende uns jetzt eine WhatsApp-Nachricht.',
      'Alert not confirmed. Please message us on WhatsApp now.',
    )
  } finally {
    el('send').disabled = false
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
