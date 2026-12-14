# BANK-01 bis BANK-04 · Ausgewogene Fragenpakete

14. Dezember 2026 · [Auftrag und Kennungen](../requirements/TASK_BALANCED_BANK.md) · [Vorgänger FAIR-01 bis FAIR-04](FAIR_POOL.md) · **BLOCKIERT** für unabhängige Inhalte und reguläre Veröffentlichung.

## Stand und Abgrenzung

Vor Beginn mit origin verglichen. Produktbranch feat/final-green-19-2-f ab 3d009f2, privater Branch feat/world-question-bank ab 19af6cd. Die fünf Prüfungen in fair-pool.integration.mjs, duel-languages.browser.mjs und i18n.browser.mjs bestanden vor den Änderungen in einer isolierten Testdatenbank. Die fachlichen Altlasten des Vorgängers sind Gegenstand dieses Pakets. Die bisherige reguläre Datenbank hatte 5’299 freigegebene englische und 105 deutschschweizerische Fragen, ohne gemeinsame englisch-portugiesische Gruppen. Kein neuer Import in diese Datenbank.

Privater Stand 14a2432 enthält die versionierten Quellen, Generatoren und Auswahlregeln unter sources/balanced-bank. Stand 472bf5c enthält das Manifest, 24 separate Dateien in world-bank-balanced-2026-12-14/worlds, die Zuordnung audit.jsonl sowie reviews/balanced-bank.mjs und reviews/balanced-variants.jsonl. Kein Zusammenzählen mit der [früheren Auswahl](WORLD_REVIEW.md). Die bisherigen Dateien bleiben als Reserve erhalten. Die geprüfte Vorschau verwendet eine eigene Datenbank und Testkonten. Das Produkt enthält ausschliesslich die Auftragsdokumentation und Testanpassungen. Keine neue Laufzeitabhängigkeit, Migration, Profil-, Konto- oder Faktoränderung.

## BANK-01 · Verteilung und Ähnlichkeit

Pro Welt 1’000 kanonische Entwürfe. Das bisher grösste Unterthema hat 334, die beiden anderen je 333. Auswahl aus dem bisherigen Bestand unter Berücksichtigung der Platzgrenze und bekannter Widersprüche. 92 Herkunftsfragen zu Gerichten aus Kochtechniken herausgefiltert. Die Spalte «Quelle» zählt neu ausgewählte, aus Quelldaten abgeleitete Entwürfe. Sie sagt nichts über eine fachliche Bestätigung aus. «Übungen» zählt neu erzeugte Rechen-, Entscheidungs- und Musteraufgaben, darunter simulierte Daten. «Typen» zählt deren Aufgabenfamilien.

Die Spalte «Filter» zählt jede neue Übungsfamilie einmal und fasst sonst englische Fragetexte zusammen, die sich nach Normalisierung nur durch Zahlen unterscheiden. Das unterschätzt etwa unterschiedliche Himmelskörper mit Ziffern im Namen und kann umgekehrt sinngleiche Fragetexte in anderer Form übersehen. Sie gibt eine Arbeitsliste für die Nachprüfung. Die 24’000 unterschiedlichen technischen Schlüssel bestätigen keine 24’000 unterschiedlichen Lernziele.

| Welt | Übernommen | Quelle | Übungen | Typen | Filter |
| --- | ---: | ---: | ---: | ---: | ---: |
| aktualitaet | 670 | 330 | 0 | 0 | 817 |
| essen-trinken | 290 | 287 | 423 | 2 | 579 |
| film-serien | 882 | 118 | 0 | 0 | 990 |
| gaming | 583 | 346 | 71 | 1 | 880 |
| geografie | 525 | 475 | 0 | 0 | 1000 |
| geschichte | 668 | 332 | 0 | 0 | 1000 |
| handwerk | 25 | 1 | 974 | 3 | 29 |
| kunst-kultur | 874 | 126 | 0 | 0 | 998 |
| kuriositaeten | 28 | 475 | 497 | 4 | 507 |
| literatur | 593 | 407 | 0 | 0 | 1000 |
| logik-raetsel | 25 | 0 | 975 | 3 | 28 |
| mathematik | 71 | 0 | 929 | 3 | 55 |
| medizin | 344 | 441 | 215 | 1 | 689 |
| musik | 831 | 169 | 0 | 0 | 996 |
| mystery | 138 | 364 | 498 | 2 | 477 |
| natur-tiere | 889 | 111 | 0 | 0 | 1000 |
| politik | 632 | 368 | 0 | 0 | 999 |
| psychologie | 769 | 8 | 223 | 1 | 778 |
| sport | 557 | 443 | 0 | 0 | 998 |
| sprachen | 363 | 637 | 0 | 0 | 1000 |
| technologie | 669 | 42 | 289 | 2 | 711 |
| weltraum | 382 | 618 | 0 | 0 | 780 |
| wirtschaft | 483 | 516 | 1 | 1 | 1000 |
| wissenschaft | 337 | 663 | 0 | 0 | 1000 |
| Gesamt | 11628 | 7277 | 5095 | 23 | 18311 |

