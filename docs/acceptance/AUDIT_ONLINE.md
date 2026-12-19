# AUD19 · Start, Multiplayer und Betrieb

Stand 20.12.2026. Die Beobachtungen gelten je für den angegebenen Aufbau. Lokale Integrationen verwenden ausschliesslich temporäre Testschemas und synthetische Spielkonten. Es gab keine Anmeldung auf einem öffentlichen System, keine produktive Änderung, keinen Versand an Dritte und keinen Lasttest auf der öffentlichen Instanz.

## D01–D03 · Start

Für die lokale Gegenprobe zählt die Medianzeit fünf gleicher Bestandsabfragen bei exakt gleicher Projektion pro Kategorie und Sprache. In derselben PostgreSQL-Testdatenbank mit 39 Migrationen liefen das bisherige HOST-03-Paket, OpenTDB und die deutsche Ergänzung. Stichtag der Freigabe war der 15.12. um 12 Uhr UTC. Verglichen wurden der Ausgangscode und die Änderung in `db72529`.

| Messung                                                            | Zuvor                        | Danach                       |
| ------------------------------------------------------------------ | ---------------------------- | ---------------------------- |
| Bestandsabfrage in ms                                              | 1798, 1769, 1720, 1770, 1779 | 1448, 1408, 1393, 1404, 1418 |
| Median                                                             | 1770 ms                      | 1408 ms                      |
| Gleichzeitig angeforderte Baumprojektionen im Test mit zwei Tiefen | 41 Berechnungen              | 2 Berechnungen               |
| JavaScript, dekodiert in der Gastlobby                             | 1’058’357 B                  | 998’769 B                    |
| Übertragene Ressourcen einschliesslich Gestaltung                  | 476’935 B                    | 463’609 B                    |
| Bedienbar, leerer Browsercache                                     | 1354, 875, 1078 ms           | 1517, 1231, 978 ms           |
| Bedienbar, wiederholter Besuch                                     | 518, 454, 726 ms             | 786, 565, 645 ms             |

Die Bestandsabfrage war im Median 20,5 % schneller. Alle zehn Aufrufe lieferten dieselbe Prüfsumme der sortierten Ergebnisse mit je 21’064 spielbaren Fakten in sechs Sprachen. Die SQL-Abfrage liest in der Vorauswahl weniger Spalten und verwendet geprüfte Kandidaten mehrfach. Die verbindliche Frageauswahl im Spiel bleibt serverseitig. Gemeinsame Berechnungen laufen pro Baumtiefe nur bis zum Erfolg oder Fehler. Der Browser teilt laufende Abrufe, verwirft verspätete Antworten, trennt den Abbruch einzelner Leser vom letzten Abbruch und hält erfolgreiche, gefüllte Ergebnisse höchstens zehn Sekunden. Leere Ergebnisse lösen eine neue Abfrage aus.

Die Gastlobby lädt Profilkunst, Fortschritt und persönliche Ansichten erst bei Bedarf. Drei getrennte Chromium-Kontexte nutzten dieselbe lokale Produktionsvorschau, simulierte Gastantworten, 390 × 844 Pixel, reduzierte Bewegung und vierfach gedrosselte CPU. Gemessen wurde bis zum sichtbaren, aktivierten, nicht verdeckten Schnellstart. Die Mediane stiegen mit paralleler Rechnerlast von 1078 auf 1231 ms und von 518 auf 645 ms. Eine Verbesserung der Bedienzeit ist damit nicht nachgewiesen. Reales schwaches Mobilgerät, vergleichbares Mobilnetz, detaillierte Schriften- und Bildmessungen je Einstieg sowie getrennte Startzeiten von Proxy, Dienst und Datenbank bleiben zu prüfen.

