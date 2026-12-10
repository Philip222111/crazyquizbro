# Task 11 · Registrierung und sichere Authentifizierung

## Einzelentscheidung vom 10. Dezember 2026

**Lokale Funktionsabnahme PASS.** 3/3 Auth-Integrationsfälle und 2/2 Sprach-/Mailpit-Fälle bestanden nach der SMTP-Korrektur. Der wiederholte Auth-Browserfall sowie die zusammenhängende Spielerreise mit Registrierung, Bestätigung und Abmeldung bestanden. Externes SMTP und Produktions-HTTPS gehören zum Betrieb. [Prüfbezug](../../tests/auth.integration.mjs)

Die Tabelle gilt für die dokumentierten Einzelabnahmekriterien. Jede Kennung führt direkt zu Implementierung, Prüfsuite und historischem Beleg. Die übergreifenden Anforderungen aus 19.2-F sind im [Gesamtbericht](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) zugeordnet.

| Kennung | Kriterium | Status 19.2-F | Nachweis oder offener Schritt |
| --- | --- | --- | --- |
| [T11-001](../requirements/REQUIREMENTS_MATRIX.md#matrix-t11-001) | Neue Konten registrieren und E-Mail-Adresse bestätigen. | PASS | Die drei Auth-Integrationsfälle nach SMTP-Korrektur bestanden, einschliesslich Bestätigung via Mailpit, Login, Sitzungswiderruf über zwei Instanzen, Passwortwechsel, Cookie-Regeln und Rollenprüfung. |
| [T11-002](../requirements/REQUIREMENTS_MATRIX.md#matrix-t11-002) | Passwörter sicher hashen und Eingaben kontrollieren. | PASS | Die drei Auth-Integrationsfälle nach SMTP-Korrektur bestanden, einschliesslich Bestätigung via Mailpit, Login, Sitzungswiderruf über zwei Instanzen, Passwortwechsel, Cookie-Regeln und Rollenprüfung. |
| [T11-003](../requirements/REQUIREMENTS_MATRIX.md#matrix-t11-003) | Anmelden, abmelden, Sitzungen anzeigen und widerrufen. | PASS | Die drei Auth-Integrationsfälle nach SMTP-Korrektur bestanden, einschliesslich Bestätigung via Mailpit, Login, Sitzungswiderruf über zwei Instanzen, Passwortwechsel, Cookie-Regeln und Rollenprüfung. |
| [T11-004](../requirements/REQUIREMENTS_MATRIX.md#matrix-t11-004) | Passwort ändern und Wiederherstellung per E-Mail anbieten. | PASS | Die drei Auth-Integrationsfälle nach SMTP-Korrektur bestanden, einschliesslich Bestätigung via Mailpit, Login, Sitzungswiderruf über zwei Instanzen, Passwortwechsel, Cookie-Regeln und Rollenprüfung. |
| [T11-005](../requirements/REQUIREMENTS_MATRIX.md#matrix-t11-005) | Cookies, Origin/CSRF, Drosselung und Rollen an vertrauenswürdige Serverdaten binden. | PASS | Die drei Auth-Integrationsfälle nach SMTP-Korrektur bestanden, einschliesslich Bestätigung via Mailpit, Login, Sitzungswiderruf über zwei Instanzen, Passwortwechsel, Cookie-Regeln und Rollenprüfung. |
| [T11-006](../requirements/REQUIREMENTS_MATRIX.md#matrix-t11-006) | Authentifizierte Echtzeitverbindungen an widerrufbare Sitzungen binden. | PASS | Die drei Auth-Integrationsfälle nach SMTP-Korrektur bestanden, einschliesslich Bestätigung via Mailpit, Login, Sitzungswiderruf über zwei Instanzen, Passwortwechsel, Cookie-Regeln und Rollenprüfung. |
| [T11-007](../requirements/REQUIREMENTS_MATRIX.md#matrix-t11-007) | Produktions-HTTPS und externe E-Mail-Zustellung abnehmen. | BLOCKED_EXTERNAL | Für diese Cloud-Instanz sind Produktions-HTTPS und externer Mailversand weder eingerichtet noch beauftragt. |

## Historischer Abnahmestand vor 19.2-F

**Abnahme 19.2: offen.** Registrierung, Mailpit, Kontostatus, Sitzungswiderruf, Passwortwechsel und lokale Cookie-Policy in der Auth-Integration geprüft. In der regulären DB wurde das benannte Erstkonto registriert. Seine lokale Übernahme, unabhängige Produktionstests mit HTTPS und SMTP sind gesondert offen.

Verbindliche IDs, Einzelkriterien und Herkunft: [Task-Spezifikation](../requirements/TASK_11.md). Implementierungsdateien und zugeordnete Funktions- und Sicherheitsprüfungen: [Matrix ab Task 11](../requirements/REQUIREMENTS_MATRIX.md#task-11). Der [Vorgängerbericht](../PROJECT_REVIEW_TASK_19.md) führte den Task als «IMPLEMENTIERT – ABNAHME OFFEN». Diese frühere Entscheidung bezieht sich auf den damaligen Umfang.

Für die abschliessende Freigabe gelten zusätzlich die [Anforderungen aus 19.2](../requirements/sources/TASK_19_2_WORK_ORDER.md) sowie die [lokalen Prüf- und GitHub-Nachweise](TASK_19_2_RESUME.md).
