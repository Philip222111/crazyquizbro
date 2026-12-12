# Profil-Privatsphäre

Neue Profile sind privat. Wer das öffentliche Profil aktiviert, stellt Benutzername, Anzeigename, Avatar, Banner und Akzent bereit. Beschreibung, Interessen, Wissenssignatur und Beitrittsdatum besitzen eigene Schalter. Die Signatur setzt öffentliche Interessen voraus, weil ihre Farben und Knoten die Themen erkennbar machen.

Öffentliche API und Vorschau verwenden dieselbe serverseitige Projektion. E-Mail, Login- und Sitzungsdaten sowie Kontoeinstellungen bleiben geschützt. Private, gesperrte, deaktivierte und fehlende Profile haben denselben öffentlichen HTTP-Status. Eine Sichtbarkeit für Freunde setzt ein späteres serverseitiges Freundessystem voraus.

Die öffentliche Datenbankabfrage lädt Themen nur bei einem öffentlichen Profil mit freigegebenen Interessen. Sie berücksichtigt ausschliesslich aktive Hauptkategorien aus der Interessenliste. Favoriten, Loadout, persönliche Sprache, Dashboard-Einstellung, Einstellungsrevision und Änderungszeitpunkte lädt nur der Kontozugriff.

Beim Fokussieren des Fensters prüft der Browser das eigene Profil erneut. Weist der Server die Sitzung zurück, verwirft der Browser das angezeigte Privatprofil sofort. Erkennt der Server ein inzwischen gewechseltes Konto, verwirft der Browser die vorige Identität und lädt die aktuelle Sitzung. Eine Webseite auf einem ruhenden Gerät erfährt einen Widerruf bei ihrer nächsten Serverprüfung. [Browserprüfung](../tests/profiles.browser.mjs)

Auch frühere Profilnamen verwenden diese Regeln. Der private JSON-Export liest einen konsistenten Datenbankstand. Er enthält Kontoprofil, Listen, Trainingsvorlagen, eigene Matchteilnahmen, Einzelantworten, Ergebnisfelder, Trainingsstatistik, Namenshistorie, eigene Sicherheitsereignisse und Sitzungszeitpunkte. Eigene Melde-, Verwaltungs- und Redaktionstätigkeit wird über Metadaten ausgewiesen. Zugangsnachweise, Notiztexte, fremde Beteiligte sowie Frage- und Lösungssnapshots werden nicht ausgewählt.