Am veröffentlichten Bestand antworteten die Startseite mit 200 in 138 ms, die Modusabfrage mit 200 in 120 bzw. 57 ms und der Kategorienabruf mit 200 in 2311 bzw. 90 ms. Sichtbar waren 24 Welten, mindestens 26 englische Fakten pro Welt, 21’064 insgesamt und beide Spielschalter aktiv. Die kleine Leseprobe mit fünf erfolgreichen Antworten belegt keine garantierte Ruhezeit oder Behebung der früheren 504. Der standardmässige Abbruch nach acht Sekunden passt zeitlich zum Vorfall, die Ursache lässt sich ohne Protokolle der Zielumgebung nicht bestimmen.

## D04–D05 und F01–F06 · Spielbetrieb

| Bereich   | Isolierter Nachweis                                                                                                                                                                                                                                                                                                                 | Grenze                                                                                                        |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Quizshow  | Bei 1, 5 und 10 Ansichten bleiben 9 SQL-Abfragen pro gemeinsamem Abruf gegenüber 9, 45 und 90 Einzelabfragen. Eigene Antworten, Verbindungsende und letzter Raumtimer geprüft. Browser mit zehn Personen, 320 Pixeln, ausgeblendetem Tab, Rückkehr und Ergebnissen in sechs Sprachen.                                               | Geräteleistung, Akku, Bildrate und Speicher für mehrere vollständige Partien bei allen Bewegungsstufen offen. |
| Kapazität | Bei 1, 10 und 50 Partien kein Verlust und keine Doppelwertung. Bei 50 dauerten Erstellen 300,4 ms, Antworten 172,8 ms und Abschliessen 928,1 ms. 50 Trainingsabschlüsse in 696,6 ms. 50 Echtzeitclients, 2 Prozesse, 5 Räume, 10 Wiederaufnahmen, 500 Zustellungen ohne Fremdauslieferung oder Fehler, P95 der Bestätigung 6,52 ms. | Lokale Messpunkte. Keine freigegebene Grenzlast oder Zusage für produktive Kapazität.                         |
| Suche     | Simulation mit 2000 Spielern pro Teamgrösse im Rangmodus. Median/P95 der Wartezeit in Sekunden für 1v1, 2v2, 3v3 und 4v4 je 0/31, 19/76, 36/124 und 54/149. Bei 4v4 liefen 120 Suchen ab. Suchfehler, Countdown, Ablauf ohne automatische Neuanmeldung und Treffer während Abbruch im Browser geprüft.                              | Vergleich beider Modi siehe ergänzende Simulation. Keine reale Stichprobe.                                    |
| Teams     | Synthetische private Räume, Revanche, persönliche Mannschaftszuordnung und mehrsprachige Gegner. 64 unpassende Kandidaten blockieren den nächsten Treffer nicht. Die separate Regression mit 130 Bewerbern benötigt für drei Seiten eine gemeinsame Bestandsabfrage statt drei.                                                     | Die vollständige Matrix aller letzten Plätze, Hostwechsel und Netzabbrüche auf getrennten Geräten ist offen.  |
| Echtzeit  | Zwei lokale Prozesse prüfen Raumrechte, Wiederaufnahme, Redis-Unterbruch, Sperrung unsicherer Verbindungen und Rückkehr der Zustellung.                                                                                                                                                                                             | Providerproxy, Gerätewechsel und WLAN/Mobilfunk bleiben offen.                                                |
| Rangliste | 10’000 und 100’000 Ergebnisse. Bei 100’000 lagen die Abfragen global bei 30,372 ms und für die Saison bei 45,771 ms. Ranggleichheit, private Punkte, Saisonplatz, Rollback und Abschluss nach Prozesswechsel bestanden.                                                                                                             | Langzeitverteilung und produktive Datenbankpläne bleiben offen.                                               |
| Pyramide  | Persönliche Antworten und Joker, Pause, Frist, Revanche und Lauf über 15 Stufen sowie Sprachbindung bei Tausch bestanden.                                                                                                                                                                                                           | Vollständige gemeinsame Abnahme aller Sieger- und Sicherungsfälle mit zehn aktiven Geräten bleibt offen.      |

