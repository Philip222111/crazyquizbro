# Offene Integration

Die Integrationsbasis und der aktuell verbleibende Arbeitsumfang sind im [Stabilisierungsbericht nach Task 19.1](PROJECT_STABILIZATION_TASK_19_1.md) festgehalten. Frühere Abschnitte bezeichnen den damaligen Stand.

## Task 14

Die spätere Quiz-Engine konsumiert eine geeignete veröffentlichte Fassung und stellt die Auswertung bereit. Medien, KI-Erzeugung, manuelle Barrierefreiheit und Produktionsbetrieb stehen für die jeweiligen Arbeitspakete aus.

## Task 13

Vor öffentlichem Betrieb sind 2FA für privilegierte Konten, Aufbewahrung und Löschung von Moderationsdaten, der autorisierte Erstzugang, manuelle Barrierefreiheit und Hosting zu prüfen. Die Fragenübersicht ist die Übergabe an Task 14.

## Freigaben nach der Cloud-Wiederaufnahme

Vor Produktivsetzung externe SMTP-Zustellbarkeit, HTTPS und Cookies im Zielhosting, rechtliche Texte, Datenaufbewahrung und Backup-Löschung prüfen. Manuelle Screenreader-, iOS-/Android- und Safari/macOS-Abnahmen sowie repräsentative INP-Messungen stehen aus. Diese Abnahmen erfordern später geeignete Testgeräte bzw. Hostingzugang. Für die Cloud-Entwicklung besteht keine Voraussetzung auf dem aktuellen Computer des Auftraggebers. Die zentralen Task-05-Tests sind vorhanden, der Abgleich mit der vollständigen ursprünglichen Spezifikation bleibt offen.

Die technische Nachprüfung von PostgreSQL, Prisma, Redis, REST und WebSockets ist im [Abnahmebericht](ACCEPTANCE_07_1.md) belegt. Für spätere Fachseiten fehlen planmässig ihre jeweiligen Datenverträge und Backend-Aktionen. Gastmenü und Kontorouten verwenden die Authentifizierung aus Task 11. Vor der Bereitstellung Deep Links mit dem SPA-Fallback des Zielhostings prüfen. Rang, Score und Matchstatus benötigen die späteren autoritativen Spieldaten.

Task 09 übernimmt die Route `/universe`, die öffentliche Kategoriehierarchie und die bestehenden Themes. Persönliche Dashboard-Widgets erhalten in den jeweiligen Fachtasks Konten, Matches, Fortschritt, Empfehlungen, Freunde und Events. [Datenverträge](DASHBOARD_DATA_CONTRACTS.md)

Task 09 liefert den aktiven Kategoriebaum und lokale Auswahlzustände. Task 12 synchronisiert Favoriten und Loadouts pro Konto. Knowledge Draft, Fortschrittswerte und Kategorieaggregate folgen in ihren Arbeitspaketen. [Themenauswahl](KNOWLEDGE_SELECTION.md)

Anzeige- und Audioeinstellungen gelten pro Browser. Kontobezogene Profil-, Sichtbarkeits- und Wissenseinstellungen werden separat synchronisiert. Die typisierten Spielrückmeldungen warten auf autoritative Fachereignisse. Musik und Atmosphären setzen freigegebene, lizenzierte Quellen voraus. [Audiosystem](AUDIO_SYSTEM.md)

Task 12 verschiebt optionale Uploads, Namens- und E-Mail-Änderungen. Moderation, vollständige Internationalisierung und Kosmetikinventar folgen in den vorgesehenen Fachpaketen. [Profile](PLAYER_PROFILES.md)
