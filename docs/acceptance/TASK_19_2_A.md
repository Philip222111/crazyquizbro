# Task 19.2-A · Administrator-2FA, Recovery und sicherer Erstzugang

## Umfang und Vorgänger

Basis `ec5a70b` auf `docs/requirements-01-19`. Der Wiederaufnahmebericht zu 19.2 wies eine Lücke zwischen Passwortanmeldung und administrativen Berechtigungen aus. Der neue Originalauftrag und die Einzelanforderungen stehen im [Quellenarchiv](../requirements/sources/TASK_19_2_A_WORK_ORDER.md) und in der [Matrix](../requirements/REQUIREMENTS_MATRIX.md). Diese Abnahme gilt für den lokalen Entwicklungsbetrieb.

## Implementierung und Auswirkungen

- Die administrative REST-Autorisierung verlangt für alle administrativen Rollen eine serverseitig bestätigte Sitzung. Schreibvorgänge prüfen die Berechtigung in ihrer Transaktion erneut. Auch der administrative Matchabbruch verlangt diesen Nachweis. Die bestehenden WebSockets haben keine eigene administrative Freigabe und behalten ihre Sitzungs- und Teilnehmerprüfung.
- Nach Anmeldung und erneuter Passwortprüfung erzeugt der Server ein manuell übertragbares TOTP-Geheimnis. Die Einrichtung ist zehn Minuten an die anfordernde Sitzung gebunden. Der erste gültige Code aktiviert den Faktor. AES-256-GCM bindet den verschlüsselten Datensatz an die Konto-ID. Für TOTP verwendet der Server die Bibliothek `otpauth`, sechs Ziffern, 30-Sekunden-Schritte und höchstens einen benachbarten Zeitschritt.
- Eine Kontosperre innerhalb der Datenbanktransaktion serialisiert die Prüfung konkurrierender Codes. Der Server speichert den zuletzt akzeptierten Zeitschritt. Redis begrenzt Versuche pro Konto und IP über Instanzen hinweg. Ereignisse enthalten Aktion und Konto. Secrets, Passwort und Codes gehören weder in Audit-Einträge noch in die normale Statusantwort.
- Zehn zufällige Wiederherstellungscodes mit je 128 Bit Entropie werden einmal angezeigt und nur als Hash gespeichert. Ersatzgerät und Neugenerierung erfordern Passwort und einen gültigen bisherigen Nachweis. Andere Sitzungen werden widerrufen. Jede erfolgreiche Bestätigung ersetzt Sitzungs-ID und Cookie, behält das Ablaufdatum bei und bindet den Nachweis für höchstens acht Stunden an die Rolle. Eine Kontoanonymisierung löscht den Faktor.
- Die Weboberfläche unterstützt Einrichtung, Bestätigung, Anmeldung mit TOTP oder Einmalcode, Gerätewechsel, Neugenerierung, Tastaturbedienung und mobile Darstellung. Sie zeigt die Wiederherstellungscodes nur im Arbeitsspeicher an.
- Migration `202612090006_second_factor` ergänzt die Tabelle `SecondFactor` und zwei optionale Sitzungsfelder. Bereits angemeldete Benutzer behalten ihre reguläre Sitzung. Für privilegierte Zugriffe wird eine neue Bestätigung erforderlich. Der Upgradetest übernimmt einen Administrator, sein Profil, eine Sitzung und ein Match aus dem Vorgängerschema.

## Betroffene Dateien

| Bereich | Dateien |
| --- | --- |
| Authentifizierung | `apps/server/src/auth/factor-{crypto,session}.ts`, `factor.controller.ts`, `factor.service.ts`, `auth.guard.ts`, `auth.module.ts`, `sessions.ts` |
| Weitere Berechtigungsprüfungen und Löschung | `apps/server/src/admin/admin-security.ts`, `apps/server/src/game/store.ts`, `apps/server/src/profiles/profiles.service.ts` |
| Datenmodell und Build | `apps/server/prisma/schema.prisma`, neue SQL-Migration, `apps/server/package.json`, `pnpm-lock.yaml`, `package.json` |
| Oberfläche | `apps/web/src/auth/FactorGate.tsx`, `apps/web/src/admin/Admin.tsx`, `apps/web/src/admin/admin.css` |
| Lokaler Betrieb | `scripts/local-env.mjs`, `.env.example`, `scripts/admin-bootstrap.mjs`, `scripts/first-admin.mjs`, [Bootstrap-Handbuch](../ADMIN_BOOTSTRAP.md), [Sicherheitsregeln](../ADMIN_SECURITY.md) |
| Tests | `tests/factor-fixture.mjs`, `factor.integration.mjs`, `factor-upgrade.integration.mjs`, Auth-, Admin-, Datenbank-, Game- und Redaktionsfixtures bzw. deren Integrations- und Browsertests |
| Nachweise | KNOWN_ISSUES.md, Originalauftrag, Quellenindex, zentrale Matrix, Abnahme Task 13, Ausführungsplan und Wiederaufnahmebericht zu 19.2, dieser Bericht |