### D05 · Begrenzte lokale Laststeigerung

Die optionale Reihe `AUD19_CLIENTS` startet pro Stufe zwei lokale Prozesse mit einem eigenen Redis-Namensraum. Die Tests brechen ab, wenn eine Zustellung fehlt, doppelt oder im falschen Raum ankommt, das P99 einer Bestätigung eine Sekunde erreicht, eine der beiden Speicherproben nach dem Durchlauf mindestens 512 MiB umfasst oder die Stichprobe 64 Datenbankverbindungen erreicht. Die Schranken gelten nur für diesen Versuch. Für die gemeinsame Loopback-Adresse und die Prozessgruppe wurde pro Stufe die jeweils geprüfte Verbindungszahl als Limit gesetzt. Ein zusätzlicher Client wurde jedes Mal mit `RATE_LIMITED` abgewiesen. Die vorhandenen Nutzer blieben spielbereit und jeder fünfte stellte die Sitzung wieder her.

| Verbindungen | Räume | Wiederaufnahmen | Zustellungen | P95 / P99 in ms | Höherer RSS beider Prozesse in MiB | DB vorher / verbunden / wiederaufgenommen |
| ------------ | ----- | --------------- | ------------ | --------------- | ---------------------------------- | ----------------------------------------- |
| 10           | 1     | 2               | 100          | 2,80 / 2,80     | 145,2                              | 9 / 13 / 13                               |
| 50           | 5     | 10              | 500          | 5,01 / 5,04     | 140,8                              | 9 / 13 / 13                               |
| 80           | 8     | 16              | 800          | 7,83 / 8,24     | 145,5                              | 9 / 13 / 13                               |
| 100          | 10    | 20              | 1000         | 6,74 / 6,77     | 142,2                              | 1 / 5 / 5                                 |

Alle vier Läufe bestanden. Die Datenbankzahlen enthalten den Beobachter und parallel laufende Tests. Die Momentaufnahmen ersetzen keine kontinuierliche Spitzenmessung. Geprüft wurde die konfigurierte Aufnahmegrenze für Verbindungen. 100 gleichzeitige Spiele und die physische Sättigungsgrenze der Zielumgebung sind damit nicht belegt.

### F01 · Vergleich beider Sucharten

Die ergänzende Simulation verwendet die tatsächlichen Funktionen `selectOpponents` und `assignTeams` mit synthetischen Datenbankantworten. Je Format und Modus gibt es 720 Suchstarts. Die kleine Gruppe umfasst 24 Konten und einen Zugang alle 15–32 Sekunden. Bei 240 Konten liegen 3–7 Sekunden zwischen Suchstarts. Stärke 700–1499, sechs Sprachen mit gemeinsamem Fragenbestand, 45 Sekunden Spielpause, Ablauf nach 180 Sekunden und ein freiwilliger Abbruch nach 45 Sekunden bei jeder achten noch offenen Anfrage sind Modellannahmen. Pro Konto wurde ein befreundetes Konto festgelegt. Von den übrigen Paaren wurden ungefähr 5 % blockiert. Kein blockiertes Paar kam in dieselbe Partie. Wiederholungen zählen erneut auftretende Gegnerpaare in der offenen Suche. Eine absichtliche private Revanche ist ein eigener Ablauf und wurde im Integrationstest separat geprüft.

