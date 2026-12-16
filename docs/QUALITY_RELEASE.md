# MINDCLASH · Betrieb und Freigabe

**16. Dezember 2026 · Lokaler Qualitätsumbau, öffentliche Abnahme offen.** Integrationszweig `main`, Arbeitszweig `feat/quality-overhaul`, historischer Testzweig `feat/final-green-19-2-f`. Für den privaten Katalog gilt `feat/world-question-bank`. Das lokale Spiel bietet Training, Pyramide, Unranked und Ranked. Die aktuelle Live-Konfiguration wurde nicht geprüft.

[Lokaler Start](DEVICE_HANDOFF.md) · [Gestaltung](../DESIGN.md) · [Entwicklungsregeln](../AGENTS.md) · [Arbeitsliste Q3](requirements/TASK_QUALITY_OVERHAUL.md) · [Testergebnisse](acceptance/QUALITY_OVERHAUL.md) · [Hosting-Vorgaben](requirements/TASK_FREE_HOSTING.md) · [Historische Abnahme](acceptance/QUALITY_ROLLOUT.md)

## Revision und Testumfang · Q3-103, 111, 120

Der Ausgangsstand des Audits war `bf48fa2fb05d1c3d76022fcaebf5f8973820f685`, der geprüfte private Stand `b7b483d00ef42f7d55f71827478a7c02a745dc8f`. Für die neue Freigabe fehlt noch der integrierte Commit. Nach der PR-Integration einen vollständigen SHA aus `main` für Web, API und Prisma wählen. Den Katalog-SHA separat festhalten. Branchspitzen können sich ändern.

Auf einem neuen Gerät beide Repositories wie in der [manuellen Einrichtung](DEVICE_HANDOFF.md) klonen. Noch vor Installation und Import in der App die beiden SHAs aus dem Prüfprotokoll einsetzen. Die manuellen Schritte funktionieren mit getrennt ausgecheckten Commits. Der Laptop-Assistent erwartet dagegen einen benannten Content-Branch.

```powershell
$env:MINDCLASH_RELEASE_SHA="APP_SHA_AUS_DEM_PRÜFPROTOKOLL"
git switch --detach $env:MINDCLASH_RELEASE_SHA
git -C ../mindclash-content switch --detach "KATALOG_SHA_AUS_DEM_PRÜFPROTOKOLL"
corepack pnpm install --frozen-lockfile
corepack pnpm build
node scripts/quality-release-build.mjs web
node scripts/quality-release-build.mjs api
corepack pnpm test:unit:quick
$env:CONTENT_TEST_ROOT=(Resolve-Path ../mindclash-content).Path
$private="$env:CONTENT_TEST_ROOT/sources"
$preview=(node --experimental-strip-types "$private/host-07/preview.mjs" --quality-01 | Select-Object -Last 1)
if ($LASTEXITCODE -ne 0) { throw "Vorschau fehlgeschlagen" }
$balance=(node --max-old-space-size=6144 --experimental-strip-types "$private/quality-01/balance.mjs" "$preview" | Select-Object -Last 1)
if ($LASTEXITCODE -ne 0 -or $balance -notmatch '^PENDING (.+)$') { throw "Prüfbestand fehlt" }
$env:BALANCED_BANK_TEST_ROOT=$Matches[1]
corepack pnpm test:unit:full
```

Der vollständige Lauf benötigt die temporäre Vorschau aus [QUAL-01](acceptance/QUESTION_BALANCE.md). Der ältere Laptop-Testkatalog weicht vom geprüften Familienindex ab. Die Vorschau bleibt privat und ungeprüft. Den temporären Pfad weder ins Repository übernehmen noch für eine Freigabe verwenden.

Beide Profile melden Testzahlen und Revisionsstand als JSON. Der Schnelllauf lässt die beiden Prüfungen der privaten Kurzbegründungen und des Familienindex aus. Im vollständigen Bericht bezeichnet `bank.sha256` das geprüfte Manifest, `bank.source` den separaten Git-Stand des privaten Quellordners, sofern angegeben. Der vollständige Unit-Lauf sperrt bei fehlendem oder geändertem Bestand, ausgelassenen Tests, Fehlern und Abbruch. Nach einem vorhandenen Build direkt `node scripts/quality-release.mjs quick` bzw. `full` verwenden. Das Ergebnis gilt für Unit-Tests. Browser, Datenbank und Fachprüfung bleiben eigene Schritte.

