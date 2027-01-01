# TESTING.md — offene Tests für prometheus.coach

Regeln aus `WORKFLOW.md`: Jede sichtbare Änderung legt im selben Commit ihren
Eintrag hier an. Schließen nur mit Beleg, der die Person nennt:
`✅ 2026-09-08, Thomas (Chrome, live): …` — nie nur „Claude".
Fehlgeschlagen → Eintrag bleibt offen, Fix direkt oder Bug-Task mit Repro,
Screenshot, Konto, Browser.

Testkonten `qa-<vorname>+coach@…`, alles Angelegte mit Präfix `[QA]`.

## Offen

### 2027-01-01 · /group/ · Bestätigung und Erinnerung per E-Mail
- [ ] Live `https://prometheus.coach/group/`: Schritt 2 nennt Bestätigung und Erinnerung, sonst sieht die Seite aus wie vorher.

### 2026-12-31 · /group/ · Gruppentraining und Workshops
- [ ] Live `https://prometheus.coach/group/?fuer=Caterina` am Laptop und am Handy öffnen. Erwartet: Name im Kopf und am Schluss, die Punkte in der Navigation springen zum Schritt, jedes Bild öffnet gross und schliesst mit Escape.
- [ ] «Gespräch vereinbaren» → Anfrage mit `[QA]` senden. Erwartet: Danke-Meldung, Mail im Postfach mit Quelle `prometheus.coach/group`.

### 2026-12-30 · Site · Interne Seiten nur noch per noindex aus der Suche
- [ ] `prometheus.coach/robots.txt` nennt keine internen Seiten mehr. `/growth` öffnen: Codefeld erscheint, mit Code läuft der Pitch wie bisher. Im Seitenquelltext steht `noindex`.

### 2026-12-30 · Growth · Forge-Screenshots entfernt
- [ ] `prometheus.coach/images/screenshots/forge-creators.png` zeigt nur noch einen leeren Punkt. `/growth` mit Code öffnen: Der Abschnitt «The Forge» steht ohne Bilderreihe, keine kaputten Bilder.

### 2026-12-30 · Sales · Lead von, wer kommuniziert, Verlauf als Zeitstrahl
- [ ] Karte ansehen: zwei Zeilen «Lead» und «Spricht» mit Namen, ebenso in der Kontaktliste. In der Karte beide Angaben ändern. Erwartet: sofort gespeichert, eine begonnene Notiz bleibt stehen, der Verlauf nennt die Änderung. Im Konto Daniele zeigt der Personenfilter jede Karte, an der die Person beteiligt ist.
- [ ] Karte mit Verlauf öffnen. Erwartet: neuster Eintrag zuoberst, Notiz und nächster Schritt getrennt, Zurückgenommenes grau.

### 2026-12-30 · Sales · Karten zurück in die Liste, Schrittauswahl
- [ ] «×» auf der Karte, «Zurück in die Liste» im Fenster oder Ziehen auf die Kontaktliste nimmt jede Karte vom Board. Verlauf und Angaben bleiben, «+» holt sie zurück. Eine Karte lässt sich auch wieder auf «Neu» ziehen.
- [ ] Der Pfeil bei «Nächster Schritt» zeigt immer alle Schritte, auch wenn schon einer eingetragen ist.
  Automatisch geprüft (jsdom und Chromium mit Testdaten, 320 bis 1728 Pixel).

### 2026-12-30 · Sales · Interesse und Problemdruck von 1 bis 10
- [ ] Karte öffnen, bei «Interesse» eine Zahl antippen und das Ergebnis wählen: Der Wert steht als Balken auf der Karte und im Verlauf. Erneut tippen löscht die Zahl. «Problemdruck» steht unter «Angaben zum Kunden».
  Automatisch geprüft (jsdom und Chromium mit Testdaten, 320 bis 1728 Pixel). Offen: Urteil von Severin und Christian.

### 2026-12-30 · Sales · Kontaktliste links, weniger Klicks, Zugang für Daniele
- [ ] Am Computer steht links die ganze Kontaktliste. Kontakt antippen klappt ihn auf, «+» oder Ziehen auf das Board übernimmt ihn ohne Fenster. In der Karte speichert ein Tipp auf «Was ist passiert?» sofort, «Rückgängig» stellt den alten Stand her. Das Datum auf der Karte lässt sich direkt ändern, «Gewonnen», «Später» und «Verloren» klappen als Spalte auf.
- [ ] Daniele: «Mit Werchbank anmelden» öffnet das Board mit den Karten aller Personen und dem Filter nach Person.
  Automatisch geprüft (jsdom und Chromium mit Testdaten, 320 bis 1728 Pixel). Offen: echte Anmeldung, echtes Handy.

### 2026-12-29 · Sales · Board mit Karten über die ganze Seite
- [ ] Anmelden: Es öffnet das Board mit Neu, Kontakt, Interesse, Demo, Offerte und Testphase. Am Computer eine Karte in eine andere Spalte ziehen: nächster Schritt und Datum stehen, «Rückgängig» stellt den alten Stand her. Auf Demo, Testphase oder Verloren gezogen öffnet sich der Kontakt für Termin oder Grund. Am Handy Karte antippen und «Was ist passiert?» wählen.
  Automatisch geprüft (jsdom und Chromium mit Testdaten, 320 bis 1728 Pixel). Offen: echte Anmeldung von Severin und Christian, echtes Handy.

### 2026-12-29 · Sales · Komplette Überarbeitung für Severin und Christian
- ✅ 2026-12-29, Claude im Auftrag von Daniele (Playwright Chromium, lokal, Testdaten, 320, 390, 820 und 1400 px; dazu beide Prüfskripte). Heute, Pipeline und Adressen, Kontakt mit einem Tipp festhalten, Rückgängig, Mail mit Terminlink, Entwurf nach abgelaufener Sitzung.
- [ ] Severin und Christian: mit dem eigenen Zugang am Handy anmelden, eine Adresse übernehmen, einen Kontakt festhalten und wieder zurücknehmen.

### 2026-12-29 · Sales Team · Demo als Videocall mit Teamsperre
- ✅ 2026-12-29, Claude im Auftrag von Daniele (Playwright Chromium, lokal, Testdaten, 320, 390 und 1400 px; dazu beide Prüfskripte und SQL-Test). Mails, Kundenseite und Kalender nennen den Videocall, gleiche Zeiten sind für das ganze Team gesperrt.
- [ ] Severin und Daniele: nach der ersten echten Buchung prüfen, ob beide die Mail mit Kalendereintrag erhalten.

### 2026-12-29 · Sales Team · Kunde wählt den Demotermin
- ✅ 2026-12-29, Claude im Auftrag von Daniele (Playwright Chromium, lokal, Testdaten, 320, 390 und 1400 px, Browser in anderer Zeitzone; dazu beide Prüfskripte und SQL-Test). Zeiten vorschlagen, Link in der Mail, Wahl auf /termin/, Kalenderdatei, Anzeige in der Pipeline, ungültiger Link.
- [ ] Severin oder Christian: Link an die eigene Adresse senden, am Handy öffnen und einen Termin bestätigen.

### 2026-12-29 · Sales Team · Testphase und Demo mit Uhrzeit
- ✅ 2026-12-29, Claude im Auftrag von Daniele (Playwright Chromium, lokal, Testdaten, 320, 390, 1100 und 1400 px; dazu beide Prüfskripte). Demo speichert nur mit Uhrzeit, Kalenderdatei stimmt in Sommer- und Winterzeit. Testphase verlangt ein Ende und plant den Abschluss eine Woche vorher. Pipeline mit und ohne Teamkarten.
- [ ] Severin am eigenen Handy: Demo mit Uhrzeit speichern und «Demo in den Kalender eintragen» öffnen.

### 2026-12-29 · Sales Team · Nächster Schritt, Mailversand und Signatur
- ✅ 2026-12-29, Claude im Auftrag von Daniele (Playwright Chromium, lokal, Testdaten, 320, 390 und 1400 px; dazu beide Prüfskripte). Offener Lead speichert nur mit Schritt und Termin. Mail festhalten setzt Verlauf, Phase und Nachfassen. Alle Vorlagen in Du und Sie, Vereine starten mit Sie, Signatur vollständig.
- [ ] Severin am eigenen Gerät: Telefonnummer eintragen, eine Mail im Mailprogramm öffnen und nach dem Versand «Ja, festhalten» tippen.

### 2026-12-29 · Sales Team · Teamkarten öffnen
- ✅ 2026-12-29, Codex (lokal, Testdaten). Karte auf Home und in der Liste öffnen, Zuständigkeit und nächsten Schritt prüfen, Dialog schliessen.

### 2026-12-29 · Sales Team · Start beim Neuladen
- ✅ 2026-12-29, Codex (lokal, Chromium). Langsame Sitzungsprüfung mit gültiger und abgelaufener Sitzung sowie Abmeldung. Anmeldeformular und Fotos bleiben bis zum Ergebnis verborgen.

### 2026-12-29 · Sales Team · Sitzung
- ✅ 2026-12-29, Codex (Chromium). Reload mit bestehender Sitzung, abgelaufene Sitzung und Abmeldung untersucht. Das Passwort wird nur zur Anmeldung übertragen.

### 2026-12-29 · Sales Team · Bestehende Akquisen
- ✅ 2026-12-29, Codex (lokal, Testdaten). Persönliche und freigegebene Karten, ausstehende Antwort, Wechsel zum Studiovertrieb und Suche geprüft.

### 2026-12-29 · Sales Team · Home
- ✅ 2026-12-29, Codex (lokal, Testdaten). Vereinsboard direkt nach Login, belegte Karten nach Phase, Wiedervorlage, Wechsel zur Vereinsliste, Übernahme und getrennte Studioansicht geprüft.

### 2026-12-29 · Vereinsvertrieb
- ✅ 2026-12-29, Codex (Chromium, 320, 390 und 1400 px, lokal mit Testzugriff). Start bei Vereinen, Sportart und Funktionen filtern, Club übernehmen, Pipeline öffnen und zu den Studios wechseln. Studioaufgaben und Vereinskontakte bleiben im jeweils gewählten Bereich.

### 2026-12-29 · Sales Team · Vereine
- ✅ 2026-12-29, Codex (Chromium, lokal mit Testzugriff, 320, 390 und 1400 px). Suche nach Person, Sport, Rolle und Verlauf, Vereinsprofil, bewusste Übernahme, editierbare Vereinsadresse und getrennte Studioliste geprüft.
- [ ] Mit dem Vertrieb den bisherigen Austausch vor der ersten Ansprache abgleichen.

### 2026-12-29 · Gruppenkalender v3
- ✅ 2026-12-29, Codex (Chrome, lokaler Produktionsbuild bei 360, 768, 1024 und 1440 px). Neue Aufnahme aus Coach 29c0ab7d mit Kursauslastung, Bildwechsel und mobile Buchungsdemo geprüft.

### 2026-12-29 · Helle Studio-Aufnahmen
- ✅ 2026-12-29, Codex (Chrome, lokaler Produktionsbuild bei 360, 768, 1024 und 1440 px). Studio Light mit weissem Hintergrund, Gruppenkalender mit Beispieldaten, Bilderwechsel und Buchungsdemo geprüft.

### 2026-12-29 · Studio-Light-Fächer
- ✅ 2026-12-29, Codex (Chrome, lokaler Produktionsbuild bei 360, 768, 1024 und 1440 px). Vier Aufnahmen aus den englischen Coach-Seiten mit lokalen Demodaten, Bildauswahl, Vor- und Zurückblättern, Schliessen und mobile Buchungsdemo geprüft.

### 2026-12-29 · Mobile Gruppenbuchung
- ✅ 2026-12-29, Codex (Chrome, lokaler Produktionsbuild bei 360, 768, 1024 und 1440 px). Helle englische Kursdemo, Tageswahl, Buchen, Warteliste, My classes und Stornieren geprüft.

### 2026-12-29 · Studio Light und Teamzugang
- ✅ 2026-12-29, Codex (Chrome, lokaler Produktionsbuild bei 360, 768, 1024 und 1440 px). Vier Fächerkarten, Kursabsage und Zurücksetzen, mobile App-Bilder, Team, FAQ und Seitenbreite geprüft. Enterprise und Mindbody separat geprüft.