Weltübergreifend verbleiben **18’310** Gruppen, weil ein normalisierter Fragetext in zwei Welten vorkommt. Gegenüber 24’000 ergibt sich mit dieser Zählweise eine Differenz von 5’690. Die 193 Mehrfachgruppen sind mit IDs und Gründen in der privaten Prüfliste erfasst. Die alte Zahl von 18’671 folgt einer anderen Prüfung und Verteilung. Besonders Handwerk, Logik und Mathematik brauchen unterschiedliche fachliche Aufgaben. Grössere Auswahl beim Rechnen allein löst das Wiederholungsproblem nicht.

## BANK-02 · Schwierigkeit

Je Welt 250 leicht, 400 mittel, 250 schwer, 100 Expertenfragen. Innerhalb der Unterthemen je Stufe höchstens eine Frage Unterschied. Der Algorithmus sortiert je Unterthema nach einem Schätzwert, bei Gleichstand nach ID. Verwendet werden je nach Datensatz die bisherige Stufe, Häufigkeit der Verlinkung einer Entität oder Komplexität der Aufgabe. Die Verteilung ist überprüft. Die Kalibrierung anhand der Trefferquoten und Antwortzeiten je Sprache und Erfahrungsstufe ist offen. Die Rangformel und die Spielzeitsteuerung auf dem Server bleiben unverändert.

## BANK-03 · Nachweise und Grenzen