Beim Zielbuild `MINDCLASH_RELEASE_SHA` in den Build-Einstellungen beider Dienste auf denselben geprüften App-SHA setzen. Die Buildskripte prüfen für Render und Vercel Production die Provider-Revision und protokollieren Migrationenzahl, letzte Migration und SHA-256 über Schema und Migrationsdateien. Nur bei identischem SHA, `pinned: true`, ohne lokale Änderungen und mit identischem Schema fortfahren. Die tatsächlich angewandten Migrationen zusätzlich mit Prisma-Status in der autorisierten Zielumgebung prüfen. Auto-Deploy bleibt auf Render aus. Keine Live-Änderung durch diese Anleitung.

## Startprobe und Transport · Q3-113, 114

| Umgebung | TRAINING_ENABLED | CORE_MULTIPLAYER_ENABLED | VITE_PUBLIC_TRIAL | VITE_API_URL |
| --- | --- | --- | --- | --- |
| Lokaler Laptop mit Testbestand | true | true | true | lokale API |
| Render-Vorlage vor Inhaltsprüfung | false | false | kein Spieltest | same-origin im Web |
| Autorisierter öffentlicher Test mit Entwürfen | true | true | true | same-origin im Web |

Bei erreichbarer Datenbank `GET /api/v1/play/features` auf `training` und `online` prüfen. Gasttraining starten. Für Online-Modi getrennte Testkonten verwenden. Testhinweis vor dem Spiel kontrollieren. Ohne zugelassenen Bestand beide Schalter aus lassen. [Versand und Hosting](DEPLOYMENT_PREPARATION.md)

Über den vorgesehenen Ingress WebSocket-Upgrade auf `/realtime/socket.io/` und erfolgreiche Match-Subscription prüfen. Die Show nutzt SSE auf `/api/v1/play/quizshow/{id}/live`. Auf echte Ereignisse und Verzögerung bis zur Darstellung achten. Den jeweiligen Stream im Testbrowser unterbrechen, HTTP-Abgleich beobachten, wieder verbinden und Version, bestätigte Antwort sowie einmalige Wertung abgleichen. Je Modus Kanal, Dauer, Blockade und Ergebnis dokumentieren. Die Rewrite-Regeln allein belegen keine Upgrade-Unterstützung.

## Noch offene Freigaben · Q3-112, 115–119

Nach lokaler Einrichtung mit isolierter Testinfrastruktur `corepack pnpm infra:test:up` und aktuellem Build einzeln prüfen. Für die Releaseakte je Lauf beide Revisionen, Node-Version, Zeit, Testumgebung und Ergebnis erfassen.