### 2026-12-29 · Matt Lisowski
- ✅ 2026-12-29, Codex (Chrome, lokaler Produktionsbuild bei 360 und 1440 px). Porträts, Streetbarbell, Mr. Olympia und LED Pro in vier Sprachen sowie auf About und Mindbody geprüft.

### 2026-12-29 · Prometheus Sales Team
- [ ] Mit beiden Konten «Studios» öffnen und dasselbe Teststudio übernehmen. Nur der erste Zugriff soll es unter «Kontakte» sehen, auch bei «Auf Hold». Gesprächsnotizen und der Vertriebsvertrag bleiben bei der zuständigen Person.
- [ ] Unter «Kontakte» zwischen Liste und Pipeline wechseln. Nächsten Schritt, Wiedervorlage über Monatswechsel und selbst ergänzte E-Mail-Adresse beim Vorlagenwechsel prüfen. Das Mailprogramm mit einem Entwurf öffnen und den Entwurf schliessen. Automatisierte Vorprüfung mit `node scripts/studio-team.cjs` und `node scripts/christian-sales.cjs`.

### 2026-12-29 · Einheitliche Teamporträts
- ✅ 2026-12-29, Codex (Chrome, lokaler Produktionsbuild bei 360 und 1440 px). Alle sieben WebP-Porträts laden auf den vier Sprachversionen, auf About und auf der Mindbody-Seite. Kein horizontaler Überlauf. Bildausschnitte am Desktop geprüft.

### 2026-12-29 · Supportbereich
- ✅ 2026-12-29, Codex (Chrome, lokaler Produktionsbuild bei 360 und 1440 px). Alle vier Startseiten und Mindbody ohne Boxsack-Geschichte geprüft. Empfangsbild, SOS IT und sieben Teamprofile vorhanden.

### 2026-12-29 · Sieben Teamporträts
- ✅ 2026-12-29, Codex (Chrome, lokaler Produktionsbuild bei 360 und 1440 px). Sieben verschiedene Porträts auf den vier Startseiten, About und Mindbody geladen und dekodiert. Bildausschnitte auf der deutschen Seite geprüft.

### 2026-12-29 · Prometheus Teams
- ✅ 2026-12-29, Codex (Chrome, lokaler Produktionsbuild bei 360 und 1440 px). Sieben Profile, Matt Lisowski, Severin Blindenbacher mit Porträt und sieben Personeneinträge auf About geprüft. Die vier Startseiten, About und Mindbody passen in die Bildschirmbreite.

### 2026-12-29 · Branchenerfahrung und CRM-Zeitachse
- ✅ 2026-12-29, Codex (Chrome, lokaler Produktionsbuild bei 360 und 1440 px). Neue Überschrift, sechs Profile und CRM-Einträge 1986 und 2010 ohne Studiobezug auf EN, DE, FR, IT, About und Mindbody geprüft.

### 2026-12-29 · Enterprise EN, DE, FR und IT
- ✅ 2026-12-29, Codex (lokaler Produktionsbuild). npm run build und node scripts/check-enterprise.mjs prüfen HTML der vier Sprachseiten, Sprachverweise, Sitemap, Tarife, Team, alte Adressen und Mindbody.
- ✅ 2026-12-29, Codex (Chrome). Layout jeder Sprache bei 360, 768, 1280 und 1440 px. Pro Sprache Fächerkarten, Rollenwechsel, Bildvergrösserung, Preisgrenzen, Kalenderfilter, Termin, Zutritt, Jahresabschluss, Teamlink und Sprachwechsel getestet. /enterprise/, /schweiz/ und /schweiz/#preise geprüft.

### 2026-12-28 · Porträts im Prometheus-Team
- ✅ 2026-12-28, Codex (Chrome, lokaler Produktionsbuild bei 360, 768, 1024 und 1440 px). Alle drei Bilder dekodiert und drei Initialen auf /, /mindbody-alternative/ und /about/ geprüft. Teamlinks und mobile Navigation funktionieren.

### 2026-12-28 · Prometheus-Team
- ✅ 2026-12-28, Codex (Chrome, lokaler Produktionsbuild bei 360, 768, 1024 und 1440 px). Sechs Profile und Zeitachse auf /, /mindbody-alternative/ und /about/ geprüft. Team-Sprungziel auf beiden Produktseiten, mobile Navigation, Überschriften und sechs Personeneinträge auf /about/ geprüft.

### 2026-12-28 · Mindbody im hellen Design
- ✅ 2026-12-28, Codex (Chrome, lokaler Produktionsbuild bei 360, 768, 1024 und 1280 px). Tour, Preislink, Tarifgrenzen 250/251 und 1000/1001, gleiche und höhere Kosten, CHF, lokale Preisanfrage, Canonical und unveränderte Startseite geprüft.

### 2026-12-28 · Mindbody und Enterprise
- ✅ 2026-12-28, Codex (Chrome, lokaler Produktionsbuild bei 360 und 1280 px). Enterprise-Tour, 300 aktive Mitglieder, EUR und CHF, Vergleichsmail, Preisanker und Canonical geprüft. Keine Studio-Light- oder Coach-Angebote auf der Vergleichsseite. Startseite zeigt Studio Light weiterhin.

### [2026-12-28] Prometheus-Team
- [ ] Anruf und WhatsApp nach Studioprüfung auf dem Handy prüfen.

### [2026-12-28] Startseiten DE und EN
- [x] ✅ 28.12.2026 Codex, Chromium lokal, 320 bis 1440 px, Rollenwechsel, Zutritt und Vergleichslinks geprüft.
- [ ] Vergleich auf einem Smartphone im eingerichteten Mailprogramm öffnen und Entwurf prüfen.

### [2026-12-28] SOS IT · Direktanruf
- [x] ✅ 28.12.2026 Codex, lokales Chromium, 320/375/1440 px, DE/EN mit simulierter Kontaktprüfung. Ohne Freigabe und nach Kontaktwechsel kein Anrufziel. Nach Freigabe zeigt der Anruflink auf die separate Geschäftsnummer. Beide Ziele am 28.12.2026 mit getrennten Testnummern erneut geprüft.
- [ ] Auf einem Smartphone nach erfolgreicher Prüfung «Daniele anrufen» antippen und die Nummer im Telefondialog prüfen. Kein Anruf nötig.

### [2026-12-28] SOS IT vor KI-Nutzung
- [x] ✅ 28.12.2026 Codex, Chromium 375/1440 px, simulierte API. Beim Öffnen und bei falscher E-Mail keine KI-Anfrage. Nach erfolgreicher Prüfung öffnet die Störungsmeldung. KI nur über explizites Absenden. Beim Kontaktwechsel werden Frage, Antwort, Meldung und WhatsApp-Link entfernt. Live-API weist direkte KI-Anfrage ohne Kontakt ab.

### [2026-12-28] Kundenprüfung vor WhatsApp und SOS IT
- [x] ✅ 28.12.2026 Codex, lokales Chromium, 375 und 1440 px, simulierte API. Falsche Adresse bleibt gesperrt. Freigabe mit Empfangsadresse, Sprachwechsel, Änderung sperrt erneut, Testversand ohne externe Mail. Produktive Datenbank mit zwei aktiven Mitarbeitenden und einer unbekannten Adresse gleicher Domain geprüft.
- [ ] Übergabe aus einer angemeldeten Enterprise-Sitzung am Empfang prüfen.

### [2026-12-27] KI-Hilfe vor SOS IT
- [x] ✅ 27.12.2026 Codex, lokales Chromium, 375 und 1440 px. KI-Ausfall simuliert, WhatsApp und SOS verfügbar. Übernahme der Frage ohne Versand, anschliessend separater Formularversand mit Testantwort und Wiederholung ohne neue Fall-ID. Live-KI zur Zutrittskontrolle auf Deutsch geprüft.
- [ ] Bei nächstem regulärem Supportfall internen Diagnoseabschnitt der E-Mail prüfen.

### [2026-12-27] SOS IT unter /sos/
- [x] ✅ 27.12.2026, Codex, lokales Chromium mit 375 und 1440 px. SOS IT geöffnet, Sprache gewechselt, bei simuliertem Versandfehler WhatsApp sichtbar, erneuter Versand mit identischer Fall-ID. Live-API mit technischem Testfall ohne E-Mail auf Übernahme und Abschluss geprüft.
- [ ] Testalarm mit beiden Empfängern koordinieren. Genau eine E-Mail an beide, Fall übernehmen und abschliessen. Status im Kundenbrowser kontrollieren.


### [2026-12-14] Passwort-Reset-Link funktioniert auf PC und Handy (/auth/callback)
Why: Die Seite reichte den Link nur an die App weiter (`prometheus://`). Am PC gab es keine App, ein Reset war dort unmöglich, und abgelaufene Links zeigten nur „Invalid link“ ohne Grund. Jetzt: Passwort direkt auf der Seite setzen (PC, iPhone, Android als Rückfall nach dem App-Versuch), echter Grund bei abgelaufenem/benutztem Link, Token wird aus der Adresszeile entfernt. Deutsch bei deutscher Browsersprache, sonst Englisch.
Rückweg: `git revert` des Commits, `src/pages/AuthCallback.jsx` ist die einzige Code-Datei.
- [x] Lokal (vite dev, Chrome): abgelaufener Link → „Link abgelaufen“ mit Grund; ohne Token → „Ungültiger Link“; Reset-Link → Formular, Adresszeile ohne Token; zu kurz / ungleich → Hinweise, Knopf aus; Absenden mit falschem Token → „Dieser Link ist nicht mehr gültig …“; Bestätigungs-Link → „Konto bestätigt“. — ✅ 2026-12-14, Thomas (Claude, Chrome, localhost)
- [ ] Live am PC: in der Android-App „Passwort vergessen“ für `tomturbo69+qa1127a@gmail.com`, Mail am PC öffnen, neues Passwort setzen → „Passwort geändert“; danach in der App mit dem neuen Passwort einloggen.
- [ ] Live am Android-Handy: Reset-Link in Gmail antippen → App öffnet sich wie bisher (Passwort in der App setzen).
- [ ] Live: denselben Link ein zweites Mal öffnen → „Link abgelaufen“.

### [2026-12-12] Umzugsseite prometheus.coach/umzug/
Why: Studiobesitzer zweifeln nicht am Produkt, sondern am Wechsel (Datenchaos, Angst vor Verlust). Die Seite verkauft den Umzug als Dienstleistung: Sorgen und Antworten, vier Schritte, was mitkommt, ohne Risiko. Öffentlich, in der Sitemap, verlinkt aus der Umstieg-Karte auf /schweiz/.
Rückweg: `src/pages/UmzugPage.jsx` und die Einträge `/umzug` in routes.jsx, vite.config.js, render.yaml, sitemap.xml entfernen, Link „So läuft der Umzug“ in SchweizPage.jsx entfernen.
- [x] Lokal (vite preview): Hero, Sorgen, Ablauf, Was mitkommt, Ohne Risiko und Schluss sauber; „Umzug anfragen“ öffnet das Formular mit vorgewähltem „Umstieg und Datenübernahme“. — ✅ 2026-12-12, Daniele (Claude, Chrome, localhost), Formular nicht abgeschickt
- [ ] Live: prometheus.coach/umzug/ öffnet, Formular einmal mit `[QA]`-Namen abschicken, Anfrage kommt mit Quelle „prometheus.coach/umzug“ an.
- [ ] Live: prometheus.coach/schweiz/, Karte „Wir übernehmen die Migration deiner Daten“: Link „So läuft der Umzug“ führt auf /umzug/.

### [2026-12-11] Gym-Knöpfe: „Book a call“ statt „30 Tage testen“
- [ ] https://prometheus.coach: Hero-Knopf, Preiskarten und Schluss-Knopf heissen „Book a call“ und öffnen eine Mail an management@ mit Betreff „Prometheus Enterprise: book a call“; nirgends „30 days“.
- [ ] https://prometheus.coach/schweiz/: Kopfzeile „Termin vereinbaren“, kein „30 Tage selbst testen“ mehr.