| Konten | Modus    | Teams | Partien | Ablauf / Abbruch | Wartezeit P50 / P95 in s | Teamdifferenz P95 | Mehrsprachig | Gegnerpaare wiederholt / gesamt | Befreundete Gegnerpaare |
| ------ | -------- | ----- | ------- | ---------------- | ------------------------ | ----------------- | ------------ | ------------------------------- | ----------------------- |
| 24     | Ranked   | 1v1   | 350     | 7 / 12           | 0 / 93                   | 237               | 294          | 220 / 350                       | 15                      |
| 24     | Unranked | 1v1   | 359     | 0 / 1            | 0 / 32                   | 613               | 308          | 172 / 359                       | 26                      |
| 24     | Ranked   | 2v2   | 112     | 204 / 63         | 55 / 166                 | 86                | 112          | 323 / 448                       | 7                       |
| 24     | Unranked | 2v2   | 171     | 1 / 33           | 38 / 105                 | 406               | 170          | 435 / 684                       | 36                      |
| 24     | Ranked   | 3v3   | 15      | 539 / 83         | 81 / 171                 | 51                | 15           | 63 / 135                        | 2                       |
| 24     | Unranked | 3v3   | 97      | 68 / 68          | 67 / 165                 | 334               | 97           | 618 / 873                       | 49                      |
| 24     | Ranked   | 4v4   | 0       | 622 / 90         | –                        | –                 | 0            | 0 / 0                           | 0                       |
| 24     | Unranked | 4v4   | 31      | 396 / 68         | 81 / 173                 | 303               | 31           | 272 / 496                       | 28                      |
| 240    | Ranked   | 1v1   | 360     | 0 / 0            | 0 / 22                   | 231               | 308          | 4 / 360                         | 4                       |
| 240    | Unranked | 1v1   | 360     | 0 / 0            | 0 / 7                    | 676               | 294          | 2 / 360                         | 2                       |
| 240    | Ranked   | 2v2   | 174     | 0 / 17           | 17 / 74                  | 79                | 172          | 17 / 696                        | 3                       |
| 240    | Unranked | 2v2   | 180     | 0 / 0            | 8 / 23                   | 442               | 179          | 13 / 720                        | 4                       |
| 240    | Ranked   | 3v3   | 110     | 9 / 45           | 36 / 126                 | 47                | 110          | 49 / 990                        | 2                       |
| 240    | Unranked | 3v3   | 119     | 0 / 2            | 15 / 39                  | 381               | 119          | 16 / 1071                       | 9                       |
| 240    | Ranked   | 4v4   | 74      | 62 / 52          | 53 / 153                 | 36                | 74           | 47 / 1184                       | 9                       |
| 240    | Unranked | 4v4   | 86      | 0 / 22           | 23 / 63                  | 310               | 86           | 31 / 1376                       | 2                       |

Die Wartezeiten gelten nur für erfolgreiche Zuordnungen. Die Differenz bezieht sich auf die mittlere Stärke der beiden Teams. In der kleinen Gruppe kam bei Ranked 4v4 keine Partie zustande. Der erste Prüflauf hatte hier fälschlich mindestens einen Treffer erwartet. Die Regression erfasst nun die ausgebliebene Zuordnung explizit, einschliesslich acht noch offener Anfragen. Alle acht Szenariopaare bestanden. Bestehende Regeln und Wertungen blieben erhalten. Für einen Vergleich mit realen Nutzern ist eine genehmigte aggregierte Stichprobe erforderlich.

## H05–H08 · Zielumgebung und Wiederherstellung

Die lokalen Freigabeprüfungen mit deaktivierten Funktionen bestanden. Die öffentlichen Seiten lieferten HTTPS, CSP, HSTS, Schutz vor MIME-Verwechslungen, Regeln für Referrer, Einbettung und Browserberechtigungen. Der Browsertest unter der vorgesehenen Same-Origin-Richtlinie bestand lokal. Der Betreiber muss noch die tatsächlich gemeinsam ausgelieferten Revisionen von Web, API, Schema und Inhalt, Weiterleitungen, Cookieattribute und Widerruf mit freigegebenen Testkonten nachweisen.

