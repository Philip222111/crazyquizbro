# Dateiaustausch

Die Importvorschau prüft UTF-8, das Austauschschema, Kategorien und Probleme pro Datensatz. Dateien sind auf 28 kB und 20 Zeilen begrenzt. Nach ausdrücklicher Bestätigung speichert der Server gültige Fragen transaktional als Entwurf. Eine Batch-UUID und der Inhalts-Hash sichern Wiederholungen ab. Rollen, Status und Veröffentlichungszeiger stammen aus dem Server.

JSON Version 1 enthält alle Typfelder. CSV verwendet die feste Multiple-Choice-Vorlage mit 2–6 Optionen, korrekter Optionsnummer und erster Quelle. CSV-Exporte maskieren Tabellenformeln. Die API liefert höchstens 100 explizit ausgewählte oder gefilterte Fragen an Berechtigte und protokolliert den Export. Vorlagen enthalten absichtliche Beispiel-ID und Testquellen. Kategorie und Quellen vor tatsächlicher Redaktion ersetzen. [JSON-Beispiele](examples/questions-v1.json) · [CSV-Vorlage](examples/questions-multiple-choice.csv)
