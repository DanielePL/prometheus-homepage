// Run after npm run build. A working browser route can still hide an empty HTML response.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { languages } from '../src/components/enterprise/locale.js'
import { plans } from '../src/lib/gymPlans.js'

const origin = 'https://prometheus.coach'
const read = (path) => readFileSync('dist' + path, 'utf8')
const sitemap = read('/sitemap.xml')
for (const { path, locale } of Object.values(languages)) {
  const page = read(path + 'index.html').replaceAll('<!-- -->', '')
  assert(page.includes('<html lang="' + locale + '"'), path)
  assert(page.includes('rel="canonical" href="' + origin + path + '"'), path)
  assert(sitemap.includes('<loc>' + origin + path + '</loc>'), path)
  for (const other of Object.values(languages)) {
    assert(page.includes('hreflang="' + other.locale + '" href="' + origin + other.path + '"'), path)
  }
  assert.equal(page.match(/<h1[ >]/g)?.length, 1)
  assert.equal(page.match(/class="layer"/g)?.length, 4)
  assert.equal(page.match(/class="pf-identity"/g)?.length, 7)
  const portraits = [...page.matchAll(/class="pf-identity"><img [^>]*src="(\/images\/team\/[^"]+)"/g)]
  assert.equal(new Set(portraits.map(match => match[1])).size, 7, path)
  for (const [, file] of portraits) assert(readFileSync('dist' + file).length > 0, file)
  assert(page.includes('Severin Blindenbacher') && page.includes('Matt Lisowski'))
  const contacts = [...page.matchAll(/href="mailto:management@prometheus\.coach\?subject=([^"]+)"/g)]
    .map(match => decodeURIComponent(match[1]))
    .filter(subject => subject.startsWith('Prometheus · '))
  assert.equal(new Set(contacts).size, 7, path)
  for (const [name, area] of [['Christian Billinger', /Switzerland|Schweiz|Suisse|Svizzera/], ['Matt Lisowski', /DACH/], ['Severin Blindenbacher', /Prometheus Teams/]]) {
    assert(contacts.some(subject => subject.includes(name) && area.test(subject)), path)
  }
  assert(!page.includes('Matt Lisowsky'))
  const sections = ['pricing', 'support', 'rollen', 'kalender', 'zutritt', 'abschluss', 'team', 'switch']
  let position = 0
  for (const section of sections) {
    const next = page.indexOf('id="' + section + '"')
    assert(next > position, path + section)
    position = next
  }
  for (const plan of plans) assert(page.includes('CHF ' + plan.price), path + plan.name)
  assert(!page.includes('undefined'), path)
}
for (const [from, to] of [['enterprise', '/'], ['schweiz', '/de/']]) {
  const page = read('/' + from + '/index.html')
  assert(page.includes('rel="canonical" href="' + origin + to + '"'))
  assert(page.includes('id="stack"'))
}
assert(!read('/mindbody-alternative/index.html').includes('Studio Light'))
console.log('Enterprise HTML, language links, sitemap, pricing, team, aliases and Mindbody OK')