Q3-115 scheiterte zunächst an der neuen Benutzerspalte `nameVersion` im historischen Testaufbau. Der Aufbau verwendet jetzt die damaligen Spalten mit gebundenen Werten. Der Test sichert 12 Tabellen in einem konsistenten Snapshot. Währenddessen schreibt eine zweite Verbindung 20 Auditereignisse. Der erste Stand bleibt unverändert. Ein abschliessender Snapshot erfasst alle 21 Ereignisse. Ein beschädigtes Archiv wird abgewiesen. Das getrennte Ziel erhält den letzten vollständigen Stand, migriert von 36 auf 39 und vergleicht die alten Spalten per Prüfsumme sowie die neuen Vorgaben für beide Konten. Die Referenzen von Kategorien, Revisionen, Ergebnissen, Käufen und Ausrüstung bleiben erhalten.

Der Wiederholungslauf benötigte 11 ms für die Sicherung und 4275 ms für die Wiederherstellung inklusive Migration. Bis zum letzten Snapshot fehlen null bestätigte Datensätze. Beide Testschemas und temporäre Dateien werden je Test entfernt. Das Verfahren ersetzt weder eine Vollsicherung des Providers noch die Wiederherstellung laufender Transaktionen nach dem Umschaltpunkt. Verantwortliche, Aufbewahrung, RPO, RTO und zugelassene Zustellwege für echte Alarme bleiben Betreiberentscheidungen.

### H07 · Lokaler Ausfallversuch

`tests/service-recovery.integration.mjs` unterbricht jeweils nur die TCP-Strecke eines isolierten Testprozesses auf dem eigenen Rechner. Der gemeinsame PostgreSQL- und Redis-Dienst bleibt für andere Nutzer zugänglich. Ein lokaler SMTP-Server akzeptiert nur Begrüssung und Verbindungsende. Für jeden Messpunkt wird eine frische SMTP-Verifikation ausgeführt, um den 60- bzw. 10-Sekunden-Cache auszuschliessen. Es wird keine Nachricht versandt.

Der Testprozess war nach 1686 ms bereit. Je zwei aufeinanderfolgende fehlgeschlagene Messungen lösen einen Alarm aus, zwei erfolgreiche die Entwarnung. Ein separater lokaler Nachrichtenport quittierte alle acht Zustellungen. Übermittelt wurden ausschliesslich Dienst und Zustand. Ein Einzelereignis, eine ausgebliebene Quittung und ein verdeckter Datenbankstatus wurden zusätzlich im Unit-Test nachgestellt. Beide Tests bestanden.

| Unterbrochene Verbindung | Beobachtung                                       | Alarm nach | Entwarnung nach Wiederanschluss |
| ------------------------ | ------------------------------------------------- | ---------- | ------------------------------- |
| API                      | Kein HTTP-Status                                  | 14 ms      | 29 ms                           |
| PostgreSQL               | Prozess lebt, Datenbank und Bereitschaft 503      | 19 ms      | 25 ms                           |
| Redis                    | Prozess und Datenbank 200, Bereitschaft 503       | 14 ms      | 234 ms                          |
| SMTP                     | Keine Verifikation, nur Fehlerklasse im Protokoll | 11 ms      | 10 ms                           |

Diese Laufzeiten beziehen sich auf unmittelbar aufeinanderfolgende lokale Prüfungen. Für den Zielbetrieb sind je Freigabe Start bis Bereitschaft, je Zeitfenster P50/P95 der Antwortdauer, Anteil 5xx und Zeitüberschreitungen, Alter der ältesten offenen Suche, Abbruchquote je Modus, aktive DB-Verbindungen, Redis-Bereitschaft, gesendete und bestätigte Ereignisse sowie SMTP-Annahmen und Fehlerklassen abzugleichen. Die Hilfsfunktion `scripts/service-alerts.mjs` erhält diese Betriebsdaten nicht automatisch. Für die Zielumgebung fehlen die freigegebene Anbindung, Empfänger, Reaktionszeiten und bestätigte Alarmzustellung. Ein fehlgeschlagener Bereitschaftstest bei erreichbarer Datenbank allein beweist keinen Redis-Ausfall.