- 144’000 Fassungen. Die Prüfung verlangt für jede Gruppe en, de, fr, it, es und pt, vier Antwort-IDs, eine gemeinsame richtige Antwort, identische Kategorie und Stufe, Erklärung und Quellen. Prüfsummen der 24 Dateien und Zuordnung aller IDs kontrolliert. Keine exakten Textdubletten gemäss Importprüfer.
- Daten aus vorhandenen privaten Quellen, [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing) und [Myhrvold et al. 2015](https://esapubs.org/archive/ecol/E096/269/metadata.php). Bei den Tierdaten zählen die damaligen Angaben. Die Originaldatei wurde gegen die Archivprüfsumme geprüft. Beispiel für ein [Sprachmodell der Quelldaten](https://www.wikidata.org/wiki/Wikidata:Lexicographical_data/Documentation/Languages/de/modeling) ist das Genus deutscher Substantive. Medizinische Übungswerte sind simuliert. [Verwendete Rechenbeziehung](https://www.ncbi.nlm.nih.gov/books/NBK547686/). Einzelne externe Datenabfragen erreichten Zeit- oder Ratenlimits. Der Build arbeitet offline aus gespeicherten Snapshots.
- Die Erzeugung vergleicht unter anderem alle 120 Anordnungen eines Fünfer-Rätsels, enumeriert Würfelpaare und kontrolliert die Umfänge von Rasterformen durch Kantenvergleich. Ungeprüfte Antworten und Übersetzungen bleiben Entwürfe. Es gibt keine automatische fachliche Freigabe.
- Der Importprüfer meldete über alle Sprachen 60’723 Hinweise auf ähnliche Texte und 30’707 auf gleiche Antwortmengen. Das sind teilweise überlappende Hinweise. 113 englische Erklärungen enthalten noch den generischen Quellenverweis, 466 englische Fragen sind über 140 Zeichen lang. Vor der Freigabe zuerst Mehrfachgruppen und schwache Zuordnungen prüfen, Texte kürzen, falsche Ablenker und aus der Frage ablesbare Lösungen ausschliessen, Erklärungen ausarbeiten, Sprachgleichwertigkeit und zeitlich veränderliche Aussagen prüfen. Die lokale Vorschau verwendet sämtliche Entwürfe einschliesslich dieser Prüfgruppen.

## BANK-04 · Spielprüfung

Der Importprüfer akzeptierte alle 24 Dateien. 8’069 Importpakete hielten die Grenzen für Anzahl und Grösse ein. Die [erweiterte Integrationsprüfung](../../tests/world-bank-six.integration.mjs) prüft mit der [Verteilungskontrolle](../../tests/balanced-bank-fixture.mjs) den vollständigen Bestand und veröffentlicht über das [Test-Fixture](../../tests/world-bank-fixture.mjs) fünf Beispielgruppen je Welt nur in einem temporären Schema. Je Welt und Sprache wurde ein Training mit genau diesen fünf Fragen gestartet und die festgelegten Fragen und Sprachen wurden verglichen. 144 von 144 Starts erfolgreich. Die Konten der Testredaktion sind synthetisch. Im privaten Manifest bleibt jedes Paket PENDING.

Im zweiten Lauf bestanden die 144 Starts erneut und danach ein vollständiges gewertetes Testduell mit zehn verschiedenen Fragen aus dem Paket. Beide Spieler erhielten die zur jeweiligen Fassung gehörenden Texte und Erklärungen. Die richtige Antwort war in beiden Sprachen über dieselbe ID wählbar. Die Auswertung blieb bis zur zweiten Antwort verborgen. Gleiche Fristen und zehn korrekte Antworten pro Testspieler bestätigt. Für die Spielphasen wurde die Testuhr auf die jeweiligen Serverfristen gesetzt. Die Gegenprobe mit fünf absichtlich verfälschten Eingaben im Arbeitsspeicher lehnte vertauschte Antwort-IDs, ungültige Sprache, leere Erklärung, abweichende Stufe und verschobene Mengenverteilung ab. Projektweites ESLint erfolgreich. Wegen sporadischer EBUSY-Sperren wurden lokale Lesezugriffe bei diesem Windows-Test wiederholt. Keine Änderung am Produkt dafür. Privater Nachtrag zum Prüfergebnis in 0874137.

[Vollvorschau](../../tests/world-bank-full.browser.mjs) und [Gastspiel mit Shop](../../tests/shop.browser.mjs) bestanden 2/2 in Chromium bei 375 und 390 Pixeln mit reduzierter Bewegung. [Lokale Vorschau](http://127.0.0.1:5181/universe) geprüft. Die Kategorie-API meldet 1’000 je Welt und Sprache. Deutsch als Oberfläche, Französisch für den Gaststart gewählt und die erste Frage eines Trainings über 20 Fragen geöffnet. Weitere fünf Fragen als Gast durchgespielt, Auswertung und Coins kontrolliert, 100 Kosmetikartikel und den Kauf samt Ausrüstung eines Anzugs geprüft. Die Vorschau hat keine Wirkung auf reguläre Ergebnisse oder Freigaben. Die ältere Vorschau auf Port 5180 enthält den früheren Bestand.

### Lokal prüfen

Vorausgesetzt sind die bestehende lokale Einrichtung, das gebaute Produkt und der private Arbeitsbaum direkt neben dem Produkt. Die URLs der Testdatenbank müssen auf die isolierte lokale Testinstanz zeigen. Bei dynamischer Portvergabe den tatsächlich zugeordneten Testport verwenden.

```powershell
corepack pnpm infra:test:up
corepack pnpm build
corepack pnpm lint
node --experimental-strip-types ../mindclash-content/sources/balanced-bank/build.mjs --check
node ../mindclash-content/reviews/balanced-bank.mjs
$env:BALANCED_BANK_TEST_ROOT = (Resolve-Path ../mindclash-content/world-bank-balanced-2026-12-14).Path
node --experimental-strip-types --env-file=.env --test tests/world-bank-six.integration.mjs
```

Für eine neue isolierte Vorschau einen freien Port wählen und ausreichend Platz in der Testdatenbank bereitstellen. Der reguläre lokale Start über `corepack pnpm dev` lädt nur zuvor veröffentlichte Inhalte. Für die Vorschau liest das Testprogramm die Weltdateien serverseitig ein.

```powershell
$env:ORDERED_BANK_TEST_ROOT = $env:BALANCED_BANK_TEST_ROOT
$env:WORLD_PREVIEW_FULL = "1"
$env:WORLD_PREVIEW_ONLINE = "1"
$env:WORLD_PREVIEW_PORT = "5181"
node --experimental-strip-types --env-file=.env tests/world-bank-preview.mjs
```

Eine zweite Shell mit WORLD_PREVIEW_FULL und WORLD_PREVIEW_PORT wie oben prüft die Vorschau mit `node --test --test-concurrency=1 tests/world-bank-full.browser.mjs tests/shop.browser.mjs`. Keine GitHub Actions gemäss Auftrag. Keine erneute vollständige Produktkompilierung oder Typprüfung, da nur private Datendateien, JavaScript-Tests und Dokumentation geändert wurden. Getestet wird mit dem vorhandenen Build des Vorgängers. Keine produktive Bereitstellung, kein Langzeit- oder Lasttest und keine vollständige fachliche oder sprachliche Abnahme. Die Freigabe jeder einzelnen Sprachrevision erfordert eine berechtigte fachliche Prüfung und den geschützten Veröffentlichungsweg.
