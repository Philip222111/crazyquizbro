# MINDCLASH · Fragenvielfalt und mehrsprachige Duelle

14. Dezember 2026 · [Auftrag](../requirements/TASK_FAIR_POOL.md) · Stand vor Beginn 1be7309 mit origin abgeglichen. [Vorgänger](PLAYER_JOURNEY.md) erneut geprüft. Die Chromium-Tests für Core, i18n und Match sowie die Core-Integration bestanden nach isolierter Wiederholung wegen Windows-Dateisperren beim Laden von Prisma und Nest.

## FAIR-01 · Bestandsanalyse

Ausgeführt mit `node --experimental-strip-types --disable-warning=ExperimentalWarning scripts/duel-coverage.mjs ../mindclash-content/world-bank-review-2026-12-14`. Private Auswahl 19af6cd, technische Vorprüfung aller 112’026 Fassungen. Die Tabelle zählt kanonische IDs mit sechs gebundenen Fassungen, gemeinsamer Antwortmenge, Lösung, Schwierigkeit und Kategorie. Die inhaltliche Prüfung steht aus. [Variantenfilter](WORLD_REVIEW.md). Die Unterthemen stammen aus den Einträgen, ihre inhaltliche Zuordnung ist ebenfalls noch zu prüfen.

| Welt | Kandidaten | Fehlend | Früher leicht/mittel | Unterthemen |
| --- | ---: | ---: | ---: | --- |
| geografie | 1000 | 0 | 975 | laender 190, staedte 809, flaggen 1 |
| geschichte | 1000 | 0 | 350 | antike 485, mittelalter 514, schweizer-geschichte 1 |
| wissenschaft | 1000 | 0 | 544 | physik 2, chemie 997, biologie 1 |
| mathematik | 71 | 929 | 50 | arithmetik 46, geometrie 13, wahrscheinlichkeit 12 |
| sport | 1000 | 0 | 736 | fussball 777, tennis 218, leichtathletik 5 |
| film-serien | 1000 | 0 | 759 | filmgeschichte 369, serienformate 416, filmtechnik 215 |
| musik | 1000 | 0 | 427 | instrumente 164, musiktheorie 452, klassik 384 |
| technologie | 1000 | 0 | 297 | informatik 646, kuenstliche-intelligenz 2, internet 352 |
| weltraum | 1000 | 0 | 85 | planeten 40, astronomie 952, raumfahrt 8 |
| natur-tiere | 1000 | 0 | 68 | saeugetiere 391, voegel 222, oekosysteme 387 |
| literatur | 1000 | 0 | 380 | romane 741, lyrik 80, drama 179 |
| sprachen | 999 | 1 | 711 | wortschatz 970, grammatik 28, sprachfamilien 1 |
| gaming | 1000 | 0 | 180 | genres 248, spielmechaniken 1, gaming-geschichte 751 |
| wirtschaft | 1000 | 0 | 317 | maerkte 148, makrooekonomie 2, unternehmen 850 |
| politik | 1000 | 0 | 154 | staatsformen 702, schweizer-institutionen 1, internationale-organisationen 297 |
| psychologie | 1000 | 0 | 129 | wahrnehmung 103, lernen 464, sozialpsychologie 433 |
| essen-trinken | 382 | 618 | 97 | zutaten 272, kochtechniken 95, getraenke 15 |
| kunst-kultur | 1000 | 0 | 96 | malerei 333, architektur 207, museen 460 |
| medizin | 1000 | 0 | 368 | anatomie 9, physiologie 1, medizingeschichte 990 |
| logik-raetsel | 25 | 975 | 16 | zahlenraetsel 8, schlussfolgern 11, muster 6 |
| aktualitaet | 1000 | 0 | 118 | medienkompetenz 625, ereignisse-der-2020er 371, daten-nachrichten 4 |
| handwerk | 26 | 974 | 21 | holzbearbeitung 9, metallbearbeitung 8, textil 9 |
| kuriositaeten | 29 | 971 | 11 | tierrekorde 5, alltagsphaenomene 7, sprachkuriositaeten 17 |
| mystery | 139 | 861 | 10 | legenden 67, raetselhafte-manuskripte 70, optische-taeuschungen 2 |
| Gesamt | 18671 | 5329 | 6899 | |