## I02 · Zuständigkeiten

Die Gegnersuche steht in `core-opponents.ts`, gemeinsame Regeln zur Mitgliedschaft in `online-membership.ts` und persönliche Ansichten samt Ergebnissen in `quizshow-view.ts`. Die Abfrage sprachübergreifender Fakten wird erst bei Bedarf gestartet und nur für die laufende Suche wiederverwendet. Raum- und Spielmutationen, Sperren, Fristen und Abrechnung bleiben in ihren bestehenden Transaktionen.

## I03 · Modulprüfung

| Modul                 | Befund und Entscheidung                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `briefExplanation.ts` | Gemeinsame Sechsersätze, Platzhalter und Satzende bündeln die Sprachregeln bereits. Die Reihenfolge der spezifischen Muster und der Rückfall auf den relevanten Satz bleiben erhalten. 144’000 private Entwurfsfassungen lieferten jeweils eine nicht leere Kurzbegründung mit höchstens 180 Zeichen. Diese Formprüfung bescheinigt keine fachliche Freigabe.                                              |
| `questions-admin.ts`  | Einzelprüfung und Import verwenden dieselben Prüfungen auf Qualität und Duplikate. Die Freigabeabfragen verwenden eine gemeinsame SQL-Definition. Zuständigkeitsprüfung, Versionierung, Transaktion und Audit bleiben zusammen.                                                                                                                                                                            |
| `ui.tsx`              | Eine Feldkomponente verknüpft nun für Text, längeren Text und Auswahl die Kennung, Beschreibung und Fehlermeldung. Der Regler behält seine eigenen Attribute. Die erweiterte Regression deckt leere Rückmeldung, Hinweis und Fehler mit Vorrang ab.                                                                                                                                                        |
| `TrainingCenter.tsx`  | Der Entwicklungsweg unter `/dev/training` und `/dev/training/bots` ist markiert. `/training` leitet weiterhin ins reguläre Spiel. Der bestehende Schwierigkeitsvertrag bestimmt die Reihenfolge. `i18n/questionLabels.ts` liefert Schwierigkeits- und Ergebnisbezeichnungen für Training, Statistik, Frage, Rückblick und Spielübersicht. Der Import kompletter Spielansichten allein für Labels entfällt. |
| `CoreOnlinePages.tsx` | Persönliche, saisonale und öffentliche Ergebnisse verwenden bereits gemeinsame Metriken und Formatierung. Verfügbarkeit, Sichtbarkeit, Aktualisierungsintervall und Datentiefe sind unterschiedlich. Die getrennten Leseschlüssel bleiben erhalten.                                                                                                                                                        |

Vor und nach der Änderung bestanden je neun Prüfungen einschliesslich Entwurfskatalog, Designsystem, Fokus, echtem Botduell, Statistik und Wiederholung unter isolierten Konten. Web-Typprüfung und gezieltes ESLint bestanden.

## K08 · Guthaben und Kaufangebot

Die Anzeige verwendet die Differenz zwischen dem Angebotspreis und dem aktuellen Guthaben. Für zehn beantwortete Trainingsfragen gibt `gameCoins` bei vier richtigen Antworten 64 Coins und bei acht richtigen Antworten einschliesslich Bonus 98 Coins. Diese beiden Szenarien stammen aus der bisherigen Wirtschaftssimulation. Der Shop rundet die Division durch beide Beträge getrennt auf. Bei 160 fehlenden Coins ergeben sich ungefähr zwei bis drei Partien. Ein exaktes Versprechen oder eine Auswertung persönlicher Trefferquoten erfolgt nicht.

