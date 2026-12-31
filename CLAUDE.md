@WORKFLOW.md


## ⛔ HARTES GESETZ: Sjoerd Joosten wird NIE kontaktiert

**Niemals eine Mail oder sonstige Nachricht an Sjoerd Joosten (joostensjoerd@hotmail.com).**
Kein automatisierter Versand, kein extra erstellter Entwurf, kein Nachsenden eines Rückläufers,
keine Weiterleitung, kein CC/BCC, kein WhatsApp, keine Einladung. Sjoerd darf von uns nicht
kontaktiert werden. Owner-Entscheid 2026-09-21, gilt in jedem Repo und jeder Session.

- Gilt auch, wenn eine Aufgabe ihn nur **implizit** einschliesst („alle Rückläufer nachsenden",
  Kundenliste, Newsletter, Sammelmail, alte Threads beantworten): ihn aus jeder Empfängerliste
  entfernen und dem Owner sagen, dass er entfernt wurde.
- Seine bestehenden Mails lesen ist erlaubt, antworten nie.

# Prometheus Homepage — CLAUDE.md (Stand 2026-09-16)

Die Marketing-Website auf `prometheus.coach`. **Nicht** die Produkt-App (die
liegt auf `app.prometheus.coach`, das Enterprise-Cockpit auf
`enterprise.prometheus.coach`). Dieses Repo verkauft das Produkt, es ist kein
Teil davon.

**Chat-/Antwortsprache: Deutsch.** Der **Website-Text ist Englisch** (seit
2026-08-18), die Rechtsseiten sind Deutsch. Code-Kommentare sind Englisch.

---

## Was die Seite heute ist

