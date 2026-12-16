# Spielerprofile

## Anforderungsstand nach Wiederaufnahme

| Anforderungen | Stand und Nachweis |
| --- | --- |
| Eigenes Profil, öffentliches Profil, Editor, Anzeigename, Beschreibung, Vorschau | VOLLSTÄNDIG IMPLEMENTIERT UND GETESTET. Browserablauf und API prüfen Speichern und Sichtbarkeit über getrennte Sitzungen. |
| 24 Standardavatare, 24 Banner, Katalogeditor, neun Akzente, PlayerIdentityCard | VOLLSTÄNDIG IMPLEMENTIERT UND GETESTET. Stabile IDs, Auswahl, Vorschau und Wiederladen sind im übernommenen Stand vorhanden. |
| Wissenspass, Signatur, Vollständigkeit | VOLLSTÄNDIG IMPLEMENTIERT UND GETESTET. Die Werte beruhen auf gespeicherten Interessen und sechs nachvollziehbaren Profilangaben. |
| Datenschutz, Kontoeinstellungen, Geräteeinstellungen | VOLLSTÄNDIG IMPLEMENTIERT UND GETESTET im angebotenen Umfang. Private Projektion als Standard, Persistenz am Konto bzw. im Browser. |
| Favoriten, sortiertes Loadout, explizite Gastdatenübernahme | VOLLSTÄNDIG IMPLEMENTIERT UND GETESTET. Revisionsprüfung, Auswahlgrenzen, zwei Browser und zwei Server. |
| Export und Anonymisierung | VOLLSTÄNDIG IMPLEMENTIERT UND GETESTET für die Anwendungsdaten. Passwort, Bestätigung und Sitzungswiderruf sind erforderlich. Backup-Fristen bleiben Teil der betrieblichen Freigabe. |
| Dashboard, Shell, Wissensuniversum, responsive Ansichten | VOLLSTÄNDIG IMPLEMENTIERT UND GETESTET für automatisierte Viewports. Dashboard und Shell verwenden die eigene Identität. Das Universum verwendet die Kontoauswahl. |
| Migration, API-Autorisierung, automatisierte Tests, CI und Dokumentation | VOLLSTÄNDIG IMPLEMENTIERT UND GETESTET im ursprünglichen Acceptance-Lauf. Änderungen und Folgeprüfungen sind im Prüfbericht einzeln aufgeführt. |
| Barrierefreiheit, physische Geräte und mobiles Leistungsverhalten | IMPLEMENTIERT – ABNAHME OFFEN. Axe und Browserautomation decken Teilaspekte ab. Screenreader, reale Geräte, Safari, mobiles LCP-Ziel und Feldmessungen stehen aus. |
| Individueller Medienupload | BEGRÜNDET VERSCHOBEN. Katalogmotive funktionieren ohne Upload. Speicher, Bereinigung, Moderation und rechtliche Freigaben sind Voraussetzungen. |
| Nativer Prisma-Lauf im aktuellen Codex-Executor | EXTERN BLOCKIERT. Der vollständige Workflow verwendet die unabhängige GitHub-Prüfumgebung. |

[Testergebnisse und Lauf-Links](../TEST_REPORT.md)

Task 12 erweitert `PlayerProfile` und `UserSettings` aus der Authentifizierung. Bestehende Konten behalten ihre Identität und Sitzung. Die Migration legt fehlende Profil- und Einstellungszeilen an. `/profile` zeigt das eigene Konto. `/profile/:username` zeigt die öffentlich freigegebene Spielidentität.

Der Profilkopf zeigt Banner, Avatar, Anzeigenamen und Benutzername. Beschreibung und Beitrittsdatum stehen im eigenen Profil zur Verfügung und unterliegen auf öffentlichen Seiten ihrer jeweiligen Freigabe. Anzeigenamen haben 2 bis 40 Zeichen, Klartextbeschreibungen maximal 300 Zeichen und sechs Zeilen. Reservierte Rollentitel und unsichtbare Steuerzeichen sind gesperrt. Der Loginname lässt sich im Kontobereich nach Passwortbestätigung ändern. Ein Datenbanktrigger reserviert bei Registrierung und Umbenennung den normalisierten Namen dauerhaft. Jede frühere Profiladresse verwendet die aktuelle öffentliche Projektion derselben Konto-ID. Die Anmeldung akzeptiert den aktuellen Namen und die bestätigte E-Mail. Ein individuell gewählter Anzeigename bleibt erhalten. Entsprach er dem bisherigen Login, wird er mitgeführt. Matches, Moderation und Audit referenzieren stabile IDs.

Die Profil-Vollständigkeit misst sechs vorhandene Angaben mit gleichem Gewicht. Sie zählt E-Mail-Bestätigung, einen gegenüber dem Benutzernamen abweichenden Anzeigenamen, individuell gewählten Avatar und Banner, eine Kurzbeschreibung und mindestens ein aktives Hauptinteresse. Standardmotive ergeben erst nach ausdrücklicher Auswahl einen Punkt. Es gibt dafür weder XP noch andere Belohnungen.

[Gestaltung](PROFILE_CUSTOMIZATION.md) · [API](PROFILE_API.md)
