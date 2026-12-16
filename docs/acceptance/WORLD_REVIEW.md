# QA-03 · Zweite Auswahl für die fachliche Prüfung

14. Dezember 2026 · **BLOCKIERT** · [Anforderungen](../requirements/TASK_WORLD_QUESTION_BANK.md) · [vorheriger Bestand](ORDERED_BANK.md) · [separat geprüfte Startlobby](LOBBY.md)

Der Chat vom 14. Dezember bekräftigt die automatische Abarbeitung mit Prüfung vor jedem weiteren Schritt. Nach der Startlobby auf dem Produktbranch feat/final-green-19-2-f (457167d) bleibt QA-03 das aktuelle Paket. Die ursprünglichen 24 Dateien mit 24’000 IDs bleiben im privaten Repository unverändert. Der neue Ordner world-bank-review-2026-12-14 ist eine alternative Auswahl für dieselben Welten. Die beiden Pakete dürfen nicht addiert werden.

## Auswahl und Grenzen

Der private Branch feat/world-question-bank enthält in 19af6cd unter sources/world-review die Skripte screen.mjs und refill.mjs, die Tests screen.test.mjs, zusätzlich die neue Weltdatei je Kategorie und die Prüfliste unter reviews/world-bank-review-2026-12-14. Die Liste enthält die Zuordnung jeder ursprünglichen ID, den Grund einer Rückstellung, Referenzen zu gruppierten Varianten und die ergänzten IDs. Die Entscheidungen sind Filterergebnisse. Es wurden keine fachlichen oder sprachlichen Freigaben erzeugt.

- Die konservative Zählung fasst Zahlen-, Chiffrier- und Buchstabenvarianten je Aufgabenfamilie zusammen. Das kann unterschiedliche Denkleistungen unterschätzen. Aus den vorhandenen 16 Familien wurden 14 so behandelt. Wortschatzaufgaben werden nach belegtem Bezugsobjekt und Revision gruppiert, Chronologieaufgaben nach den vier verlinkten Ereignissen. 5’327 Varianten sind zurückgestellt.
- 895 zusätzliche Einträge mit mehreren Werten für dieselbe Eigenschaft desselben Objekts in den vorhandenen Wikidata-Auszügen wurden vorsorglich zurückgestellt. Das bedeutet keine bestätigte Falschantwort. Aus den gespeicherten Quellen wurden 893 andere Kandidaten ergänzt. Fehlende oder zwischenzeitlich geänderte Quellenaussagen sind durch diesen Abgleich nicht ausgeschlossen.
- 18’671 IDs und 112’026 Fassungen in 24 Dateien für 72 Unterthemen. 17’380 Wikidata, 168 Open Quiz Bank und 1’123 MINDCLASH. Alle sechs Fassungen jeder ID wurden auf dieselbe korrekte Antwort-ID und gemeinsame Antwortmenge geprüft. Die inhaltliche Gleichwertigkeit der Übersetzungen ist separat zu prüfen.
- 107 leicht, 6’792 mittel, 11’769 schwer und 3 Expertenfragen. 14’924 englische Erklärungen mit allgemeinem Quellenhinweis und 98 englische Fragen über 140 Zeichen. Das Entfernen von Varianten behebt weder die Schwierigkeitsverteilung noch die Wiederholung derselben Art von Faktenfragen.

| Welt | Kandidaten | Abstand zu genau 1’000 |
| --- | ---: | ---: |
| Logik und Rätsel | 25 | 975 |
| Handwerk | 26 | 974 |
| Kuriositäten | 29 | 971 |
| Mathematik | 71 | 929 |
| Mystery | 139 | 861 |
| Essen und Trinken | 382 | 618 |
| Sprachen | 999 | 1 |
| Übrige 17 Welten | 17’000 | 0 |
| Gesamt | 18’671 | 5’329 |

## Nachweis und Fortsetzung

Der erste Integrationslauf scheiterte vor dem Import an einer Windows-Dateisperre (EBUSY beim Laden von effect durch Prisma). Im vollständigen Wiederholungslauf bestanden alle 144 Trainingsstarts in 24 Welten und sechs Sprachen. 720 Fassungen von 120 ausgewählten Fragen wurden im Testschema mit simulierten Freigaben importiert. Jeweils fünf reservierte Fragen und die Sprache wurden geprüft, die Partien danach abgebrochen. Vollständiger Trockenlauf für 112’026 Fassungen in 5’778 Importpaketen. 18’054 Hinweise auf dieselben Optionen und 41’060 auf Textähnlichkeit. Diese Hinweise können sich überschneiden. Kein vollständiger Datenbankimport. ESLint für den angepassten Test bestanden. Die separate [UI-Abnahme](LOBBY.md) enthält Build und Regression. Im Anschluss wurde nur die Inhaltsprüfung geändert.

Die private Testsuite prüft die Gruppierung, fehlende Sprachen, abweichende Lösungen, mehrdeutige Optionen und alle Ausgabedateien. 4/4 bestanden. Im Produktrepository verwendet der [Spieltest](../../tests/world-bank-six.integration.mjs) bei gesetztem REVIEW_BANK_TEST_ROOT die neuen, je Welt unterschiedlichen Paketgrössen. Der Test des ursprünglichen Bestands über ORDERED_BANK_TEST_ROOT verlangt weiterhin genau 24’000 IDs und 144’000 Fassungen.

Nach dem Build im Produktverzeichnis für die private Aufbereitung `node --experimental-strip-types ../mindclash-content/sources/world-review/refill.mjs .` und `node --test ../mindclash-content/sources/world-review/screen.test.mjs` verwenden. Für das Spiel den isolierten lokalen PostgreSQL- und Redis-Teststack konfigurieren, REVIEW_BANK_TEST_ROOT auf den absoluten Pfad zu world-bank-review-2026-12-14 setzen und `corepack pnpm test:world-bank-six` ausführen. Mit ORDERED_BANK_TEST_ROOT auf dem gleichen Pfad lässt sich bei freiem Port 5175 die [Testvorschau](../../tests/world-bank-preview.mjs) für diese Auswahl separat starten.

Die reguläre Anwendung verwendet weiter die bisher veröffentlichten Fragen. Die bereits laufende lokale Vorschau auf Port 5175 nutzt die frühere Stichprobe. Die folgenden Arbeiten bleiben in QA-03 offen. Die fehlenden eigenständigen Inhalte erarbeiten und belegen, die fachliche Prüfung einschliesslich aller Sprachfassungen durchführen und durch eine berechtigte Redaktion über die geschützte Server-API veröffentlichen. Die lokale Admin-Oberfläche bleibt entfernt. Keine persönlichen Konten oder Faktoren geändert. GitHub Actions bleiben ausgesetzt.