Die lokale reguläre Datenbank enthält 5’299 veröffentlichte englische und 105 deutschschweizerische Fragen, keine portugiesischen und keine internationalen Fragegruppen mit gebundenen Antwort-IDs. Ohne weitere Freigaben gibt es dort keine gemeinsamen Englisch-Portugiesisch-Duelle. Die 24’000 IDs der älteren Vorschau enthalten Varianten und sind nicht additiv.

Für POOL-02 fehlen mindestens 5’329 eigenständige Inhalte, zusätzlich Ersatz für stark überbesetzte Unterthemen und problematische Kandidaten. Als Planungswert je Welt bieten sich 334 / 333 / 333 an. Besonders bei Wissenschaft, Medizin und Sprachen reicht blosses Auffüllen bis 1’000 nicht. Vor einer Veröffentlichung Quellen, Zuordnung, Ablenker und Schwierigkeit prüfen, alle sechs Texte fachlich vergleichen und jede Sprachrevision über die autorisierte Redaktion freigeben.

### Planung bei gleichmässiger Verteilung

Dieses Rechenbeispiel ist eine Empfehlung. Von den drei Unterthemen erhält das aktuell grösste 334 Plätze und die zwei anderen je 333. Daraus entstehen 12’274 offene Plätze. Gegenüber dem reinen Mengenziel sind das 6’945 weitere zielgerichtete Ergänzungen. Überzählige Fragen könnten als Reserve für den Wechsel zwischen Saisons dienen. Es wurden keine Fragen entfernt. Die Rechnung berücksichtigt noch keine späteren Ablehnungen oder Umzuordnungen.

| Welt | Ergänzungen | Offener Bedarf bei Gleichverteilung |
| --- | ---: | --- |
| geografie | 475 | laender +143, flaggen +332 |
| geschichte | 332 | schweizer-geschichte +332 |
| wissenschaft | 663 | physik +331, biologie +332 |
| mathematik | 929 | arithmetik +288, geometrie +320, wahrscheinlichkeit +321 |
| sport | 443 | tennis +115, leichtathletik +328 |
| film-serien | 118 | filmtechnik +118 |
| musik | 169 | instrumente +169 |
| technologie | 331 | kuenstliche-intelligenz +331 |
| weltraum | 618 | planeten +293, raumfahrt +325 |
| natur-tiere | 111 | voegel +111 |
| literatur | 407 | drama +154, lyrik +253 |
| sprachen | 637 | grammatik +305, sprachfamilien +332 |
| gaming | 417 | genres +85, spielmechaniken +332 |
| wirtschaft | 516 | maerkte +185, makrooekonomie +331 |
| politik | 368 | internationale-organisationen +36, schweizer-institutionen +332 |
| psychologie | 230 | wahrnehmung +230 |
| essen-trinken | 618 | zutaten +62, kochtechniken +238, getraenke +318 |
| kunst-kultur | 126 | architektur +126 |
| medizin | 656 | anatomie +324, physiologie +332 |
| logik-raetsel | 975 | schlussfolgern +323, zahlenraetsel +325, muster +327 |
| aktualitaet | 329 | daten-nachrichten +329 |
| handwerk | 974 | holzbearbeitung +325, textil +324, metallbearbeitung +325 |
| kuriositaeten | 971 | sprachkuriositaeten +317, alltagsphaenomene +326, tierrekorde +328 |
| mystery | 861 | raetselhafte-manuskripte +264, legenden +266, optische-taeuschungen +331 |
| Gesamt | 12274 | |

## FAIR-02 · Fragenrotation

[Auswahl](../../apps/server/src/game/questions.ts) und [Erstellung](../../apps/server/src/game/creation.ts) werten geöffnete reguläre Runden der beteiligten Profile aus. Kandidaten, die bisher keiner gesehen hat, haben Vorrang. Die Auswahl streut diese über Ober- und Unterthemen. Bei Erschöpfung zählt der am längsten zurückliegende letzte Kontakt. Die Antwortreihenfolge bleibt zufällig. Eine Frage zählt in allen Sprachversionen als dieselbe, sofern die kanonische Bindung existiert. Eine Gastsitzung hat nur ihren eigenen Verlauf. Die separate Pyramiden-Quizshow führt ihren eigenen Pool. Gleichzeitige, noch nicht geöffnete Runden und unverbundene inhaltliche Dubletten sind nicht abgedeckt.