### [2026-12-07] Zone-4-Performance-Deck unter prometheus.coach/z4p, mit Code
Why: Präsentation bei Zone 4 Performance (Winterthur) am 8.12.2026, gleiches Gerüst wie SPORTORT, dazu Folien Reha/Return-to-Sport und Teams. Unverlinkt, noindex, Disallow, kein Cookie-Banner. Code bei Daniele.
Rückweg: `public/decks/z4p.json` entfernen, dann zeigt `/z4p` „Diese Präsentation gibt es nicht“; die Route-Einträge in routes.jsx, vite.config.js, render.yaml, robots.txt, main.jsx zurücknehmen.
- [x] Lokal (vite preview): Code öffnet, Folien 1, 2, 5, 6 und 11 sauber, Reha- und Team-Bild lesbar. — ✅ 2026-12-07, Daniele (Claude, Chrome, localhost)
- [x] Live (da056ae): prometheus.coach/z4p zeigt die Code-Maske mit Bildfolge und Auge im Feld. — ✅ 2026-12-07, Daniele (Claude, Chrome, live)
- [x] Lokal (vite preview): neue Folie 7 «Pfadi Winterthur» sauber, drei Spalten, nichts abgeschnitten. — ✅ 2026-12-07, Daniele (Claude, Chrome, localhost)
- [ ] Live mit Code: 12 Folien durchblättern, Bild auf Folie «Reha» öffnet im Vollbild.
- [ ] `/sportort` öffnet weiter mit seinem Code.

### [2026-12-04] Chrome speichert den Präsentations-Code
Why: Owner will den Code schnell zur Hand; das Feld war autocomplete="off" ohne Benutzername, Chrome bot nichts an. Jetzt Benutzername deck-<slug> (versteckt) + Passwortfeld.
Rückweg: Felder in Gate (DeckPresentation.jsx) zurück auf autocomplete="off".
- [ ] Live: prometheus.coach/sportort, Code eingeben, Chrome fragt „Passwort speichern?“, nach dem Speichern in neuem Tab füllt Chrome den Code ein.

### [2026-12-04] Code-Maske der Präsentationen mit Gym-Bildfolge aus dem Coach-Login
Why: Owner: hinter das Code-Feld gehört dieselbe Bildfolge wie beim Prometheus-Coach-Login. 11 eigene Renderings in public/login/, Überblendung alle 8 s, langsamer Zoom, bei reduzierter Bewegung nur das erste Bild. Gilt für alle Decks mit Code (sportort, praesentation/?d=…).
Rückweg: <GateBackdrop /> in DeckPresentation.jsx entfernen, Maske ist wieder einfarbig.
- [x] Lokal (vite preview): /sportort zeigt die Garage mit Bergblick hinter der Maske, nach 8 s Wechsel zur Turnhalle, Feld lesbar. — ✅ 2026-12-04, Daniele (Claude, Chrome, localhost)
- [x] Live (3330e67): prometheus.coach/sportort zeigt die Bildfolge hinter der Maske. — ✅ 2026-12-04, Daniele (Claude, Chrome, live)

### [2026-12-04] SPORTORT-Deck unter prometheus.coach/sportort, mit Code, Live-Links und Vollbild-Screenshots
Why: Präsentation bei SPORTORT Wallisellen mit Live-Sprung in Enterprise (Xcellent) und Coach. Das Deck bringt sein eigenes `deck.css` mit; Links in Folien öffnen einen neuen Tab und blättern nicht; Bilder mit Klasse `zoom` öffnen im Vollbild (X, Klick oder Escape schliesst). Bestehende Decks ohne `css` und ohne `zoom` bleiben unverändert. Unverlinkt, noindex, Disallow, kein Cookie-Banner.
Rückweg: `public/decks/sportort.json` entfernen, dann zeigt `/sportort` „Diese Präsentation gibt es nicht“; die Route-Einträge in routes.jsx, vite.config.js, render.yaml, robots.txt, main.jsx zurücknehmen.
- [x] Lokal (vite preview): Code-Maske, richtiger Code öffnet, 11 Folien durchgeblättert, Screenshot Folie 2 öffnet im Vollbild und schliesst mit X, Klick auf Live-Link blättert nicht weiter. — ✅ 2026-12-04, Daniele (Claude, Chrome, localhost)
- [x] Live nach dem Deploy (390f673): prometheus.coach/sportort mit Code geöffnet, Folie 2 Screenshot im Vollbild und mit X geschlossen; /balboa, /studios/, /praesentation/ weiter 200. — ✅ 2026-12-04, Daniele (Claude, Chrome, live)
- [ ] Am Beamer: Live-Link „Enterprise“ öffnet Xcellent im neuen Tab, Coach-Links mit eingeschalteter Team-Demo.
- [ ] Verschlüsselte Decks unverändert: `/balboa` und `/praesentation/?d=scl-tigers` wie bisher.

### [2026-11-12] Balboa-Deck offen unter prometheus.coach/balboa, ohne Code
Why: Owner will das Balboa-Deck ohne Zugangscode teilen. `encrypt-deck.mjs --open` schreibt die Folien unverschlüsselt (Sprechernotizen entfernt), `/balboa` zeigt sie sofort. Ohne Xcellent-Zahlen: Folien „Im Betrieb bewiesen“ und „Gewünscht am Morgen“ sind weggelassen (`--skip beweis,tempo`). Unverlinkt, noindex, Disallow, kein Cookie-Banner.
Rückweg: `public/decks/balboa.json` entfernen, dann zeigt `/balboa` „Diese Präsentation gibt es nicht“.
- [x] Lokal (vite preview): `/balboa` öffnet ohne Code-Feld, → blättert, Zähler 3 / 16, keine Seitenfehler, kein „Xcellent“ und keine Notizen in `balboa.json`. — ✅ 2026-11-12, Daniele (Claude, Playwright, Chrome, localhost)
- [x] Live nach dem Deploy (61d70ba): prometheus.coach/balboa öffnet ohne Code, → blättert, Zähler 3 / 16, keine Seitenfehler; übrige Seiten (/studios, /pricing, /growth) weiter 200. Die ersten Minuten nach dem Deploy kam auf `/balboa` (ohne Schrägstrich) noch eine 404 aus dem Zwischenspeicher, danach 200. — ✅ 2026-11-12, Daniele (Claude, Playwright, Chrome, live)
- [ ] Handy und Tablet: prometheus.coach/balboa, Swipe, Vollbild.
- [ ] Verschlüsselte Decks unverändert: `/praesentation/?d=scl-tigers` fragt weiter nach dem Code.

### [2026-11-11] Rollen und Rechte: GmbH vertreibt unter Lizenz, Christopher Linter Geschäftsführer
- [x] /impressum/ → unter Anbieter „Geschäftsführer: Christopher Linter“, „Verantwortlich für den Inhalt“ = Christopher Linter — ✅ 2026-11-11, Daniele (Chrome, live): beide Zeilen so sichtbar
- [ ] /about/ → Daniele Pauli als Gründer und Entwickler, Peakforce GmbH verkauft und betreut in der Schweiz unter Lizenz
- [ ] /terms/ Ziffer 6 → Software sowie Name und Logo Prometheus gehören Daniele Pauli, lizenziert an die GmbH
- [ ] /unterlagen/ und Business-Case-Seite unten → „Daniele Pauli · Gründer und Entwickler von Prometheus“, kein „CEO“ mehr
- [ ] Startseite EN, Fusszeile → „Software from Switzerland, for Switzerland.“ statt „Built by Peakforce Solutions“


### OFFEN — Verschlüsselte Präsentationen auf /praesentation/ (2026-11-05)
`prometheus.coach/praesentation/?d=ehc-biel` und `?d=crossfit-bangkok`: Code-Maske erscheint, falscher Code zeigt einen Fehler, richtiger Code öffnet Folie 1. Pfeiltasten, Klick und Wischen blättern, F schaltet Vollbild, Neuladen bleibt auf derselben Folie ohne neue Abfrage. Im Quelltext stehen keine Sprechernotizen. Am Beamer einmal bis zum Ende durchklicken.
Seit 2026-11-06 steht bei `crossfit-bangkok` nirgends mehr „team member“ oder „our team“, die Folien 11 bis 14 nennen nur noch „Thomas“. Prüfen: alter Code öffnet weiterhin, diese Folien ohne Lücke oder Umbruchfehler.

### OFFEN — Studio Light kostet überall 99 statt 79 (2026-11-05)
`/pricing/`, `/studios/`, `/faq/`, die Startseite, `/compare/`-Seiten und `/unterlagen/` zeigen $99 und $990 (CH-Texte CHF 99). Der Kalkulator rechnet im Studio-Modus mit 99. Coach-Grösse 60 bleibt bei $79. Die App zeigt und verrechnet noch 79, bis die neuen Stripe-Preise eingetragen sind.

### OFFEN — Datenschutzerklärung: Datenstandort Zürich statt Singapur (2026-11-05)
`prometheus.coach/privacy` (bzw. die Route der Datenschutzerklärung) öffnen: „Last updated: November 5, 2026“; Abschnitt 5 nennt „Supabase (Zurich region)“, Abschnitt 7 „Zurich, Switzerland, AWS region eu-central-2“. Auf der Seite kommt „Singapore“ nicht mehr vor.

### OFFEN — /unterlagen/?c=<token>: vertrauliche Unterlagen nach unterschriebener NDA (2026-11-01)
Inhalt kommt aus website-nda-sign (prometheus-admin, materials.ts), nur für eine unterschriebene NDA mit material_key.
- [ ] /unterlagen/ ohne oder mit falschem `c`, oder mit dem Link einer noch nicht unterschriebenen NDA → nur „Vertrauliche Unterlagen.“, kein Inhalt.
- [ ] NDA mit „Unterlagen für den Strategietag“ unterschreiben, „Zu den Unterlagen“ → Seite im Business-Case-Look: Hero, Auftrag, Peakforce in Kürze, Produkte, Screens, 12 Möglichkeiten, Entscheide, Team, Fragen, Organisation.
- [ ] Am iPhone durchscrollen → nichts abgeschnitten, Screens lesbar.
- [x] Interessentennamen stehen nicht im öffentlichen Bundle. ✅ 2026-11-01, Claude für Daniele: `grep "Prime Time|Empower Station|Hasslach" dist/` ohne Treffer; lokale Vorschau mit unterschriebener [QA]-NDA zeigt alle Abschnitte.

### OFFEN — /nda/?c=<token>: NDA am Bildschirm unterschreiben (2026-10-29)
Gegenstück zu Forge → Enterprise → NDAs (prometheus-admin, fn website-nda-sign); volle Schritte dort in TESTING.md.
- [ ] /nda/ ohne oder mit falschem `c` → „Link nicht gefunden.“
- [ ] Link einer [QA]-NDA am iPhone → Text lesbar, Unterschrift mit dem Finger zeichnet ohne die Seite zu scrollen, „Neu“ leert das Feld.
- [ ] Unterschreiben → „Danke“, Knopf „Zu den Unterlagen“; Seite neu laden → wieder „Danke“, kein zweites Unterschreiben.
- [ ] Quelltext von /nda/ → `noindex`; robots.txt enthält `Disallow: /nda`.

