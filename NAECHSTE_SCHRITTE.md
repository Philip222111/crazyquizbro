# MINDCLASH · Nächste Schritte nach der Gesamtprüfung

**Temporäre Arbeitsliste vom 20. Dezember 2026** · Berichtsstand 19. Dezember · App `a96f3b7` · **In Bearbeitung seit 20.12.** · Gesamtfreigabe offen

> Auftrag vom 20. Dezember 2026 im Chat
>
> erstelle mir ein file wo all diese task ersichtlich sinds aufs genauste detail beschrieben füge  das dem projekt zu die nerchsten schritte sollten dann sein all das zu erledigen im file und das file dann wieder zu löschen

## Wie es weitergeht

1. Beim nächsten Umsetzungsauftrag mit **A01** beginnen. Die Buchstaben bestimmen die empfohlene Reihenfolge. Zuerst die beiden Fehler in der Testauswertung beheben und den privaten Prüfstand reproduzierbar machen. Danach hat der Fragenbestand höchste fachliche Priorität.
2. Für jeden Punkt den Istzustand am aktuellen Commit prüfen. Bestehende Lösungen durch Tests belegen. Falls ein Fehler vorliegt, zuerst einen Test erstellen, der ihn zeigt. Nach der Korrektur den Test und die betroffenen Nachbarfunktionen erneut prüfen.
3. Nur zugewiesene Arbeiten ausführen. Die Liste umfasst die Restarbeiten der Haupttasks 01–19, externe Abnahmen und die weitergehenden Produktideen aus der Analyse. Letztere stehen unter **K**. Alle K-Punkte sind vom Projektinhaber zur Umsetzung freigegeben. Task 20 bleibt ausserhalb dieses Auftrags.
4. Ein Kästchen erst nach erfolgreicher Abnahme markieren. Hinter der Zeile Datum, geprüften Commit und Link zum dauerhaften Nachweis ergänzen. Bei einer Sperre die konkrete Ursache, nächsten Prüfort und zuständige Stelle eintragen. Innerhalb des beauftragten Umfangs unabhängige Arbeiten fortsetzen.
5. Die Liste bleibt bis **Z05** im Projekt. Alle fachlichen Entscheidungen, Anforderungsänderungen, Testprotokolle und offenen Punkte gehören zusätzlich in die dauerhafte Projektdokumentation. Die spätere Löschung betrifft ausschliesslich diese Arbeitsliste.

