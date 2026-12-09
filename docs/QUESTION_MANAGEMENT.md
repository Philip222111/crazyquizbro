# Question Management Center

Die Fragenverwaltung startet unter `/admin/questions`. Fragenübersicht, Review Queue, Archiv, Versionshistorie, Qualitätsansicht, Abdeckung und Dateiaustausch verwenden dieselbe geschützte API. Die Liste liefert 25 Datensätze pro Seite. Volltextsuche nutzt PostgreSQL mit GIN-Index und dem Wörterbuch `simple`. Der Filter für Wissenswelten bezieht deren Nachkommen ein. Kategorien, Sprache, Typ, Schwierigkeit, Status, Tags und Zeitraum grenzen die Auswahl ein.

Die bisherigen 120 Entwicklungsfragen bleiben mit ihrem Entwicklungskennzeichen unverändert. Sie sind in der Redaktion einsehbar. Für neue Inhalte einen regulären Entwurf anlegen. [Frageneditor](QUESTION_EDITOR.md) · [API](QUESTION_DATA_CONTRACTS.md) · [Qualität](QUESTION_QUALITY.md)