- [ ] **Standort-Prognose `/prognose/` für eine Gym-Übernahme (2026-12-06)** (live, Chrome Desktop + iPhone Safari):
  1. `prometheus.coach/prognose/` öffnen → dieselbe Sperre wie `/sportort` (Gym-Bilder wechseln im Hintergrund, dunkle Karte, Passwortfeld; Browser bietet Speichern an). Falscher Code → „Dieser Code stimmt nicht.“
     Richtiger Code (bei Daniele, seit 2026-12-07 neu; Gross-/Kleinschreibung egal) → Tool öffnet sich; Neuladen im selben Tab ohne Code, neuer Tab fragt wieder. Alter Code geht nicht mehr. `/sportort` sieht unverändert aus. Im Codefeld rechts ein Auge: antippen → Code sichtbar, nochmals → verborgen (gilt auch für `/sportort` und `/growth`).
  2. Drei Karten Vorsichtig / Basis / Ambitioniert mit Kapitalbedarf, EBITDA Jahr 1 und 5, Kassenstand, Rückzahlung.
     Regler „Night 17–22“ ziehen → alle Zahlen, Grafik und Tabelle folgen sofort.
  3. Personal Training → „Pro Session“ / „Pauschale“ / „Mix“ umschalten → Zeile „PT extern“ in der Erfolgsrechnung ändert sich.
  4. „Link mit diesen Werten kopieren“ → Link in privatem Fenster öffnen (nach Code) → geänderte Werte sind da.
  5. Quelltext enthält `noindex, nofollow`; `/robots.txt` hat `Disallow: /prognose`.
  6. Handy: Regler oben, Ergebnis darunter, keine horizontale Scrollleiste ausser in den Tabellen.
  7. **Konkurrenz (seit 2026-12-06):** Abschnitt „Konkurrenz im Umkreis von 1 km“ → Karte mit orangem Punkt St. Annagasse 9,
     gestricheltem 1-km-Kreis und blauen Punkten (dunkel = hoch, hell = gering); Punkt antippen → Name, Distanz, Preis.
     Tabelle „Nach Grad“ / „Nach Distanz“ umschalten. SWOT „PT extern: Monatspauschale (empfohlen)“.
  8. **Ein Raum (seit 2026-12-06):** Miete und Objekt → Trainingsfläche 120 m², Personen gleichzeitig 18. Belegung zeigt
     pro Zeitfenster Gym, PT und Kurse getrennt; Basis Jahr 3 abends „überbelegt“. Regler „Kurse pro Woche“ senken → Abend wird grün.
  9. **Pauschalen ohne Starter (seit 2026-12-06):** Personal Training → Anteil Starter 0 %, Day 45 %, Full 55 %,
     „Ø Pauschale pro Trainer: CHF 1'530“. Anteil Starter auf 20 % ziehen → Ø sinkt, Mietdeckung sinkt mit.
  10. **Zeitplan (seit 2026-12-06):** unter dem Titel „Raum frei ab Oktober 2027 … Eröffnung im Januar 2028“.
     Regler „Umbau bis Eröffnung“ auf 5 → „März 2028“.
  11. **Mietfrei (seit 2026-12-07):** Regler „Mietfreie Monate“ steht auf 3. Auf 0 ziehen → Kapitalbedarf steigt um rund
     CHF 30'000 (3 × 10'000 Miete netto). Auf 6 → Zeile „Miete Gym“ im Jahr 1 sinkt um rund CHF 30'000.
  12. **Depot und Mietstaffel (seit 2026-12-07):** Karten zeigen „Depot 60’000“ im Kapitalbedarf. Schalter „Physio hinterlegt
     seinen Anteil“ aus → Depot 120’000. „Mietstaffel“ ein → fünf Regler 30/20/10/0/0 %, „Miete Gym“ Jahr 1 in der Erfolgsrechnung sinkt.
  13. **Kapital-Warnung (seit 2026-12-07):** über den drei Karten ein farbiger Kasten „Forecast: Kapitalbedarf liegt … über dem Kapitalrahmen“ mit
     Kapitalrahmen (Verhandlungsbasis), empfohlenem Kapital und Reserve in Monaten Fixkosten. Kapital-Regler hochziehen bis über den empfohlenen Betrag → Kasten wird grün.
  14. **Positionierung (seit 2026-12-07):** unter „Folgerungen“ der Block „Positionierung: wer den Umsatz trägt …“ mit
     Umsatzträger, Alleinstellung, Was gegen uns spricht, Chance Gewichtheben. BLG in der Tabelle: Coaching 1 Punkt, „Keine Kompetenz im Gewichtheben“.
  15. **Trend versus Kompetenz (seit 2026-12-07):** unter den drei Karten der Abschnitt „Trend versus Kompetenz“ mit zwei Spalten,
     Reglern und Tabelle „ohne Aufbaukosten / mit Kompetenz-Aufbau / Differenz“. Schalter „Im Modell einrechnen“ aus → Karten oben
     zeigen weniger Kapitalbedarf, Tabelle zeigt Differenz 0.
  17. **Parkplätze für Kunden (seit 2026-12-07):** Miete und Objekt → „Parkplätze dazu mieten (für Kunden)“, „Plätze am Wochenende vermietet“ steht auf 0. Auf 10 ziehen → Erfolgsrechnung zeigt „Parkplätze (Wochenendvermietung)“.
  18. **Marketing selbst gemacht (seit 2026-12-07):** Personal und Betrieb → Marketing laufend CHF 500, Kosten pro Neumitglied CHF 50; Investition → Eröffnung CHF 5'000. Erfolgsrechnung Basis Jahr 1 „Marketing, Akquise“ rund 17'000.
  19. **Kosten nach Daniele (seit 2026-12-07):** Erfolgsrechnung Basis Jahr 1: Reinigung 2’400, Unterhalt Geräte 0, Honorar Daniele 3’000, Group-Instruktoren 0, Personal (Leitung, Trainer/in) rund 142’000. Investition: Regler „Bürstenreiniger mit Heisswassertank“. Unten „To-do“ mit Verantwortlichen.
  20. **Honorar Daniele (seit 2026-12-07):** Investition → „Daniele Aus- und Aufbau Vollzeit“ 6 Mt. × CHF 8’000, laufend fix CHF 3’500 plus 3 % Umsatz; Erfolgsrechnung Zeile „Honorar Daniele“ Basis Jahr 1 rund 58’000. Zeitplan nennt Livit-Bestätigung. To-do: Fritz Maurer, Daniele (mit Bedingung), Patrick.
  21. **Livit-Zahlen (seit 2026-12-07):** Miete und Objekt → Nettomiete CHF 15’965, Nebenkosten CHF 2’100 (Hinweis Akonto 1’416). Zeitplan nennt Livit-Mail; To-do beginnt mit „Livit antworten“.
  22. **Nachfrage (seit 2026-12-07):** Abschnitt Konkurrenz: unter der Positionierung Kasten „Nachfrage“ mit Suchtabelle (powerlifting zürich 10 … personal trainer zürich ~1’500–2’000) und Vereinszahlen.
  16. **Raumbild entfernt (2026-12-07):** kein Bild unter dem Zeitplan; „Offene Punkte“ nennt die unfertige Raumvisualisierung (Maschinen und Squat-Ständer fehlen).
  - ✅ lokal 2026-12-06, Claude (Chrome, `vite preview`): Code-Sperre falsch/richtig, drei Szenarien, Erfolgsrechnung,
    Kennzahlen, Belegung, PT-Vergleich, SWOT geprüft. Live und Handy offen.

- [ ] **Business Case `/business-case/` für Berater, Partner, Investoren (2026-10-29)** (live,
  Chrome Desktop + iPhone Safari): `prometheus.coach/business-case/` öffnen → Hero „Das
  Betriebssystem für Fitnessbetriebe.", Eyebrow „Business Case · Oktober 2026". Niemand wird
  persönlich angesprochen, kein „du" auf der ganzen Seite. Blöcke: Executive Summary (6 Zeilen +
  4 Kennzahlen), Ausgangslage, Vier Produkte, Erlösmodell, Kostenstruktur (97–99 % / 85 %),
  Szenariorechner, Marktpotenzial (CH 1/3/5 % = CHF 41’832 / 128’484 / 215’136), Marktzeitpunkt,
  Wettbewerbsposition, Produkt, Stand Oktober 2026, Referenzbetrieb, Go-to-Market, Meilensteine,
  Strategische Partner, Team, Kontakt.
  0. **Zugang (seit 2026-10-30):** Erst kommt eine Anmeldeseite wie bei Enterprise (wechselnde
     Gym-Bilder, Glaskarte, „Business Case · Vertraulich", Feld E-Mail-Adresse). Fremde Adresse →
     rote Zeile „Für diese Adresse ist kein Zugang hinterlegt …". Eingeladene Adresse (auch mit
     Grossbuchstaben/Leerzeichen) → Dokument öffnet. Seite neu laden → bleibt offen (gleicher
     Browser). Im Quelltext der Seite steht kein Text des Business Case.
     - Lokal (vite preview, Chrome) von Claude geprüft 2026-10-31: fremd@example.com abgewiesen,
       „ Management@Prometheus.coach " öffnet das Dokument. Live offen.
  1. Rechner: 25 Standorte, Studio, 1’000 Mitglieder, 2 % → Lizenzen CHF 74’700, Abonnements
     CHF 27’500, zusammen CHF 102’200. Regler ziehen → Zahlen folgen sofort.
  2. Quelltext enthält `noindex, nofollow`; `/robots.txt` hat `Disallow: /business-case`.
  3. Handy: keine horizontale Scrollleiste.

- [ ] **CrossFit-Seite `/crossfit/` (vorher `/asia/`) für Boxen und PT-Studios (2026-10-26)** (live,
  Chrome Desktop + iPhone Safari): `prometheus.coach/crossfit/` öffnet mit der
  Box-Halle (Palmen, Skyline), H1 „Your whole box in one system. $99 a month.
  Everything in it.". Blöcke: Kurse buchen, Member-App mit drei iPhones
  (Klick vergrössert), Beitritt per Code + Bezahlen, Coach Web (Screen
  vergrössert), Empfang/POS, Region mit SGD/MYR/THB/IDR/PHP/VND/USD, Preis
  $99/$990. Kein INR, kein „no card", nichts von In-App-Mitgliedschaftskauf.
  „Try it for 14 days" führt auf `app.prometheus.coach/onboarding?plan=studio_light`.
  Anfrageformular ist englisch, kommt mit Quelle `prometheus.coach/crossfit` an;
  `?for=Test%20Box` setzt „Prometheus for Test Box.". Quelltext enthält
  `noindex`, `/crossfit` steht nicht in der Sitemap. Gegencheck: Formular auf
  `/schweiz/` und `/fussball/` weiterhin deutsch („Anfrage senden", „Telefon").
  Lokal vorgeprüft 2026-10-26 (Vorschau-Build, Chrome): alle Blöcke rendern,
  kein horizontales Scrollen, Formular englisch. Live noch offen.

- [ ] **Eishockey-Seite auf Französisch, Italienisch, Englisch (2026-11-18)** (live,
  Chrome Desktop + iPhone Safari): `prometheus.coach/hockey-sur-glace/`,
  `/hockey-su-ghiaccio/` und `/ice-hockey/` zeigen die Eishockey-Seite ganz in
  ihrer Sprache: H1, Knöpfe, Garderoben-Satz, alle sechs Blöcke, Spieler-App,
  „Aus Zürich“-Block, Schluss, Formular (Themen, Felder, Danke-Text),
  „Agrandir/Ingrandisci/View full size“ und „Données de démonstration…“ im Zoom.
  Französisch mit schmalem Leerschlag vor : ? und in « ». Fusszeile FR/IT kurz
  in der eigenen Sprache. Oben rechts neben dem Logo DE · FR · IT · EN, jeder
  Link öffnet die andere Sprache. In WhatsApp geteilt zeigt jeder Link sein
  Vorschaubild in der eigenen Sprache. `/eishockey/` sieht aus wie vorher, nur
  mit FR · IT · EN in der Leiste. Anfrage kommt mit Quelle
  `prometheus.coach/hockey-sur-glace` usw. an, `?fuer=HC%20Test` setzt den
  Schlusssatz („Prometheus pour HC Test.“). Seit 2026-11-19 zeigt
  `/hockey-sur-glace/` die App auf Französisch (Tableau, Assistant d’équipe mit
  8 brouillons, Hockey Relève Est, Calendrier, Soulevé de terre à la trap bar,
  Saisir une blessure); jeder Screen öffnet gross, kein deutsches Wort, kein
  „Elitos“. Seit 2026-11-19 ebenso `/hockey-su-ghiaccio/` auf Italienisch
  (Board, Assistente di squadra mit 8 bozze, Hockey Giovanili Est, Stacco con trap
  bar, Registra infortunio). EN zeigt die deutschen Screens, die drei iPhones überall.
  Lokal vorgeprüft 2026-11-18 (Vorschau-Build, Headless-Chromium): drei Seiten
  rendern, Formular öffnet, kein horizontales Scrollen auf 390 px. Live offen.