[Duellregeln](../../packages/shared/src/game.ts) erlauben alle vier Schwierigkeitsstufen in Ranked und Unranked. Training behält die eingestellten Stufen. Dauer und Wertung bleiben gleich. Das Verhältnis leichter und schwerer Inhalte ist damit vom verfügbaren Bestand abhängig. Die Auswirkungen auf Einsteiger und Zielgruppen verschiedener Spielstärken sind noch zu beobachten.

## FAIR-03 · Gemeinsames Duell

[Suche](../../apps/server/src/game/core-online.ts), [Bereitschaft](../../apps/server/src/game/engine.ts), [Übersetzungsbindung](../../apps/server/src/game/duel-languages.ts) und [Anzeige](../../apps/server/src/game/reads.ts). Für unterschiedliche Suchsprachen sind mindestens zehn gemeinsame freigegebene Fragen derselben Kategorie und Schwierigkeit je Fragenpaar nötig. Sprachspezifische Aufgaben sind ausgeschlossen. Bestehende Sperren, Teamgrössen und Rangabstände gelten. Bei zu wenig Schnittmenge verbleiben Suchende in der Warteschlange. Private Unranked-Räume wählen beim letzten Bereitmelden, wenn die Teilnehmer feststehen. Der Host wählt die Fragensprache, weitere Spieler erhalten nach Möglichkeit ihre Kontosprache. Wenn keine vollständige gemeinsame Auswahl möglich ist, gilt dort weiter die Sprache des Raums. Bereits reservierte ältere Räume behalten ihre bisherigen Fragen.

Die [Migration](../../apps/server/prisma/migrations/202612140006_duel_translations/migration.sql) und das [Schema](../../apps/server/prisma/schema.prisma) binden zusätzliche Texte, Frageversion und kanonische Optionen unveränderlich an die jeweilige Teilnahme. Gewertet wird einheitlich über die Basisfrage. Der Client sieht weder die anderen Fassungen noch die Lösung vor der Auflösung. Widerruf oder Fristablauf einer benötigten Übersetzung sperrt die Frage für die ganze Partie. Keine Live-Übersetzung oder Veröffentlichung von Lösungsdateien. Alle Spieltests verwenden isolierte Konten und Testdaten. In mindclash_dev wurde nach separater Statusprüfung nur die leere zusätzliche Tabelle mit zugehörigen Constraints und Trigger angelegt. 30 Migrationen aktuell. Keine Änderung an persönlichen Konten, Freigaben oder Faktoren.

## FAIR-04 · Sprachmenüs

[LanguageSelect](../../apps/web/src/i18n/LanguageSelect.tsx), [LanguageOption](../../apps/web/src/i18n/LanguageOption.tsx), [Fragensprache](../../apps/web/src/app/QuestionLanguage.tsx), [Welt](../../apps/web/src/app/CoreWorlds.tsx), [Navigation](../../apps/web/src/app/navigation.css) und [Menügestaltung](../../apps/web/src/i18n/language-flags.css) verwenden [lokale Symbole](../../apps/web/public/flags/) für GB, DE, FR, IT, ES, PT. Sprachen bleiben mit ihrem Eigennamen beschriftet. Die Flaggen sind Orientierungshilfen. Die unterstützten Sprachcodes enthalten keine Region. Bei fehlendem CSS base-select greift eine native Auswahl mit Emoji je nach Systemschrift. Die kompakte Kopfzeile zeigt die lokale Grafik. Die integrierte Auswahl behält Tastatursteuerung, Speichern und Fehlerzustände.

## Prüfungen und Fortsetzung

