# Task 19.2-D · Sechssprachige Benutzeroberfläche

Stand 9. Dezember 2026. Prüfgegenstand ist die öffentliche Webanwendung einschliesslich der Konto-, Verwaltungs- und Trainingsoberflächen.

## Sprachwahl und Speicherung

Die Oberfläche unterstützt die Auswahl von English, Deutsch, Français, Italiano, Español und Português. Ein Gast ohne gespeicherte Wahl startet auf Englisch. Die Auswahl im Kopfbereich, im mobilen Navigationsmenü, in der Anmeldekarte und in den Spracheinstellungen verwendet dieselbe native Auswahlliste mit Globus. Browser und Betriebssystem übernehmen Tastatursteuerung, Markierung und Schliessen der Liste. Beim Wechsel bleiben URL, Dokument und Formulare erhalten. Die Sprache des HTML-Dokuments folgt der aktiven Sprache.

Gäste speichern die Wahl unter `mindclash.locale` auf ihrem Gerät. Bei der Registrierung übernimmt das Formular diese Wahl. Bei einer Anmeldung hat die Sprache aus dem eigenen Konto Vorrang. Änderungen verwenden die bestehende geschützte Profilmutation mit Konto-ID, Revisionsprüfung und den übrigen unveränderten Einstellungen. Eine abgewiesene Änderung stellt die letzte Kontosprache wieder her und zeigt eine lokalisierte Fehlermeldung. Ein neues Training übergibt die gewählte Sprache an Bestandsprüfung und Matcherstellung. Beim Wiederholen gelten die gespeicherten Regeln des Matches.

## Nachweise

| Prüfung | Tatsächlicher Nachweis |
| --- | --- |
| Sprachdateien | Sechs getrennte Dateien unter `apps/web/src/i18n/locales/`. Der Katalogtest kontrolliert vollständige Schlüsselmengen, nicht leere Werte, übereinstimmende Interpolationsparameter sowie alle Fehlercodes aus `API_ERROR_MESSAGES`. |
| Mobile Anmeldung | Playwright prüfte für jede der sechs Sprachen den Seitentitel im Inhaltsbereich, beide Auswahllisten und das Weiterbestehen desselben Dokuments. Das Browserprofil hatte die Region Deutsch (Schweiz) und startete ohne Präferenz auf Englisch. |
| Gäste | Neuladen behielt Portugiesisch bei. Tastatursteuerung wechselte auf Englisch. Das mobile Menü schaltete auf Italienisch um, das anschliessend in den Spracheinstellungen erschien. |
| Konto und Konflikt | Zwei getrennte Browserkontexte mit einem simulierten geschützten Profilendpunkt. Bestätigt sind der Vorrang der französischen Kontopräferenz, die revisionsgesicherte Änderung auf Spanisch, das Laden im zweiten Kontext und die Rückkehr zur gespeicherten Sprache bei abgewiesener Aktualisierung. |
| Reale Konten und 2FA | Sechs getrennte PostgreSQL-Testschemata mit eigenem Backend, Redis-Namensraum, Mailpit und bestätigtem Testkonto. Die Browseranmeldung mit zweitem Faktor, der gespeicherte Sprachwert in PostgreSQL und die Anmeldung in einem zweiten unabhängigen Browserkontext bestanden in allen sechs Sprachen. |
| Tiefe Routen | Playwright prüfte 20 Routen je Sprache, insgesamt 120 Aufrufe. Abgedeckt sind Dashboard, Wissensuniversum, Profil, Darstellungs- und Kontoeinstellungen, Training, Offline-, Fehler- und Systemansicht sowie die Verwaltung mit Kategorien, Fragenliste, neuer Frage, Import, Abdeckungsmatrix, Qualitätsstatistik, Inhaltszustand, Ankündigungen, Konten und Systemstatus. Ein Meldungstext oder zugänglicher Name pro Route, die Prüfungen auf sichtbare deutsche UI- und Kategorienbezeichnungen sowie die tatsächlichen Selektionswerte im Admin- und Fragenformular bestanden. |
| Frageneditor | Die Sprache eines neuen Entwurfs wird nach dem Laden der Kontopräferenz gesetzt. Der Browser prüfte die Formatauswahl, den Wechsel auf Reihenfolge, das nummerierte Eingabefeld und die Rückkehr zur Einfachauswahl. Ein separater Vertragstest bestätigte für ein ungültiges Feld dieselben Fehlerpfade und sechs verschiedene sprachabhängige Diagnosen bei unveränderter Validierungsentscheidung. |
| Authentifizierungsfehler | Ein simulierter Serverfehler `INVALID_CREDENTIALS` erschien in Portugiesisch. Der Wechsel auf Deutsch übersetzte die bereits sichtbare Meldung. |
| Bestehende Funktionen | Navigation, beide Dashboardprüfungen und der Wissensuniversum-Browsertest bestanden. Die deutschsprachigen Regressionstests setzen Deutsch ausdrücklich als Gast- oder Kontopräferenz. |
| Redaktionsregression | Der deutschsprachige Admin-Browsertest bestand mit Kategorieeditor, Ankündigungen und Wartung. Im Fragen-Browsertest waren noch zwei Erwartungen an interne Statuscodes gebunden. Nach Umstellung auf die sichtbaren Bezeichnungen „Änderungen angefordert“ und „Entwurf“ bestand der vollständige Ablauf mit getrenntem Autor und Prüfer, Veröffentlichung, Revisionen und Import. |
| Eigenständige Entwicklungsansichten | Die Designsystemansicht und das Echtzeitlabor verwenden einen gemeinsamen reinen Gastprovider für gespeicherte Sprache und Sprachwechsel anderer Tabs. Das Designsystem erzeugt dabei keine Kontozugriffe. Designsystem-Browsersuite 3/3, Echtzeit-Browsersuite mit zwei Browserkontexten 1/1 bestanden. |
| Produktionsvorschau | Im lokalen Entwicklungs-Setup hatte der Produktionsbuild Entwicklungsrouten eingebunden. Der Build setzt jetzt seinen eigenen Produktionsmodus. Die Produktionsvorschau lieferte die erwartete 404-Ansicht für Entwicklungsrouten. |