- [ ] **Eishockey-Seite `/eishockey/` (öffentlich, 2026-10-22)** (live, Chrome
  Desktop + iPhone Safari): `prometheus.coach/eishockey/` öffnet mit dem
  Arena-Foto (langsamer Zoom), H1 „Jeden Morgen wissen, wer bereit ist.".
  Garderobe mit dem Problem-Satz (Eiszeiten, Kraftraum auf Papier), dann fünf
  Blöcke mit echten Screens aus „HC Seewald U20 Elit": Board, Spielplan,
  Schnellkraft (VBT mit Stangenweg), Wochenplan mit Stürmer/Verteidiger/
  Torhüter und Team-Assistent, Return-to-Play (Off-Ice, Eis ohne Kontakt).
  Keine Schlittschuhe im Kraftraum, kein echter Clubname. Seit 2026-10-23
  nach dem Board: Block „KI-Assistent" (echte Antwort im Wochenplan, fünf
  Entwürfe) und „Ein Club, alle Mannschaften" (Verbandsansicht 1004 Spieler,
  39 Teams). Garderobe: alle Hände mit fünf Fingern, kein Wappen am Knie.
  Klick auf jeden Screen und jedes Handy öffnet ihn bildschirmfüllend und
  lesbar (auch auf /fussball/), Klick oder Esc schliesst, Seite scrollt
  danach wieder. Jeder App-Screen trägt „Demo-Daten, fiktiver Club" (auch
  im Zoom); Club-Block beginnt mit „Von der U9". Spieler-App mit drei
  iPhones, Block „Aus Zürich" auf dem Bergsee. Anfrage kommt mit Quelle
  `prometheus.coach/eishockey` an, `?fuer=HC%20Test` setzt den Schlusssatz.
  Gegencheck `/fussball/` nach dem Umbau auf die gemeinsame Vorlage: sieht aus
  wie vorher, Anfrage-Quelle weiter `prometheus.coach/fussball`.

- [ ] **Fussball-Seite `/fussball/` (öffentlich, 2026-10-22)** (live, Chrome
  Desktop + iPhone Safari): `prometheus.coach/fussball/` öffnet mit dem
  Stadion-Foto, das langsam hineinzoomt (einmal, kein Vor-/Rücklauf), H1
  „Jeden Morgen wissen, wer bereit ist.". Darunter Kabine mit dem Problem-Satz,
  vier Blöcke (Staff/Board, Spieltag/Saison, Kraftraum/Programm,
  Return-to-Play) mit je einem echten Screen aus dem Demo-Kader „FC Seewald
  U18" — kein Hockey, kein echter Clubname, kein RPE. Danach Block „Spieler-App"
  mit drei iPhones (Trainingswoche, Back Squat mit Anleitung, Statistik mit
  Readiness); Hover vergrössert ein Handy, auf dem iPhone nichts abgeschnitten. Block „Aus Zürich" auf
  dem Alpen-Foto. Nav-Knopf „Anfrage" springt zum Schluss. „Anfrage senden"
  öffnet das Formular in der Sie-Form (Verein statt Studio); eine
  `[QA]`-Anfrage kommt bei management@ mit Quelle `prometheus.coach/fussball`
  an. `?fuer=FC%20Test` → Schluss „Prometheus für FC Test.", im
  Seitenquelltext steht kein Clubname. Seite in der Sitemap, Vorschau in
  WhatsApp zeigt das Stadion-Bild. Gegencheck `/schweiz/`: Formular sieht aus
  und sendet wie vorher (Quelle `prometheus.coach/schweiz`, auf `/club/`
  `prometheus.coach/club`).

