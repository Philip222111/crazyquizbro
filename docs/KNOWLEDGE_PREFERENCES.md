# Wissensauswahl und Gastdaten

PostgreSQL speichert geordnete Listen mit stabilen Kategorie-UUIDs. Pro Konto gibt es bis zu 500 Favoriten, fünf Loadout-Kategorien und sechs Hauptinteressen. Die Datenbank erzwingt eindeutige Einträge und Positionen. Neue Einträge müssen aktiv sein. Deaktivierte und gelöschte Kategorien werden bei der Ausgabe ausgespart. Für Interessen sind nur Hauptkategorien zulässig.

Gäste verwenden ihre lokalen Einstellungen. Angemeldete Spieler können eine Gastauswahl ausdrücklich übernehmen, mit dem Konto zusammenführen, den Serverstand behalten oder die lokale Auswahl verwerfen. Frühere kontoabhängige Browserdaten aus Task 11 werden nur dem jeweiligen Konto zur Übernahme angeboten. Ein erfolgreicher Import bereinigt den Quellstand auf diesem Gerät. Ungültige und überzählige Einträge werden vor dem Speichern begrenzt und in der Rückmeldung gezählt.

Das Loadout bleibt eine persönliche Themenauswahl. Seine Reihenfolge lässt sich im Bereich Gameplay bearbeiten. Favoriten und Loadout werden auf weiteren Geräten beim Laden oder Fokussieren aus PostgreSQL übernommen.
