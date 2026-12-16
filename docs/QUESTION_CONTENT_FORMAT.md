# Fragenschema für Content-Pakete

Der Paketordner enthält `manifest.json` und je eine UTF-8-Datei `de/<welt-slug>.json` pro Wissenswelt. Der Paketkopf enthält `schemaVersion: 1`, eine Paketversion im Format `1.0.0`, `world`, `language: de-ch`, `origin: CODEX` und `questions`.

Jeder Eintrag enthält `identity` und `draft`. `identity` enthält `key` im Format `de.<welt-slug>.<thematisch-eindeutige-kennung>`, die ganzzahlige `revision` ab 1, die Wissenswelt als `world` und die Unterkategorie als `category`. Beide Slugs gehören zum bestehenden Seed-Katalog. Die UUID der Kategorie löst der Import pro Instanz auf.

`draft` übernimmt den typisierten Entwurf aus Task 14. Im Paket entfällt `categoryId`. Der Entwurf enthält Sprache, Schwierigkeit, Fragetext, Erklärung, Zeitlimit, Tags, Hinweise, Notizen, Quellen, optionale Aktualität, leeren Übersetzungsbezug und die typspezifische `solution`. Der Import prüft dieselben Antwortverträge wie die Redaktion. Single Choice verwendet vier Optionen. Fachliche Belege sind Quellen oder der dokumentierte Lösungsnachweis bei formalen Aufgaben.

Das Manifest enthält je Paket Dateipfad, Herkunft, Prüfstatus, Versionen, Sprache, Fragezahl, Kategorien, Schwierigkeiten, Formate und SHA-256 der Datei. `content:manifest` leitet diese Werte aus den Dateien ab. Prüfsummen beziehen sich auf die exakten UTF-8-Bytes und verwenden in Git LF-Zeilenenden.

Bei gleicher Frage bleibt die Kennung stabil. Für eine beabsichtigte Korrektur erhöht die Redaktion die Content-Revision um eins und erstellt das Manifest neu. Die Content-Revision und die Datenbank-Textversion haben unterschiedliche Lebenszyklen. Der Server vermerkt die beim Import resultierende Arbeitsversion zur Konfliktprüfung.
