# Task 19.2-B · Spielerprofile, Kontoänderungen und Datenschutz

## Umfang und Vorgänger

Ausgangspunkt war der saubere, mit GitHub abgeglichene Commit `80e8ce3` auf `docs/requirements-01-19`. Vor Änderungen bestanden 35 Unit-Tests und die sechs bestehenden Faktor-, Upgrade- und Profilprüfungen. Die technische Abnahme von 19.2-A wurde mit isolierten Konten nachvollzogen. Der Inhaberzugang wurde für keine Prüfung verwendet. [Originalauftrag](../requirements/sources/TASK_19_2_B_WORK_ORDER.md)

## Funktionen und Auswirkungen

- **Benutzername.** Der Kontodialog zeigt den aktuellen Namen und verlangt das aktuelle Passwort. Registrierung und Änderungen verwenden gemeinsame Normalisierung und Validierung. PostgreSQL reserviert den normalisierten Namen beim Einfügen und Ändern atomar. Alte Namen bleiben für die bisherige Profiladresse gesperrt. Login, Matchdarstellung und Verwaltung lesen die aktuelle Identität über die stabile Konto-ID. Ein selbst gewählter Anzeigename bleibt bestehen. Der Server protokolliert die Änderung und sendet eine Sicherheitsmail.
- **E-Mail.** Neue Adressen werden normalisiert, auf Belegung geprüft und für einen offenen Vorgang eindeutig reserviert. Der verifizierte Altwert bleibt bis zur Bestätigung gültig. Der Inhaber kann die Anfrage mit seinem Passwort abbrechen oder den 30 Minuten gültigen Einmallink ersetzen. Bestätigung prüft Sperre, Sitzung und privilegierten Faktor erneut. Die Adressänderung und der Widerruf aller Sitzungen, Reset- und Verifikationstokens erfolgen gemeinsam. Die bisherigen und neuen Postfächer erhalten eine Nachricht. [API](../PROFILE_API.md) · [Bedienung](../PLAYER_SETTINGS.md)
- **Profile und Einstellungen.** Vorschau, historische und aktuelle öffentliche URL teilen die Projektion. Profil, Sprache, Interessen, Favoriten, Loadout und Trainingsvorlagen verwenden die vorhandene Kontorevision. Die Weboberfläche bindet Änderungen an das erwartete Konto. 24 Standardavatare und Banner, neun Akzente, sechs Interessen und fünf Loadout-Plätze bleiben verfügbar. Individuelle Uploads sind **OPTIONAL_DEFERRED**. Dem Projekt fehlen eine autorisierte Speicher- und Löschschnittstelle, sichere Dekodierung/Neukodierung und ein eingerichteter Moderationsprozess. [Medien](../PROFILE_MEDIA_STORAGE.md)
- **Export.** Die bestehende JSON-Hülle und kompakte Trainingsliste bleiben erhalten. Hinzu kommen eigene Ergebnis- und Rundenauswertungen, Trainingsstatistiken, Kontoaktivität und Namenshistorie. JSON-Felder für Matchkonfiguration, Einzelantwort und Score werden anhand ihrer öffentlichen Datentypen projiziert. Der Export enthält weder Fragekataloge noch Zugangsdaten, fremde Spielerlisten oder interne Moderationsnotizen. [Datenschutz](../PRIVACY_SETTINGS.md)
- **Löschung.** Passwort, expliziter Bestätigungstext und Sitzung sind erforderlich. Privilegierte Rollen benötigen den rollengebundenen Faktor. Administratoren unterliegen weiter der bestehenden Sperre für Selbstlöschung. Die Transaktion entfernt Einstellungen, Vorlagen, ausstehende Änderungen, Sitzungen und Faktor inklusive Recovery-Daten. Nach der Löschung bleibt für jeden Namen ein Sperrhash ohne Klartext und Konto-ID. Eigene Meldungsdetails werden geleert. Matchresultate und notwendige Audit- und Redaktionsreferenzen bleiben über die anonymisierte UUID erhalten. [Löschstrategie](../ACCOUNT_DELETION.md)
- **Migration.** `202612090007_account_changes` übernimmt bestehende Namen und ergänzt die beiden Tabellen `UsernameClaim` und `PendingEmailChange`. Die Upgradeprüfung übernimmt vorhandenen Administrator, Sitzung, Spiel, Faktor und Recovery-Daten aus 19.2-A. Frische Testschemas durchliefen alle 17 Migrationen. Die lokale Entwicklungsdatenbank wurde per `migrate deploy` aktualisiert. Prisma bestätigte den aktuellen Stand.

## Prüfungen und Fehlerbehebungen

| Prüfung | Beobachteter Nachweis |
| --- | --- |
| Build, Typprüfung, ESLint, Audit | Workspace gebaut, TypeScript-Prüfung und ESLint erfolgreich. Der Audit meldete keine bekannten Schwachstellen. |
| Unit | 37/37 im seriellen Wiederholungslauf, einschliesslich Normalisierung, Rollennamen, Steuerzeichen, Katalog und Auswahllimits. |
| Konto, Datenbank, Privatsphäre | Eigene Integration für konkurrierende Namen und Adressen, Altlinks, Rate Limits, falsches Passwort, doppelte/abgelaufene/abgebrochene Tokens, Mailpit, Widerruf, Kontosperre, Faktorbindung und Löschung. Die bestehenden Profiltests prüfen parallele Revisionen, Kontotrennung und Vorlagensynchronisierung. |
| Faktor und Recovery | Die drei Faktorintegrationstests bestanden im isolierten Wiederholungslauf. Beide Upgradepfade bestanden. Browser prüften Einrichtung, Ersatzcodes und eine anschliessende privilegierte Kontoänderung. |
| Browser | Profil- und Adminabläufe bestanden in Chromium, Firefox und WebKit. Der Profilablauf verwendet zwei unabhängige Anmeldungen für dasselbe Konto und ein weiteres bestätigtes Konto, liest den heruntergeladenen JSON-Export und prüft den Entzug des Zugriffs nach der Löschung. |
| Training, Match und Realtime | Bestehende Trainingsintegration, Bot-Duell im Chromium-Browser, Engine und Realtime mit mehreren Servern ausgeführt. Die Prüfung der gespeicherten Scores verwendet isolierte Fixtures. |