## Regulärer Erstzugang

Die reguläre lokale Datenbank enthielt ein aktives, bereits E-Mail-bestätigtes Spielerkonto mit Passwort. Es gab weder einen Administrator noch ein früheres Bootstrap-Ereignis. Die alte Entwicklungsinstanz wurde beendet, die Migration eingespielt und die neue API vor dem Bootstrap geprüft. Der bestehende lokale CLI-Pfad hat nach Abgleich von Name, E-Mail und UUID `mindclashadmin` zum Administrator ernannt und die bisherigen Sitzungen widerrufen. Die anschliessende Abfrage ergab `ADMIN`, bestätigte E-Mail, noch kein aktiver Faktor.

Der Inhaber meldet sich persönlich in der [lokalen Administration](http://localhost:5173/admin) an, bestätigt sein Passwort, richtet den Authenticator ein und sichert seine Einmalcodes. Bei Bedarf ein eigenes Passwort über [Passwort vergessen](http://localhost:5173/forgot-password) und [Mailpit](http://localhost:8025) setzen. Die E-Mail-Bestätigung muss nicht wiederholt werden. Für einen Neustart im Entwicklungscheckout mit der zugehörigen lokalen `.env` und bereitstehenden Docker-Diensten `corepack pnpm dev` verwenden. Schlüsselübernahme und Verlust des letzten Faktors behandelt das [Bootstrap-Handbuch](../ADMIN_BOOTSTRAP.md).

## Lokale Prüfergebnisse

| Prüfung | Ergebnis |
| --- | --- |
| Workspace-Build, TypeScript, ESLint | Erfolgreich. Server nach der Ergänzung zur Kontolöschung erneut kompiliert und gelintet. |
| Unit-Tests | 35 bestanden. |
| Auth, Admin, Faktor, Datenbank, Migration, Match und Redaktion | 26 bestanden, darunter die Playwright-Abläufe für Anmeldung, Faktor-Einrichtung, Erneuerung, mobile Recovery und Redaktion. |
| Profil und Kontolöschung | 3 bestanden, einschliesslich Browserablauf. |
| Content-API und Realtime | 5 bestanden, einschliesslich Sitzungsgrenzen über zwei Serverprozesse. |
| Dependency-Audit | `corepack pnpm audit:deps` meldete keine bekannten Schwachstellen. |
| Laufende lokale Dienste | Web, Passwort-Reset-Seite, API-Readiness und Mailpit lieferten HTTP 200. Die Faktor-API wies einen anonymen Aufruf mit HTTP 401 ab. Genau ein Bootstrap-Auditeintrag, null privilegierte Sitzungen des Inhabers. |

Die ersten parallelen Baseline-Prüfungen enthielten Startzeitüberschreitungen. Die betroffenen Suites liefen danach einzeln bzw. mit Testdatei-Parallelität eins erfolgreich. Die bisherige Prüfliste für Datenbanktabellen wurde um die neue Faktortabelle ergänzt. Alle 69 Tests der abschliessenden vier Testläufe bestanden. Die persönlichen Zugangsdaten wurden für keine dieser Prüfungen verwendet.

Zum Nachvollziehen nach lokalem Infrastrukturstart und Build im Produktcheckout:

```powershell
corepack pnpm build
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm audit:deps
node --disable-warning=ExperimentalWarning --experimental-strip-types --test --test-concurrency=1 tests/*.test.mjs
node --env-file=.env --test --test-concurrency=1 tests/factor.integration.mjs tests/factor-upgrade.integration.mjs tests/admin.integration.mjs tests/admin.browser.mjs tests/auth.integration.mjs tests/auth.browser.mjs tests/database.integration.mjs tests/questions.integration.mjs tests/questions.browser.mjs tests/game-engine.integration.mjs
node --env-file=.env --test --test-concurrency=1 tests/profiles.integration.mjs tests/profiles.browser.mjs
node --env-file=.env --test --test-concurrency=1 tests/question-content.integration.mjs tests/realtime.integration.mjs
```

## Anforderungsstatus

**T19.2-19:** Verpflichtende 2FA, kontrollierte Wiederherstellung und lokaler Erstzugang technisch umgesetzt. Die persönliche Einrichtung des Inhabers steht aus.

**T13-009:** Der technische 2FA- und Recovery-Anteil ist lokal umgesetzt. Die übergreifende produktive Freigabe für privilegierte Konten und Datenschutzbetrieb bleibt offen. Produktionsbootstrap, Freigabe der Aufbewahrungsfristen und Produktivabnahme sind eigene Entscheidungen.
