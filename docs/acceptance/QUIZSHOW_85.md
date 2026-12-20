# SHOW85 · Alle Wissenswelten

20.12.2026 · [Original und Kriterien](../requirements/TASK_QUIZSHOW_85.md) · [bisherige Prüfung](AUDIT_BANK.md). Der Auftrag umfasst den vollständigen gemeinsamen Bestand. Keine Veröffentlichung.

## Vorgängerprüfung

Lokaler und entfernter Anwendungsstand 020a704, privater Prüfstand def128a, beide sauber. Vollprofil mit Q3 b7b483d und Manifest 85fd8a78 bestanden 162/162. Die private Prüfung von AUD19 bestand 6/6. Im deutschen Einstieg der Vorschau def128a fanden sich unter 6’000 leichten Aufgaben 228 Formulierungen zum Gründungsjahr, 330 Datenbankabfragen zum Arbeitsgebiet und 1’184 Vorkommen von «verzeichnet». Die Zähler überschneiden sich.

## Arbeitsstand

Privater Zweig feat/quizshow-85 ab def128a. Die Quellen liegen im privaten Unterordner sources/quizshow-85. Die NATURAL-EARTH-Daten zu Staaten und Orten sowie die Aufnahmedaten der 193 [UNO-Mitglieder](https://www.un.org/about-us/member-states) wurden separat erfasst. Quellenstand 08e8998, erste Teilprüfungen ff05637 für 16 Unterkapitel. Die vier Bewertungsziele bleiben bis zur tatsächlichen Prüfung offen. Die Zahl der Entwürfe ist getrennt von nachgewiesenen eigenständigen Lernzielen zu führen.

## Zwischenprüfungen

Die Teilprüfungen für 23, 21, 10 und 18 Kapitel decken alle 72 Unterthemen ab. Private Zwischenstände ccc07f4, ba929d2 und 34a3d32. Die erste Importprüfung meldete 5’334 unzulässige Vergleichszeichen in Auflösungen. Nach einer Änderung der Darstellung bestand die Vorschau ac3a6e1e die Strukturprüfung, die Importgrenzen und 144 echte Trainingsstarts in Wegwerfschemata. 60’740 Hinweise auf ähnliche Texte und 35’811 auf gleiche Antwortsets sind Anlass für weitere Überarbeitung. Diese Zähler betreffen Sprachfassungen. Sie belegen weder eigenständige Fakten noch die Zahl inhaltlicher Duplikate.

Privat 7bfe93c ergänzt Sportsituationen, Geschichten und eigenständige Prüfungen von 1’408 Rechen- und 269 Wahrscheinlichkeitsfällen. Prüfung der Synthese von Vorversionen im [isolierten Testaufbau](../../tests/world-bank-fixture.mjs). Bestehende Weltprüfungen und [Unterthemenprüfung](../../tests/world-bank-topics.integration.mjs) verwenden weiterhin ausschliesslich isolierte Testdaten.

### Bewertungsbogen

Der [Bestandsprüfer](../../scripts/audit-bank.mjs) legt neben den bisherigen Blindbögen eine [separate Bewertung](../../scripts/quizshow-quality.mjs) für alle 24 Welten in sechs Sprachen an. Bewertungsgrundlage sind Spielrunden mit allen drei Unterthemen und allen vier Stufen. Die Auswertung akzeptiert ausschliesslich aggregierte Werte. Sie benötigt keine Namen, Kontokennungen oder Einzelresultate.

- Vielfalt bewertet, ob in aufeinanderfolgenden Runden verschiedene Erkenntnisse und Lösungswege gebraucht werden. Reine Zahlenwechsel und andere Namen zählen nicht als neue Idee.
- Natürlichkeit bewertet die Verständlichkeit beim einmaligen Vorlesen, idiomatische Sprache, eindeutige Fragen und passende, gleichwertige Optionen.
- Stufenpassung bewertet, ob der Einstieg mit Alltagswissen gelingt und die höhere Stufe zusätzliche Schlüsse erfordert. Unbekannte Einzelheiten allein begründen keine höhere Stufe.
- Unterhaltung bewertet Neugier, Spannung bei der Auswahl und den Erkenntnisgewinn der Auflösung.

Je Feld gilt die ungerundete Untergrenze 8,5 von 10. Fehlende Angaben, leere Stichproben und nicht gespielte Unterkapitel oder Stufen belegen keine Zielerreichung. Der Bogen ist an das konkrete Manifest gebunden. Die Einzelabnahme C-R1 und die [Kalibrierung anhand von Erstversuchen](AUDIT_BANK.md) bleiben eigenständig. Vorbereitete Bögen sind keine Spielerbewertungen.
