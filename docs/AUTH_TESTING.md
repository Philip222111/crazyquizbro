# Authentifizierung testen

1. `corepack pnpm infra:test:up` startet isoliertes PostgreSQL, Redis und Mailpit.
2. `corepack pnpm build` erzeugt Prisma und die Produktionsartefakte.
3. `corepack pnpm test:auth` führt Backend- und Browserprüfungen für E-Mail-Code, 2FA, Wiederherstellung und Neustart aus. Ergänzend prüfen `corepack pnpm test:factor` und `corepack pnpm test:profiles` Gerätewechsel, Migration und Kontoverwaltung.
4. `corepack pnpm infra:test:down` fährt die Testdienste herunter.

Die Tests erzeugen zufällige Testkonten in einem eigenen PostgreSQL-Schema. Sie verwenden echten SMTP-Empfang, getrennte Browserkontexte und mehrere Backends im selben Redis-Namespace. `TEST_BROWSER=firefox` oder `TEST_BROWSER=webkit` wählen zusätzliche Playwright-Engines. Mit `AUTH_SCREENSHOT_DIR` kann der Browserlauf lokale PNGs erzeugen.

Für die manuelle Prüfung mit dem Entwicklungsstack die Registrierungs- und Wiederherstellungsmails unter `http://127.0.0.1:8025` öffnen. Die Testmailbox liegt unter `http://127.0.0.1:18025`. Die Prüfberichte enthalten die ausgeführten Läufe und den GitHub-Status. [Abnahme der Anmeldung](acceptance/LOGIN_2FA.md)
