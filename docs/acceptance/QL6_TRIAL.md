# QL6-T · Öffentlicher Fragenkatalog

[Originalauftrag](../requirements/TASK_QL6_TRIAL.md) · [Privater Importer](https://github.com/Philip222111/mindclash-content/tree/main/sources/quizshow-trial) · [Migration](../../apps/server/prisma/migrations/202612220001_ql6_trial/migration.sql)

## Veröffentlichung

Die Migration erweitert die bestehende Prüfung um einen eigenen, festgelegten Satz von 24 SHA-256-Prüfsummen. Die Prüfung umfasst Sprache, Thema, Stufe, Text, Erklärung, Antworttexte, Reihenfolge, Schlüssel und Lösung. Ein Satz aus 6’000 Fingerabdrücken erfordert einen passenden Archiv- und Auditeintrag. Die Migration selbst aktiviert keine Frage. Der serverseitige Operator prüft die bisherige Fassung und wechselt jeweils eine Welt in einer Transaktion. Bei einem laufenden Spiel wird abgebrochen. Die Lösungspakete, die Archive und die Zugangsdaten bleiben privat.

Die Testfragen bleiben redaktionell PENDING. Der geprüfte Herkunftsnachweis bezieht sich auf den per SHA-256 gebundenen Datenstand im privaten Repository. Die Testkennzeichnung bleibt aktiv. Es werden keine persönlichen Prüfentscheide angelegt. Die bisherige Prüfpflicht für die reguläre Freigabe gilt weiter.

## Sicherung und Rückweg

Der Operator sichert die 161’616 gemeinsamen Testfassungen der beiden bisherigen Pakete. Die Datenbank hält pro Welt eine komprimierte Momentaufnahme mit den vollständigen ursprünglichen Zeilen und Optionen. Der Wechsel verschiebt ungenutzte HOST-03-Testdaten ins Archiv. Referenzierte Einträge und der QL2-T-Bestand bleiben zusätzlich mit dem Status ARCHIVED unter ihren bisherigen IDs vorhanden. Die einsprachigen Ergänzungen bleiben unverändert. Der Rückweg prüft zuerst Archiv und Herkunftsnachweise, stellt die alten IDs her und archiviert die neuen Testfragen. Ein Prüfsummenfehler bricht die Transaktion ab. Ein bereits aktiviertes Paket ist gegen wiederholte Einspielung geschützt.

## Isolierte Prüfung am 22. Dezember 2026

- PostgreSQL 18 mit den Migrationen des Repositorys, isolierte Kopie der Quizdaten ohne Konten. Für zwei Welten erfolgten Aktivierung und Rücknahme in einer separaten Datenbank. Die vollständigen SHA-256-Werte vor und nach der Rücknahme waren gleich. Mathematik enthält auch die bisherigen QL2-T-Ergänzungen.
- Sechs abgelehnte Änderungen an Archiv, Fingerabdrücken, Zuordnungen, Aktivierungsstatus und Audit. Das Schnellprofil meldete 169 erfolgreiche und zwei ausgelassene Tests.
- Alle 144’000 Sprachfassungen wurden mit dem Zeitfilter der Anwendung geprüft. Für die kurzen Runden wurden 98 deutsche und drei französische Fragetexte gekürzt. Optionen, Lösung und Erklärung blieben gleich. Jedes der 72 Kapitel hat in jeder Sprache mindestens fünf für den Sprint geeignete Fragen. Die KI-Einzelbewertungen beziehen sich auf die Ausgangsfassung vor dieser Kürzung.

Die Nachweise zum tatsächlich veröffentlichten Datenstand werden beim privaten [Importprotokoll](https://github.com/Philip222111/mindclash-content/tree/main/sources/quizshow-trial) geführt.
