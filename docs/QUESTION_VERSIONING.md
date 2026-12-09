# Fragenversionierung

Die Frage-ID bleibt stabil. Die Kombination aus Frage-ID und Versionsnummer identifiziert eine Fassung. Beim Erstellen einer neuen Version schreibt der bestehende PostgreSQL-Trigger den vorherigen Text einschliesslich Antwortoptionen, Quellen und redaktionellen Daten nach `QuestionRevision`. Die API prüft die erwartete Version, und die Datenbank sperrt die betroffene Zeile. Der Versionsvergleich stellt abweichende Felder nebeneinander. Eine Wiederherstellung erzeugt eine neue Entwurfsversion.

`publishedVersion` zeigt auf die freigegebene Fassung. Sie bleibt während neuer Entwürfe bestehen. Der autoritative interne Leseweg verwendet die gespeicherte Revision oder die unveränderte aktuelle Veröffentlichung. Archivierung entzieht die Neuauswahl. Historische Match-Snapshots bleiben unverändert.
