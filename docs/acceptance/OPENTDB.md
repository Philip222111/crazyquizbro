# Open Trivia DB · OTDB-01 bis OTDB-04 · ABGESCHLOSSEN

14. Dezember 2026 · [Auftrag](../requirements/TASK_OPENTDB.md) · [Bisheriger Bestand](WORLD_QUESTION_BANK.md)

## Bestand

Lokal sind 5’299 englische OpenTDB-Fragen veröffentlicht. Der Download erreichte den verifizierten Stand der API und stimmte in jeder der 24 Quellkategorien mit dem offiziellen Zähler überein. Es gab keine technisch zurückgewiesenen Datensätze. 789 Wahr/Falsch-Fragen erscheinen als zwei Optionen, 4’510 Fragen haben vier Optionen. Die bisher veröffentlichten 105 deutschen Fragen ergeben zusammen mit dem Import 5’404 spielbare Fragen. OpenTDB liefert englische Originale ohne ausformulierte Erklärungen. Die Auflösung nennt deshalb die von OpenTDB angegebene richtige Antwort mit Quellenhinweis. Die englische Fragensprache ist im Gasttraining, im Online-Modus und in der Quizshow verfügbar. Für das Quizshow-Finale reserviert der Server bei fehlenden Expertenfragen vierteilige Fragen aus der höchsten OpenTDB-Stufe. Die Quizshow verwendet weiterhin vierteilige Fragen für ihre Joker. [API-Dokumentation](https://opentdb.com/api_config.php) · [Offizieller Zähler](https://opentdb.com/api_count_global.php)

| Wissenswelt | Neue Fragen | Wissenswelt | Neue Fragen |
| --- | ---: | --- | ---: |
| Film & Serien | 809 | Gaming | 1’264 |
| Geografie | 383 | Geschichte | 411 |
| Kunst & Kultur | 95 | Kuriositäten | 522 |
| Literatur | 199 | Mathematik | 80 |
| Musik | 495 | Mystery | 71 |
| Natur & Tiere | 99 | Politik | 77 |
| Sport | 176 | Technologie | 319 |
| Wissenschaft | 299 | | |

Die Lösungspakete liegen im privaten Content-Repository unter `opentdb-verified/worlds/` bei Commit `7640ffd`. Jede der 15 betroffenen Wissenswelten hat eine eigene Datei. Das Manifest ordnet alle 24 Quellkategorien ihren Unterthemen zu. Jede Datei hat eine SHA-256-Prüfsumme. Quellenangabe und Lizenz sind im Paket und bei englischer Fragensprache in der Konfiguration sichtbar. [Lizenz CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

## Import und Prüfung

[Download](../../scripts/content-importers/opentdb/fetch.mjs) und [Builder](../../scripts/content-importers/opentdb/build.mjs) schreiben einen vollständigen Snapshot. Die [lokale Übernahme](../../scripts/content-importers/opentdb/install.mjs) prüft die Spielstruktur und speichert Fragen, Optionen, Quelle, Prüfspur und Veröffentlichung in derselben Transaktion. Die [Migration](../../apps/server/prisma/migrations/202612140004_opentdb_publication/migration.sql) begrenzt die Freigabe aus der externen Quelle auf die lokale Entwicklungsdatenbank und isolierte Testschemas. Ein wiederholter Echtimport erkannte alle 5’299 Fragen und fügte keine zweite Kopie hinzu. Vor der Migration wurde eine lokale Datenbanksicherung erstellt. Die Daten ändern weder bestehende Kategorien noch ihre IDs und enthalten keine persönlichen Konten. Keine Antworten werden mit einer aktiven Frage freigegeben.

Web-Build, Server-Build, ESLint und alle 63 Unit-Tests bestanden. Die Integration prüfte Import, Sprache, literale HTML-Antworten, Veröffentlichungsschutz, echte Trainingsauswahl und das vollständige 15-Stufen-Quizshow-Deck ohne doppelte Fragen. Bestehende Content-API, Quizshow-Integration und Chromium-Core-Abläufe bestanden. Im regulären lokalen Chromium prüfte ein Gast bei 390 Pixeln Breite und reduzierter Bewegung die Liste mit 383 Geografiefragen, startete auf Deutsch mit englischen Fragen und erhielt nach der Abgabe die Auflösung. Bei 320 Pixeln funktionierte der Weg vom lokalisierten Unterthema bis zur Gastauswahl in allen sechs Oberflächensprachen mit der Tastatur ohne horizontales Scrollen. Für die fachlichen Antworten übernimmt der Import die Verifikation von OpenTDB. GitHub Actions blieben ausgesetzt.

## Lokal reproduzieren

Bei laufender lokaler Datenbank das private Content-Repository daneben auschecken. `node --experimental-strip-types scripts/database.mjs migrate` anwenden. Danach mit `node --experimental-strip-types --env-file=.env scripts/content-importers/opentdb/install.mjs check ../mindclash-content/opentdb-verified` prüfen. Für den tatsächlichen lokalen Import `apply` als Aktion einsetzen. Ein neuer Download benötigt wegen der offiziellen Ratenbegrenzung mehrere Minuten. Für einen späteren Snapshot ein neues Downloadverzeichnis verwenden. Seit der letzten Übernahme vorhandene Spiele referenzieren weiterhin ihre gespeicherten Revisionen.

Die [Spielauswahl](http://localhost:5173/play) zeigt Englisch als Fragensprache. Ein OpenTDB-Unterthema kann auch direkt aus den [Wissenswelten](http://localhost:5173/universe) gestartet werden.
