# QL2-T · Prüfung des öffentlichen Entwurfstests

[Auftrag](../requirements/TASK_QL2_TRIAL.md) · Ausgangsstand 383f477 und privat d623df5 vom 21.12.2026. Der Abruf des öffentlichen Katalogs ergab 21’064 spielbare Fragen pro Sprache, davon acht Welten unter 1’000. Reguläre Prüfung von b4373632 mit 0 von 24’000 vollständigen Gruppen und 0 von 144 unabhängigen Bewertungen weiterhin gesperrt.

## Auswahl und Auswirkungen

Das Ziel gilt im öffentlichen Spielkatalog je Sprache. Die Speichergrenze und der Schutz alter Partien sprechen gegen einen parallelen Komplettimport. Der Test verwendet weiterhin 21’064 spielbare HOST-03-Gruppen. Er ergänzt ausschliesslich die durch den Diagrammfilter entstandenen Lücken in 11 Kapiteln. Die acht betroffenen Welten erhalten zusammen 2’936 neue Gruppen aus QL2 mit 17’616 Sprachfassungen. Die ursprünglichen gesperrten Fragen bleiben gespeichert und ausgefiltert.

| Wissenswelt | Vorher | Ergänzung | Ziel |
| --- | ---: | ---: | ---: |
| Gaming | 929 | 71 | 1’000 |
| Handwerk | 26 | 974 | 1’000 |
| Kuriositäten | 782 | 218 | 1’000 |
| Logik und Rätsel | 348 | 652 | 1’000 |
| Mathematik | 679 | 321 | 1’000 |
| Mystery | 668 | 332 | 1’000 |
| Psychologie | 777 | 223 | 1’000 |
| Technologie | 855 | 145 | 1’000 |
| Weitere 16 Welten | 16’000 | 0 | 16’000 |

Die private Auswahl 72e341a prüft 24’000 Gruppen gegen den alten Bestand inklusive Zusatzfragen. Sie verlangt eigene Texte, eindeutige Antwort-IDs, je vier verschiedene Optionen und dieselbe richtige Antwort in allen sechs Sprachen. Sie schliesst Textkollisionen, Diagramme, zeitgebundene Inhalte, ungeeignete Duellzeiten und nicht zugelassene Quellen aus. 449 eigene Entwürfe haben zusätzliche externe Sachbelege. Der Test bescheinigt weder fachliche Richtigkeit noch eine erreichte Bewertung von 8,5 Punkten.

651 leichte, 1’250 mittlere, 767 schwere und 268 Expertenfragen kommen hinzu. Zusammen ergeben sich 6’000, 9’600, 6’000 und 2’400. Für mindestens fünf gemeinsame Sprintfragen pro ergänztem Kapitel wurden sieben leichte und mittlere Plätze zwischen Gaming, Kuriositäten und Technologie ausgeglichen. Die Einstufungen der Fragen selbst bleiben erhalten.

## Technische Grenze

Migration 202612210001_ql2_trial und scripts/content-importers/ql2-trial.mjs binden den einmaligen serverseitigen Import an das private Manifest und den Inhaltsprüfwert df1b6a80779ef8e2fd1f30890c10a69e73bbeca2695b2c1e749003be3a8e7232. Die Migration allein veröffentlicht keine Fragen. Der Import schreibt Prüfwerte, neue Fragen, Optionen und genau einen Audit-Eintrag in einer Transaktion. Bei unerwarteter Abdeckung bricht er vor dem Commit ab. Ein erneuter Import wird verweigert. Der Status PUBLISHED ermöglicht die Spielprobe im gemeinsamen Pool wie bei HOST-03, auch in dort zugelassenen Mehrspielermodi. Die redaktionelle Prüfung bleibt PENDING. Es entstehen keine Prüfentscheide, Administratoren oder Änderungen an Benutzerkonten.

Für einen Rückzug nur die QL2-T-Ergänzung kontrolliert mit Audit archivieren. Keine Löschung, keine Änderung alter Fragen oder gespeicherter Partien. Korrekturen benötigen eigene geprüfte Revisionen. Eine reguläre Freigabe oder ein Entfernen der Testkennzeichnung erfordert weiterhin die unabhängigen Prüfungen und das persönliche Freigabeverfahren.

## Abnahme und Wiederholung

Am 21.12.2026 bestanden am Ausgangsstand die bisherige HOST-03-Integration und nach der Umsetzung zwei isolierte QL2-T-Durchläufe sowie die Wiederholung der HOST-03-Integration mit allen 40 Migrationen. tests/ql2-trial.integration.mjs prüft einen erzwungenen Abbruch samt Rücknahme der Schreibvorgänge, doppelte Ausführung, manipulierte Daten, Altbestand, einen bestehenden Spielstand und das Resultat eines isolierten Testkontos. Hinzu kommen 24 Welten mit je 1’000 Fragen pro Sprache, 72 Unterkapitel mit je 333 oder 334, ein Duell mit neuen Fragen sowie eine sechssprachige Quizshow mit 30 gebundenen Plätzen und verdeckten Lösungen.

Privat 21/21, Produktstand 20165db im Vollprofil 170/170, Kurzprofil 168 bestanden und 2 profilbedingt ausgelassen. Lint, Typprüfung, Serverbuild, Webbuild und Revisionsprüfung beider Builds mit 40 Migrationen bestanden. Die Grössenwarnung des Webbundles bleibt bestehen. Das Vollprofil nutzt seine eigene Referenzbank. Die hier ergänzten Inhalte sind Gegenstand der zusätzlichen Integration. GitHub Actions ausgesetzt.

Zuerst die lokale Testumgebung gemäss Projektanleitung bauen und nur die isolierten Testdienste starten. Die private Anleitung sources/quizshow-85/README.md erzeugt die Variablen für die Auswahl und den temporären Export. Aus dem Produktverzeichnis ausführen.

~~~powershell
corepack pnpm infra:test:up
$env:BALANCED_BANK_TEST_ROOT = $env:HOST03_ROOT
$env:OPENTDB_HOST_TEST_ROOT = Join-Path $privateRoot "opentdb-verified"
node --no-warnings --experimental-strip-types --env-file=.env --max-old-space-size=6400 --test --test-concurrency=1 tests/hosted-trial.integration.mjs tests/ql2-trial.integration.mjs
~~~

Der Online-Nachweis nach der Zusammenführung wird im privaten Projekt unter sources/quizshow-85/trial-live.md geführt. Der gesonderte Browsertest ist mit MINDCLASH_PUBLIC_SMOKE=1 und `node --experimental-strip-types --test tests/public-host.browser.mjs` wiederholbar. Er prüft den [öffentlichen Katalog](https://crazyquizbro-beryl.vercel.app/universe), die sechs Testhinweise und die Bedienbarkeit ohne eine Partie zu erzeugen.