Der erste Unit-Aufruf im persönlichen Checkout scheiterte an der vom Entwicklungsserver geladenen Prisma-DLL (`EPERM`). Ein separater Arbeitsbaum ermöglichte die Clientgenerierung. Einzelne Windows-Prozessstarts scheiterten unter überlappender Last an `EBUSY` beim Lesen installierter Module. Betroffene Prüfungen wurden getrennt wiederholt. Der Datenbanktest erwartete ursprünglich 29 Tabellen. Er prüft jetzt 31 einschliesslich beider neuer Modelle. Im ersten Chromium-Lauf war der Aktionswähler nicht eindeutig beschriftet. Der Dialog verwendet nun einen expliziten zugänglichen Namen.

Die abschliessenden Browserprüfungen mit gespeicherten MatchResult-Zeilen bestanden einzeln in Chromium, Firefox und WebKit. Nach der Löschung stimmten sämtliche Teilnehmer- und Ergebniszeilen beider Testkonten mit dem Ausgangsstand überein. Die Trainingsintegration einschliesslich Punkteaufschlüsselung bestand 2/2. Auth-Browser, Auth- und Adminintegration bestanden zusammen 6/6. Der kombinierte Lauf für Kontoänderungen, Engine und Realtime bestand 13/13. In einem weiteren kombinierten Exportlauf scheiterte ein Backendstart an der Windows-Dateisperre, die einzeln wiederholte Löschprüfung bestand 1/1.

## Dateien und Nachvollzug

Neue Produktdateien sind `apps/server/src/auth/account-changes.ts`, `apps/web/src/auth/IdentitySettings.tsx` und die SQL-Migration. Änderungen betreffen Prisma-Schema, Auth-DTOs, Controller, Modul, Mail, Accounts und Sitzungen, Profilprojektion und Profilservice, die gemeinsamen Namens- und Profilverträge und die Kontoseiten. Die neuen Tests liegen in `tests/account-names.test.mjs` und `tests/account-changes.integration.mjs`. Vorhandene Datenbank-, Upgrade-, Profil-, Admin- und Trainingstests wurden erweitert. Die vollständige Dateiliste lässt sich mit `git diff --name-status 80e8ce3 HEAD` anzeigen.

Im Entwicklungscheckout mit vorhandener lokaler Konfiguration:

```powershell
corepack pnpm install --frozen-lockfile
corepack pnpm infra:up
corepack pnpm db:migrate
corepack pnpm dev
```

[Konto](http://localhost:5173/settings?bereich=Konto) · [Mailpit](http://localhost:8025/) · [Bereitschaft](http://localhost:3000/api/health/ready)

Die Tests verwenden den separaten Teststack und eigene Schemata. Unter Windows den Build in einem eigenen Checkout ausführen, wenn die Entwicklungsinstanz die Prisma-DLL verwendet.

```powershell
corepack pnpm infra:test:up
corepack pnpm build
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm audit:deps
node --disable-warning=ExperimentalWarning --experimental-strip-types --test --test-concurrency=1 tests/*.test.mjs
corepack pnpm test:profiles
corepack pnpm test:factor
node --env-file=.env --test --test-concurrency=1 tests/auth.integration.mjs tests/auth.browser.mjs tests/admin.integration.mjs tests/admin.browser.mjs tests/database.integration.mjs tests/game-engine.integration.mjs tests/realtime.integration.mjs tests/training.integration.mjs tests/training.browser.mjs
foreach ($engine in 'firefox','webkit') {
  $env:TEST_BROWSER=$engine
  node --env-file=.env --test --test-concurrency=1 tests/profiles.browser.mjs tests/admin.browser.mjs
}
Remove-Item Env:TEST_BROWSER
```

## Abnahmegrenze

**Task 19.2-B lokal technisch ABGESCHLOSSEN.** Der abschliessende separate Lauf von `corepack pnpm test:profiles` bestand 8/8 nach einer vorübergehenden Dateisperre beim Start eines Prisma-Prozesses. Build, Typprüfung, ESLint und Audit wurden zum Abschluss erneut erfolgreich ausgeführt. Der Produktcommit `2370f5ead3980520543ed6e001952534366b3b74` wurde auf den gemeinsamen Branch gepusht und mit `git ls-remote origin refs/heads/docs/requirements-01-19` verifiziert. Der Push verwendete `[skip ci]`. Nach dem Neustart antworteten Kontoeinstellungen, Administration und Mailpit mit HTTP 200. Die API meldete PostgreSQL und Redis als verfügbar. Die anonyme Änderungsanfrage erhielt HTTP 401.

**T19.2-17 und T12-009:** lokal technisch abgenommen für die beschriebenen Profil-, Konto-, Export- und Löschfunktionen. Task 12 hat weiterhin offene betriebliche Nachweise für SMTP-Zustellung, produktives HTTPS, Backup-Aufbewahrung, physische Geräte und manuelle Barrierefreiheit. Die Gesamtfreigabe für den Produktivbetrieb bleibt offen.