| Bereich | Prüfung und Abbruchkriterium |
| --- | --- |
| Kapazität | `corepack pnpm test:realtime:load`, `corepack pnpm test:training:load` und `node --env-file=.env --test tests/quality-show-load.integration.mjs`. Lokal 50 Clients, 1/10/50 Trainingsmatches und 10 Quizshow-Plätze. Bei fehlender Antwort oder mehrfacher Gutschrift stoppen. Erst nach HOST-07 Zielgrösse festlegen, Kaltstart und Anbieterquoten gegen Budget 0 prüfen. |
| Wiederanlauf | Nur synthetische Konten verwenden. Prüfsummen über Ergebniszeilen, Coin-Buchungen, Ausstattung und Rang bilden. Konsistente Sicherung in einer getrennten leeren Testdatenbank wiederherstellen, vorwärts migrieren, Prüfsummen und Anmeldeweg abgleichen. Zeit von Ausfall bis Bereitschaft und Differenz zum letzten bestätigten Schreibvorgang messen. Toleranzen vor Freigabe festlegen. Eine frische Migration ersetzt diese Übung nicht. |
| Störung | `node --env-file=.env --test tests/realtime.integration.mjs` simuliert einen unterbrochenen Redis-Zugang. Je Dienst und Revision Zeit bis Bereitschaft, Startabbrüche, Wartezeiten, API-Fehler, Streamabbrüche und mehrfache Finalisierungen zählen. Ausschliesslich aggregierte Daten erfassen. Überwachung der Zielumgebung ist offen. |
| Konten | `corepack pnpm test:auth`, danach `corepack pnpm test:factor`. Im getrennten Postfach je Sprache Bestätigung, Reset, ungültiges altes Passwort, Sitzungswiderruf, Faktor und erneuten Login prüfen. Externe Zustellung für diesen Stand offen. |
| Daten | `node --env-file=.env --test tests/profiles.integration.mjs`. [Export](ACCOUNT_DATA_EXPORT.md) und [Löschung](ACCOUNT_DELETION.md) mit isolierten Konten abgleichen. Aufbewahrung und Sicherungen separat abnehmen. |
| Spielerinformation | Zuständige Stelle, Kontakt, Länder, Altersgruppen, Datenschutz, Bedingungen und Fassungsdatum fachlich und rechtlich prüfen. Links vor Registrierung sowie mit Konto in allen sechs Sprachen abnehmen. |

### Lokale Teilnachweise vom 16. Dezember

Auf dem laufenden Arbeitszweig bestanden vier Prüfungen der Release-Skripte und der lokale Test der Proxy-Regeln. Der gezielte Serverbuild, beide Profiltests und der simulierte Ausfall der Redis-Verbindung mit anschliessender Wiederverbindung bestanden. Geprüft wurden die Vorwärtsmigration und eine Löschung mit isolierten Käufen, Beziehungen, Einladungen, Rang, Quizshow-Ergebnis und Fragenmeldung. Beim ersten Lastlauf scheiterten beide Tests unter paralleler Arbeit. Die getrennten Wiederholungen bestanden mit 50 Clients in fünf Räumen, zehn Wiederverbindungen und 500 von 500 Zustellungen ohne Fremdnachricht sowie 1, 10 und 50 Trainingsmatches. Der Trainingslauf benötigte 123,9 von 130 Sekunden. Das ist ein knapper lokaler Nachweis. Zwei [lokale Wiederherstellungsproben](acceptance/quality-restore.md) mit acht Tabellen waren erfolgreich. Die Sicherung beim Anbieter, eine öffentliche Lastprüfung und die Produktivfreigabe stehen aus.

Die Unit-Protokolle wurden während der Entwicklung getrennt erfasst. Ein vollständiger Zwischenlauf meldete 111 von 112 bestandenen Tests. Beim Folgelauf mit der Prüfmanifest-SHA `85fd8a78…` bestanden 115 von 115. Im anschliessenden Schnelllauf bestanden 114 von 116 mit zwei gezielt ausgelassenen Bestandsprüfungen. Der Testumfang wuchs zwischen den Läufen. Beide Arbeitsbäume enthielten Änderungen. Die Wiederholung auf einem gemeinsamen, sauberen Commit bleibt erforderlich.

## Unabhängige Browserprüfungen · Q3-104, 105, 108, 110

Nach `corepack pnpm build:base` mit konfiguriertem Chromium `corepack pnpm test:quality:scenarios` starten. Eine Gruppe lässt sich beispielsweise mit `node --test --test-name-pattern=Q3-108 tests/quality-scenarios.browser.mjs` wiederholen. Die Tests öffnen pro Szenario einen frischen Browserkontext. Ein lokaler Vite-Server lädt die [isolierten Ansichten](../tests/quality-scenes.jsx) ausschliesslich während dieser Prüfung. Spielzustände, Benutzer, Bestand und Antworten der API sind synthetisch. Der zusammenhängende Test mit Datenbank bleibt unter `corepack pnpm test:core` erhalten.

