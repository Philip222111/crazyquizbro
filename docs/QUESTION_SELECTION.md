# Auswahl publizierter Fragen

PostgreSQL filtert nach veröffentlichter Revision, aktiver Kategoriehierarchie, Unterkategorie, Schwierigkeit und dem für den Modus zugelassenen Typ. Haupt- und Unterkategoriefilter werden gemeinsam angewendet. Eine Hauptkategorie erlaubt passende Unterkategorien ihres Teilbaums. Fragen direkt unter einer Hauptkategorie bleiben für die Redaktion verfügbar.

Die Engine verwendet dieselbe Auflösung des Veröffentlichungspointers wie der Fragenservice. Die veröffentlichte Revision muss eine geprüfte Quelle, eine Erklärung und genau eine richtige Single-Choice-Option enthalten. Kategorie und übergeordnete Kategorien müssen aktiv sein. Ablaufdatum und Wiedervorlage werden am UTC-Tag geprüft. Entwicklungsfragen, Entwürfe ohne veröffentlichte Revision und archivierte Fragen scheiden aus. Ein kleiner Pool liefert `GAME_POOL_INSUFFICIENT`.

Die Datenbank sortiert Kandidaten nach einem Hash aus kryptografisch erzeugtem Server-Salt und Fragen-ID. Sie liefert nur die benötigten Zeilen. Die Technik benötigt einen Scan und eine Sortierung der gefilterten Kandidaten. Für die lokale Abnahme wurden kleine Testpools verwendet. Antwortoptionen werden serverseitig per Fisher-Yates gemischt; alle Teilnehmer sehen dieselben gespeicherten Options-IDs in derselben Reihenfolge.

Die Matchfrage bindet Fragen-ID, Revisionsnummer, Typ und Optionsreihenfolge. Der bestehende Snapshot-Trigger übernimmt die erforderliche Projektion dieser Revision. Normale redaktionelle Änderungen verändern den Matchinhalt nicht. Entzug einer Veröffentlichung, Archivierung, deaktivierte Kategorie oder abgelaufene Gültigkeit unterdrücken die betroffene Frage. Der nächste fällige Übergang markiert das Match als `FAILED`. [Persistenz](GAME_ENGINE_PERSISTENCE.md)
