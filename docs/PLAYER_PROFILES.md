# Spielerprofile

Task 12 erweitert `PlayerProfile` und `UserSettings` aus der Authentifizierung. Bestehende Konten behalten ihre Identität und Sitzung. Die Migration legt fehlende Profil- und Einstellungszeilen an. `/profile` zeigt das eigene Konto. `/profile/:username` zeigt die öffentlich freigegebene Spielidentität.

Der Profilkopf zeigt Banner, Avatar, Anzeigenamen und Benutzername. Beschreibung und Beitrittsdatum stehen im eigenen Profil zur Verfügung und unterliegen auf öffentlichen Seiten ihrer jeweiligen Freigabe. Anzeigenamen haben 2 bis 40 Zeichen, Klartextbeschreibungen maximal 300 Zeichen und sechs Zeilen. Reservierte Rollentitel und unsichtbare Steuerzeichen sind gesperrt. Der eindeutige Loginname bleibt stabil. Ein späterer Namenswechsel benötigt eine verbindliche Behandlung historischer Profil-URLs und Schutz vor Wiederbelegung.

Die Profil-Vollständigkeit misst sechs vorhandene Angaben mit gleichem Gewicht. Sie zählt E-Mail-Bestätigung, einen gegenüber dem Benutzernamen abweichenden Anzeigenamen, individuell gewählten Avatar und Banner, eine Kurzbeschreibung und mindestens ein aktives Hauptinteresse. Standardmotive ergeben erst nach ausdrücklicher Auswahl einen Punkt. Es gibt dafür weder XP noch andere Belohnungen.

[Gestaltung](PROFILE_CUSTOMIZATION.md) · [API](PROFILE_API.md)