| Abschnitt | Ergebnis | Abhängigkeit |
|---|---|---|
| [A · Prüfgrundlage](#a--prüfgrundlage) | Verlässliche Tests und passende private Prüfversion | Vor den produktbezogenen Änderungen |
| [B · Fragenbestand](#b--fragenbestand) | 24 Welten mit je 1’000 spielbaren Aufgaben | A und privater Katalog |
| [C · Inhalt und Fairness](#c--inhalt-und-fairness) | Fachlich geprüfte, gleichwertige und faire Aufgaben | B und C je Welt gemeinsam abnehmen |
| [D · Geschwindigkeit](#d--geschwindigkeit) | Messbarer, robuster Einstieg auch nach Ruhezeiten | Mit isolierter Umgebung unabhängig prüfbar |
| [E · Bedienung](#e--bedienung) | Firefox, Trainingsauswahl und Spielerführung geprüft | A, bei echten Partien geeigneter Testbestand |
| [F · Online-Spiel](#f--online-spiel) | Faire, belastbare Partien und Wiederverbindung | C, D, isolierte Konten |
| [G · Geräte und Gestaltung](#g--geräte-und-gestaltung) | Browser, Geräte und assistive Technik geprüft | E und F für vollständige Spielerreise |
| [H · Betrieb und Konten](#h--betrieb-und-konten) | Betriebsnachweise, Zuständigkeiten und Hilfeseiten | Teilweise externe Freigaben erforderlich |
| [I · Wartbarkeit](#i--wartbarkeit) | Verträge, Zuständigkeiten und Dokumentation überprüft | Regressionstests vor jedem Umbau |
| [K · Produktideen](#k--produktideen) | Alle Vorschläge einzeln entschieden und beauftragte Funktionen abgenommen | Freigabe liegt vor |
| [Z · Abschluss](#z--abschluss) | Nachweise gesichert und temporäre Liste entfernt | Erst am Schluss |

**20.12. · A01–A06** · Release- und Laptopprüfungen 8/8. Katalog auf b7b483d abgeglichen, Vollprofil 130/130. Im öffentlichen HOST-03-Test laufen jetzt trotz acht zu kleiner Welten alle weiteren Prüfungen. Die Inhaltsfreigabe bleibt offen. K01–19 wurden mit dem [Folgeauftrag](docs/requirements/TASK_AUDIT_19.md) vollständig beauftragt.

**20.12. · E01 und E02** · Logo und Trainingsvariante korrigiert. E03 benötigt fünf Erstnutzer. Bei E05 bleibt das Einladungsziel nach dem Bestätigen der E-Mail erhalten.

**20.12. · B/C, H und I** · Die erneute Zählung bestätigt 21’064 pro Sprache. Die Q3-Vorschau erreicht in Blitz 271/432 Kombinationen. 144 Blindlisten und 24 Bewertungsbögen sind vorbereitet. Keine Freigaben erteilt. Alle 33 veralteten lokalen Verweise sind korrigiert. Die drei Betreiberadressen fehlen.

**20.12. · B/C** · [Bestandsprüfung](docs/acceptance/AUDIT_BANK.md) für die drei Quellen und einen separaten Entwurf. 35 Aufgaben mit 210 Sprachfassungen überarbeitet, 296/432 Blitzkombinationen spielbar. Keine Freigabe. C09 mit 5’400 Ziehungen und separatem Sprachtest geprüft.

**20.12. · D–I und K08** · [Betrieb und Shop](docs/acceptance/AUDIT_ONLINE.md). Wiederherstellung von 36 auf 39 Migrationen, 25 erfolgreiche Regressionstests und 8 lokale Alarmzustellungen. In der Schätzung werden Spielbeispiele mit 40 und 80 Prozent Treffern verwendet.

**20.12. · Einstieg, Bedienung, K16–19** · [Browserabnahme](docs/acceptance/AUDIT_UI.md) mit drei Browsern, sechs Sprachen, acht neuen Bildreferenzen und 50’000 simulierten Botentscheidungen. Erstnutzer, Hörprobe und physische Geräte bleiben offen.

**20.12. · I01/I03 und Z01** · 37/37 Browserprüfungen nach Verschärfung der Verträge. [Matrix](docs/requirements/REQUIREMENTS_MATRIX.md) mit Nachweisen für alle 33 früheren Q3-Restpunkte.

**20.12. · B13, G03** · [Bedienprüfung](docs/acceptance/AUDIT_UI.md) für alle acht Bestandsgrenzen. Beim Drücken sprang der Favoritenstern in Firefox um 23 px. Die Ausrichtung bleibt jetzt stabil.

**20.12. · F02, F06, H03** · [Spielbetrieb und Konten](docs/acceptance/AUDIT_ONLINE.md). Die freiwillige Bot-Auswahl bleibt beim Moduswechsel erhalten. Volle Pyramide mit neun gemeinsamen Gewinnern geprüft. Kontolöschung in zwei Prozessen mit Kauf, Freundschaft und gewerteter Partie bestanden.

**20.12. · F05** · Harter Prozessabbruch während der isolierten Abrechnung. Keine Teilbuchung und nach zwei Wiederanläufen genau ein Ergebnis je Person.

**20.12. · K01–19** · [Lernziele und Rekorde](docs/acceptance/AUDIT_LEARNING.md) mit isolierter Spielprüfung und sechs Sprachfassungen. Die Tagesgrenze, zwei Tabs und eine abweichende Zeitzone wurden geprüft. Persönliche Testsitzungen wurden nicht verwendet.

**20.12. · B/C und H01** · [Stand AUD19 Plus](docs/acceptance/AUDIT_BANK.md) privat def128a, 96 neue Aufgaben und 281 gekürzte Fassungen. 432/432 Blitzkombinationen ab fünf bei freier Stufe. Keine redaktionelle Freigabe. Für H01 gemäss delegierter [Entscheidung](docs/requirements/TASK_AUDIT_19.md) drei lokale Testseiten für die Schweiz ab 18 Jahren in sechs Sprachen. Betreiberangaben zur Veröffentlichung weiterhin offen.

**20.12. · F03 und Z02** · Teamraum mit zwei Verbindungsabbrüchen und abgelaufener Einladung bestanden. Auf 8da7a27 Build, Typprüfung, Lint und vollständiges Profil mit 158/158 bestanden. Zwei unvollständige simulierte API-Antworten und den 429-Test an I01 angepasst, Browsergruppe danach 37/37. Bei 320 px verschiebt sich im Shop der Filter. Die Prüfung läuft weiter.

**20.12. · Nachprüfung** · [Shop](docs/acceptance/AUDIT_UI.md) bei 320 px in drei Browsern korrigiert. [B03 und C01/C06](docs/acceptance/AUDIT_BANK.md) 168 erfolgreiche Starts und 126 erwartete Ablehnungen. 5’279 erneute Familienkontakte in der Simulation. Für die Kalibrierung vor Auswertung mindestens 100 unabhängige Erstversuche je Gruppe festgelegt.

**20.12. · C04 und LAY** · [Rechenschritte](docs/acceptance/AUDIT_BANK.md) für 19 weitere Multiplikationen in sechs Sprachen, Q3 9/9 und AUD19 Plus 7/7. Layout und Bewegung nach der Shopkorrektur in Chromium, Firefox und WebKit je 17/17.

### Gemeinsame Regeln und Quellen

- [Projektregeln](AGENTS.md), [Anforderungskatalog](docs/requirements/README.md), [Originalauftrag 19.2-F](docs/requirements/sources/FINAL_GREEN_UPDATE_2_WORK_ORDER.txt), [Wiederaufnahme](docs/acceptance/FINAL_GREEN_RESUME.md) und [Anforderungsmatrix](docs/requirements/REQUIREMENTS_MATRIX.md) zusammen mit den späteren Entscheidungen lesen. Die Kennungen dieser Liste dienen der Arbeitsplanung. Sie ersetzen keine vorhandenen Anforderungskennungen.
- [Qualitätsauftrag](docs/requirements/TASK_QUALITY_OVERHAUL.md) und [Protokoll der 120 Punkte](docs/acceptance/QUALITY_STATUS.md) vom 16. Dezember enthalten 87 lokal erledigte, 30 teilweise bearbeitete und drei offene Punkte. Alle 33 Restpunkte sind unten zugeordnet. Diese Zahlen sind eine Momentaufnahme.
- [Architektur](ARCHITECTURE.md), [Gestaltung](DESIGN.md), [Sprachentscheidung](docs/requirements/sources/TASK_19_2_D_SIX_LANGUAGES.md) und [Betriebsanleitung](docs/QUALITY_RELEASE.md) beachten. Alle betroffenen Texte, Fehler und E-Mails in en, de, fr, it, es und pt prüfen. Gäste und neue Konten starten in Englisch. Für Spiele gilt die gewählte Hauptmenüsprache.
- Für Änderungen an der Oberfläche echte Bedienwege, Ladezustand, leere Daten, Fehler, Wiederholung, Tastatur, Fokus, Kontrast und reduzierte Bewegung prüfen. Vorhandene Komponenten und semantische Design-Tokens verwenden.
- Nur isolierte Testkonten, Testdatenbanken und Redis-Präfixe verwenden. Keine persönlichen Faktoren, Statistiken oder Spielstände verändern. Spielzeit, Punkte, Lösungen und Zustandswechsel bleiben serverseitig kontrolliert. Administrative Aktionen brauchen Berechtigungsprüfung und transaktionales Audit. Private Inhalte und Lösungsschlüssel bleiben im privaten Repository.
- GitHub Actions bleiben ausgesetzt. Änderungen in zusammenhängenden Schritten mit `[skip ci]` auf einem Entwicklungsbranch sichern. Für `main` den Pull-Request-Prozess verwenden. Keine eigenständige Veröffentlichung, produktive Erstzugänge, Live-Lasttests oder Datenlöschungen aus dieser Liste ableiten.

**Vorlage für jeden Nachweis**

| ID | Datum und Revision | Ausgangsfehler oder Soll | Änderung und betroffene Dateien | Test, Umgebung und Ergebnis | Restpunkt oder Entscheidung | Dauerhafter Beleg |
|---|---|---|---|---|---|---|
| z. B. A02 | App-SHA | LF und CRLF vergleichen | Testdatei nennen | Befehl, Zähler, Fehler und Auslassungen | Ursache bei Sperre | Link zur Abnahme |

## A · Prüfgrundlage

- [x] **A01 · Ausgangspunkt und Vorgänger abgleichen.** Lokalen Branch, sauberen Arbeitsbaum, App-SHA auf GitHub und private Revision erfassen. Den letzten Auftrag [LAY-01 bis LAY-05](docs/requirements/TASK_STABLE_LAYOUT.md) mit [Abnahme](docs/acceptance/STABLE_LAYOUT.md) vergleichen. Build, Typprüfung, Lint, Schnellprofil und Layout vor Änderungen ausführen. Die Ergebnisse mit dem Abschnitt «Ausgangsmessung» unten vergleichen. Abnahme gelingt, wenn jede Abweichung reproduziert oder mit geändertem Stand erklärt ist. [20.12. · Nachweis](docs/acceptance/AUDIT_19.md)
- [x] **A02 · Windows-Fehler im Render-Test korrigieren.** In [quality-release-build.test.mjs](tests/quality-release-build.test.mjs) sucht Zeile 53 im Ausgangsstand nach einem festen LF. [render.yaml](render.yaml) liegt unter Windows mit CRLF vor. Die Werte von `TRAINING_ENABLED` und `CORE_MULTIPLAYER_ENABLED` standen korrekt auf `false`. Zeilenenden normalisieren und die Zuordnung von Schlüssel und Wert bewahren. LF und CRLF müssen bestehen. Ein fehlender oder auf `true` gesetzter Schalter muss in beiden Formaten scheitern. Branch, manuellen Deploy und Buildprüfung weiterhin testen. [20.12. · Nachweis](docs/acceptance/AUDIT_19.md)
- [x] **A03 · Fehlgeschlagene Tests auffindbar machen.** [quality-release.mjs](scripts/quality-release.mjs) meldete einen Fehler mit leerer Liste `failures`. TAP-Ausgaben mit Windows-Pfaden, maskierten Backslashes, Leerzeichen, Unix-Pfaden und mehreren Fehlern in [quality-release.test.mjs](tests/quality-release.test.mjs) prüfen. Erwartet werden öffentlicher Dateiname, Zeile und Spalte. Private Pfade, Assertion-Inhalte und Lösungen dürfen im Bericht nicht auftauchen. Fehler, Abbruch und fehlende Testzahlen müssen den Lauf weiterhin sperren. [20.12. · Nachweis](docs/acceptance/AUDIT_19.md)
- [x] **A04 · Privaten Katalog abgleichen.** Am 19.12. lag der lokale Zweig `feat/world-question-bank` bei `baf55e7`, GitHub bei `b7b483d`, drei Commits voraus. Aktuellen Stand neu prüfen. Eigene lokale Änderungen erhalten. Die zum App-Stand passende private Revision in einem getrennten Arbeitsbaum bereitstellen oder einen eindeutig möglichen Fast-forward verwenden. Generatoren, Manifest, Paketdateien und Familienindex gemäss [Freigabeanleitung](docs/QUALITY_RELEASE.md) abgleichen. Das vollständige Profil muss ohne ausgelassene private Prüfungen durchlaufen. [20.12. · Nachweis](docs/acceptance/AUDIT_19.md)
- [x] **A05 · Gerätewechsel absichern.** [laptop.mjs](scripts/laptop.mjs) prüft Zweignamen und vorhandene Dateien. Die Abweichung einer vorhandenen Revision verständlich melden. In [laptop.test.mjs](tests/laptop.test.mjs) frische Einrichtung, alten Stand auf richtigem Branch, abweichenden Branch, lokale Änderungen und Offline-Betrieb prüfen. Eine erneute Einrichtung darf keine vorhandenen Nutzerdaten, Einstellungen oder ungesicherte Arbeit überschreiben. [20.12. · Nachweis](docs/acceptance/AUDIT_19.md)
- [x] **A06 · Öffentliche Abnahme trennen.** [public-host.browser.mjs](tests/public-host.browser.mjs) bricht bei Englisch an der Grenze von 1’000 ab. [hosted-trial.integration.mjs](tests/hosted-trial.integration.mjs) erwartet die bekannten kleineren Altbestände. Erreichbarkeit, Sprachgleichheit, Mengenziel, Kennzeichnung, Überlauf und Schnellstart separat melden. Eine absichtlich zu kleine Testwelt muss die Mengenkontrolle auslösen, alle übrigen Prüfungen müssen trotzdem laufen. Die Freigabegrenze von 1’000 beibehalten. [20.12. · Nachweis](docs/acceptance/AUDIT_19.md)

## B · Fragenbestand

Grundlage bilden [BANK-01 bis BANK-04](docs/requirements/TASK_BALANCED_BANK.md), [ORIGINAL-01](docs/requirements/TASK_ORIGINAL_SIX.md), [Prüfung des gemeinsamen Bestands](docs/acceptance/ORIGINAL_SIX.md) und [Fragenverteilung](docs/acceptance/QUESTION_BALANCE.md).

**Messung vom 19.12.** Die öffentliche API `/api/v1/categories/tree` meldete 21’064 spielbare Fragen pro Sprache. Die Weltzähler stimmten für alle sechs Sprachen überein. Der Unterschied zu 24’000 beträgt 2’936. Der Lesbarkeitsfilter schliesst Fragen des früheren Katalogs aus. Die Bestandslücken sind deshalb kein Auftrag, blind 2’936 neue Datensätze anzulegen.

- [ ] **B01 · Zählung reproduzieren.** Alle 24 Oberthemen und 96 direkten Unterthemen in sechs Sprachen vergleichen. Pro Thema Bestand vor und nach Filter, veröffentlichte kanonische IDs, leere Zähler, Schwierigkeitsgrad und Zeitlimit ausweisen. Übersetzungen nicht mehrfach zählen. Die Summe je Welt mit den Unterthemen und Stichproben realer Starts abgleichen.
- [ ] **B02 · Drei Bestände auseinanderhalten.** Für den öffentlichen Test, die private Q3-Prüfvorschau und den eigenen Entwurf auf `feat/original-six-language-bank` jeweils Commit, Manifest, Freigabestatus und tatsächlich auswählbare Aufgaben erfassen. Das eigene Paket ab `1673364` und die Q3-Vorschau getrennt prüfen. Keine Bestände addieren. Varianten gemäss ORIGINAL-01 kennzeichnen und separat ausweisen, wie viele verschiedene Lernziele und Aufgabenfamilien vorliegen.
- [ ] **B03 · Schwächste Unterthemen zuerst bearbeiten.** Optische Täuschungen 1, Muster 6, Zahlenrätsel 8, Metallbearbeitung 8, Holz und Textil je 9, Geometrie 12. Zuerst prüfen, ob alte Fassungen durch Kürzen, Korrektur oder passende Zuordnung wieder zulässig werden. Danach neue Lernziele ergänzen. Je Unterthema Starts mit 5, 10 und 20 Fragen und bei Engpässen verständliche Alternativen testen. Die Zwischenziele ersetzen die Weltziele nicht.

### Arbeitsliste je Welt

Für jede Zeile die drei Unterthemen einzeln bearbeiten. Auf fachliche Passung, Dubletten, Zeitfilter, Lösungen und Freigaben gemäss C prüfen. Die Verteilung von 334/333/333 kann in der Reihenfolge variieren. Je Welt 250 leichte, 400 mittlere, 250 schwere und 100 extreme Fragen nachweisen. Vor einem Haken die sechs aktuellen Zähler, das Prüfprotokoll und eine spielbare Stichprobe festhalten.

| Welt | Spielbar | Lücke | Unterthemen am 19.12. | ID |
|---|---:|---:|---|---|
| Handwerk | 26 | 974 | 9 / 8 / 9 | B04 |
| Logik und Rätsel | 348 | 652 | 8 / 334 / 6 | B05 |
| Mystery | 668 | 332 | 333 / 334 / 1 | B06 |
| Mathematik | 679 | 321 | 334 / 12 / 333 | B07 |
| Psychologie | 777 | 223 | 110 / 334 / 333 | B08 |
| Kuriositäten | 782 | 218 | 333 / 115 / 334 | B09 |
| Technologie | 855 | 145 | 334 / 188 / 333 | B10 |
| Gaming | 929 | 71 | 333 / 262 / 334 | B11 |
| Übrige 16 Welten | 16’000 | 0 | Je 1’000 pro Welt | B12 |

- [ ] **B04 · Handwerk.** Holz, Metall, Textil mit abwechslungsreichen praktischen Fällen ergänzen. Wiederkehrende Vorlagen unabhängig prüfen. Q3-042
- [ ] **B05 · Logik und Rätsel.** Zahlenrätsel und Muster auf eindeutige Regeln sowie lesbare Darstellung ohne unklare Zeichenraster prüfen.
- [ ] **B06 · Mystery.** Optische Täuschungen zuerst ergänzen. Abbildungen und Beschreibungen müssen in allen Fassungen dieselbe Aufgabe vermitteln.
- [ ] **B07 · Mathematik.** Geometrie ausbauen, Skizzen, Einheiten, Rundung und nachvollziehbare Rechenschritte kontrollieren.
- [ ] **B08 · Psychologie.** Dünnstes Unterthema ergänzen, Definitionen und wissenschaftliche Belege kontrollieren.
- [ ] **B09 · Kuriositäten.** Behauptungen gegen verlässliche Quellen prüfen und Varianten desselben Fakts markieren.
- [ ] **B10 · Technologie.** Produktstand, Versionen und zeitabhängige Angaben kennzeichnen. Prüftermine setzen.
- [ ] **B11 · Gaming.** Plattform-, Versions- und regionale Namensunterschiede auf Eindeutigkeit prüfen.
- [ ] **B12 · Übrige 16 Welten.** Je Welt eigene Ergebniszeile mit drei Unterthemen, vier Stufen, sechs Sprachen und Wiederholungsprüfung erstellen.

- [x] **B13 · Leere Zusatzthemen behandeln.** Die 24 zusätzlichen Open-Trivia-Unterthemen hatten leere Sprachzähler. Zusammen mit Optischen Täuschungen unterschritten 25 von 96 Unterthemen fünf Fragen, 30 unterschritten zehn und 31 zwanzig. Für jedes Zusatzthema Einsatz im gemeinsamen Bestand klären. Leere oder unzureichende Themen verständlich markieren und einen Wechsel zur Oberwelt ausdrücklich anbieten. «Nur spielbar», Suche, Favoriten, direkte Links und Sprachwechsel mit 0, 1, 4, 5, 9, 10, 19 und 20 Fragen prüfen. Keine stillschweigende Themenänderung. [20.12. · Nachweis](docs/acceptance/AUDIT_UI.md)
- [ ] **B14 · Bestand sicher übernehmen.** Erst im isolierten Schema Vorschau, Import, Wiederholung des Imports, fehlerhafte Pakete und Rückkehr zum letzten gültigen Stand prüfen. Neu freigegebene Fassungen für neue Spiele auswählen. Laufende Matches müssen ihre gebundene Revision behalten. Frühere Ergebnisse und Auditdaten müssen lesbar bleiben. Eine Entfernung alter Inhalte ist ein gesonderter Vorgang mit geprüftem Ersatz, Sicherung und Freigabe.

## C · Inhalt und Fairness

- [ ] **C01 · Aufgabenvielfalt beurteilen (Q3-043, Q3-048).** Gleiche Fakten, wiederkehrende Formulierungen, identische Rechenwege und geänderte Zahlen getrennt zählen. Pro Welt die häufigsten Muster und den Anteil wiederkehrender Familien in den letzten 50 Aufgaben prüfen. Die frühere Simulation mit 2’400 Partien und 5’337 erneuten Familienkontakten als Vergleich dokumentieren. Auffällige Gruppen redaktionell beurteilen und fachlich gleichartige Varianten in der Auswahl nachrangig behandeln.
- [ ] **C02 · Antwortqualität prüfen (Q3-044).** Jede Aufgabe unabhängig lösen. Genau eine richtige Option, eindeutige Einheiten, plausible falsche Antworten und stabile Antwort-IDs gewährleisten. Gleiche Optionsgruppen, versehentliche Synonyme, grammatische Hinweise, auffällige Längen und verräterische Quellenangaben prüfen. Fehlerhafte Aufgaben bis zur Korrektur aus der Freigabe nehmen. Die richtige Lösung bleibt bis zum Rundenschluss verborgen.
- [ ] **C03 · Sprachfassungen blind prüfen (Q3-045, Q3-047).** 24 Welten × sechs Sprachen ergeben 144 Prüflisten. Unabhängige Sprachkundige lösen die Aufgaben ohne Lösungsvorgabe. Je Revision Ergebnis, Mehrdeutigkeit, natürliche Sprache, Leselast und Abweichungen protokollieren. Kategorien, Stufen, Antwort-IDs und Lösung müssen zusammenpassen. Korrekturen erneut prüfen. Englisch-Portugiesisch und weitere gemischte Duelle bis zur Auflösung durchspielen.
- [ ] **C04 · Lernwert der Erklärungen erhöhen (Q3-050, Q3-096).** Das «Warum» erklären, bei Berechnungen mindestens einen geprüften Zwischenschritt samt Einheit zeigen. Die bisher für 2’460 mathematische Aufgaben geprüften Wege als Regression erhalten. Weitere Typen an strukturierte Parameter binden. Bei unklarer Ableitung die geprüfte Originalerklärung erhalten. Keine falsche Herleitung aus einer blossen Textähnlichkeit anzeigen.
- [ ] **C05 · Veraltende Fakten verwalten (Q3-051).** Für veränderliche Inhalte Quelle, Stand, Lizenz, Gültigkeitsbereich und nächste fachliche Kontrolle erfassen. Überfällige Angaben zur Nachprüfung geben. Vor, genau auf und nach dem Gültigkeitsende testen. Abgelaufene Inhalte dürfen in neuen Partien nicht auftauchen. Historische Auflösungen müssen erhalten bleiben.
- [ ] **C06 · Schwierigkeitsstufen kalibrieren (Q3-046).** Vor Auswertung eine geeignete Mindeststichprobe und Entscheidungskriterien je Thema und Stufe festlegen. Treffer, Zeitüberschreitungen, Antwortdauer, Sprache und Vorerfahrung aggregiert vergleichen. Erstkontakte von Wiederholungen und Botdaten von menschlichen Antworten trennen. Kleine Stichproben kennzeichnen. Änderungen begründen und die Verteilung aus B erneut prüfen.
- [ ] **C07 · Blitz unter Zeitdruck prüfen (Q3-033).** Am 16.12. erreichten in der Vorschau 271 von 432 Kombinationen aus 72 Unterthemen und sechs Sprachen mindestens fünf kurze Aufgaben. 161 lagen darunter. Dieselbe Auswertung für den aktuellen freigegebenen Stand wiederholen. Lange zulässige Texte bei 320 px und 200 % Schrift mit Testpersonen prüfen. Die fünf Sekunden müssen Lesen und Auswahl ermöglichen. Zu lange Aufgaben kürzen oder für Blitz ausschliessen. Wenn der Pool nicht reicht, eine bestätigte entspannte Alternative anbieten.
- [ ] **C08 · Spielbarkeit mit Filtern nachweisen (Q3-041).** Je Sprache, Stufe und Themenwahl vor und nach Zeitfilter zählen. Die 63 nicht leeren Sprachgruppen über 72 Unterthemen für Duelle erneut simulieren. Die vorherigen 4’536 erfolgreichen Kombinationen waren ein Vorschauergebnis. Bei der Pyramide 15 Stufen und die nötigen gleichwertigen Tauschfragen berücksichtigen. Auswahl, Anzeige und tatsächlicher Serverstart müssen übereinstimmen. Knappe Pools und abgelaufene Revisionen gezielt testen.
- [x] **C09 · Wiederholungsschutz messen (FAIR-05).** [Regeln](docs/requirements/TASK_REPEAT_PROTECTION.md) mit [Vergleichsmessung](docs/acceptance/REPEAT_PROTECTION.md) prüfen. Zehn simulierte Stunden bei 20 Sekunden pro Aufgabe ergeben 1’800 Ziehungen. Pools von 100, 1’200 und 2’400 prüfen. Ungesehene Fragen zuerst, die letzten 1’000 verschiedenen pro Mensch möglichst meiden, bei Knappheit älteste zuerst. Gegner-, Raum-, Modus- und Sprachwechsel dürfen die persönliche Historie nicht löschen. Bei Jokerwechsel nur tatsächlich eröffnete Fragen berücksichtigen. [20.12. · Nachweis](docs/acceptance/AUDIT_BANK.md)
- [ ] **C10 · Freigabe je Fassung nachweisen (Q3-040).** Im Q3-Protokoll waren alle 144’000 Sprachfassungen der Vorschau als PENDING geführt. Aktuellen Stand je Revision neu feststellen. Für jede verwendete Fassung fachliche und sprachliche Prüfung, berechtigte Entscheidung mit zweitem Faktor und Audit belegen. Abgelehnte, fehlende oder nachträglich veränderte Revisionen ausdrücklich ausweisen. Keine automatische Freigabe aufgrund von Testzahlen. Nach der Entscheidung B01, C07, C08 und A06 mit dem tatsächlich freigegebenen Bestand wiederholen.

**Prüfpfade** · [Fragenauswahl](apps/server/src/game/questions.ts), [Index](tests/quality-content-index.test.mjs), [Sprachbestand](tests/world-bank-six.integration.mjs), [Simulation](tests/repetition-simulation.integration.mjs), [Duellpool](tests/fair-pool.integration.mjs), [Berechnungen](tests/quality-calculation.test.mjs). Die benötigte Katalogversion je Test beachten. Ein übersprungener privater Test bleibt offen.

## D · Geschwindigkeit

- [ ] **D01 · Langsamen Erstaufruf eingrenzen (Q3-112).** Die Stichprobe vom 19.12. ergab 157 ms für die Startseite, 47,3 s für die erste Modusabfrage, HTTP 504 nach 8,2 s beim ersten Kategorienabruf und später 2,4 s für einen erfolgreichen Abruf. Mehrere Starts nach Ruhezeit und bei warmem Dienst in einer autorisierten Testumgebung messen. Browser, Proxy, Serverstart, Datenbankverbindung, Abfrage und Darstellung getrennt auswerten. Anzahl, Median, langsame Fälle, Fehlerrate und Zeitpunkt bis zum ersten bedienbaren Spiel dokumentieren. Vor der Optimierung ein messbares Ziel für die gewählte Umgebung festlegen.
- [x] **D02 · Start und Wiederholung robust machen.** [API-Client](apps/web/src/api-client.ts), [Systemdaten](apps/web/src/system-data.ts) und [Wissenswelten](apps/web/src/app/CoreWorlds.tsx) prüfen. Parallele identische Leseanfragen zusammenfassen, abgebrochene Ergebnisse verwerfen und leere Fehlerantworten nicht dauerhaft speichern. Bei 429, 502, 503, 504 und Offline-Zustand Ladehinweis, erneuten Versuch und Rückkehr zur Auswahl prüfen. Kein doppelter Start oder Kauf. Sprache, Suchtext und Botwahl müssen erhalten bleiben. [20.12. · Nachweis](docs/acceptance/AUDIT_ONLINE.md)
- [ ] **D03 · Tatsächliche Ladezeit reduzieren (Q3-081).** Bundlegrössen, geladene Schriften, Szenenbilder und JavaScript je Einstieg erfassen. Auf einem schwächeren Mobilgerät mit leerem und gefülltem Cache bis zur Eingabebereitschaft messen. Selten benötigte Bereiche erst beim Aufruf laden. Vorher und nachher mit gleichem Netzprofil vergleichen. Eine kleinere Datei allein belegt noch keine schnellere Bedienung.
- [ ] **D04 · Dauerbetrieb der Quizshow prüfen (Q3-086, Q3-109).** Volle Lobby mit zehn Ansichten über mehrere Partien messen. CPU, Speicher, Bildrate, aktive Timer, Netzabrufe und Energie bei sichtbarem und verdecktem Tab protokollieren. Volle, reduzierte und deaktivierte Bewegung vergleichen. Nach Rückkehr muss die Serverzeit stimmen. Nach Raumwechsel dürfen keine doppelten Timer oder Abonnements weiterlaufen.
- [ ] **D05 · Kapazitätsgrenze bestimmen.** Bisheriger lokaler Nachweis laut [Q3-Bericht](docs/acceptance/QUALITY_OVERHAUL.md) umfasst bis zu 50 Verbindungen in fünf Räumen bzw. 50 parallele Partien. Auf einer dafür freigegebenen Testumgebung Last schrittweise steigern, Abbruchgrenzen vorab festlegen und Wartezeiten, Fehler, DB-Verbindungen und Speicher dokumentieren. Bei Überlast verständlich reagieren. Kein Verlust bestätigter Antworten und keine Doppelwertung.

## E · Bedienung

- [x] **E01 · Logo-Link in Firefox wiederherstellen.** In [Shell.tsx](apps/web/src/app/Shell.tsx) und [navigation.css](apps/web/src/app/navigation.css) das Zusammenspiel von Grid, Link und SVG-Breite untersuchen. Am 19.12. war das Bild geladen, der Link bei 320, 360, 390 und 1’440 px jeweils 0 px breit. Sichtbares Logo, nutzbare Klickfläche, Fokus und Navigation zur Startseite prüfen. Die neun betroffenen Layoutfälle in Firefox bis zum Ende ausführen. Chromium und WebKit gegenprüfen. Den fehlenden Link im Test weiterhin als Fehler behandeln. [20.12. · Nachweis](docs/acceptance/AUDIT_19.md)
- [x] **E02 · Zuletzt gewählte Trainingsvariante erhalten.** In [LocalPlay.tsx](apps/web/src/app/LocalPlay.tsx) wird die Auswahl gespeichert, die Variante startet separat mit Bots. Je Konto und Gast die gültige Variante und kompatible Parameter wiederherstellen. Bots, Solo-Blitz und Solo-Entspannt jeweils wählen, neu laden, weg- und zurücknavigieren und eine echte isolierte Runde starten. Alte Speicherstände, ungültige Werte, gesperrten Speicher und Kontowechsel testen. Explizite Themen-, Bonus- und Schnellduell-Einstiege behalten Vorrang. Blitz bleibt bei fünf Fragen mit fünf Sekunden. [20.12. · Nachweis](docs/acceptance/AUDIT_19.md)
- [ ] **E03 · Ersten Spielstart beobachten (Q3-007).** Fünf neue Testpersonen ohne Anleitung vom Einstieg bis zur ersten Antwort begleiten. Vor dem Klick Gegner, Fragenzahl, Zeit je Frage und Rangwirkung benennen lassen. Festhalten, wer Moduswechsel und Gaststart findet. Missverständliche Texte verbessern und mit neuen Personen prüfen. Für das Schnellduell müssen Bot, fünf Fragen, 15 Sekunden und fehlende Rangwirkung verständlich sein.
- [x] **E04 · Gastfortschritt erklären (Q3-008).** Gastpartie beenden, Seite neu laden, zweiten Tab öffnen, Tab schliessen und zur Anmeldung wechseln. Festhalten, welche Daten je Browser erhalten bleiben. Den Verweis auf die letzte Runde, Beginn der Kontostatistik und Grenzen der Tab-Wiederherstellung vor dem Wechsel erklären. Keine Vermischung mit einem anderen Konto. Einladung und gewählten Modus beim Login erhalten. [20.12. · Nachweis](docs/acceptance/AUDIT_UI.md)
- [x] **E05 · Gesperrte Einstiege verständlich machen.** Für Training, Pyramide, Unranked und Ranked die Fälle Gast, unbestätigtes Konto, bestätigtes privates Profil und öffentliches Profil testen. Benötigte Anmeldung, Bestätigung oder Profilfreigabe vor dem Start erklären. Nach erfolgreicher Aktion zur gewählten Ansicht zurückkehren. Die Serverregeln für Ranked und private Profile bleiben wirksam. [20.12. · Nachweis](docs/acceptance/AUDIT_UI.md)

## F · Online-Spiel

- [ ] **F01 · Gegnerzuordnung auswerten.** Ranked und Unranked getrennt für 1 gegen 1 bis 4 gegen 4 untersuchen. Suchdauer, Abbrüche, Teamstärken, Sprachkombinationen und wiederkehrende Gegner aggregiert messen. Kleine und grosse Spielerbasis, Freunde, Revanche und blockierte Konten getrennt betrachten. Mit erlaubten realen Stichproben prüfen, ob die Simulation die Wartezeiten abbildet. Änderungen der Spielregeln gesondert entscheiden.
- [x] **F02 · Dünn besetzte Suche prüfen.** Bei keinem passenden Gegner verbleibende Zeit, Abbrechen, neue Suche und freiwilligen Wechsel ins Bottraining testen. Gleichzeitig eintreffenden Treffer und Abbruch simulieren. Der Server muss genau einen gültigen Endzustand bestätigen. Keine Bots als Menschen ausgeben. Beim Verlassen der Seite bleibt die laufende Suche sichtbar und abbrechbar. [20.12. · Nachweis](docs/acceptance/AUDIT_ONLINE.md)
- [x] **F03 · Einladungen und Teamräume durchspielen.** Zwei bis acht getrennte Testkonten verwenden. Direkte Einladung, Code, voller Raum, gleichzeitiger letzter Beitritt, ungültiger Link, Hostwechsel nach geltender Regel, Verbindungsverlust und Rückkampf prüfen. Jeder sieht die richtige Mannschaft und den bestätigten Zustand. Doppelklick und veraltete Einladungen dürfen keine doppelten Mitgliedschaften erzeugen. [20.12. · Nachweis](docs/acceptance/AUDIT_ONLINE.md)
- [ ] **F04 · Echtzeit über den vorgesehenen Proxy prüfen (Q3-114).** Mit getrennten Geräten Socket.IO-Verbindung, Match-Abonnement und Quizshow-Ereignisstrom prüfen. Zwischen WLAN und Mobilfunk wechseln, Tab verdecken, kurz offline gehen und zurückkehren. Ereignisfolge, Ersatzabrufe über HTTP, Version, Serverzeit, bestätigte Antwort und Frist vergleichen. Eine einmal akzeptierte Antwort darf weder verschwinden noch erneut gewertet werden.
- [x] **F05 · Rangpunkte und Teams verifizieren.** Sieg, Niederlage, Remis, Gleichstand an der Ranglistengrenze, private Sichtbarkeit, Saisonwechsel und Revanche nachstellen. Über mehrere Partien Ausgangswert, Änderung, Endwert und sichtbaren Platz abgleichen. Neustart während der Endabrechnung erzwingen. Kein doppelter Bonus und keine zusätzliche Wertung durch Wiederholung des Requests. [20.12. · Nachweis](docs/acceptance/AUDIT_ONLINE.md)
- [x] **F06 · Pyramide vollständig abnehmen.** [Quizshow-Regeln](docs/requirements/TASK_CORE_PYRAMID_QUIZSHOW.md) mit einer Person und voller Lobby prüfen. 15 Stufen, Sicherungen bei 5 und 10, alle Joker, Pause, freiwilliger Ausstieg, Fristablauf, gemeinsame Gewinner, Wiederverbindung und Revanche abdecken. Persönliche Entscheidungen bleiben bis zur erlaubten Auflösung geschützt. Gesicherte Stufe, Ergebnisreihenfolge und Historie je Konto vergleichen. [20.12. · Nachweis](docs/acceptance/AUDIT_ONLINE.md)

**Prüfpfade** · [Kernspiel](tests/core-game.integration.mjs), [Teams](tests/core-pyramid-teams.integration.mjs), [Warteschlange](tests/quality-queue.browser.mjs), [gemischtes Duell](tests/duel-languages.browser.mjs), [Rangliste](tests/quality-ranking.integration.mjs), [Quizshow](tests/quizshow.integration.mjs), [Wiederverbindung](tests/quality-recovery.browser.mjs).

## G · Geräte und Gestaltung

- [ ] **G01 · Browser- und Gerätematrix schliessen (Q3-106).** Chromium, Firefox und WebKit mit echten Eingaben testen. Dazu mindestens die tatsächlich verfügbaren iOS- und Android-Geräte mit Modell, OS, Browser und Ausrichtung erfassen. 320, 360, 390, 430, 768, 820, 1’024, 1’280, 1’440, 1’920, 2’560 und 3’440 px am passenden Prüfort abdecken. Start, Moduswahl, Weltensuche, Match, Ergebnis, Konto, Freunde, Rangliste und Shop prüfen. Bildschirmtastatur, Touch, Querformat und sichere Bildschirmränder berücksichtigen. Emulation und echte Geräte getrennt kennzeichnen.
- [ ] **G02 · Screenreader im Live-Spiel testen (Q3-107).** Mit dokumentierter Kombination aus Betriebssystem, Browser und Screenreader vom Start über Frage, Auswahl, Bestätigung, Zeitablauf und Auflösung bis zum Rückblick spielen. Ansagen dürfen keine Lösung vorwegnehmen und kein sekündliches Vorlesen der Uhr erzwingen. Nach Dialog, Fehler und Wiederverbindung muss der Fokus sinnvoll zurückkehren. Gefundene Probleme mit demselben Hilfsmittel nachtesten.
- [x] **G03 · Fokus und grosse Schrift prüfen (Q3-108).** Bei 200 % Schriftgrösse und erzwungenen Systemfarben alle sechs Sprachen prüfen. Mit Tab, Umschalt-Tab, Enter, Leertaste und Escape bedienen. Aktive Eingaben, Auswahl, Scrollposition und Fokus bei Sprachwechsel erhalten. Kein abgeschnittener Text, verdecktes Antwortfeld oder unerreichbarer Bestätigungsbutton. Bei gleicher Ansichtsgrösse die bisherigen Positionsgrenzen von LAY erhalten. [20.12. · Nachweis](docs/acceptance/AUDIT_UI.md)
- [x] **G04 · Visuelle Regressionen erweitern (Q3-110).** Die vorhandenen zwei Shop-Referenzen um Lobby, Weltendetail, Training, Mehrspielerlobby, aktive Frage, Auflösung, Ergebnis und Fehlerfall ergänzen. Schriftarten laden, Uhr und Testdaten kontrollieren. Zusätzlich mit echten Klickpunkten in Mitte und an den Rändern prüfen. Veränderungen fachlich bewerten, bevor Referenzen ersetzt werden. Einen gezielt verdeckten Button als Negativtest aufnehmen. [20.12. · Nachweis](docs/acceptance/AUDIT_UI.md)
- [ ] **G05 · Ton auf echten Geräten prüfen (Q3-017).** Eingabe, bestätigte Antwort, Verbindungsverlust, Rückkehr und Rundenende mit Lautsprecher und Kopfhörern unterscheiden. Stumm, Lautstärke, Hintergrundtab, erneutes Laden und blockierte automatische Wiedergabe testen. Alle wichtigen Rückmeldungen auch sichtbar oder für Hilfstechnik zugänglich machen. Keine doppelte Wiedergabe nach Wiederverbindung.
- [ ] **G06 · Bewegung und Lesbarkeit absichern.** Vollständige, reduzierte und deaktivierte Bewegung für Seitenwechsel, Sprache, Reiter, Tagesrätsel und Shop prüfen. Das Einblenden darf Eingaben nicht verzögern oder Zeit von der laufenden Runde abziehen. In der Produktionsfassung Sekunden und Millisekunden vergleichen. Bei voller Bewegung die vereinbarten 300 ms für Seiten und 240 ms für Sprach- und Reiterwechsel prüfen. Energiemessung mit D04 verbinden.

## H · Betrieb und Konten

- [ ] **H01 · Betreiberseiten vervollständigen (Q3-119).** Am 19.12. hatte [Hilfe](apps/web/src/app/Help.tsx) keine externen Betreiberlinks. Betreiber, Kontakt, Fassungsdatum, Zielregionen und Altersgruppen mit der zuständigen Stelle klären. Geprüfte HTTPS-Ziele für `VITE_PRIVACY_URL`, `VITE_TERMS_URL` und `VITE_CONTACT_URL` konfigurieren. Als Gast vor Registrierung und angemeldet in sechs Sprachen aufrufen. Zielinhalt, Erreichbarkeit, Rückweg und tatsächliche Kontaktzuständigkeit abnehmen. Ungültige URLs und eingebettete Zugangsdaten abweisen.
- [ ] **H02 · Mailzustellung nachweisen (Q3-117).** Registrierung, Adresskorrektur, Verifizierung, Passwortreset, Gerätewechsel und Wiederherstellung mit isolierten Postfächern zuerst über Mailpit, danach über den autorisierten Versandweg prüfen. Alle sechs Sprachen, Linkziel, Ablauf, erneuten Versand, einmalige Verwendung, fehlgeschlagene Zustellung und Widerruf alter Sitzungen abdecken. Nur bereinigte Nachweise ohne Codes oder Tokens speichern.
- [x] **H03 · Anmeldung und Kontolebenszyklus prüfen.** Zweiten Faktor, parallele Anmeldung, Ersatzcodes, Abbruch einer Bestätigung und Kontowechsel mit zwei Prozessen prüfen. Testkonto mit Freunden, Käufen und Spielresultaten exportieren und nach Testplan löschen. Sichtbarkeit, Anonymisierung historischer Bezüge und Aufbewahrungsregeln abgleichen. Gefundene Grenzen der Passwortprüfung und laufender Sitzungen dokumentieren. Keine persönlichen Konten verwenden. [20.12. · Nachweis](docs/acceptance/AUDIT_ONLINE.md)
- [ ] **H04 · Moderation betriebsbereit machen.** Namensfilter mit harmlosen mehrsprachigen Namen, möglichen Fehlalarmen und Mehrdeutigkeiten prüfen. Meldungen, Einspruch, Rücknahme, zwischenzeitlichen Namenswechsel und parallele Entscheidungen mit Testrollen nachstellen. Rollenprüfung und Audit müssen zusammenwirken. Vor einer echten Übernahme Migration und bereinigte Bestandsvorschau separat prüfen. Keine automatische Umbenennung realer Profile durch einen Testlauf.
- [ ] **H05 · Zielversion nachweisen (Q3-113).** App-, Web-, API- und Katalogrevision, Schema-Prüfsumme, angewandte Migrationen sowie Training-, Online- und Testkennzeichnung protokollieren. Der Vercel-Erfolg des App-Commits belegt nur einen Teil. Tatsächlich ausgelieferten Webclient und Backend gemeinsam verifizieren. Mit deaktivierten Funktionen, ungeeignetem Bestand und gültigem Testkatalog prüfen. Die sichtbaren Einstiege müssen den Serverfreigaben entsprechen.
- [ ] **H06 · Wiederherstellung erproben (Q3-115).** Für die autorisierte Testdatenbank Sicherung, Aufbewahrung, Verantwortliche, zulässigen Datenverlust und Wiederanlaufzeit vorab festhalten. Vollständige Wiederherstellung in ein getrenntes Ziel unter repräsentativer Schreiblast und mit nachfolgender Migration prüfen. Konten, Fragenrevisionen, Ergebnisbezüge, Käufe und Audit auf Konsistenz vergleichen. Tatsächliche Dauer, fehlende Änderungen und Rückkehr zum letzten sicheren Stand dokumentieren.
- [ ] **H07 · Überwachung und Ausfälle testen (Q3-116).** Messwerte für Startzeit, Antwortdauer, Fehlerraten, Warteschlangen, DB, Redis, Nachrichtenfluss und Mailversand festlegen. In isolierter Umgebung je einen Dienst gezielt unterbrechen, Wiederanlauf und Fehlermeldungen beobachten. Alarmempfänger, tatsächliche Zustellung über den genehmigten Testkanal, Reaktion und Entwarnung belegen. Keine vertraulichen Nutzerdaten in Protokollen.
- [ ] **H08 · Ausgelieferte Sicherheitskonfiguration kontrollieren.** In der vorgesehenen Umgebung HTTPS, Weiterleitungen, Browserrichtlinien, Cookieeigenschaften, erlaubte Verbindungen und Sitzungswiderruf anhand der [Sicherheitsabnahme](docs/acceptance/SECURITY_HARDENING.md) prüfen. Nur vorgesehene reguläre Benutzerwege mit Testkonten verwenden. Ausgelieferte Konfiguration und lokale Vorlagen vergleichen. Festhalten, welche Nachweise der Betreiber noch liefern muss.

## I · Wartbarkeit

- [x] **I01 · API-Antworten vollständig prüfen (Q3-090).** In [Training](apps/web/src/training/api.ts), [Match](apps/web/src/match/api.ts) und [Profilen](apps/web/src/profiles/profile-api.ts) vorhandene Prüfungen je Antworttyp erfassen. Fehlende verschachtelte Felder, falsche Datentypen und unbekannte Versionen mit geteilten Schemas behandeln. Tests für gültige und ungültige Antworten schreiben. Bei Fehlern verständliche Wiederholung anbieten und keine veralteten Daten eines anderen Kontos anzeigen. [20.12. · Nachweis](docs/acceptance/AUDIT_19.md)
- [x] **I02 · Geschäftslogik trennen (Q3-097).** [Core Online](apps/server/src/game/core-online.ts) nach Suche, Beitritt, Lobby und Revanche sowie [Quizshow](apps/server/src/game/quizshow.service.ts) nach Raum, Stufe und Abschluss untersuchen. Zuerst Verhalten, Sperren und Transaktionen durch Tests sichern. Nur klar trennbare Zuständigkeiten auslagern. Parallelzugriff, Wiederholung und Rollback vor und nach jeder Änderung vergleichen. [20.12. · Nachweis](docs/acceptance/AUDIT_ONLINE.md)
- [x] **I03 · Weitere grosse Module überprüfen.** In `briefExplanation.ts`, `questions-admin.ts`, `ui.tsx`, `TrainingCenter.tsx` und `CoreOnlinePages.tsx` wiederkehrende Regeln, doppelte Darstellung und gemeinsame Verträge erfassen. Pro Umbau konkreten Wartungsvorteil benennen und Verhaltenstests erhalten. Entwicklungsansichten und historische Funktionen eindeutig kennzeichnen. Keine funktionierende Oberfläche allein wegen der Dateigrösse entfernen. [20.12. · Nachweis](docs/acceptance/AUDIT_19.md)
- [x] **I04 · Farben konsolidieren (Q3-098).** Direkte Farbangaben ausserhalb der zentralen Tokens neu zählen. Im Q3-Zwischenstand waren es 345 Schreibweisen. Motiv- und Illustrationsfarben von Status, Text, Fokus, Fläche und Rahmen trennen. Wiederkehrende UI-Farben auf passende Tokens umstellen. Kontrast, Systemfarben und visuelle Vergleiche aus G erneut prüfen. [20.12. · Nachweis](docs/acceptance/AUDIT_UI.md)
- [x] **I05 · Dokumentationslinks reparieren.** Beim Audit führten 33 lokale Verweise auf neun nicht mehr vorhandene Ziele, darunter `vercel.json`, `FactorGate.tsx` und frühere Redaktionsansichten. Links erneut auslesen, relative Pfade ohne Query und Fragment auflösen. Aktuelle Stellen verlinken oder bei historischen Belegen auf den damaligen Commit zeigen. Originaltexte und frühere Entscheidungen erhalten. Verbleibende ungültige Ziele einzeln ausweisen. [20.12. · Nachweis](docs/acceptance/AUDIT_19.md)
- [ ] **I06 · Wiederaufnahme vereinfachen.** Aktuellen Integrationsbranch, private Revision, Startbefehle, aktive Modi, Abhängigkeiten, Nachweise und offene Freigaben dauerhaft auffindbar machen. Historische Zweige im [Wiederaufnahmestand](docs/acceptance/FINAL_GREEN_RESUME.md) datieren. Bei Tasks 01–14 fehlende Originale nachfordern oder Rekonstruktionen einzeln bestätigen lassen. Bis dahin den Quellenstatus beibehalten. Entferntes lokales Admin-Panel und Hauptmenüsprache als spätere Entscheidungen berücksichtigen.

## K · Produktideen

Die folgenden Punkte stammen aus der Gesamtanalyse. Sie sind Vorschläge für die weitere Entwicklung. Vor jedem Punkt prüfen, was bereits existiert. Die Entscheidung «bestehende Funktion ausreichend», «umsetzen» oder «zurückstellen» mit Quelle und Datum festhalten. Bei offenen Entscheidungen bleibt das Kästchen leer. Eine zurückgestellte Idee darf nur nach ausdrücklicher Entscheidung separat im dauerhaften Projektplan weitergeführt werden. Sie gilt dadurch nicht als umgesetzt.

### Motivation und Fortschritt

- [x] **K01 · Persönliches Ziel in der Lobby.** Aus bestätigten Ergebnissen den nächsten erreichbaren Meilenstein darstellen. Ziel, aktuellen Stand, Belohnung und passenden Spieleinstieg zusammen zeigen. Für neue Gäste, knapp verfehltes Ziel, bereits erreichtes Ziel und fehlende Daten separat prüfen. Der schnelle Spielstart bleibt auch auf 320 px erreichbar. [20.12. · Nachweis](docs/acceptance/AUDIT_LEARNING.md)
- [x] **K02 · Tägliche Herausforderungen.** Neben dem vorhandenen Tagesrätsel ein persönliches Ziel aus verfügbaren Themen und möglichen Rundenlängen ableiten. Wechselzeit und Gültigkeit klar anzeigen. Kurz vor und nach Tageswechsel, bei Zeitzonenwechsel, Reload und zwei Tabs testen. Nur bestätigte Ergebnisse anrechnen. [20.12. · Nachweis](docs/acceptance/AUDIT_LEARNING.md)
- [x] **K03 · Wochenaufgaben und Abwechslung.** Ziele über mehrere Tage und unterschiedliche Spielweisen planen, etwa mehrere Welten oder Spielarten abschliessen. Verfügbare Alternativen für gesperrte Modi vorsehen. Fortschritt, Wochenwechsel und einmalige Gutschrift bei verspäteter Übertragung prüfen. [20.12. · Nachweis](docs/acceptance/AUDIT_LEARNING.md)
- [x] **K04 · Fortschritt je Wissenswelt.** Besuchte Themen, unterschiedliche beantwortete Fakten und Trefferquote getrennt darstellen. Den betrachteten Zeitraum und Umfang nennen. Auf Weltenkarten und im Detail dieselben Zahlen zeigen. Sprachwechsel, Wiederholungen und geänderte Kataloggrösse dürfen keinen falschen Lernfortschritt erzeugen. [20.12. · Nachweis](docs/acceptance/AUDIT_LEARNING.md)
- [x] **K05 · Wissenstitel und Erfolge.** Kriterien für erreichbare Meilensteine, z. B. thematische Breite oder eine fehlerfreie Runde, festlegen. Vorschau, Freischaltung und Auswahl im Profil definieren. Bereits verbuchte Matches dürfen beim erneuten Laden keinen zweiten Erfolg auslösen. Keine Vorteile für Punkte, Zeit oder Matchsuche. [20.12. · Nachweis](docs/acceptance/AUDIT_LEARNING.md)
- [x] **K06 · Rekorde und Modusauswahl.** Für jede Spielart eine vergleichbare persönliche Bestleistung bestimmen. Nur gleichartige Regeln, Rundengrössen und Wertungen vergleichen. Auf der Moduskarte kompakt anzeigen und beim neuen Rekord im Ergebnis hervorheben. Erster Versuch, Gleichstand, verbesserter Rekord und private Sichtbarkeit testen. [20.12. · Nachweis](docs/acceptance/AUDIT_LEARNING.md)
- [x] **K07 · Saisonziele und Rangentwicklung.** Eigene Entwicklung über wählbare Zeiträume darstellen. Ausgangswert, Veränderung, Endwert, Platz und Saisonbezug unterscheiden. Saisonwechsel, zu wenige Partien, gleich hohe Punktzahlen und private Profile prüfen. Die öffentliche Darstellung folgt der gewählten Sichtbarkeit. [20.12. · Nachweis](docs/acceptance/AUDIT_LEARNING.md)
- [x] **K08 · Shopkosten verständlich machen.** Fehlende Coins aus aktuellem Guthaben und Preis berechnen. Aus einer begründeten Bandbreite erspielbarer Coins eine ungefähre Zahl weiterer Partien ableiten. Annahmen sichtbar machen. Bei ausreichendem Guthaben, bereits gekauftem Artikel, fehlender Historie, Preisänderung und Kauf in einem zweiten Tab korrekt reagieren. Keine Echtgeldversprechen. [20.12. · Nachweis](docs/acceptance/AUDIT_ONLINE.md)

### Lernen und Rückblick

- [x] **K09 · Stärken und Schwächen im Profil.** Trefferquoten pro Thema mit Umfang und Zeitspanne zeigen. Kleine Stichproben eindeutig kennzeichnen. Neue Spieler, einseitige Themenwahl und nicht ausreichend bespielte Welten testen. Direkt zur passenden Trainingseinstellung führen. [20.12. · Nachweis](docs/acceptance/AUDIT_LEARNING.md)
- [x] **K10 · Automatisches Schwächentraining.** Nur eigene auswertbare Antworten heranziehen und Themen mit genügend verfügbaren Fragen vorschlagen. Begründen, wieso die Auswahl empfohlen wird. Spieler dürfen Thema und Umfang anpassen. Bei fehlenden Daten mit einer neutralen Runde beginnen. Die serverseitige Auswahl erneut validieren. [20.12. · Nachweis](docs/acceptance/AUDIT_LEARNING.md)
- [x] **K11 · Eigene Fehler gezielt wiederholen.** Im Ergebnis falsche Antworten und Zeitüberschreitungen getrennt markieren. Von dort eine Übungsrunde aus noch zulässigen eigenen Fehlern starten. Richtige Lösung erst nach der neuen Auflösung zeigen. Gelöschte oder abgelaufene Fassungen, Sprachwechsel und zu wenige Fehler testen. [20.12. · Nachweis](docs/acceptance/AUDIT_LEARNING.md)
- [x] **K12 · Zeitlich gestaffelte Wiederholung.** Regeln für Fälligkeit nach richtiger, falscher oder ausgelassener Antwort vorab festlegen. Fehlertraining vom normalen Wiederholungsschutz trennen. Mit kontrollierter Uhr mehrere Tage, Zeitzonenwechsel, doppelte Ereignisse und einen korrigierten Inhalt prüfen. Fortschritt muss nach erneutem Login reproduzierbar sein. [20.12. · Nachweis](docs/acceptance/AUDIT_LEARNING.md)
- [x] **K13 · Persönliche Empfehlung nach dem Match.** Aus Rückblick und vorhandenem Bestand einen konkreten nächsten Schritt ableiten. Wahl zwischen Wiederholung, anderem Thema und Rückkehr ermöglichen. Bei fehlerfreier Runde, knappem Bestand und fehlendem Konto jeweils verständliche Alternativen zeigen. [20.12. · Nachweis](docs/acceptance/AUDIT_LEARNING.md)
- [x] **K14 · Antworttempo auswerten.** Serverzeiten, Fehlversuche und Timeouts getrennt darstellen. Nur vergleichbare Zeitlimits und Modi zusammenfassen. Bei langsamer Verbindung die Aussagekraft erläutern. Tests mit bekannter Zeitfolge, extremen Einzelwerten und geringer Datenmenge schreiben. [20.12. · Nachweis](docs/acceptance/AUDIT_LEARNING.md)
- [x] **K15 · Beherrschte Themen und Lernwege.** Gemeinsam mit K04 Kriterien für zuverlässig beherrschte Lernziele über mehrere Sitzungen festlegen. Umfang und zuletzt geübten Zeitraum zeigen. Im Rückblick zur Begründung aus C04 führen. Mehrfach beantwortete Varianten allein dürfen keine Beherrschung vortäuschen. [20.12. · Nachweis](docs/acceptance/AUDIT_LEARNING.md)

### Figur, Atmosphäre und Bots

- [x] **K16 · Reaktionen des Astronauten.** Für Start, bestätigte Eingabe, Sieg, Niederlage, Unentschieden und Rekord unterscheidbare Reaktionen gestalten. Erst nach bestätigtem Ergebnis auf Richtigkeit reagieren. Bei Niederlage respektvoll bleiben. Die Figur darf Antwortfelder und wichtige Bedienelemente nie verdecken. Statische Alternativen bereitstellen. [20.12. · Nachweis](docs/acceptance/AUDIT_LEARNING.md)
- [x] **K17 · Eigene Atmosphäre je Welt.** Vorhandene Umgebungen, Motive, Farben und Icons den Welten nachvollziehbar zuordnen. Welt auch ohne Farbwahrnehmung erkennbar machen. Kontrast für lange Fragen, Ladeverhalten, schwache Geräte und Bewegungspräferenzen testen. Fehlende Grafik darf den Spielstart nicht blockieren. [20.12. · Nachweis](docs/acceptance/AUDIT_UI.md)
- [x] **K18 · Ton und Bewegung synchronisieren.** Für Eingabe, Serverbestätigung, Auflösung und Ergebnis jeweils einen klaren Auslöser festlegen. Unter verzögerten Antworten, Stummmodus, reduzierter Bewegung und Wiederverbindung prüfen, dass kein Effekt vorzeitig oder doppelt abgespielt wird. [20.12. · Nachweis](docs/acceptance/AUDIT_UI.md)
- [x] **K19 · Bot-Persönlichkeiten deutlicher zeigen.** Vorhandene serverseitige Verhaltensprofile und Schwierigkeitsstufen abgleichen. Unterschiede in Vorstellung, Reaktionen und erkennbarer Spielweise vermitteln. Bots klar kennzeichnen. Über viele simulierte Partien Antwortzeiten und Trefferverteilung vergleichen. Keine verfrühte Lösung, verdeckten Vorteile oder Änderungen der Rangwertung. [20.12. · Nachweis](docs/acceptance/AUDIT_UI.md)

## Z · Abschluss

### Ausgangsmessung und Prüfbefehle

Die Ergebnisse vom 19. Dezember gelten für den damaligen Stand. Für die spätere Abnahme alle betroffenen Prüfungen neu ausführen und dokumentieren.

| Prüfung | Ausgangsstand |
|---|---|
| Build, Typprüfung, Lint | Bestanden. Zwei Rollup-Hinweise zu Zod-Kommentaren. |
| Produktionsabhängigkeiten | Keine bekannten Meldungen im untersuchten Umfang. |
| Schnellprofil | 129 registriert, 126 bestanden, ein Render-Test fehlgeschlagen, zwei private Tests übersprungen. |
| Vollständiges Profil | Fehlende Prüfvorschau mit passendem Manifest. |
| Kernfunktionen und Browser | 44/44 sowie 23/23 in zwei Prüfgruppen bestanden. |
| Spiel-Engine, Echtzeit, Wertung und Solo | 12/12 bestanden, darunter sechs isolierte Gastsitzungen. |
| Layout und Bewegung | WebKit 16/16. Firefox scheiterte in neun Seitenfällen an der Logo-Messung. |
| Öffentlicher Test | Mengenziel verfehlt. Die getrennte Nachprüfung zeigte 24 Welten und lokalisierte Testhinweise in sechs Sprachen. |

**Lokaler Start** · [Geräteeinrichtung](docs/DEVICE_HANDOFF.md) und die isolierten Testdienste verwenden. Die Anwendung lässt sich mit `corepack pnpm dev` starten. Die folgenden PowerShell-Befehle im Projektstamm gruppenweise ausführen. Für den vollen Katalogtest zuerst die zur Revision passende Vorschau gemäss [Betriebsanleitung](docs/QUALITY_RELEASE.md) erzeugen. Fehlende Werkzeuge und fehlende Freigaben getrennt protokollieren.

~~~powershell
git status --short --branch
git rev-parse HEAD
git ls-remote origin refs/heads/main
git -C ../mindclash-content status --short --branch
git -C ../mindclash-content rev-parse HEAD
git -C ../mindclash-content ls-remote origin refs/heads/feat/world-question-bank
corepack pnpm infra:test:up
corepack pnpm build
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm audit --prod
node --test tests/quality-release.test.mjs tests/quality-release-build.test.mjs
node scripts/quality-release.mjs quick
node scripts/quality-release.mjs full
~~~

**Spielerreise und Regression** · Für Änderungen zusätzlich die betroffenen Fachtests aus A bis I ausführen. Die drei Befehle entsprechen den lokalen Prüfgruppen der Ausgangsmessung.

~~~powershell
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/stable-layout.browser.mjs tests/motion.browser.mjs tests/navigation.browser.mjs tests/play-gallery.browser.mjs tests/core-game.integration.mjs tests/core-game.browser.mjs tests/core-pyramid-teams.integration.mjs tests/quizshow.integration.mjs tests/pyramid-languages.integration.mjs tests/fair-pool.integration.mjs tests/duel-languages.browser.mjs tests/login.integration.mjs tests/training.integration.mjs tests/quality-shop.browser.mjs tests/names.integration.mjs
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/web-security.browser.mjs tests/quality.browser.mjs tests/quality-scenarios.browser.mjs tests/quality-visual.browser.mjs tests/i18n.browser.mjs tests/login.browser.mjs tests/quality-review-reading.browser.mjs
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/solo-presets.browser.mjs tests/realtime.integration.mjs tests/scoring.integration.mjs tests/game-engine.integration.mjs
~~~

**Browser je einzeln** · Mit installierten Browsern wiederholen und die Ergebnisse für jeden Lauf getrennt erfassen.

~~~powershell
$vorher = $env:TEST_BROWSER
try {
  foreach ($browser in @('chromium', 'firefox', 'webkit')) {
    $env:TEST_BROWSER = $browser
    Write-Output $browser
    node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/stable-layout.browser.mjs tests/motion.browser.mjs
    Write-Output "Exitcode $LASTEXITCODE"
  }
} finally {
  $env:TEST_BROWSER = $vorher
}
~~~

### Letzte Schritte in genau dieser Reihenfolge

- [ ] **Z01 · Vollständigkeit abgleichen.** Jeden Punkt A bis I und K mit den Originalanforderungen und späteren Entscheidungen vergleichen. Alle 33 Restpunkte aus Q3 mit aktuellem Stand, tatsächlichem Prüfort und Nachweis in der Matrix führen. Eine fehlende oder blockierte Pflichtprüfung bleibt offen. Neue Befunde mit Ursache und eigenem Nachweis ergänzen.
- [ ] **Z02 · Abschliessende Regression durchführen.** Den integrierten Stand mit passendem privaten Katalog auf einem sauberen Arbeitsbaum prüfen. Lokalen Build, Lint, Typprüfung, Unit-, Integrations-, E2E-, Spiel-, Sprach-, Geräte- und Betriebsprüfungen dokumentieren. Tests für Registrierung, Kontowiederherstellung, Profil, Freundschaft, Shop, alle spielbaren Modi, Abbruch, Wiederaufnahme, Ergebnis und erneutes Spielen einschliessen. Auslassungen und fehlende externe Entscheidungen ausdrücklich nennen.
- [ ] **Z03 · Dauerhaften Abschlussbericht sichern.** Anforderungskennungen, Ausgangsstand, Architekturentscheidungen, geänderte Dateien, Fehlerbehebungen, tatsächliche Testzahlen, Sicherheitsfolgen, lokale Befehle und Freigaben in den Projektdokumenten festhalten. Produktentscheidungen samt Quelle und Datum dauerhaft verlinken. Lokale Abnahme, öffentlicher Test und Produktionsfreigabe getrennt ausweisen.
- [ ] **Z04 · Löschreife prüfen.** Kein offener Fehler, keine fehlende Pflichtabnahme und keine unbeantwortete Produktentscheidung aus dieser Liste. Alle beauftragten Arbeiten müssen tatsächlich fertig und abgenommen sein. Freigegebene spätere Vorhaben brauchen eine ausdrückliche Entscheidung und einen dauerhaften Zielort. Prüfen, dass sämtliche Belege ohne diese Liste auffindbar sind. Bei einem offenen Punkt Datei behalten und mit dessen ID fortsetzen.
- [ ] **Z05 · Nur diese Arbeitsliste löschen.** Nach Z01 bis Z04 den Abschlussstand dauerhaft sichern. Eingehende Verweise auf `NAECHSTE_SCHRITTE.md` suchen und auf die bleibenden Nachweise umstellen. Ausschliesslich die temporäre Datei im Projektstamm entfernen. Git-Diff und Links prüfen, Löschung im Abschlusscommit mit `[skip ci]` über den Entwicklungsbranch und Pull Request einreichen. Originalanforderungen, Abnahmeberichte, Inhalte und Ergebnisse erhalten. Die Löschung im dauerhaften Abschlussbericht dokumentieren.