**Seit 2026-10-04 ist die Startseite das Gym-Produkt (Enterprise).** Danieles
Grund: Der erste Gym-Kunde läuft darauf, die nächsten Gym-Besitzer kommen per
Empfehlung und googeln die Marke. Sie landen auf `/` und müssen das Gym-Produkt
sehen, nicht ein Coaching-Tool. **Zielgruppe:** Privat-Gyms, kleine PT-Studios,
CrossFit-Boxen (ein Standort ist der Normalfall) und Ketten. **Kein Pilot mehr**
(Daniele, 2026-10-04: „wir haben ein Pilot-Gym, brauchen kein zweites, die
Enterprise ist real getestet"). Das Wort „pilot" steht nirgends auf der Seite.
Preis und Leistung im `<h1>` wie bei Coach: ab €149, alle Features in jedem
Plan, Preise aus `Prometheus-Enterprise/src/config/plans.ts` (Starter 149 /
250 Mitglieder, Studio 249 / 1000, Pro 399 pro Standort, EUR in DE/AT, CHF in
CH). Primärer CTA: Registrierung `enterprise.prometheus.coach/auth/register`
(`SIGNUP_GYM`), 30 Tage ohne Karte. Nav, Login und Signup-Knopf der Startseite
zeigen auf die Gym-App, nicht die Coach-App (`HomeNav links/login/signup`).
Nie „no add-ons" schreiben (AI-Credits sind ein bezahltes Add-on). Die
Coach-Seite ist **unverändert nach `/coach/` gezogen** (Titel, H1, FAQ,
strukturierte Daten bleiben). `/enterprise` soll per 301 auf `/` leiten (Regel
im Render-Dashboard, siehe Soft-404). Studio Light steht auf der Startseite nur
als „a coach with a room".


Seit dem 18.08.2026 verkauft die Startseite das **Coach-Produkt an Personal
Trainer und Online-Coaches, in Englisch.** Vorher war sie eine deutsche
Enterprise-Seite für Studios und Ketten. Grund für den Wechsel, aus dem Commit:
Enterprise ist geparkt, ein Coach, der über `trainerize alternative` kam, las
„Ich führe ein Studio oder eine Kette" und ging wieder. Englisch, weil der
Markt dort ist: 156'100 Suchen im Monat gegen 250 auf Deutsch
(`prometheus-admin/docs/GROWTH_PLAN.md` §3).

**Argumentationsfolge, von Daniele festgelegt (2026-10-03):** Preis und
Leistung, auf gleicher Höhe, in fünf Sekunden. „Ich zahle, um mir das Leben zu
vereinfachen und mehr Erfolg zu haben. Punkt." Kann die App nichts, nützt sie
auch gratis niemandem; kann sie viel und ist teuer, kommt „das Feature brauche
ich nicht, können wir beim Preis was machen". Darum stehen beide im `<h1>`, und
die Antwort auf den Einwand steht direkt darunter: Der Preis richtet sich nach
der Kundenzahl, nie nach Funktionen. Leistung wird als **Ergebnis** erzählt
(Kunden gewinnen, coachen, halten, bezahlt werden), nicht als Funktionsliste.
Folge: Hero → vier Jobs → Preis → FAQ → CTA. Keine Sektion wiederholt eine
andere (Auslöser: Cathlins SEO-Review, „kein roter Faden"; das Problem stand
dreimal da, „no add-ons" viermal). **VBT steht nicht auf der Startseite.**

**Was die Seite bewusst nicht tut:**
- **Keine Zahlen als Beweis.** Am 18.08. waren es sieben Coach-Konten und null
  Coach-Klient-Verknüpfungen. Eine kleine Zahl beantwortet „nutzt das jemand?"
  mit Nein, eine erfundene beendet die Marke. Die Screenshots beweisen, bis die
  Zahlen druckreif sind.
- **Nichts gratis.** Kein Free-Tier, kein Founding-Coach-Rabatt, keine
  Gutscheine. Danieles Regel: „Was nichts kostet, ist nichts wert." Der
  14-Tage-Trial bleibt, das ist ein Blick aufs Produkt, kein Geschenk.
- **Kein Gründerkult.** Kein „gegründet vom Weltmeister". Daniele hat das selbst
  gestrichen: Die Firma darf nicht von einer Person abhängen. „Who builds
  this" (`Makers` in `Closing.jsx`) ist seit 2026-10-03 nicht mehr auf der
  Seite: Ein Käufer fragt, wer es schon benutzt, nicht wer es gebaut hat, und
  diese Antwort ist noch nicht druckreif.
- **Eine Seite, eine Zielgruppe (2026-10-03).** Die Startseite ist nur für
  Coaches. Gyms landen über ihre Suche auf `/studios/`, Ketten auf
  `/enterprise/`. Auf der Startseite gibt es für sie nur den Nav-Link „For
  gyms" (→ `/studios/`) und die Footer-Spalte „For gyms". Kein Studio-Block,
  keine Türen, keine Studio-Frage in der FAQ, kein Enterprise in der Nav.
  Ein Coach, der ein Coaching-Tool sucht, will keine Ketten-Software sehen.
- **Studio Light ist ein Schalter im Coach-Produkt, keine Gym-Suite.**
  Enterprise (Ketten, HQ, Regionen) hat seine eigene Seite `/enterprise/`;
  auf `/studios/` kommt es nur als Abzweig für mehrere Standorte vor.
- **Der primäre CTA ist der Trial, nicht die Demo.** Ein Coach kauft, ohne mit
  jemandem zu reden. Alle Produkt-Links stehen in `src/lib/links.js` und zeigen
  auf `/onboarding`, nie auf die nackte App-Domain (die landet im Login).

---

## Stack

React 19 · Vite 7 · **vite-react-ssg** (Prerender) · Tailwind v4
(`@tailwindcss/vite`) · lucide-react · react-router-dom 6 · Supabase-Client
(nur Auth-Callback und Demo-Formular). framer-motion ist installiert, wird aber
nur noch von geparkten Sektionen und `/growth` benutzt.

```
npm run dev      # vite-react-ssg dev auf Port 5180 (strictPort, kollidiert sonst mit den anderen Prometheus-Projekten)
npm run build    # Prerender nach dist/ + scripts/postbuild-pretty-urls.mjs
npm run preview  # Build lokal prüfen
```

Dev-Server immer im Hintergrund starten (siehe globale Regeln).

### Prerender — drei Listen, die synchron bleiben müssen

Die Seite wird zur Build-Zeit in Node gerendert, damit ein Crawler Text sieht
(vorher lieferte prometheus.coach 67 Zeichen Text und kein `<h1>`). Wer eine
Seite hinzufügt oder entfernt, pflegt **alle drei**:

1. `src/routes.jsx` — die Route
2. `vite.config.js` → `ssgOptions.includedRoutes` — was vorgerendert wird
3. `render.yaml` → `routes` — die Rewrites auf `<slug>/index.html`

Dazu `public/sitemap.xml`. Interne Seiten bekommen `noindex` im `<Head>` und
**keine** Zeile in `public/robots.txt` (seit 2026-12-30): Disallow schützt
nichts, verrät die Adresse und hindert Google daran, das `noindex` zu lesen.
Ältere Hinweise „robots-Disallow“ in dieser Datei und im Code sind überholt.

**Nicht vorrendern:** `/auth/callback`, `/stripe/success` (lesen
`window.location`, crashen in Node) und `/growth` (Investor-Pitch, soll nicht
ranken, rendert in Node nicht).

**Trailing Slash zählt:** Interne Links, Canonicals und Sitemap benutzen
`/studios/` mit Slash, weil der Host nur diese Form aus der Datei bedient.

**Kein Catch-all in `render.yaml`.** Was keine Datei trifft, bekommt
`dist/404.html` mit echtem 404-Status. Ein Blanket-Rewrite auf `index.html`
macht aus jedem Tippfehler eine 200-Startseite (Soft-404).

**SEO-Regeln pro Seite (seit 2026-09-22):** Der gemessene Suchbegriff steht als
erste Zeile im `<h1>` (`<span className="eyebrow">`), der Hook als zweite
Zeile. Titel ≤ 60 Zeichen, Description ≤ 155. Jede Seite hat ein eigenes
Vorschaubild aus `scripts/og-images.mjs` (`public/images/og/<slug>.jpg`,
1200×630, nach Textänderung neu rendern). JSON-LD pro Seite im `<Head>`, immer
dieselben Fakten wie der sichtbare Text, nie ein zweiter Satz Zahlen. Die
Startseiten-FAQ (`components/home/Faq.jsx`) ist gleichzeitig die FAQPage.
Geist ist selbst gehostet (`public/fonts/`), kein Google-Fonts-Aufruf.

**Soft-404 live:** Das Render-Dashboard hat noch einen Catch-all-Rewrite auf
`index.html`, der die `render.yaml` überstimmt (Service ist kein Blueprint).
Jede unbekannte URL und `/enterprise` ohne Slash liefern die Startseite mit
200. Nur Daniele kann das im Dashboard löschen.

**`<Head>` pro Seite,** nicht in `index.html`. Die Head-Verarbeitung hängt an,
statt zu ersetzen. Und **keine HTML-Kommentare mit Tag-Markup in
`index.html`**, die Tags tauchen im Build als echte, leere Tags wieder auf.

### Deployment

**Render** (`render.yaml`, Static Site, Node 20), Apex-DNS zeigt dorthin.
Push auf `main` deployt live. Vor dem Push `git pull`, Build muss lokal grün
sein.

### Nicht anfassen — bricht die Mobile-Apps

`public/.well-known/apple-app-site-association` und
`public/.well-known/assetlinks.json` müssen byte-identisch am Apex-Origin
ausgeliefert werden, sonst brechen Universal Links (iOS) und App Links
(Android) in beiden Member-Apps. `public/_headers` und der Header-Block in
`render.yaml` steuern das mit. Details in `Prometheus-Enterprise/docs/DOMAINS.md`.

---

## Seiten und Struktur

| Route | Datei | Prerender | Zweck |
|---|---|---|---|
| `/` | `pages/HomePage.jsx` | ✓ | Gym-Produkt (Enterprise) mit Preisen ab €149, darunter Coach und Studio Light |
| `/coach/` | `pages/CoachPage.jsx` | ✓ | Coach-Produkt (EN), die frühere Startseite |
| `/studios/` | `pages/StudiosPage.jsx` | ✓ | Studio Light, die Tiefe hinter der Studio-Tür |
| `/pricing/` | `pages/PricingPage.jsx` | ✓ | Volle Zehner-Leiter + Studio Light (seit 2026-09-23), Quelle `stripe/config.ts` |
| `/nutrition/` `/video-review/` `/payments/` `/sales-assistant/` | `pages/features/*`, Layout `components/site/FeaturePage.jsx` | ✓ | Eine Seite pro Suchabsicht (seit 2026-09-25), je Suchbegriff im H1, Screenshot, FAQ, WebPage+FAQPage |
| `/trainerize-alternative/` | `pages/TrainerizeAlternative.jsx` | ✓ | SEO-Seite für Wechsel-Absicht, zitierbar für AI-Antworten |
| `/online-coaching-software/` | `pages/OnlineCoachingPage.jsx` | ✓ | Coach-Eingangsseite (SEO-Paket 2026-10-08): online coaching platform / software for personal trainers. Konkurriert mit `/coach/` um „personal trainer software“ — offen: `/coach/` nach Indexierung per 301 hierher? |
| `/mindbody-alternative/` `/everfit-alternative/` `/truecoach-alternative/` | `pages/compare/*`, Layout `components/site/ComparisonPage.jsx`, Coach-Fakten `pages/compare/shared.js` | ✓ | Wechselseiten wie Trainerize: Name nur in Titel/Eyebrow/Meta/URL, jede Aussage über uns, Preisvergleich nur über den StackCalculator |
| `/about/` `/contact/` `/faq/` | `pages/AboutPage.jsx`, `ContactPage.jsx`, `FaqPage.jsx` | ✓ | Vertrauensseiten. About = einzige Seite mit dem Gründer (Fakten aus „Athletic and Coaching Record“ 2026-10-02); Teamabschnitt fehlt bis Namen/Fotos bestätigt. FAQ importiert die Coach-FAQ aus `home/Faq.jsx` |
| `/blog/` `/blog/<slug>/` | `pages/blog/*`, Daten `content/blog/posts.js`, Logik `lib/blog.js` | ✓ (nur Live-Posts) | Blog nach Caitlins Vorlage (2026-10-08): Breadcrumbs, TOC, Teilen, Autor, Verwandte, CTA, BlogPosting-JSON-LD. Artikel kommen von Fasta Blogging über die Function `fasta-blog-publish` (Admin-Repo, Spezifikation `docs/fasta-blog-endpoint.md`) in die Tabelle `blog_posts`; `scripts/fetch-blog-posts.mjs` (prebuild/predev) holt die Live-Artikel mit dem Anon-Key nach `content/blog/*.generated.js` (nicht committet). Ohne Live-Artikel: `/blog` noindex, kein Footer-Link, nicht in der Sitemap. Ein Veröffentlichen löst den Render-Deploy-Hook aus, geplante Artikel der Cron `blog-scheduled-build` (alle 15 Min.). Beispielartikel nur im Dev-Server (`content/blog/samples.js`). Test: `scripts/test-fasta-endpoint.mjs` |
| `/privacy/` `/terms/` `/impressum/` `/goodbye/` | `pages/*`, `layouts/LegalLayout.jsx` | ✓ | Rechtsseiten (DE) |
| `/404` + `*` | `pages/NotFound.jsx` | ✓ | echte 404 |
| `/growth` | `pages/GrowthPitch.jsx` | – | Investor-Pitch, per robots ausgeschlossen |
| `/fussball/` `/eishockey/` | `pages/FussballPage.jsx`, `pages/EishockeyPage.jsx`, Layout `components/site/TeamSportPage.jsx` | ✓ | Teamprodukt pro Sportart (DE, Sie-Form, öffentlich, Sitemap, seit 2026-10-22). Eine Vorlage, die Seiten sind nur Daten; neue Sportart = neue Datei + Bilder in `public/<slug>/` + die drei Routenlisten. Higgsfield-Szenen ohne Logos, Screens von den Demo-Kadern „FC Seewald U18“ / „HC Seewald U20 Elit“. Gleiche Inhaltsregeln wie die Präsentation (kein RPE als Verkaufsargument, kein Pilot, Clubname nur per `?fuer=`). Formular = `components/site/AskModal.jsx`, geteilt mit `/schweiz/`. |
| `/crossfit/` | `pages/CrossfitPage.jsx` | ✓ | Studio Light für Boxen und PT-Studios in Asien (EN, USD, seit 2026-10-26, für den Call mit CrossFit South Asia). Unverlinkt, noindex, robots-Disallow, nicht in der Sitemap. Higgsfield-Szenen in `public/crossfit/`. Faktenstand und was nicht behauptet werden darf (In-App-Mitgliedschaftskauf, INR/Indien, lokale Wallets, GST) im Kopfkommentar. Formular = `AskModal` mit englischen `labels`. Name nur per `?for=`. |
| `/group/` | `pages/GroupPage.jsx` | ✓ | Gruppentraining und Workshops Schritt für Schritt (DE, du, CHF, seit 2026-12-31), für den 15-Minuten-Call und danach als Link. Unverlinkt, noindex, nicht in der Sitemap. Name nur per `?fuer=`. Was nicht behauptet werden darf (Kurs-Erinnerungen, Buchen ohne App) im Kopfkommentar. |
| `/praesentation-team/` | `pages/TeamPresentation.jsx` | ✓ | Teamsport-Präsentation (DE, Vollbild-Folien, seit 2026-10-16). Nicht verlinkt, noindex, robots-Disallow, nicht in der Sitemap, kein Cookie-Banner. Clubname nur per `?fuer=…` im Browser, nie im Code. Kein „Pilot“, kein Swiss-made-software-Logo bis zur Freigabe. |
| `/praesentation/?d=<slug>` | `pages/DeckPresentation.jsx` | ✓ | Verschlüsselte Decks (`public/decks/`, gebaut mit `scripts/encrypt-deck.mjs`), Code nie im Repo, ohne Sprechernotizen. Unverlinkt, noindex, Disallow. |
| `/auth/callback`, `/stripe/success` | | – | reine Runtime-Redirects |

**Startseite:** `HomeNav · Hero · Outcomes · Pricing · Faq · FinalCta ·
HomeFooter` (seit 2026-10-03; `Outcomes` sind die vier Jobs und ersetzen
Included, SalesAssistant, Doors und ClientApp)

- `src/components/home/` — die **aktive** Seite. Jede Datei trägt oben einen
  Kommentar, warum sie so ist, wie sie ist. Lesen, bevor man umbaut.
- `src/components/site/` — `Section.jsx` (`<Section tone width>`,
  `<SectionHeader>`, `<Reveal>`, `useReveal()`) und `PhotoBreak.jsx` sind
  **aktiv** und Grundlage jeder neuen Sektion. Der Rest ist die **geparkte
  deutsche Enterprise-Seite** vom Juli: `HeroOperator, PainSection,
  ProofSection, EntryPoints, PricingSection, FinalCta, SiteNav, SiteFooter,
  BentoGrid, EcosystemDiagram, SurfacesSection, MemberSection,
  VerticalsSection, TrustSection`. Fertig gebaut, absichtlich nicht eingebunden,
  Basis für eine Enterprise-Seite, wenn das Produkt kommt. Nicht als Vorlage
  für Coach-Inhalte nehmen.
- `src/components/` (Wurzel) — die **uralte** Seite (Hero.jsx, Technology.jsx,
  Team.jsx …). Nur `GrowthPitch.jsx` greift noch darauf zu. Nicht anfassen,
  nicht kopieren.
- `src/context/DemoModalContext.jsx` — Demo-Formular, schickt an die Edge
  Function `website-demo-request`. Wird nur von den geparkten Sektionen
  benutzt; die aktive Seite hat keinen Demo-CTA.
- `src/lib/beacon.js` — zählt Seitenaufrufe per `sendBeacon` an die Function
  `site-beacon`. Kein Cookie, kein Storage, kein Identifier. Visits, nicht
  Personen. Läuft aus `main.jsx` bei jedem Routenwechsel. Ein Fehler darf die
  Seite nie beeinflussen.
- `src/lib/links.js` — alle Produkt-Links (`SIGNUP`, `SIGNUP_STUDIO`,
  `PRICING`, `CONTACT`).

---

## Preis-Wahrheit

**Coach:** `prometheus_coach/src/integrations/stripe/config.ts`. Das ist die
Quelle, an Stripe verdrahtet. Zehnstufige Leiter nach Klientenzahl, alle
Features in jeder Stufe, USD:

| Klienten | 5 | 10 | 15 ★ | 20 | 25 | 30 | 40 | 50 | 60 | 70 |
|---|---|---|---|---|---|---|---|---|---|---|
| $/Monat | 19 | 29 | 35 | 39 | 45 | 49 | 59 | 69 | 79 | 89 |

Die Startseite zeigt vier Sprossen (5/15/30/70), die volle Leiter steht auf
`/pricing/` (seit 2026-09-23; Nav, Footer und „See every plan" zeigen dorthin,
nicht mehr auf die Pricing-Seite der App). **Studio Light: $99/Monat, alles drin** (derselbe
Config). 14 Tage Trial ohne Karte.

**Veraltet und nicht mehr benutzen:** `prometheus_coach/docs/COACH_PRODUCT_PRICING.md`
($29–229, Basic/Pro-Split) und `Prometheus-Enterprise/docs/PRICING_SHEET.md`
(Studio Light $129). Beide widersprechen dem Code. **Code vor Doc.**

**Enterprise** (`Prometheus-Enterprise/src/config/plans.ts`, EUR/CHF 149/249/399)
steht **nicht** auf der Seite: `/enterprise/` ist ein Pilot-Aufruf, Konditionen
werden pro Pilot vereinbart. **Member-App**
(B2C, `Prometheus/PRICING.md`) steht auch nicht drauf, die Seite ist nicht für
Mitglieder. Nie „kostenlos" nennen, sie ist Freemium.

---

## Inhaltsregeln — hart

- **Keine erfundenen Zahlen.** Keine Uptime, keine Sync-Zeiten, keine
  Prozentwerte, keine Nutzerzahlen ohne Beleg im Repo mit Fundstelle. Auch
  Suchvolumen im Code-Kommentar nur mit Quelle und Datum (Keyword Planner).
- **Keine Wettbewerber im Text.** Kein Trainerize, TrueCoach, Zen Planner,
  Wodify, Magicline, EGYM usw. Stattdessen „most coaching software", „the
  established providers". **Einzige Ausnahme:** der Name im Titel von
  `/trainerize-alternative/` ist nominative Nutzung. Auf dieser Seite gilt
  zusätzlich: **jede Behauptung ist eine über uns** (was wir enthalten, was wir
  kosten, was wir nicht haben). Nie beschreiben, was der andere kostet oder
  kann. EU-Regeln zu vergleichender Werbung greifen auch bei impliziter
  Nennung. In Anzeigentexten bleibt der Name verboten (Markenrecht).
- **Preisvergleich nur gegen die eigene Rechnung des Besuchers.** Seit dem
  ersten Gym-Kunden (2026-09-24, gekauft allein über den Preis) steht der
  Preis vorn: im Hero, auf `/pricing/`, und als Rechner
  (`components/site/StackCalculator.jsx`) auf `/pricing/`,
  `/trainerize-alternative/` und `/studios/`. Der Besucher tippt seine
  Abos ein, seine Summe wird durchgestrichen, unsere Zahl steht daneben.
  Wortwahl: nie „cheaper"/„billig" (Daniele, 2026-09-25), sondern „the
  difference is yours to keep", „stays with you", „pay less, get more".
  **Nie fremde Preise abdrucken oder durchstreichen:** Vergleichende Werbung
  muss am Lesetag stimmen, fremde Preise ändern sich, und sie zöge Namen auf
  Seiten, die keine tragen. Wenn Daniele das doch will: eigene Seite, Datum
  und Quelle pro Zeile, nur Listenpreise, vierteljährlich prüfen.
- **Keine Kundenlogos, -namen, Zitate, Partner** ohne schriftliche Freigabe.
  Pipeline-Namen aus dem Investor-Briefing sind Prospects. Die Seite nennt
  derzeit **keine** Dritten.
- **Keine unausgelieferten Compliance-Versprechen.** Deutsche Kassensicherung
  (TSE/fiskaly) ist nicht verdrahtet.
- **Kein „API / Integrationen / Marketplace".** Das geschlossene System ist
  Absicht.
- **Nichts gratis, kein Gründerkult, keine Zahlen als Beweis** (siehe oben).
- **The Forge** (`prometheus-admin`) ist intern, nie zeigen.
- **LED Pro** steht seit 2026-08-18 nicht mehr auf der Seite (Streifen
  entfernt). Falls es zurückkommt: eigenes Produkt, eigenes Supabase-Projekt,
  nie „ein Backend", nie als Enterprise-Feature, Firma LED Pro Solutions
  ungenannt.

---

## Design

**Seit 2026-09-16 hell.** Danieles Urteil über die dunkle Glas-Seite: „zu
dunkel, zu altmodisch". Die Tokens liegen in `src/index.css`; das Produkt bleibt
dunkel, die Website nicht. Die dunklen Screenshots auf hellem Grund sind
Kontrast, kein Bruch.

- **Akzent: genau eine Farbe**, warmes Orange `#E67E22` (`--color-accent`),
  hell `#F39C12` für Hover, **`--color-accent-dark #C2410C` für Text auf
  Weiß** (das Orange selbst ist dort zu blass). Rot nur für Fehler.
- **Dunkel nur, wo ein Foto ist (seit 2026-10-02/03).** Danieles „zu dunkel"
  galt der schwarzen Glas-Seite; mit den Gym-Fotos (`public/images/gym/`)
  trägt Dunkel wieder. `.zone-dark` (Graphit `#141417`) ist der Grund, in den
  ein Foto sich auflöst, mit dem Raum schwach dahinter (`fade-y`, ~15 %
  Deckung). Startseite: eine Zone (Hero → die vier Jobs), dann
  `.dusk-to-day` zurück ins Helle für Preis und FAQ. `PhotoBreak bleed` läuft randlos und
  endet in Graphit. Die Zone mappt Karten, Buttons und Textfarben selbst
  (`index.css`, Block „The dark zone"). Nie eine Zone ohne Foto.
- **Drei Gründe:** Papier `#FFFFFF` (Standard), warmes Off-White `--color-tint
  #F6F5F2` (`<Section tone="raised">`), und **ein** dunkler Block
  `--color-night #0F0F12` (`<Section tone="night">`: Schluss-CTA + Footer).
  Zwei Sektionen hintereinander nehmen nie denselben Grund. Der PhotoBreak
  ist der einzige dunkle Streifen dazwischen, ab `sm` mit runden Ecken
  eingerückt.
- **Text:** `text-ink #111114`, Fließtext `text-muted #5F6472`, Linien
  `border-line #E6E4DF`. Keine `text-white/xx` mehr auf den aktiven Seiten,
  außer in `section-night` und `card-night`.
- **Karten:** `.card` (weiß, Hairline, weicher Schatten), `.card-strong`,
  `.card-night` (die eine hervorgehobene Karte einer Reihe, dunkel).
  Screenshots in `.shot` (Hairline + Schatten), das Hero-Dashboard mit
  `.shot-bar` als Browserleiste. **Kein Glassmorphism**; `.glass` existiert
  nur noch für die geparkten Sektionen.
- **Buttons:** `.btn .btn-primary` (Pill, Orange, Glow), `.btn-secondary`
  (weiß, Hairline; invertiert in night). `.btn-lg` für Hero und CTAs.
- **Schrift: eine Grotesk, Geist** (Google Fonts, in `index.html`).
  Headlines `.display` bei 600 mit −0.03em, zweite Hälfte einer Headline in
  `.display-soft` (grau, gleiche Größe) statt kursiv. Cormorant ist raus.
- **Eyebrow** ist ein Pill-Chip mit orangem Punkt (`.eyebrow`), kein
  Versal-Label mehr.
- **Logo:** Beide PNGs haben eine weiße Wortmarke. Die Nav nutzt
  `<Logo />` aus `HomeChrome.jsx`: `flame.png` plus Text; `dark` für Night.
- **Navigation nie `.card`:** `.nav-solid` (Weiß 0.86 + Blur), Mobile-Menü
  `.nav-panel` voll deckend.
- **Kein framer-motion für Einblendungen, nirgends.** `Reveal`/`SectionHeader`
  laufen über `useReveal()` (IntersectionObserver setzt eine Klasse, CSS macht
  die Blende), Hero über `.hero-rise`, Modal über `.modal-scrim`/`.modal-card`.
  Grund: rAF steht in gedrosselten Tabs still, das Demo-Formular blieb einmal
  bei 15 % Deckkraft hängen. Was über der Falz liegt, hängt nie an einer
  JS-Animation. framer-motion deshalb auch **nicht in `manualChunks`**.
- **Fotos (seit 2026-10-02):** `public/images/gym/*.webp` — generierte
  Räume (Higgsfield, `ad_asset_meta`) eines fiktiven Industrie-Gyms: dunkler
  Beton, Petrol-Tageslicht, orange Lichtlinien. Sie tragen den Hero
  (`/`, `/studios/`, `/enterprise/` via `components/site/PhotoHero.jsx`,
  `HomeNav overDark`), einen PhotoBreak, die Studio-Tür und den Schlussblock
  (`FinalCta photo`). Danieles Vorgabe: „dezent und powerful". Die Seite bleibt
  hell, die Fotos sind die schweren Momente. Nie Menschen, nie Produkt-UI,
  nie die LED-Pro-Serie (Boxring/Hexagon-Decken) — LED Pro gehört nicht hierher.
- **Screenshots: echt, nie nachgebaut.** Aktiv: `public/images/coach/*.webp`
  (sechs Aufnahmen aus der Coach-App, 320 KB zusammen) und
  `public/images/photos/*.webp`. Neue Aufnahmen als WebP, ~1600 px breit, nie
  PNG. **Vor dem Einbinden jedes Bild öffnen:** Kundenmarken, Personendaten,
  KI-Anbieter-Nennung, Dev-Mandantennamen.
- **Bildgeneratoren nicht für Produkt-UI.** Sie malen Zahlen und Text neu.
  Handy-Mockups sind CSS (`.phone-shell`, `.phone-screen`, `.phone-island`).
- **Video-Loops** (`public/videos/app-*.mp4|webm`, je < 300 KB, 8 s, stumm)
  laufen über `components/site/ShotVideo.jsx`: Poster zuerst, Video nur nah
  am Viewport, bei `prefers-reduced-motion` nur das Poster. Aufnahme aus dem
  Coach-Dev-Server (Port 3737) mit Playwright und der QA-Session
  `prometheus_coach/webapp/e2e/.auth/coach.json` (Origin in der Datei auf
  `http://localhost:3737` umschreiben, Demo-Flag `prometheus_demo_mode`
  setzen, Dark über den Sidebar-Toggle, QA-Avatar und Fixed-Buttons per JS
  ausblenden). Das Skript liegt nicht im Repo; Vorgehen steht hier.
  `android-demo.mov` und `ledpro-loop.mp4` im selben Ordner sind Altlasten.
- **Rechtsseiten** laufen seit 2026-09-23 auf denselben Klassen wie der Rest
  (`card`, `text-muted`, `text-ink`); die `.legal-light`-Remaps sind weg.

---

## Das Ökosystem — alle Repos

Produktwahrheit kommt aus den Repos, nie aus dem Gedächtnis und nie aus alten
Marketing-Texten.

| Rolle | Pfad |
|---|---|
| **Coach Web** (PT-Arbeitsplatz + Studio Light) — **das verkaufte Produkt** | `/Users/danielepauli/AndroidStudioProjects/prometheus_coach` |
| Coach Mobile (Android) | `/Users/danielepauli/AndroidStudioProjects/PrometheusCoachMobile` |
| Coach Mobile (iOS) | `/Users/danielepauli/iOSProjects/PrometheusCoach` |
| Member App (Android) | `/Users/danielepauli/AndroidStudioProjects/Prometheus/Prometheus_V1` |
| Member App (iOS) | `/Users/danielepauli/iOSProjects/Prometheus_iOS` |
| Enterprise Web (geparkt) | `/Users/danielepauli/Desktop/Prometheus-Enterprise` |
| LED Pro Studio / Web | `…/AndroidStudioProjects/LED_PRO`, `…/ledpro-web` |
| Admin „The Forge" (intern) | `/Users/danielepauli/AndroidStudioProjects/prometheus-admin` |
| Diese Website | `/Users/danielepauli/Desktop/prometheus-homepage` |

**Docs, die die Seite steuern:** `prometheus-admin/docs/GROWTH_PLAN.md`
(Markt, Suchvolumen), `prometheus-admin/docs/CONTENT_PLAN.md` (Visits-to-
Signups, Anzeigen), `prometheus-admin/docs/HOMEPAGE_DRAFT.md`,
`prometheus_coach/dev_log.md` (was zuletzt gebaut wurde). Der alte Website-
Brief `Prometheus-Enterprise/docs/WEBSITE_REDESIGN_BRIEF_JESSE.md` (26.05.)
gilt nur noch für Design-Tokens und Tonalität, seine IA (Enterprise-first,
Deutsch) ist überholt.

---

## Offene Punkte

- **`public/images/screenshots/` (25 MB) und `public/videos/` (10 MB)** sind
  Altlasten der Uralt-Seite. Die `forge-*.png` (Admin-Tool, mit Personendaten)
  sind seit 2026-12-30 leere 1×1-Platzhalter und müssen liegen bleiben: Render
  liefert gelöschte Dateien weiter aus, erst Überschreiben wirkt. Rest aufräumen (mit
  Daniele abstimmen, was bleibt).
- **Enterprise-Seite** ist seit 2026-09-18 als Pilot-Aufruf auf `/enterprise/`
  live: Danieles Entscheidung, weil Enterprise nur mit Pilot-Ketten lieferbar
  wird und niemand sich für einen Piloten meldet, der nirgends steht. Keine
  Preise, kein „gratis", Screenshots vom Demo-Mandanten „Studio Apex" auf
  Englisch (`public/images/enterprise/`, aufgenommen im lokalen Dev-Build über
  `demoLogin()` des AuthContext, Sprache per `i18nextLng=en`; die deutschen
  `images/surfaces/dark-*.webp` gehören den geparkten Sektionen). Auf der
  Startseite kommt Enterprise seit 2026-10-03 nur noch in der Footer-Spalte
  „For gyms" vor (Danieles Entscheidung: Coaches sollen es nicht sehen). Wenn das
  Produkt verkaufbar ist, wird aus dem Pilot-Aufruf eine Produktseite mit
  Preisen aus `Prometheus-Enterprise/src/config/plans.ts`.
- **Hell-Modus und Sprachschalter** aus dem alten Brief: nicht gebaut, derzeit
  nicht geplant.
- **Zahlen als Beweis:** erst wieder aufnehmen, wenn Konten und Klient-Links
  eine Zahl ergeben, die größer ist, als der Leser erwartet.
- **Conversion messen:** `site-beacon` liefert Visits pro Route mit gclid/utm.
  Ob die Seite verkauft, steht in Visits-to-Signups, nicht im Gefühl.