- Shared- und Server-Build, Prisma-Schemavalidierung, Web-Build mit TypeScript, ESLint und 67/67 Unit-Tests erfolgreich. Bei kurzzeitigen Windows-Dateisperren EBUSY wurden die Tests erneut ausgeführt, teils mit lokalem Wiederholen des Dateilesezugriffs. Kein solcher Zusatz im Produkt.
- [Duelle](../../tests/fair-pool.integration.mjs) prüfen 23 Fragen über drei Zehnerpartien mit Spieler-, Sprach- und Moduswechsel, zehn korrekte Auflösungen auf Englisch und Portugiesisch mit vertauschten lokalen Optionen, eine Revanche, Widerruf sowie neun gemeinsame Fragen mit ungebundenen Ergänzungen. Die beim Gegner angeforderte Revanche bewahrt im letzten Build die jeweilige Fragensprache. [Zwei Browserkontexte](../../tests/duel-languages.browser.mjs) haben eine gemeinsame Ranked-Runde bei 375 und 1280 Pixeln gespielt, einschliesslich Wartephase, synchroner Auflösung und der beiden Erklärungen. Die beiden Tests sind in test:core eingebunden.
- Die Serie Core, Teams, Sprachen, Duelle und Training bestand 9/9. Der anschliessende Lauf mit Engine, Duellen, [Sprachmenüs](../../tests/i18n.browser.mjs), Core und Matchoberfläche bestand 11/11. Nach der Korrektur der Revanche wurden die betroffenen fünf Core- und Duellprüfungen nochmals erfolgreich ausgeführt. Die Zahlen enthalten Wiederholungen. In Chromium sechs Oberflächensprachen, 320, 375 mit 125 % Schrift, 768, 810, 1024, 1150 und 1440 Pixel, reduzierte Bewegung und Tastatur geprüft. Die neue Auswahl verursachte anfangs drei Pixel Überbreite und änderte die Home-Taste. Beides korrigiert und erneut geprüft. Axe meldete in der Lobby bei 320 Pixeln keine Befunde. Im Match waren 13 Breiten erfolgreich. Die Flaggen wurden in geöffneten Menüs auch visuell kontrolliert.
- Mit 144’000 Testfassungen war die erste Schnittmengenabfrage wegen einer verschachtelten Suche zu langsam. Nach Umstellung auf eine gehashte Mengenprüfung im lokalen Test rund 0,66 s für den englisch-portugiesischen Abgleich und 0,91 s für die Auswahl. Der zweite Eintritt ins Ranked-Duell dauerte bei einem separaten Durchlauf 1,79 s, zehn unterschiedliche Oberthemen. Unranked 3 gegen 3 mit allen sechs Sprachen ergab 50 zusätzliche Fassungen für zehn Fragen, gemeinsame Antwort-IDs in derselben Reihenfolge und gleiche Frist in der ersten Runde. Letzter Eintritt 3,15 s. Lokale Einzelmessungen sind keine Lastprüfung.
- Regulär nach vorhandener Einrichtung mit `corepack pnpm db:migrate` und `corepack pnpm dev` sauber starten. Die ältere reguläre API auf Port 3000 wurde nicht neu gestartet. Für die Tests `corepack pnpm infra:test:up`, `corepack pnpm build`, `corepack pnpm lint` und `corepack pnpm test:core` verwenden. Separat `node --experimental-strip-types --env-file=.env --test tests/i18n.browser.mjs tests/match-ui.browser.mjs`. Für die Vollvorschau ORDERED_BANK_TEST_ROOT auf den absoluten Pfad zur privaten world-bank-ordered-2026-12-14 setzen. WORLD_PREVIEW_FULL und WORLD_PREVIEW_ONLINE auf 1 setzen, WORLD_PREVIEW_PORT auf einen freien lokalen Port. `node --experimental-strip-types --env-file=.env tests/world-bank-preview.mjs`. Die bereits laufende Testvorschau auf Port 5180 enthält die neue Auswahl und mehrsprachige Duelle. Sie startete vor der letzten Korrektur für den Wechsel des Gastgebers bei einer Revanche.
- [Vollvorschau](../../tests/world-bank-full.browser.mjs) und [Shop](../../tests/shop.browser.mjs) auf Port 5180 bestanden 2/2. Die Kategorie-API meldete je 1’000 Test-IDs für alle 144 Kombinationen. Französisch aus der deutschen Weltansicht für ein 20-Fragen-Training gewählt und erste Frage geöffnet. Fünf Gastfragen gespielt und Coins eingesetzt. Die Simulation der Freigabe in der Testdatenbank hat keine Wirkung auf die reguläre Anwendung.
- Inhaltliche Abnahme POOL-02/03 bleibt **BLOCKIERT**. Weitere Quellen und neue eigenständige Inhalte, fachliche und sprachliche Prüfung sowie berechtigte Freigabe sind offen. Keine privaten Fragen oder Lösungen im Produktrepository. Kein GitHub-Actions-Lauf gemäss Auftrag. Keine produktive Bereitstellung, keine physischen Geräte, keine Firefox- oder Safari-Prüfung, kein Nachweis der langfristigen Rangbalance oder hoher gleichzeitiger Nutzerzahlen.
