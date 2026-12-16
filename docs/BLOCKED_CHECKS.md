# Prüfblockaden

Die folgenden Abschnitte behalten die historischen Grenzen des jeweiligen Cloud-Executors. Die lokale Task-19.1-Abnahme nutzte native Prisma-Engines und PostgreSQL mit 14 Migrationen. Offen bleiben die getrennten externen Betriebs- und Geräteabnahmen. [Task 19.1](PROJECT_STABILIZATION_TASK_19_1.md)

## Final Green, 10. Dezember 2026

Die offizielle Download-Domain für die nativen Prisma-Engines lieferte weiterhin HTTP 403. Der Quellbuild vom exakt im Produkt-Lockfile referenzierten Upstream-Commit ermöglichte im Cloud-Checkout die reguläre Clientgenerierung sowie den Shared-, Backend- und Frontend-Build. Beide Engines meldeten den erwarteten Commit. [Quellbuild und Prüfbefehle](CLOUD_DEVELOPMENT.md#nativer-quellbuild-für-linux-x86-64-mit-openssl-3)

## Task 14

Der unveränderte Cloud-Executor verwendet schemaabgeleitete Prisma-Typen. Der native Migrations-, Datenbank- und Redaktionsbrowserlauf wird in GitHub Actions ausgeführt. [Prüfungen](https://github.com/Philip222111/crazyquizbro/pull/7/checks)

## Task 13

Der Cloud-Checkout nutzt vorhandene schemaabgeleitete Typen. Die native Prisma-Abnahme und Browserverifikation mit PostgreSQL werden im Acceptance-Workflow ausgeführt. [PR-Checks](https://github.com/Philip222111/crazyquizbro/pull/6/checks)

## Codex-Executor am 5. Dezember 2026

Die an das Lockfile gebundene Prisma-Version 6.19.3 benötigt unter Linux das Ziel debian-openssl-3.0.x. Die Prüfsumme für schema-engine.gz auf binaries.prisma.sh lieferte HTTP 403. Die geprüften Caches enthielten keine passende native Engine. Reguläre Prisma-Generierung, Migration über Prisma und datenbankgestützte API-, Coverage-, Browser- und System-E2E-Läufe werden auf GitHub Actions ausgeführt. Die Cloud-Dienste selbst wurden erfolgreich gestartet. Der Playwright-Download für Firefox wurde vom Executor mit HTTP 403 abgewiesen; Firefox und WebKit werden in CI installiert.

Task 12 verwendet Kataloggrafiken ohne Upload-Endpunkt. Tests zur Bilddekodierung und Mediendateiverwaltung werden mit einem späteren Upload-Anbieter ausgeführt. Hosting, externe Mailzustellung, rechtliche Prüfungen und manuelle Screenreader-Prüfung bleiben gesondert. [Medien](PROFILE_MEDIA_STORAGE.md)

Task 11 verwendet Mailpit für die lokale SMTP-Abnahme. Externe Zustellbarkeit, HTTPS-Cookie-Verhalten im Zielhosting, rechtliche Freigaben und manuelle Screenreader-Prüfung benötigen die jeweilige Bereitstellungs- oder Prüfumgebung. [E-Mail-Service](EMAIL_SERVICE.md)

Die lokal nachholbaren Prisma-, PostgreSQL-, Redis-, Mehrinstanz-, Last- und Browserprüfungen wurden am 3. Dezember 2026 ausgeführt. Befunde und Messwerte stehen im [Abnahmebericht](ACCEPTANCE_07_1.md). Manuelle Screenreader-Prüfung des Gesamtprodukts und späteres Produktionshosting bleiben ausserhalb der lokalen Prüfumgebung.

Task 08 wiederholte die Prisma-Prüfung lokal. Beide offiziellen Windows-Engine-Dateien waren erreichbar. Die automatisierte Dashboard-Abnahme läuft mit den isolierten PostgreSQL- und Redis-Containern. [Prüfbericht](../TEST_REPORT.md)

Task 09 nutzt den lokal geprüften Prisma-/PostgreSQL-Stack. Für die Prüfung sind keine zusätzlichen externen Dienste erforderlich. [Prüfbericht](../TEST_REPORT.md)

Für Task 10 bleiben physische Mobilgeräte, Safari auf macOS, echte Bildschirmtastaturen, eine manuelle Screenreader-Abnahme und INP-Felddaten offen. Windows-WebKit stellt in der getesteten Umgebung keinen `AudioContext` bereit. Dort ist die Fehlermeldung prüfbar. Die anderen Browser decken die native Audioausgabe ab. [Browser-Kompatibilität](BROWSER_COMPATIBILITY.md) · [Performance](PERFORMANCE_REPORT.md)