- [ ] **Neue Coach- und iOS-Screens nach dem Redesign (2026-10-17)** (live,
  Chrome + iPhone): `/coach/` zeigt im Hero das helle Coach-Dashboard („Good
  morning, Daniele"), darunter Sales-Pipeline ohne Call-Link, Bibliothek mit
  Übungsvideos plus iPhone (Push Session), Kundenliste und Rechnungsliste als
  helle Standbilder (keine dunklen Scroll-Videos mehr). `/nutrition/`,
  `/payments/`, `/video-review/`, `/sales-assistant/`: Hero-Bilder hell und
  scharf, Handys zeigen die iOS-App. `/schweiz/`: Block „Mitglieder-App" zeigt
  zwei iOS-Screens (Workout, Trainingswoche). Auf dem iPhone: nichts
  verpixelt, keine doppelte Dynamic Island im Handy-Rahmen.

- [-] **Teamsport-Präsentation (2026-10-16)** (live, Chrome am Präsentations-
  Laptop + Beamer): `prometheus.coach/praesentation-team/?fuer=ZSC%20Lions`
  öffnet Folie 1 mit „für ZSC Lions", kein Cookie-Banner. Pfeil rechts,
  Leertaste und der Presenter-Clicker blättern vor, Pfeil links zurück, F
  schaltet Vollbild. Folie 2 nennt keine frühere Rolle beim Club (Satz am
  2026-10-17 gestrichen, er war falsch). Folien 4 und 6 zeigen echte Screenshots aus dem
  Team-Demo. Neu laden bleibt auf derselben Folie (#n in der Adresse).
  Seit 2026-10-17: Klick auf einen Screen öffnet ihn gross, jede Taste oder
  ein Klick schliesst ihn (am Beamer bei den Folien mit zwei Screens prüfen).
  VBT hat zwei Folien (Kamera statt Gerät; Schnellkraft mit Zonen-Leiste),
  die Schweiz-Folie heisst „Aus Zürich, nicht aus Übersee".
  Alle Screens neu im aktuellen Design (schwarz, ohne Flammen-Wasserzeichen,
  das nur für die Aufnahme ausgeblendet ist), Deutsch.
  Seit 2026-10-17 mittags: jede Kapitel-Folie Text links, genau ein Screen
  rechts, alle Screens gleich gross (volles App-Fenster 1418 x 840). VBT hat
  eine eigene Folie mit dem getrackten Lift hochkant. Kapitel 07 hat zwei
  iOS-Folien (Training, Ernährung), Team-Folie vor dem Vorschlag, Kapitel-
  Leiste unten. 25 Folien.
  Seitenquelltext enthält den Clubnamen nicht; `robots.txt` sperrt den Pfad.
  ⛔ 2026-11-14, Daniele: obsolet — Testaudit 2026-11-14: Funktion ersetzt/entfernt oder durch späteren bestandenen Eintrag abgedeckt. Begründung je Schritt in prometheus-admin docs/TESTAUDIT_2026-11-14.md
- [ ] **Schweiz-Seite `/schweiz/` (öffentlich) + `/club/` für Anas (2026-10-16)**
  (live, iPhone Safari + Chrome Desktop): `prometheus.coach/schweiz/` öffnet mit
  „Dein ganzes Studio in einem System. CHF 149, 249 oder 399 im Monat.". Das
  Nacht-Gym zoomt **einmal langsam hin** und bleibt stehen (kein Zurückzoomen).
  Küchentisch, Handy-Anmeldung und Tür laufen stumm vorwärts im Loop, ohne
  sichtbaren Sprung, auch auf dem iPhone. Keine Frau mit Kurzhanteln mehr, bei
  der Mitglieder-App zwei echte App-Screens. Block „Jedes Studio läuft anders"
  mit Mit Empfang / Ohne Personal / Beides. Mahnwesen als 5 Stufen bis
  „Zutritt sperren – nur wenn du es einschaltest". Rechner: Beträge eintragen →
  „Heute" summiert, Tarif-Knöpfe wechseln, Ersparnis pro Jahr erscheint.
  Schweiz-Block zeigt „Daten in Zürich". Ohne `?n=` „Lass uns reden.", **kein**
  Satz über Anas. `prometheus.coach/club/?n=Marco` zeigt dieselbe Seite mit
  „Marco, lass uns reden." und „Anas hat dir diesen Link geschickt.". Quelle von
  `/schweiz/` ohne `noindex`, `/club/` mit `noindex`, beide canonical
  `/schweiz/`. `/schweiz/` steht in der Sitemap, robots.txt hat kein
  `Disallow: /club` mehr. Link in WhatsApp → Vorschau mit Titel und Nachtbild.

- [ ] **Startseite ohne Pilot, mit Gym-Preisen (2026-10-04)** (live, Chrome +
  Safari + iPhone): `prometheus.coach` H1 „Software for gyms, studios and
  boxes. Everything in it, from €149 a month.", Desk-Screenshot im Hero. Das
  Wort „pilot" kommt nirgends vor (Strg+F). Preisblock zeigt Starter €149,
  Studio €249, Pro €399 /mo per location. „Try it 30 days" und „Start free"
  in der Nav führen auf `enterprise.prometheus.coach/auth/register`, „Log in"
  auf die Gym-App. Unten „Not a gym?" mit Coach → `/coach/` und Studio Light
  → `/studios/`. Footer-Spalte „For gyms": Gym software, Gym pricing, Gym log
  in, Studio Light. Auf `/coach/` zeigen Nav-Login/Signup weiter auf die
  Coach-App. Geteilter Link von `/` zeigt das neue Vorschaubild mit €149.
- [-] **Enterprise-Startseite (2026-10-04)** (live, Chrome + Safari + iPhone):
  `prometheus.coach` öffnet mit „Software for gyms and gym chains", HQ-
  Screenshot, Pilot-CTA (Mail an management@). Unten zwei Türen: Studio
  Light → `/studios/`, Coaches → `/coach/`. Nav: For chains · For studios ·
  For coaches · Pricing. `/coach/` zeigt die frühere Coach-Startseite mit
  eigenem Titel. `/enterprise` und `/enterprise/` leiten auf `/` um (301,
  DevTools → Network). Geteilter Link von `/` zeigt das neue Vorschaubild.
  ⛔ 2026-11-14, Daniele: obsolet — Testaudit 2026-11-14: Funktion ersetzt/entfernt oder durch späteren bestandenen Eintrag abgedeckt. Begründung je Schritt in prometheus-admin docs/TESTAUDIT_2026-11-14.md
- [-] **Startseite mit rotem Faden: Preis und Leistung zuerst (2026-10-03)**
  (live, Chrome + Safari, Desktop und iPhone):
  1. Ohne zu scrollen sichtbar, auch auf dem iPhone: „Win clients, coach them,
     get paid. One app, from $19 a month." und darunter „You pay for how many
     clients you coach. Never for features".
  2. Danach genau vier Blöcke (01 Win clients, 02 Coach them properly, 03 Keep
     them, 04 Get paid), jeder mit Screenshot oder Video, abwechselnd links und
     rechts; bei 02 steht ein Handy vor dem Bildschirm. Die Links (Sales
     assistant, Nutrition, Video review, Invoicing) führen auf ihre Seiten.
  3. Dann Preis (4 Stufen), FAQ (5 Fragen, neu: „I do not need every
     feature…"), Schlussblock. Kein Studio-Block, keine Türen, kein VBT, kein
     „Who builds this", kein Enterprise im Text.
  4. Nav: „What it does · Pricing · For gyms"; „What it does" springt zu den
     vier Jobs. Footer hat die Spalte „For gyms" mit Studio Light und Chains.
  5. Vorschaubild beim Teilen von `/` zeigt die neue Headline; das von
     `/payments/` sagt „Four payment providers".
  ⛔ 2026-11-14, Daniele: obsolet — Testaudit 2026-11-14: Funktion ersetzt/entfernt oder durch späteren bestandenen Eintrag abgedeckt. Begründung je Schritt in prometheus-admin docs/TESTAUDIT_2026-11-14.md
- [-] **Gym-Zonen auf `/`, `/studios/`, `/enterprise/` (2026-10-03)** (live, Chrome +
  Safari + iPhone): Je zwei dunkle Zonen mit Gym-Foto dahinter — Hero bis „What you get"
  und „Where you start" bis Client-App — mit weichem Übergang (Dämmerung → Tag)
  in die hellen Teile. Das Strength-Foto läuft randlos und löst sich unten in
  Graphit auf, kein harter Rand. Karten in den Zonen lesbar, die hervorgehobene
  Karte (Online coaching, Preis 15) orange statt dunkel. Auf dem Handy kein
  horizontales Scrollen.
  ⛔ 2026-11-14, Daniele: obsolet — Testaudit 2026-11-14: Funktion ersetzt/entfernt oder durch späteren bestandenen Eintrag abgedeckt. Begründung je Schritt in prometheus-admin docs/TESTAUDIT_2026-11-14.md
- [-] **Neuer Auftritt mit Gym-Fotos + Faktenkorrekturen (2026-10-02)** (live,
  Chrome + Safari, Desktop und iPhone):
  1. `/`: Hero ist ein Vollbild-Foto (Halle mit orangen Lichtlinien), Schrift
     weiß, Navigation weiß und transparent; nach dem ersten Scrollen wird sie
     zur weißen Leiste mit dunkler Schrift. Das Dashboard ragt aus dem Foto in
     die weiße Seite. Kein Flackern, Text auf dem Handy lesbar.
  2. Foto-Streifen „The coaching is the product." zeigt die Coaching-Fläche;
     die Tür „Small studio or box" ist eine Foto-Karte (Empfang), der
     Ketten-Streifen hat ein Gebäude-Thumbnail; der Schlussblock steht vor dem
     beleuchteten Gebäude (auch auf `/pricing/`, `/studios/`, `/enterprise/`,
     `/trainerize-alternative/`).
  3. `/studios/` und `/enterprise/` öffnen ebenfalls mit Foto-Hero; auf
     `/enterprise/` ragt das HQ-Dashboard aus dem Foto.
  4. Texte: überall „Four payment providers — Stripe, dLocal, Razorpay,
     Xendit" (Startseite, `/payments/`), kein Wise/Revolut. `/studios/`
     Check-in-Karte sagt Empfang statt Selbst-Check-in. `/enterprise/`:
     „German, English and French". `/privacy/` nennt Supabase „Singapore
     region" statt EU (nach dem Zürich-Umzug wieder anpassen).
  5. Mit „Bewegung reduzieren": kein Zoom-Effekt auf dem Hero-Foto.
  ⛔ 2026-11-14, Daniele: obsolet — Testaudit 2026-11-14: Funktion ersetzt/entfernt oder durch späteren bestandenen Eintrag abgedeckt. Begründung je Schritt in prometheus-admin docs/TESTAUDIT_2026-11-14.md

- [ ] **Vier Feature-Seiten (2026-09-25)** (live, Chrome + Safari + iPhone):
  `/nutrition/`, `/video-review/`, `/payments/`, `/sales-assistant/` laden
  direkt per URL mit eigenem Titel, auch ohne Slash. Screenshots ohne
  QA-Avatar, ohne E-Mail-Adressen, ohne fremde Produktnamen. „Learn more"
  auf den Karten der Startseite, „How the assistant works" beim Assistant
  und die vier Footer-Links führen hin. Sitemap enthält alle vier.
- [ ] **Preis-Rechner „Add up what you pay today" (2026-09-24)** (live, Chrome +
  Safari + iPhone): Auf `/pricing/`, `/trainerize-alternative/` und
  `/studios/`. Zahlen in die Zeilen tippen → Summe rechnet live; liegt sie
  über unserem Preis, ist sie orange durchgestrichen und rechts steht „$X a
  month less … and $Y a year". Klientenzahl-Auswahl (Coach) wechselt unseren
  Preis entsprechend der Leiter, Studio zeigt fest $99. Ohne JS: Felder und
  „$0" sichtbar, nichts kaputt. Hero auf `/` trägt die Zeile „From $19 a
  month, all of it."
- [-] **Nutrition-Screenshot und Video-Loops (2026-09-24)** (live, Chrome +
  Safari + iPhone): In „What you get" hat die Nutrition-Karte einen echten
  Screenshot der Nutrition Library. Die Kundenliste beim Assistant und die
  Rechnungsliste bei Payments sind stumme 8-Sekunden-Loops: laufen erst, wenn
  sie im Viewport sind, kein Ton, keine Controls, Poster liegt sofort. Mit
  „Bewegung reduzieren" (macOS/iOS) bleibt nur das Poster. Kein QA-Name, kein
  „[L"-Avatar, kein Demo-Banner im Bild.
  ⛔ 2026-11-14, Daniele: obsolet — Testaudit 2026-11-14: Funktion ersetzt/entfernt oder durch späteren bestandenen Eintrag abgedeckt. Begründung je Schritt in prometheus-admin docs/TESTAUDIT_2026-11-14.md
- [ ] **`/pricing/` (2026-09-23)** (live, Chrome + Safari, Desktop und iPhone):
  Zehn Sprossen 5–70 Klienten mit Monats- und Jahrespreis stimmen mit
  `prometheus_coach/webapp/src/integrations/stripe/config.ts` überein, Studio
  Light $99/$990. Jeder „Start free" landet auf `/onboarding`. Nav „Pricing",
  Footer „Pricing" und „See every plan" auf `/` und `/trainerize-alternative/`
  führen hierher. Auf dem Handy kein horizontales Scrollen, Jahresspalte
  ausgeblendet. Rechtsseiten (`/privacy/`, `/terms/`, `/impressum/`,
  `/goodbye/`) hell mit weißen Karten, keine dunklen Kästen mehr.
- [ ] **SEO-Durchgang (2026-09-22)** (live, Chrome + Safari): Jede Seite hat
  den Suchbegriff als erste Zeile im `<h1>` (sichtbar als Chip), Titel ≤ 62
  Zeichen (Tab-Titel prüfen). Geteilter Link von `/`, `/studios/`,
  `/enterprise/`, `/trainerize-alternative/` in iMessage/Slack zeigt das neue
  helle Vorschaubild (`/images/og/*.jpg`), nicht mehr das Athletenfoto.
  FAQ auf der Startseite klappt ohne JS auf (`<details>`). Schrift lädt von
  `/fonts/geist-latin.woff2` (DevTools → Network, kein Aufruf an
  fonts.googleapis.com). Rich-Results-Test von Google zeigt Organization,
  SoftwareApplication und FAQPage auf `/`, SoftwareApplication auf
  `/studios/` und `/enterprise/`.
- [x] **Soft-404 im Render-Dashboard** ✅ 2026-09-22, Daniele (Render-Dashboard,
  live per curl geprüft): Catch-all `/* → /index.html` durch die zehn Rewrites
  aus `render.yaml` ersetzt. `/gibt-es-nicht` → 404, `/enterprise` und
  `/studios` ohne Slash → eigene Seite, `/auth/callback` und `/growth` → App-Shell.
  Fallstrick: Ziel ohne führenden Slash (`index.html`) liefert 200 mit 0 Bytes.
- [-] **`/enterprise/` Pilot-Seite (2026-09-18)** (live, Chrome + Safari,
  Desktop und iPhone): Direktaufruf zeigt die Seite mit eigenem Titel (View
  Source). Beide „Talk to us about a pilot"-Buttons öffnen eine Mail an
  management@prometheus.coach mit Betreff „Enterprise pilot". Nav-Link „For
  chains", die Zeile unter den drei Türen auf `/` und der Footer-Link führen
  hin. HQ-, Desk- und Handy-Screenshot sichtbar und **auf Englisch** (neu
  aufgenommen 2026-09-19, `public/images/enterprise/`), kein Kundenname (nur
  Demo „Studio Apex"), kein Demo-Banner, keine schwebenden Buttons im Bild. `sitemap.xml` enthält `/enterprise/`.
  ⛔ 2026-11-14, Daniele: obsolet — Testaudit 2026-11-14: Funktion ersetzt/entfernt oder durch späteren bestandenen Eintrag abgedeckt. Begründung je Schritt in prometheus-admin docs/TESTAUDIT_2026-11-14.md
- [-] **Helles Redesign (2026-09-16)** (live, Chrome + Safari, Desktop und
  iPhone): `/`, `/studios/`, `/trainerize-alternative/`, `/impressum/`, 404.
  Weißer Grund, Geist-Schrift geladen (keine Fallback-Sans), Pill-Buttons,
  ein dunkler Schlussblock mit Footer. Kein horizontales Scrollen auf dem
  Handy. Nav bei Scroll weiß mit Linie, Mobile-Menü deckend. Alle sechs
  Screenshots und beide Handy-Mockups sichtbar, PhotoBreak mit runden Ecken
  ab Tablet. Logo in Nav und Footer lesbar (Flamme + Text).
  ⛔ 2026-11-14, Daniele: obsolet — Testaudit 2026-11-14: Funktion ersetzt/entfernt oder durch späteren bestandenen Eintrag abgedeckt. Begründung je Schritt in prometheus-admin docs/TESTAUDIT_2026-11-14.md
Die Seite vom 18.–22.08.2026 ist live, aber ohne dokumentierten Test durch
eine Person. Diese Einträge holen das nach.

- [-] **Startseite `/`** (live, Chrome + Safari, Desktop und Mobile): Alle
  Sektionen sichtbar, kein hängender Reveal, Hero ohne Layout-Sprung. Jeder
  „Start free trial"-CTA landet auf `app.prometheus.coach/onboarding`, nie im
  Login. Nav-Links „What you get" und „Pricing" scrollen zum Anker, auch von
  `/studios/` aus.
  ⛔ 2026-11-14, Daniele: obsolet — Testaudit 2026-11-14: Funktion ersetzt/entfernt oder durch späteren bestandenen Eintrag abgedeckt. Begründung je Schritt in prometheus-admin docs/TESTAUDIT_2026-11-14.md
- [ ] **`/studios/`** (live): Seite lädt direkt per URL mit eigenem Titel
  (View Source, nicht erst nach Hydration). Studio-CTA landet auf
  `/onboarding?plan=studio_light`. Kontakt-Link öffnet Mail an management@.
- [ ] **`/trainerize-alternative/`** (live): Direktaufruf zeigt die Seite,
  nicht die Startseite. Die Fakten-Tabelle nennt nur uns. Preise stimmen mit
  `stripe/config.ts` überein ($19–89, Studio $99).
- [ ] **404** (live): `https://prometheus.coach/gibt-es-nicht` liefert
  HTTP 404 (DevTools → Network) und die 404-Seite, nicht die Startseite.
- [ ] **Seitenaufruf-Zähler**: Nach Besuch von `/` → `/studios/` stehen zwei
  `site.page_view`-Events in der Zieltabelle von `site-beacon`, Route korrekt,
  kein Cookie gesetzt (DevTools → Application → Cookies leer).
- [ ] **SEO-Grundlagen**: `sitemap.xml` und `robots.txt` erreichbar, jede
  vorgerenderte Seite hat genau einen `<title>` und eine Description
  (View Source). Geteilter Link (z. B. in iMessage/Slack) zeigt og:image.
- [ ] **Universal/App Links**: `/.well-known/apple-app-site-association` und
  `/.well-known/assetlinks.json` antworten mit `application/json` und
  unverändertem Inhalt (gegen Repo-Datei diffen).
- [-] **Rechtsseiten**: `/privacy/`, `/terms/`, `/impressum/` laden, Firmen-
  angaben entsprechen dem Handelsregisterstand (Commit vom 16.08.).
  ⛔ 2026-11-14, Daniele: obsolet — Testaudit 2026-11-14: Funktion ersetzt/entfernt oder durch späteren bestandenen Eintrag abgedeckt. Begründung je Schritt in prometheus-admin docs/TESTAUDIT_2026-11-14.md

- [-] **Cookie-Banner, GA4, PostHog, Meta Pixel** (2026-10-09). Alles aus, solange die IDs in
  `src/lib/tracking.js` leer sind (dann kein Banner, kein Request). Nach dem Eintragen einer ID:
  Inkognito-Fenster → Banner unten rechts, vorher kein Request an googletagmanager/facebook
  (DevTools → Network). „Choose“ → nur Statistik → GA lädt, Pixel nicht. Footer „Cookie settings“
  → „Reject“ → Seite lädt neu, GA weg. Klick auf einen Signup-Knopf → GA-Event `sign_up_start`
  (GA4 → Echtzeit). `/privacy/` Abschnitt 7a nennt genau die eingeschalteten Werkzeuge.
  Claude (Chrome, Dev-Server mit Test-IDs, 2026-10-09): Banner, Teilzustimmung, Signup-Event
  (`product: gym`), Widerruf und Abschnitt 7a wie beschrieben gesehen; keine Konsolenfehler.
  Live seit 2026-10-09 mit GA4 `G-W2HY7HEGRH` (Property „prometheus.coach“, Konto Daniele Pauli).
  Claude (Chrome, live, 2026-10-09): Banner erscheint, vor Zustimmung kein GA-Skript; nach „Accept all“
  lädt GA. Dabei gefunden und gefixt (d92ac31): erster Seitenaufruf nach Zustimmung wurde nicht
  gemeldet; Banner-Text nannte Meta ohne Pixel. Fix nicht mehr im Browser nachgeprüft (Chrome hing).
  PostHog live seit 2026-10-09 (EU-Projekt 299984): Seite sendet `$pageview`, kein Cookie/Storage.
  Beim Live-Test antwortete PostHog dem Browser mit 503 (Server-Test mit gleichem Key: 200),
  Ereignisse noch nicht in PostHog sichtbar.
  **Offen:** GA4 → Echtzeit zeigt nach Zustimmung einen Nutzer; PostHog → Activity zeigt Pageviews; Pixel-ID.
  ⛔ 2026-11-14, Daniele: obsolet — Testaudit 2026-11-14: Funktion ersetzt/entfernt oder durch späteren bestandenen Eintrag abgedeckt. Begründung je Schritt in prometheus-admin docs/TESTAUDIT_2026-11-14.md
- [ ] **Fasta-Blogging-Schnittstelle** (2026-10-08). Funktion `fasta-blog-publish` (Admin-Repo),
  Tabelle `blog_posts`, Bucket `blog-images`, Cron `blog-scheduled-build`.
  `node scripts/test-fasta-endpoint.mjs` (Token in `~/.prometheus-fasta-token`, Anon-Key in der
  Umgebung) prüft die Abnahmepunkte der Spezifikation; `--live` zusätzlich die fertige Seite.
  Claude (2026-10-08): 19/19 grün gegen die echte Funktion (401 ohne/falsches Token, Entwurf
  unsichtbar, Veröffentlichen live, Bearbeiten behält id/URL/Erstdatum, ältere Version ignoriert,
  geplanter Artikel versteckt, Bilder aus eigenem Speicher mit Alt-Text, Script/Handler entfernt,
  409 bei Slug-Kollision, 422 bei falschem Payload). Lokaler Build mit dem Testartikel: Artikelseite,
  Übersicht, Sitemap, Footer-Link „Blog“ im Browser gesehen. Testartikel danach soft-gelöscht.
  **Offen:** Deploy-Hook als Secret (dann baut ein Veröffentlichen die Seite neu), `--live`-Lauf,
  echte 404 (Render-Dashboard-Catch-all löschen), Testlauf zusammen mit Caitlin.
- [ ] **SEO-Paket: 7 neue + 7 überarbeitete Seiten** (2026-10-08, live nach Deploy).
  Neu: `/online-coaching-software/`, `/mindbody-alternative/`, `/everfit-alternative/`,
  `/truecoach-alternative/`, `/about/`, `/contact/`, `/faq/`. Überarbeitet: `/pricing/`,
  `/studios/`, `/trainerize-alternative/`, `/nutrition/`, `/video-review/`, `/payments/`,
  `/sales-assistant/`, Footer. Pro Seite (Desktop + Handy): lädt direkt per URL, eigener
  Titel im Tab, keine leeren Flächen nach dem Scrollen, alle CTAs landen im richtigen
  Signup (Gym → enterprise…/auth/register, Coach/Studio → app…/onboarding), Footer-Links
  führen nirgends ins Leere. `/pricing/`: Auswahl „Welche passt zu mir?“ springt zum
  richtigen Block, Rechner rechnet. Wechselseiten: Konkurrenzname nur in Überschrift/Titel,
  keine fremden Preise. Geteilter Link zeigt das neue Vorschaubild. Rich-Results-Test für
  `/faq/` (FAQPage) und eine Wechselseite.
  Claude (Chrome, Produktionsbuild lokal, 2026-10-08): alle 14 Seiten Titel ≤ 60, Description
  ≤ 155, genau ein H1, Canonical korrekt; im 390-px-Rahmen kein seitliches Scrollen; keine
  Konsolenfehler; Desktop-Sichtprüfung pricing, mindbody, online-coaching, studios, about,
  faq, contact. **Offen: Durchgang durch eine Person, und Caitlins Lektorat.**
- [ ] **Blog-Vorlage `/blog/` + Artikel** (2026-10-08, Dev-Server, da noch kein echter Post):
  Dev-Server im Hintergrund starten, `localhost:5180/blog/sample-long-article/`. Desktop:
  Breadcrumbs, Autor/Datum/Aktualisiert/Lesezeit, Titelbild, Inhaltsverzeichnis rechts
  klebt und markiert beim Scrollen den aktuellen Abschnitt, Teilen-Knöpfe (Link kopieren
  zeigt „Copied"), Autorbox, „Related articles", CTA „One system for the whole gym.".
  Handy: Inhaltsverzeichnis oben aufklappbar, Tabelle scrollt in sich, kein seitliches
  Scrollen. `/blog/sample-draft/`, `/blog/sample-future/`, `/blog/gibts-nicht/` → 404-Seite.
  Produktionsbuild: `/blog/` hat `noindex`, Sitemap ohne Blog, kein „Sample Author" in
  `dist/assets`. Nach dem ersten echten Post: Rich-Results-Test (BlogPosting +
  BreadcrumbList) und Seite live prüfen.
  Claude (Chrome, Dev-Server, 2026-10-08): Desktop + 390-px-Rahmen wie beschrieben gesehen,
  Entwürfe/Zukunft/unbekannt = 404, keine Konsolenfehler, Prod-Bundle ohne Beispielposts.
  **Offen: Durchgang durch eine Person.**

## Erledigt

## ERLEDIGT — Peakforce GmbH statt OÜ auf der ganzen Website, Satz zu den Programmen auf /schweiz/ (2026-10-19)

1. /impressum/: deutsch, „Peakforce GmbH“, „Niederfelbenweg 4, 8702 Zollikon, Schweiz“, E-Mail management@prometheus.coach, keine OÜ, kein Tallinn, keine estnische Registernummer.
2. /privacy/ und /terms/: Firma Peakforce GmbH mit Zollikoner Adresse; AGB Ziffer 11: Schweizer Recht, Gerichtsstand Zollikon; Datenschutz: Beschwerde beim EDÖB (FDPIC).
3. /contact/ und /about/: Peakforce GmbH, Zollikon; nirgends mehr Estland.
4. Footer auf / und /schweiz/: „© 2026 Peakforce GmbH · Zollikon · Prometheus“.
5. /schweiz/, Block nach dem Hero: „Mitglieder in der einen Software. Kasse in der nächsten. Schichtplan im Excel. Belege im Ordner für den Treuhänder. Lauter einzelne Programme, und keins ist mit dem anderen verbunden.“
6. /impressum/ (seit 2026-10-23, Eintrag im HR ZH publiziert): Zeilen „Sitz: Zollikon, Kanton Zürich“, „Handelsregister: Handelsregister des Kantons Zürich, CH-020-4093946-7“, „UID: CHE-438.502.677“. Gegenprobe: UID auf zefix.ch suchen → Peakforce GmbH, Zollikon.
7. Link von /about/ und /contact/ in WhatsApp oder Slack einfügen: Vorschaubild nennt „Peakforce GmbH“ und Zollikon, nicht mehr OÜ/Tallinn.
   - ✅ 2026-10-23, Daniele (Claude, Chrome live prometheus.coach): /impressum/ zeigt Firma, Sitz Zollikon, „Handelsregister des Kantons Zürich, CH-020-4093946-7“, „UID CHE-438.502.677“ (Screenshot); /privacy/, /terms/, /contact/, /about/, /, /schweiz/: je „Peakforce GmbH“, nirgends OÜ/Tallinn/Estonia/Estland; Terms: „exclusive jurisdiction of the courts at the registered office of Peakforce GmbH in Zollikon, Canton of Zürich“; Privacy: FDPIC; Footer überall „© 2026 Peakforce GmbH · Zollikon · Prometheus“; /schweiz/ mit dem Programme-Satz; og:image /images/og/about.jpg live = „Peakforce GmbH in Zollikon“ (Bild geöffnet).


(noch nichts belegt)

## OFFEN — Kein Team mehr auf prometheus.coach (2026-11-06)
1. /schweiz/ und /club/: zwischen Umstieg und Preisen kein Abschnitt „Das Prometheus-Team“.
2. /business-case/: nach den Partnern direkt der Schluss, keine Porträts.
3. /growth/: kein Team-Abschnitt, „Monthly Burn“ zeigt eine Sammelzeile statt Namen und Löhne.
4. /praesentation-team/: Folie „Wer es baut“ fehlt, Durchblättern und Kapitelleiste laufen ohne Lücke.
5. /unterlagen/ mit signiertem NDA: kein Abschnitt „Wer was tun kann“.
6. /images/teamsport/team-christopher.webp und /images/team/sjoerd-joosten.png liefern kein Foto mehr.
7. /about/: Daniele als Gründer bleibt, Foto lädt.
Rückweg: `git revert` des Commits, Function-Commit im Admin-Repo ebenso.

## OFFEN — /bestellen/: Bestellformular für Gyms (2026-10-25)

Unverlinkt, noindex, Disallow in robots.txt, nicht in der Sitemap. Banner „Entwurf“, bis TERMS_READY auf true steht (nach Madeleines Vertragsbedingungen). Backend: fn website-gym-order + Tabelle admin_gym_orders (prometheus-admin, Testschritte für Mail und Forge dort in TESTING.md).

1. https://prometheus.coach/bestellen/ am Rechner und am Handy: acht nummerierte Blöcke (Studio, Tarif, Im Preis enthalten, Website, Zahlung, Start, Vertragsbestandteile, Unterschrift), Ecken scharf, nichts läuft über den Rand.
2. ?tarif=starter / studio / pro wählt den Tarif vor; Zahlung „Jährlich“ zeigt 12 × Preis (Pro: CHF 4’788).
3. Absenden ohne Häkchen bei der Unterschrift → Browser verlangt es; mit allen Pflichtfeldern → „Danke, <Vorname>.“
4. Seitenquelltext enthält `noindex, nofollow`; https://prometheus.coach/robots.txt enthält `Disallow: /bestellen`; sitemap.xml enthält /bestellen nicht.

## OFFEN — Neue iOS-Handy-Screens (2026-10-17)
Handy-Bilder aus dem neuen iOS-Design (Simulator, 1320×2868 → 640×1385): `app-mobile-workout` (Deadlift Session), `app-mobile-training` (Trainingswoche), neu `app-mobile-nutrition` (Ernährung, auf /features/nutrition).
1. prometheus.coach/schweiz/ → Abschnitt mit den zwei Handys: Deadlift-Session und Trainingswoche, runde Ecken, nichts abgeschnitten.
2. /features/nutrition → erstes Handy zeigt Ernährung (618 kcal, Makro-Ringe), zweites die Trainingswoche.
3. Startseite (Outcomes, Bibliothek-Karte), /online-coaching, /features/video-review: Handy zeigt die neuen Screens.
Hinweis: Die Screens zeigen deutsche UI, auch auf den englischen Seiten.

## OFFEN — Enterprise-Screens neu + /schweiz/ mit Coach Web und Rundgängen (2026-10-18)
Neue Enterprise-Bilder im hellen Design (Demo Studio Apex): `enterprise/desk`, `hq`, `ceo` (Handy) und `surfaces/dark-accounting` (Kreditoren) auf Englisch; für /schweiz/ deutsche Fassungen `desk-de`, `accounting-de`, dazu `coach/web-de` (Bibliothek) und `enterprise/rounds-de` (Rundgänge/Compliance).
1. prometheus.coach/schweiz/ → nach „Übersicht“ (Desk auf Deutsch, „Kurs ohne Coach · HIIT Blast“) folgen „Coach Web für deine Trainer“ (deutsche Bibliothek) und „Rundgänge — Garderobe sauber, belegt“ (Verwarnungs-Dossier „abgehakt in 9s“). Danach die Mitglieder-App.
2. /schweiz/ Abschnitt Buchhaltung → deutsche Kreditoren-Liste.
3. /schweiz/ Preise → Satz „Die App für deine Mitglieder und Coach Web für deine Trainer sind dabei.“
4. Startseite EN → Desk, HQ, CEO-Handy und Payables zeigen das helle Design, kein Braun auf den CEO-Karten.
Bekannt: Kategorien in der Kreditoren-Demo sind englisch („Goods & consumables“), „4 Dokument“ statt „Dokumente“.

## OFFEN — /schweiz/ Preise: KI-Assistent im Abo (2026-10-18)
1. prometheus.coach/schweiz/#preise → Satz „Die App für deine Mitglieder, Coach Web für deine Trainer und der KI-Assistent sind dabei.“

## OFFEN — /schweiz/: helle Screens auf Studiofoto, drei ganze iOS-Handys (2026-10-18)
Owner: helle Enterprise-Screens gingen auf dem hellen Seitenhintergrund unter. Jetzt liegt jeder auf einem abgedunkelten Foto aus /images/gym (Desk → Empfang, Coach Web → Trainingsfläche, Rundgänge → Halle, Buchhaltung → Empfang am Abend). Die Mitglieder-App zeigt drei vollständige iPhones (Training, Deadlift-Session, Ernährung) mit Gehäuserand statt zwei oben abgeschnittener.
1. prometheus.coach/schweiz/ am Rechner → Desk, Coach Web, Rundgänge, Buchhaltung: Screenshot klar abgesetzt, Foto dahinter sichtbar.
2. Mitglieder-App → drei ganze Handys, nichts oben abgeschnitten, Ecken rund ohne schwarze Zwickel.
3. Dasselbe am iPhone: Handys nicht zu klein, nichts läuft über den Rand.
4. /online-coaching-software, /video-review, /nutrition: Handybilder haben jetzt transparente Ecken, keine schwarzen Ecken auf hellem Grund.

## OFFEN — /schweiz/ Übersicht: Kommandozentrale hell → dunkel → zwölf Markenfarben (2026-10-18)
Owner: statt Desk die Kommandozentrale (mehr Funktionen), zuerst hell, dann dunkel, am Schluss alle Farben im Schnelldurchlauf. Paletten-Bilder = echtes Dashboard (Demo Studio Apex) mit den CSS-Variablen aus Enterprise brandingCssVars(). Neuer Satz: „Wir arbeiten hinter dem Vorhang. Du hast freie Bahn auf der Bühne: hell, dunkel, in deinen Farben.“
1. prometheus.coach/schweiz/ → Abschnitt „Übersicht“ in den Blick scrollen: ~3,5 s hell, Überblendung dunkel, dann Ocean … Midnight je ~1,5 s mit weicher Überblendung (nicht nervös), dann Prometheus, von vorn. Der Satz „Wir arbeiten hinter dem Vorhang …“ steht nicht mehr da (38c4bfb). Schild unten rechts nennt den Modus/die Palette.
2. Alle fünf Schnellaktionen sichtbar (einchecken, anlegen, Termin, Karte, Verkauf).
3. Systemeinstellung „Bewegung reduzieren“ an → nur das helle Bild, kein Wechsel.
4. Am iPhone: Bild und Schild lesbar, nichts überlappt.

## OFFEN — /schweiz/: Anfrageformular statt „20 Minuten mit Daniele“, Umstieg + Website, Team, Peakforce GmbH (2026-10-19)

Anas hat den Link an 53 Gym-Owner geschickt. Live auf https://prometheus.coach/schweiz/ (Handy und Rechner):

1. Hero: zweiter Knopf heisst „Unverbindlich anfragen“ → Formular geht auf (dunkel, vier Themen-Chips, Name/Studio/E-Mail/Telefon/Nachricht); Esc und Klick daneben schliessen es.
2. Block „Umstieg“ (nach Xcellent): zwei Karten. Links „Ohne Aufpreis, im Vertrag festgehalten“ / „Wir übernehmen die Migration deiner Daten.“; rechts „Auf Wunsch, mit fester Offerte“ mit „Referenz: xcellentgym.ch“ (Link öffnet www.xcellentgym.ch in neuem Tab) und fünf Häkchen-Punkten (Online-Mitgliedschaft in fünf Schritten, Abos live aus Prometheus, Krankenkassen-PDF, Studio-Film/FAQ, Google/Wix-Weiterleitungen). „Website anfragen“ → Formular mit Chip „Neue Website“ vorgewählt; „Umstieg anfragen“ → „Umstieg und Datenübernahme“.
3. **Echter Versand (wichtigster Schritt):** Formular mit Name „[QA] Daniele“ und eigener Mail absenden → „Danke, [QA].“; Mail „Demo-Anfrage: [QA] Daniele“ kommt bei management@prometheus.coach an (Secret DEMO_REQUEST_NOTIFY_EMAIL, gesetzt 2026-10-19; vorher ging alles an hello@), Text beginnt mit „Interesse: …“; Zeile in `demo_requests` mit `source = prometheus.coach/schweiz`.
   - ✅ 2026-10-19, Daniele (Chrome, live): Anfrage „[QA] Daniele“ (simsalagym) mit drei Chips abgeschickt; 21:33:28 in `demo_requests`, `source = prometheus.coach/schweiz`, `notified_at` ohne Fehler, Mail „Demo-Anfrage: [QA] Daniele“ 21:33:29 bei management@ im Posteingang (Absender onboarding@), Text beginnt mit „Interesse: …“. Hero-Knopf vorher ausgefallen (fed7b57 behebt es), danach live per Mausklick von Claude geprüft.
4. Gleich über /club/ → `source = prometheus.coach/club`.
5. Block „Das Prometheus-Team“ (dunkel, sieben Karten wie in /praesentation-team/), darunter „Peakforce GmbH · Zürich“ und Foto-Credit Blindenbacher. Handy: zwei Spalten.
6. Preise: Unterzeile nennt „die Datenübernahme aus deinem alten System“.
7. Schluss: „Anfrage senden“ öffnet das Formular, Text ohne „20 Minuten“.
8. Footer auf /schweiz/ ganz deutsch: Spalten „Für Studios“ (Fitnessstudio-Software Schweiz, Preise, Studio-Login) und „Firma“ (Über uns, Kontakt, Impressum, Datenschutz, AGB); links „© 2026 Peakforce GmbH · Zürich · Prometheus“, rechts „Software aus der Schweiz, für die Schweiz.“ Auf / und /pricing/: links ebenfalls GmbH, rechts „Built by Peakforce Solutions“.

## OFFEN — /schweiz/: Screenshots vergrössern sich beim Darüberfahren, Farbdurchlauf hell und nah (2026-10-18)
1. Am Rechner mit der Maus über Übersicht, Coach Web, Rundgänge fahren → Screenshot wächst weich auf ~200 % (fast volle Seitenbreite, deckt den Text ab) Richtung Text, Fotorahmen bleibt rund, nichts wird abgeschnitten; Maus weg → zurück.
2. Mitglieder-App: über ein einzelnes Handy fahren → nur dieses wird grösser und liegt vorne.
3. Buchhaltung (Gebaut für die Schweiz): leichtes Vergrössern, bleibt im Rahmen.
4. Übersicht-Farbdurchlauf: nach hell/dunkel jede Palette mit dem ganzen Dashboard (Menü, Schnellaktionen, Entscheidungen, Kennzahlen, Termine, To-dos) → Farbwechsel klar erkennbar; Maus drauf → Durchlauf hält an, Maus weg → läuft weiter.
5. Handy/Tablet ohne Maus: nichts springt beim Antippen.
6. Signup- und Tür-Video (Anmeldung, Zahlungen) haben weiter runde Ecken.

## OFFEN — AGB: Software gehört Daniele Pauli, lizenziert an die Peakforce GmbH (2026-10-24)
1. https://prometheus.coach/terms öffnen → oben „Last updated: October 24, 2026“.
2. Abschnitt „6. Intellectual Property“: erster Absatz sagt, die Prometheus-Software (Quellcode, KI-Modelle, Algorithmen) gehört Daniele Pauli und ist an die Peakforce GmbH lizenziert; übrige Inhalte (Texte, Grafiken, Logos, Name) gehören der Peakforce GmbH oder ihren Lizenzgebern. Zweiter Absatz (Nutzerdaten) unverändert.

## OFFEN — /crossfit/?event=csa: Angebot für Boxen aus CrossFit South Asia (2026-10-27, geändert 2026-11-05: nur Bangkok, Migration kostenlos, Coach-Preise)
QR-Code auf der Folie „Next step“ im Deck für den 12.11. öffnet https://prometheus.coach/crossfit/?event=csa.
1. Am Handy den QR-Code scannen (oder Link öffnen) → direkt unter dem Hero ein dunkler Block „CrossFit South Asia · For the boxes we met in Bangkok“, Hinweis „until 31 December 2026“, drei Kacheln: „1 Month free“ (seit 2026-11-09, vorher 3), „$0 Migration“, „$99 After that“. Nirgends „Manila“.
2. Dieselbe Seite ohne `?event=csa` → der Block fehlt, sonst alles wie bisher. Unter dem Preis von Studio steht in beiden Fällen die Karte „Prometheus Coach“ mit zehn Grössen ($19 für 5 Kunden bis $89 für 70), am Handy zweispaltig ohne seitliches Scrollen; „Start as a coach“ führt auf `app.prometheus.coach/onboarding`. Im Formular gibt es den Chip „I coach my own clients“.
3. „Claim the offer“ → Formular öffnet mit Chip „Moving from our current system“ vorgewählt; das Nachrichtenfeld fragt nach Stadt, Mitgliederzahl und heutigem System.
4. **Echter Versand:** Anfrage mit Name „[QA] Daniele“ absenden → Zeile in `demo_requests` mit `source = prometheus.coach/crossfit?event=csa`, Mail „Demo-Anfrage: [QA] …“ bei management@.

- [ ] **/annagasse — Nutzungskonzept für Livit (2026-12-07):** prometheus.coach/annagasse öffnen (Handy und Desktop). Erwartet: dunkle Seite „A9 Kraft & Athletik“, Abschnitte Nutzung, Was das Studio ausmacht, Für wen, Für die Liegenschaft, Warum es trägt (GmbH, Eigenkapital Familie Maurer, Unterlagen auf Anfrage), Team (Daniele mit Foto, Patrick, Fritz), Zeitplan, Kontakt. Keine Zahlen, keine Preise. Seitenquelltext enthält `noindex`.

### Christian Leads – Vertrieb auf der Homepage
- [x] Lokaler DOM-Test mit simulierten Antworten, node scripts/christian-sales.cjs mit jsdom. Netzwerk, Fälligkeit, Konflikt, Abschluss, Verlauf, Umsatz, Trennung von Schweizer Liste.
- [ ] Vor Release db/christian-sales.sql auf einer Testkopie der bestehenden Studio-Datenbank nach studiogespraech testen. Abgelaufene Sitzung, fremdes Studio, alte Revision, erster Altstand, zweite Notiz, erneuter Login prüfen. Migration vor dem Frontend veröffentlichen.
- [ ] Mobil und Desktop mit QA-Studio testen. Kündigung, Frist 90 Tage, Filter, Abmeldung und erneuter Login. Vertrieb unter dem vorhandenen Christian-Login, keine zusätzliche Rolle.
- Rückweg: Vorige HTML- und JS-Version wiederherstellen, Datenbankspalte behalten. Alte Clients protokollieren Änderungen nicht.
- [x] 24.12.2026 Migration mit Transaktionsrollback geprüft, danach angewendet und erneut getestet. Ungültige Sitzung, fremdes Studio, Konflikt und drei Verlaufsstände korrekt. Keine Testdaten behalten.
- [x] Chromium lokal, simulierte RPC-Antworten. 320/390/1280 px, fälliger Kontakt, Abschluss, CHF 249, Verlauf und bisheriger Netzwerkablauf.

### Christian Leads · Tagesansicht sales2
- [x] 24.12.2026 Chromium lokal mit simulierten Kontakten bei 320, 390 und 1440 Pixeln. Heute, Namenssuche, Telefonlink, Rückruf morgen, Demnächst, gespeicherte Bewertungen 9 und 8, Übersicht. DOM-Regression inkl. Versionskonflikt bestanden.
- [ ] Auf echtem iPhone mit Bildschirmtastatur und grosser Schrift ausprobieren. Keine echten Anrufe im automatisierten Test.

### Christian Leads · Vertrag
- [x] 24.12.2026 Chromium lokal, Testanmeldung mit kurzlebiger Sitzung. Geschützter RPC liefert identische DOCX, ungültige Sitzung liefert null. Keine Vertragsdatei in Git.
- [ ] **Firmen-Mail hello@peakforce-solutions.com (2026-12-25):** prometheus.coach/impressum, /privacy (Abschnitt „Contact“ oben und unten), /terms (Kontakt unten), /nda und /unterlagen öffnen. Erwartet: überall, wo die Peakforce GmbH als Firma genannt ist, steht hello@peakforce-solutions.com, der Mail-Link öffnet diese Adresse. Produkt-Kontakte (Footer hello@prometheus.coach, Vertriebsknöpfe) bleiben unverändert.
- [ ] **LinkedIn-Link im Footer (2026-12-26):** prometheus.coach, Footer → LinkedIn klicken. Erwartet: öffnet die Prometheus-Seite (linkedin.com/showcase/prometheus-coach), nicht „Seite nicht verfügbar“.