## Reproduzieren

Im Repository-Stamm mit installierten Workspace-Abhängigkeiten, aktiver isolierter Testinfrastruktur und lokalem Testbrowser:

```sh
corepack pnpm --filter @mindclash/web build
node --test tests/ui-locales.test.mjs tests/i18n.browser.mjs tests/navigation.browser.mjs
corepack pnpm test:dashboard
corepack pnpm test:universe
node --env-file=.env --test tests/localized-routes.browser.mjs
node --test tests/question-editorial.test.mjs
node scripts/report-ui-locales.mjs --summary
node scripts/report-ui-locales.mjs --json
```

## Umfang und Prüfgrenzen

Der Katalog enthält 1.277 Nachrichten in jeder der sechs Sprachdateien. Die statische Prüfung fand bei direkten JSX-Texten und sichtbaren Attributen keine undeklarierten oder am Katalog vorbeigeführten Literale. Die gemeinsam verwendeten Formularfeld-Helfer verwiesen vollständig auf vorhandene Texte. Alle 27 standardisierten API-Fehlermeldungen hatten Einträge.

Das Inventar weist statische JSX-Texte, sichtbare Attributwerte, zusammengesetzte Texte, dynamische Ausgaben und mögliche weitere Quelltexte mit Datei und Zeile aus. Einen Lauf ohne `--summary` oder mit `--json` verwenden, um die einzelnen Fundstellen einzusehen. Getrennte Fachkataloge für Kategorien, Bot-Persönlichkeiten und Fragen gehören zur jeweiligen Inhaltsprüfung. Namen von Spielern, private Notizen, Frageninhalte und Auditwerte werden durch einen Sprachwechsel nicht umgeschrieben.

Browsertests bestätigen die genannten Wege. Bei dynamischen Ausgaben kann die statische Prüfung weder den künftigen Serverinhalt noch die sprachliche Gleichwertigkeit jeder fachlichen Meldung bewerten. Beispiele sind Qualitätsbefunde aus dem Fragenprüfer, Vorschauen externer Importdateien und zeitabhängige Moderationsergebnisse. Der Bericht führt dafür keine vollumfängliche Sprachfreigabe. Die persönliche redaktionelle Prüfung der Fragen bleibt eine eigenständige Entscheidung.


## Task 19.2-F · Sprachprüfung vom 10. Dezember 2026

F-04 betrifft die Sprachwahl, die Fragenredaktion und die Suchbedienung des Wissensuniversums. Der Frageneditor zeigte im englischen Formular deutsche Formatnamen und technische Statuscodes. Bei einem vom Server gemeldeten Qualitätsbefund blieb die gesamte zusammengesetzte Zeile auf Deutsch. Die Entwicklungsfassung lokalisiert die 14 Formatnamen, die vier Schwierigkeitsstufen, Quellen- und Freigabestatus, Standardkategorien sowie die getrennten Bestandteile der Meldung. Der Import übernimmt die gewählte Sprache bei Strukturfehlern. Revisionskennungen und Texte der bearbeiteten Fragen behalten ihre Identität. Die Fragevalidierung akzeptiert die sechs unterstützten Hauptsprachen und vorhandene regionale Fassungen.

| Prüfung | Ergebnis |
| --- | --- |
| `node --experimental-strip-types --test tests/ui-locales.test.mjs` | 3/3 bestanden. Geprüft wurden Katalogschlüssel und Platzhalter, die spanische Sortierung und akzentunabhängige Suche, deutsche Umlautumschrift, sechs unterschiedliche Varianten eines Strukturfehlers sowie Annahme und Ablehnung von Sprachcodes. |
| `tests/question-editor-locales.browser.mjs` | 1/1 in Chromium bestanden. Ein Testkonto mit simulierten API-Antworten wechselte im geöffneten Entwurf durch alle sechs Sprachen. Formatbezeichnung, Schwierigkeit, Entwurfsanzeige und der angezeigte Sperrgrund wechselten. Formulartext und technische Auswahlwerte blieben erhalten. |
| `tests/i18n.browser.mjs` | Der Sprachwechsel im mobilen Anmeldeformular, Gastpersistenz, zwei simulierte Kontositzungen und der Schreibkonflikt bestanden in Chromium. |
| `tests/questions.browser.mjs` | 1/1 in Chromium mit isolierter Testdatenbank und 20 Migrationen bestanden (39,9 s). Der Autor bearbeitete die Frage nach der Änderungsanforderung. Die getrennte Prüferrolle veröffentlichte Revision 2. Der Lauf prüfte auch die deutsche Bestätigung für genau einen gespeicherten Entwurf, Rollen, Versionsvergleich, Import, Archivierung und axe auf der mobilen Abdeckungsansicht. |

Für die beiden Browsertests mit simulierten Antworten zuerst `corepack pnpm --filter @mindclash/web build` ausführen. Die technische Katalogprüfung und diese Browserabläufe belegen keine lückenlose muttersprachliche Prüfung sämtlicher dynamischer Texte oder die fachliche Freigabe privater Fragen. Die Belege für isolierte Datenbankprüfungen und komplette Trainingsspiele gehören zum zentralen Regressionsbericht.
