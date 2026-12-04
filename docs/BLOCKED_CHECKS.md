# Prüfblockaden

Task 12 verwendet Kataloggrafiken ohne Upload-Endpunkt. Tests zur Bilddekodierung und Mediendateiverwaltung werden mit einem späteren Upload-Anbieter ausgeführt. Hosting, externe Mailzustellung, rechtliche Prüfungen und manuelle Screenreader-Prüfung bleiben gesondert. [Medien](PROFILE_MEDIA_STORAGE.md)

Task 11 verwendet Mailpit für die lokale SMTP-Abnahme. Externe Zustellbarkeit, HTTPS-Cookie-Verhalten im Zielhosting, rechtliche Freigaben und manuelle Screenreader-Prüfung benötigen die jeweilige Bereitstellungs- oder Prüfumgebung. [E-Mail-Service](EMAIL_SERVICE.md)

Die lokal nachholbaren Prisma-, PostgreSQL-, Redis-, Mehrinstanz-, Last- und Browserprüfungen wurden am 3. Dezember 2026 ausgeführt. Befunde und Messwerte stehen im [Abnahmebericht](ACCEPTANCE_07_1.md). Manuelle Screenreader-Prüfung des Gesamtprodukts und späteres Produktionshosting bleiben ausserhalb der lokalen Prüfumgebung.

Task 08 wiederholte die Prisma-Prüfung lokal. Beide offiziellen Windows-Engine-Dateien waren erreichbar. Die automatisierte Dashboard-Abnahme läuft mit den isolierten PostgreSQL- und Redis-Containern. [Prüfbericht](../TEST_REPORT.md)

Task 09 nutzt den lokal geprüften Prisma-/PostgreSQL-Stack. Für die Prüfung sind keine zusätzlichen externen Dienste erforderlich. [Prüfbericht](../TEST_REPORT.md)

Für Task 10 bleiben physische Mobilgeräte, Safari auf macOS, echte Bildschirmtastaturen, eine manuelle Screenreader-Abnahme und INP-Felddaten offen. Windows-WebKit stellt in der getesteten Umgebung keinen `AudioContext` bereit. Dort ist die Fehlermeldung prüfbar. Die anderen Browser decken die native Audioausgabe ab. [Browser-Kompatibilität](BROWSER_COMPATIBILITY.md) · [Performance](PERFORMANCE_REPORT.md)