| Prüfung | Lokaler Nachweis vom 16. Dezember 2026 |
| --- | --- |
| Q3-104 | Mit Playwright-Uhr zehn Durchläufe in Ruhe und zehn mit zusätzlichem Worker. Taste 2 bei 900 ms löst die Auswahl aus. Nach 1’000 ms sperrt die Frage und fordert genau eine Aktualisierung an. Taste 3 bleibt wirkungslos. Mit realer Uhr erfolgte die erste gemessene Sperre nach 1’042 ms. Unter 1’000 oder ab 2’000 ms schlägt diese separate Probe fehl. Das prüft den Browser, die Wertung entscheidet der Server. |
| Q3-105 | Vier getrennte Tests für Tastaturstart der Trainingskonfiguration, Teamreihenfolge und Punktesummen, Einladung mit verzögerter Bestätigung und Fokusrückgabe bei 320 × 740 sowie Spielausgang mit Rating und Belohnung. Als die Lobby während einer parallelen Bearbeitung kurzzeitig nicht kompilierte, meldete der Starttest einen Fehler. Die weiteren Tests liefen weiter. Bei Wiederholung bestanden alle vier. |
| Q3-108 | Bei 390 × 844, deutscher Sprache, 200 Prozent Schriftgrösse am Wurzelelement und erzwungenen Systemfarben verdeckte die fixierte Anprobe den fokussierten Shopfilter. Nach Korrektur bestanden die vier Prüfungen für Antwortbuttons, Einladungsdialog samt Fehler und Escape, Shopfilter und aufklappbare Ranglistendetails. |
| Q3-110 | Bei 390 × 844, deutscher Sprache, Chromium 156 unter Linux, 16. Dezember 2026 um 12 Uhr UTC und 50 Test-Coins werden Guthaben und Kaufbutton mit den [Bildreferenzen](../tests/quality-reference.mjs) verglichen. Beide Ziele bestehen die neun Treffertests. Ein schwarzes Overlay über dem Kaufbutton löst sowohl den Bildvergleich als auch die Trefferprüfung aus. |

Der gemeinsame Lauf bestand alle zwölf Szenarien in 47,1 Sekunden ohne Auslassung. Die reale Fristprobe meldete 1’055,5 ms. ESLint für die beiden MJS-Dateien sowie die Formatprüfung aller drei Testdateien bestanden.

Die Bildreferenzen verwenden 32 × 12 Pixel pro Bedienelement. Browseranimationen, Zeiger und Schriften sind beim Vergleich kontrolliert. Die mittlere RGB-Abweichung muss unter 6 von 255 liegen und weniger als sechs Prozent der Bildpunkte dürfen um mehr als 30 abweichen. Diese Grenzen betreffen die beiden ausgewählten Flächen. Physische Geräte, Screenreader, Dauerbetrieb und die übrigen Sprachfassungen benötigen eigene Nachweise.

## Informationen vor der Registrierung · Q3-119

Der öffentliche Weg `/help` ist im Kontomenü und vor Absenden der Registrierung verlinkt. Dort stehen Hinweise zu Profil, Datenexport, Löschung, Meldungen und Gaststatistik. Die Webseite kann freigegebene Betreiberseiten über `VITE_PRIVACY_URL`, `VITE_TERMS_URL` und `VITE_CONTACT_URL` verlinken. Die drei Werte sind öffentliche HTTPS-Adressen ohne eingebettete Zugangsdaten. Ungesetzte oder ungültige Ziele werden ausgeblendet. Eine noch fehlende rechtliche Prüfung, Betreiberidentität und die Bestätigung der Kontaktadresse bleiben vor einer Veröffentlichung zu klären.

## Abfolge für die Übernahme

Die Migration `202612160004_question_reports` und den API-Stand vor dem zugehörigen Webclient bereitstellen. Der neue Client erwartet unter anderem `schemaVersion: 1` für die Quizshow und eine validierte Statistikantwort. Den letztlich freigegebenen Datenbestand einschliesslich Zeitfiltern erneut auswerten. Ergebnisse aus der privaten Vorschau gelten nur für die entsprechende Manifest-Prüfsumme. [Prüfprotokoll](acceptance/QUALITY_OVERHAUL.md) und [Ergebnisse je Punkt](acceptance/QUALITY_STATUS.md).