Der Katalog des Servers liefert die Preise. Eine Bestätigung ist an Artikel, Guthaben und Preis gebunden. Bei einer Abweichung verwirft der Server die neue Kaufanfrage vor der Abbuchung und der Client liest den aktuellen Stand. Ein erneuter Kauf erfordert eine neue Bestätigung. Die Preisprüfung ist für ältere Clients ohne Erwartungswert optional. Der Server bestimmt immer die Abbuchung. Andere Shop-Tabs erhalten nur ein Aktualisierungssignal und lesen das eigene Inventar neu. Bei der Rückkehr zum Tab wird ebenfalls neu abgefragt.

Neun Vertrags-, Buchungs- und Integrationstests sowie sechs Browserprüfungen bestanden. Geprüft wurden alle 100 Artikel, ein isolierter Gastkauf, Preisänderungen in beide Richtungen, kein Guthaben, passendes Guthaben, fehlende Historie, Ausfall, deaktiviertes Training, sechs Sprachen, 320 bis 1440 Pixel, Tastatur, 200 % Text mit Systemfarben und ein Kauf in einem zweiten Tab. Das Beispiel mit geänderten Preisen verwendet eine simulierte Shop-API. Der Integrationstest prüft die Ablehnung auf dem realen lokalen Server und die einmalige Buchung zweier paralleler Käufe.

## Wiederholung

Voraussetzungen sind gebaute Pakete, ein lokaler Browser und die isolierten Testdienste. Keine produktiven Umgebungsdateien verwenden. Für die vollständige Entwurfsprüfung muss BALANCED_BANK_TEST_ROOT auf das private, ausgewogene Sechssprachenpaket verweisen. Sonst wird diese Teilprüfung ausgelassen. Die vier Tests zu Katalog und Wiederholung, die sechs Prüfungen rund um die Lobby und die vier Prüfungen zu Paging und Rangsimulation bestanden. Im ersten kombinierten Lauf bestanden 16 von 18 Prüfungen. Der Vite-Pfad unter Windows und der historische Datenbankaufbau wurden korrigiert. Die anschliessende Regression mit 25 Prüfungen einschliesslich beider Korrekturen bestand vollständig.

```powershell
node --experimental-strip-types --test tests/queue-population.test.mjs
foreach ($size in 10,50,80,100) {
  $env:AUD19_CLIENTS = "$size"
  node --env-file=.env --test tests/realtime-load.integration.mjs
  if ($LASTEXITCODE -ne 0) { break }
}
Remove-Item Env:AUD19_CLIENTS
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/brief-explanation.test.mjs tests/design-system.browser.mjs tests/training.browser.mjs
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/service-alerts.test.mjs tests/service-recovery.integration.mjs
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/shop.test.mjs tests/quality-shop-inventory.test.mjs tests/quality-contracts.test.mjs tests/core-game.integration.mjs tests/shop-budget.browser.mjs tests/quality-shop.browser.mjs tests/shop.browser.mjs
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/catalogue-read.test.mjs tests/catalogue-read.browser.mjs tests/discovery-cache.test.mjs tests/quality.browser.mjs tests/lobby-load.browser.mjs tests/quality-shop.browser.mjs tests/quality-show.browser.mjs tests/online-paging.test.mjs tests/quality-ranking.test.mjs
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/free-hosting.integration.mjs tests/quality-show-load.integration.mjs tests/game-engine-load.integration.mjs tests/training-load.integration.mjs tests/realtime-load.integration.mjs tests/quality-queue.browser.mjs tests/quality-team-room.browser.mjs tests/quality-recovery.browser.mjs tests/quality-ranking.integration.mjs tests/quality-ranking.browser.mjs tests/quality-restore.integration.mjs
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/core-game.integration.mjs tests/core-pyramid-teams.integration.mjs tests/quizshow.integration.mjs tests/pyramid-languages.integration.mjs tests/fair-pool.integration.mjs tests/quality-show-load.integration.mjs tests/quality-ranking.integration.mjs tests/quality-restore.integration.mjs tests/realtime.integration.mjs tests/scoring.integration.mjs tests/web-security.browser.mjs tests/quality-ranking.browser.mjs
```
