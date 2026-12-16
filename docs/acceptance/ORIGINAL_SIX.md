# ORIGINAL-01 · Gemeinsame Fragen für alle Sprachen

[Auftrag](../requirements/TASK_ORIGINAL_SIX.md) vom 16. Dezember 2026. Produktbasis ad257bc nach PLAY-06 und privater Bestand ab b7b483d. Die 14 Ausgangsprüfungen umfassten die Lobby, mehrsprachige Duelle, Auswahl und Quizshow. Die öffentliche Kategorien-API lieferte in allen 24 Welten unterschiedliche Sprachzahlen. Die Summen der Weltzähler betrugen 26’458 für Englisch, 21’169 für Deutsch und jeweils 21’064 für die anderen vier Sprachen. Sie sind keine Zählung aller Datenbankzeilen.

## Auswahl für neue Spiele

Die gemeinsame SQL-Auswahl in `apps/server/src/game/questions.ts` prüft im installierten öffentlichen Testkatalog alle sechs Sprachfassungen pro kanonischer Frage, Kategorie und Stufe. Nur freigegebene, lesbare und datumsseitig gültige Fassungen ohne Sprachbindung kommen in Betracht. Das Produkt kennt die Lösungsschlüssel bereits aus der Publikationsprüfung. Die Prüfschritte für aktive Spielstände, freigegebene Fragen, Punkte und Antwortzeit bleiben bestehen. Die Änderung schreibt keine Daten, erfordert keine Migration und übermittelt keine Lösungen an den Browser.

Ein Spieler kann je nach Sprache dieselbe Aufgabe erhalten. Zufall, Stufenauswahl, Modus und Spielhistorie beeinflussen die konkrete Runde weiterhin. Bei einem gemeinsamen Duell verwenden die Spieler die für die Runde gespeicherten Antwortkennungen. Die eigenständige Tagesaufgabe ist kein Teil des Fragenimports.

Der unveränderte Test HOST-03 scheiterte mit den englischen Zusatzfragen an einem fehlenden internationalen Schlüssel. Die neue Prüfung in `tests/hosted-trial.integration.mjs` verwendet den vollständigen isolierten Altbestand inklusive beider Zusatzpakete. Sie prüft die exakten Werte jeder Welt für jede Sprache und insgesamt 21’064 unterschiedliche IDs. Von den 24’000 ursprünglichen Gruppen scheiden 2’936 durch die bestehende Lesbarkeitsprüfung aus. 16 Welten haben je 1’000 spielbare Fragen. Die weiteren acht sind Gaming (929), Handwerk (26), Kuriositäten (782), Logik und Rätsel (348), Mathematik (679), Mystery (668), Psychologie (777) und Technologie (855). Die Prüfung bestand einschliesslich Sprachwahl, Duellpool und 18 Stichproben. Die lokalen Abfragen für Sprachen, Duelle und Welten dauerten je rund 1,6 bis 1,9 Sekunden. Keine Lastzusage für das öffentliche System.

## Private Ausgabe

Im privaten Content-Repository liegt auf `feat/original-six-language-bank` ab 1673364 die separate Ausgabe mit 24 Weltdateien, Manifest, Aufgabenregeln und Prüfprotokoll. Pro Welt erhalten die Themen 334/333/333 Aufgaben, davon insgesamt 250 einfache, 400 mittlere, 250 schwere und 100 extreme. Direkte Aufgaben, Umkehrung, mehrstufige Zuordnung und Fallvergleich bilden die Stufen. Die Einstufung ist noch nicht durch Nutzerstatistik kalibriert.

Die neue Ausgabe enthält 10’665 Rechenfälle, 7’003 Zuordnungen, 4’666 Ordnungsfragen und 1’666 Logik-, Wort- oder Folgenrätsel. Die unabhängige technische Nachrechnung gegen die Autorenregeln und -tabellen bestätigte die Lösungsschlüssel für 144’000 Fassungen. Sie kann fehlerhafte Fakten in den Ausgangstabellen oder eine missverständliche Übersetzung nicht ausschliessen. Die Paketprüfung meldet nach Korrektur unzulässiger Zeichen in 333 Logikaufgaben null Fehler, 109’549 Ähnlichkeitshinweise bei Texten und 33’012 bei Optionsmengen. Diese Hinweise enthalten die gewünschten Varianten.

Die erste isolierte Spielprüfung hatte für Entwürfe ohne Abrufdatum keine Testfreigaben. Die Testdaten in `tests/world-bank-fixture.mjs` setzen jetzt bei der simulierten Freigabe ein Testdatum. Echte Quellen bleiben ungeprüft. Die Wiederholung mit 8’368 Importpaketen, 144 Trainingsstarts, fünf Aufgaben je Start und einem Sprachduell bestand.

## Regressionen

Build, Typprüfung und ESLint erfolgreich. 76 Unit-Tests bestanden, ein separater Test für einen älteren privaten Entwurf blieb ohne dessen Pfadangabe übersprungen. 18 gezielte Prüfungen für Lobby, Teamspiel, Fragenauswahl und -inhalte, Sprachwechsel, Quizshow, Testlast und Review bestanden. GitHub Actions bleiben gemäss Projektvorgabe ausgesetzt. Der Rollout betrifft nur die gemeinsame Auswahl. Die öffentliche Kontrolle folgt nach dem Merge.

## Ausstehender Austausch

Die Entwürfe sind nicht produktiv freigegeben. Fachliche und sprachliche Revision, Belege, Lesbarkeit und Mehrdeutigkeiten bleiben zu prüfen. Ein Git-Stand mit den neuen Entwürfen ersetzt keine Datenbanksicherung. Vor dem späteren Wechsel sind ein überprüfter Sicherungspunkt und ein Wiederherstellungstest erforderlich. Der Wechsel muss alle 24 Welten und Sprachen gemeinsam betreffen. Nur alte, entbehrliche Datensätze ohne Abhängigkeiten dürfen nach Freigabe und Sicherung über den geschützten Verwaltungsweg mit Audit entfernt werden. Spielstände, gespeicherte Übersetzungen und geschützte Revisionen bleiben unberührt.

## Lokal prüfen

Mit Node 22 und den isolierten Diensten aus dem [README](../../README.md) zuerst `corepack pnpm build`, `corepack pnpm typecheck` und `corepack pnpm lint`, für die interaktive Ansicht `corepack pnpm dev` ausführen. Bei den folgenden Prüfungen `TEST_DATABASE_URL` ausschliesslich für die lokale Testinstanz setzen.

- Für die neue Ausgabe `BALANCED_BANK_TEST_ROOT` auf das private Verzeichnis `original-six-v1` setzen und `corepack pnpm test:world-bank-six` starten.
- Für HOST-03 `BALANCED_BANK_TEST_ROOT` auf das bisherige Verzeichnis `world-bank-balanced-2026-12-14` und `OPENTDB_HOST_TEST_ROOT` auf `opentdb-verified` setzen. Danach `node --experimental-strip-types --env-file=.env --test tests/hosted-trial.integration.mjs` ausführen.
- Für die öffentliche Abnahme nach dem Rollout die sechs Zähler aller Welten und Unterthemen unter `/api/v1/categories/tree` vergleichen. Die API liefert ausschliesslich aggregierte Bestandswerte.
