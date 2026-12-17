# NAME-01 bis NAME-12 · Automatische Moderation von Spielernamen

[Auftrag](../requirements/TASK_NAME_MODERATION.md) · [Verwaltungs-API](../ADMIN_API.md) · [Regeln, Sprachzahlen und Lizenzen](../NAME_LISTS.md) · [Kontrollierte Bestandsprüfung](../NAME_SCAN.md)

Ausgangspunkt ist der am 17. Dezember 2026 überprüfte Stand von main `048bcf3`. Der Entwicklungszweig heisst `feat/player-name-moderation`. Vor den Änderungen bestanden die drei vorhandenen Tests für Kontonamen und Passwörter sowie sieben Integrationsprüfungen für Kontoänderungen und Administration. Alle Schreibprüfungen liefen mit synthetischen Konten in isolierten PostgreSQL-Schemata.

## Verhalten im Spiel

- **NAME-01 bis NAME-03.** Registrierung, Kontoerstellung, Namensänderung und Profilbearbeitung prüfen die gewählte Schreibweise im Backend. Es gibt keine separate frei benennbare Spielfigur. Der bisherige eindeutige Anmeldename bleibt normalisiert. Das Profil erhält die gewählte Gross- und Kleinschreibung. Eigene Anzeigenamen bleiben beim Wechsel des Logins erhalten. Gäste erhalten einen festen Gastnamen. Der Fehler NAME_FORBIDDEN verrät keinen Treffer.
- **NAME-04 und NAME-05.** Profil und Spielermenü verwenden denselben Meldedienst. Er prüft Sichtbarkeit oder nachgewiesenen sozialen Bezug, bestätigte aktive Konten und Namensversion. Ein Fall bündelt den Namen und alle Meldungen der Version. Die Datenbank lässt jede meldende ID darin einmal zu. Die bestehende Redis-Bremse gestattet fünf Versuche pro meldendem Konto und 35 je IP in 15 Minuten. Jeder akzeptierte Bericht führt zu einer neuen Prüfung. Die Menge kann nur die Prüftiefe und Priorität erhöhen. Unklare Fälle bleiben offen. Frühere generische Meldungen ohne Namensstand lösen keine Sanktionen aus.
- **NAME-06.** Der Server sperrt betroffene Konten, prüft Namen und Version erneut und schreibt Fall, Ersatzname, Historie und Berechtigung in einer Transaktion. Er prüft Zufallswerte gegen vorhandene Anzeigenamen und permanente Anmeldereservierungen. Gleiche Kandidaten sind durch transaktionsgebundene Sperren geschützt. Die ursprüngliche Konto-ID bleibt erhalten. Das Spiel liest Profil und Rangliste aus der Datenbank. Die Quizshow aktualisiert auch gespeicherte Sitznamen. Die Sitzung aktualisiert sich bei Fokus und nach Interaktion in einem sichtbaren Tab innerhalb von rund 30 Sekunden. Öffentliche Ranglisten laden periodisch neu. Ein bereits dargestelltes Ergebnis kann bis zur nächsten Aktualisierung den früheren Namen zeigen.
- **Kostenlose Wahl.** Nach einer Massnahme zeigt der Client die Nachricht mit dem passenden Link zu Konto oder Profil. Eine erfolgreiche Wahl verbraucht die Markierung des betreffenden Felds. Ein Fehler verbraucht nichts. Im bisherigen Spiel sind auch reguläre Änderungen kostenlos. Es wird keine neue Gebühr eingeführt. Nach einer Login-Änderung ist die Anmeldung weiterhin per E-Mail möglich.
- **NAME-07.** Die Migration startet keinen Scan. Das Werkzeug prüft eine private Vorschaudatei, ihren SHA-256-Wert, Ziel, Alter und Regelstand. Übersprungene oder zwischenzeitlich geänderte Einträge werden nicht umbenannt. Nach Listenänderungen eine neue Vorschau erstellen. Das Werkzeug braucht direkten administrativen Datenbankzugriff.
- **NAME-08.** Unter **Einstellungen → Konto → Spielernamen moderieren** können Moderatoren und Administratoren offene und geschlossene Fälle sowie die zugehörige Historie einsehen. Die Rücknahme funktioniert für den noch unveränderten Ersatznamen innerhalb der Aufbewahrungsfrist. Sie kann keine inzwischen gewählte Schreibweise überschreiben oder reservierte Rollen vergeben. Entscheidungen bleiben für dieselbe Version und denselben Regelstand wirksam. Der Regelbereich ist auf Administratoren begrenzt.
- **NAME-09.** Die Historie enthält Name und Anzeigename vor und nach dem Vorgang, Generation, Zeitpunkt, Regel, Grund, Entscheidungsart und gegebenenfalls die Moderations-ID. Stündlich entfernt der Server alte Namenshistorien und geschlossene Fälle samt Meldungen, redigiert die Freitexte im zugehörigen Verwaltungsaudit und entfernt alte Klartext-Aliasse. Offene Fälle bleiben bis zur Bearbeitung. Die Hashes früherer Anmeldenamen bleiben für die bisherigen Reservierungen und privatsphäregeschützten Weiterleitungen erhalten. Kontolöschung bereinigt die verknüpften Namensdaten.
- **NAME-10.** Der Server kompiliert die lokalen Regeln in Suchbäume und Indizes. Ein Hash der Listen und sortierten Datenbankänderungen steuert die Wiederverwendung über Anfragen hinweg. Es gibt keine externen Inhaltsanfragen, KI-Inferenz, laufenden Prüfungen pro Spieltick oder zusätzlichen Bezahlprodukte. Bestehende Infrastruktur für PostgreSQL, Redis und Anmeldung bleibt vorausgesetzt.

## Konfiguration und Start

Die Standardwerte stehen in `.env.example`. Werte im Server-Umfeld setzen und alle Instanzen neu starten.

| Variable | Standard | Wirkung |
| --- | ---: | --- |
| NAME_REVIEW_THRESHOLD | 3 | Verschiedene aktive bestätigte Konten im Zeitfenster für eine vertiefte Prüfung |
| NAME_WINDOW_DAYS | 7 | Länge des rollenden Zeitfensters in Tagen |
| NAME_PRIORITY_THRESHOLD | 5 | Verschiedene aktive bestätigte Konten für hohe Priorität in dieser Namensversion |
| NAME_RETENTION_DAYS | 90 | Tage bis zur Bereinigung von Namensprotokollen und geschlossenen Fällen |

Im eingerichteten Produktverzeichnis den Basis-Build mit `corepack pnpm build:base` erstellen. Eine kontrollierte Auslieferung benötigt die Migration `202612180001_player_names` vor dem neuen Backend. Für die lokale Entwicklung auf der vorgesehenen Entwicklungsdatenbank `corepack pnpm db:migrate` ausführen. Für die lokale Entwicklung startet `corepack pnpm dev` die Anwendung. Für den Test die isolierten Dienste mit `corepack pnpm infra:test:up` bereitstellen und `corepack pnpm test:names` ausführen. Keine Produktionstests. Der [Scan-Ablauf](../NAME_SCAN.md) beschreibt die gesonderte Freigabe.

## NAME-11 und NAME-12 · Abnahme und Grenzen

| Prüfung | Ergebnis |
| --- | --- |
| Produkt-Build, projektweite Typprüfung und ESLint | Bestanden. Die neuen Dateien wurden mit Prettier geprüft. |
| Vollständiges Unit-Profil mit lokalem Fragenbestand | 129 von 129 bestanden, keine ausgelassen |
| Gemeinsamer Lauf mit Profil-, Freundschafts-, Konto-, Datenbank-, Moderations- und Browsertests | 35 von 35 bestanden |
| Erneute Konto-, Anmelde-, Moderations- und Scanprüfungen nach den letzten Korrekturen | 16 von 16 bestanden |
| Abschliessende Wiederholung der Admin- und Profilintegration sowie beider neuer Chromium-Tests | 6 von 6 bestanden |

Die Durchläufe überschneiden sich. Sie sind keine addierbaren Einzeltestzahlen. Die Namensprüfungen decken die Schreibweisen des Auftrags, mehrsprachige Regeln, Ausnahmen, harmlose Namen, unklare Ähnlichkeiten, Rollen und die Invalidierung der Regelcaches auf zwei Servern ab. Die Datenbanktests umfassen zwei parallele Bestätigungen, konkurrierende Bewerber um denselben Login, parallele Scanläufe, bereits reservierte Namen, alte Versionen, Manipulationsversuche, abgewiesene Meldungen, doppelte Meldungen, Meldelimits, Priorisierung, Rücknahme, kostenlose Wahl, Datenbereinigung und den Erhalt von Kontodaten, 2FA, Freundschaften, Spielstand, Coins und Ausrüstung. Nach einer Rücknahme darf das Bearbeiten der Bio den unveränderten Namen beibehalten. Bereits vergebene neutrale Namen erzeugen bei der Registrierung dieselbe neutrale Antwort wie andere belegte Namen.

Die Prüfung der Spielerdialoge verwendete simulierte API-Antworten. Der Moderationsdialog lief in Chromium mit isolierten Konten, echter API und Datenbank. Die sechs Oberflächensprachen wurden in schmalen und breiten Layouts abgedeckt. Die Prüfung umfasste Fokus, reduzierte Bewegung und einen automatischen Barrierefreiheitstest der offenen Fallliste. Es gab keine erneute Prüfung mit Firefox oder WebKit und keinen Lasttest mit echten Konten.

**Grenzen der Erkennung.** Die Regeln bilden keine vollständige Sammlung aller Sprachen, Dialekte, Zahlencodes, Umschriften oder Unicode-Varianten. Einzelne reale Namen können Fehlalarme auslösen. Ähnlichkeiten und mehrdeutige Codes lösen höchstens eine Prüfung aus. Filtersprachen und Oberflächensprachen sind getrennt. Das Spiel bietet weiterhin die sechs Oberflächensprachen Deutsch, Englisch, Französisch, Italienisch, Spanisch und Portugiesisch. Die Zahl unterschiedlicher verifizierter Konten ist kein Nachweis unterschiedlicher Menschen. Auch koordinierte Meldungen können allein keine Umbenennung bewirken.

**Betriebsgrenzen.** Der bestehende Alias-Schutz und die Login-Eindeutigkeit bleiben erhalten. Bestehende frei wählbare Profilnamen sind weiterhin nicht global eindeutig. Bei der Vergabe neuer neutraler Namen prüft der Dienst beide Namensfelder. Eine umstrittene automatische Entscheidung kann eine berechtigte Person zurücknehmen, solange die Namensversion, die Berechtigung und die Historie das zulassen. Alte Meldungen ohne überprüfbaren Namensstand bleiben im bisherigen Meldesystem. Vor einem produktiven Einsatz sind Migration, Auslieferung und eine separate Prüfung der Bestandsvorschau erforderlich. Es wurden keine echten Konten geändert.

## Geänderte und neue Dateien

- [`.env.example`](../../.env.example)
- [`apps/server/prisma/migrations/202612180001_player_names/migration.sql`](../../apps/server/prisma/migrations/202612180001_player_names/migration.sql)
- [`apps/server/prisma/schema.prisma`](../../apps/server/prisma/schema.prisma)
- [`apps/server/src/admin/admin.dto.ts`](../../apps/server/src/admin/admin.dto.ts)
- [`apps/server/src/admin/moderation.ts`](../../apps/server/src/admin/moderation.ts)
- [`apps/server/src/admin/platform.ts`](../../apps/server/src/admin/platform.ts)
- [`apps/server/src/admin/user-admin.ts`](../../apps/server/src/admin/user-admin.ts)
- [`apps/server/src/auth/account-changes.ts`](../../apps/server/src/auth/account-changes.ts)
- [`apps/server/src/auth/accounts.ts`](../../apps/server/src/auth/accounts.ts)
- [`apps/server/src/auth/auth.dto.ts`](../../apps/server/src/auth/auth.dto.ts)
- [`apps/server/src/auth/sessions.ts`](../../apps/server/src/auth/sessions.ts)
- [`apps/server/src/database/user-data.service.ts`](../../apps/server/src/database/user-data.service.ts)
- [`apps/server/src/names/admin.ts`](../../apps/server/src/names/admin.ts)
- [`apps/server/src/names/filter.ts`](../../apps/server/src/names/filter.ts)
- [`apps/server/src/names/lists.ts`](../../apps/server/src/names/lists.ts)
- [`apps/server/src/names/policy.ts`](../../apps/server/src/names/policy.ts)
- [`apps/server/src/names/report.ts`](../../apps/server/src/names/report.ts)
- [`apps/server/src/names/retention.ts`](../../apps/server/src/names/retention.ts)
- [`apps/server/src/names/scan.ts`](../../apps/server/src/names/scan.ts)
- [`apps/server/src/names/selection.ts`](../../apps/server/src/names/selection.ts)
- [`apps/server/src/names/store.ts`](../../apps/server/src/names/store.ts)
- [`apps/server/src/profiles/profile.dto.ts`](../../apps/server/src/profiles/profile.dto.ts)
- [`apps/server/src/profiles/profiles.service.ts`](../../apps/server/src/profiles/profiles.service.ts)
- [`apps/web/src/app/CoreOnlinePages.tsx`](../../apps/web/src/app/CoreOnlinePages.tsx)
- [`apps/web/src/app/Shell.tsx`](../../apps/web/src/app/Shell.tsx)
- [`apps/web/src/app/navigation.css`](../../apps/web/src/app/navigation.css)
- [`apps/web/src/auth/AccountPanel.tsx`](../../apps/web/src/auth/AccountPanel.tsx)
- [`apps/web/src/auth/AuthPage.tsx`](../../apps/web/src/auth/AuthPage.tsx)
- [`apps/web/src/auth/AuthProvider.tsx`](../../apps/web/src/auth/AuthProvider.tsx)
- [`apps/web/src/auth/IdentitySettings.tsx`](../../apps/web/src/auth/IdentitySettings.tsx)
- [`apps/web/src/auth/auth-api.ts`](../../apps/web/src/auth/auth-api.ts)
- [`apps/web/src/i18n/locales/de.ts`](../../apps/web/src/i18n/locales/de.ts)
- [`apps/web/src/i18n/locales/en.ts`](../../apps/web/src/i18n/locales/en.ts)
- [`apps/web/src/i18n/locales/es.ts`](../../apps/web/src/i18n/locales/es.ts)
- [`apps/web/src/i18n/locales/fr.ts`](../../apps/web/src/i18n/locales/fr.ts)
- [`apps/web/src/i18n/locales/it.ts`](../../apps/web/src/i18n/locales/it.ts)
- [`apps/web/src/i18n/locales/pt.ts`](../../apps/web/src/i18n/locales/pt.ts)
- [`apps/web/src/moderation/CaseList.tsx`](../../apps/web/src/moderation/CaseList.tsx)
- [`apps/web/src/moderation/NameModeration.tsx`](../../apps/web/src/moderation/NameModeration.tsx)
- [`apps/web/src/moderation/RuleList.tsx`](../../apps/web/src/moderation/RuleList.tsx)
- [`apps/web/src/moderation/common.tsx`](../../apps/web/src/moderation/common.tsx)
- [`apps/web/src/moderation/names-api.ts`](../../apps/web/src/moderation/names-api.ts)
- [`apps/web/src/moderation/names.css`](../../apps/web/src/moderation/names.css)
- [`apps/web/src/profiles/PlayerProvider.tsx`](../../apps/web/src/profiles/PlayerProvider.tsx)
- [`apps/web/src/profiles/ProfilePage.tsx`](../../apps/web/src/profiles/ProfilePage.tsx)
- [`apps/web/src/profiles/ReportProfile.tsx`](../../apps/web/src/profiles/ReportProfile.tsx)
- [`docs/ADMIN_API.md`](../../docs/ADMIN_API.md)
- [`docs/NAME_LISTS.md`](../../docs/NAME_LISTS.md)
- [`docs/NAME_SCAN.md`](../../docs/NAME_SCAN.md)
- [`docs/acceptance/NAME_MODERATION.md`](../../docs/acceptance/NAME_MODERATION.md)
- [`docs/requirements/README.md`](../../docs/requirements/README.md)
- [`docs/requirements/REQUIREMENTS_MATRIX.md`](../../docs/requirements/REQUIREMENTS_MATRIX.md)
- [`docs/requirements/TASK_NAME_MODERATION.md`](../../docs/requirements/TASK_NAME_MODERATION.md)
- [`docs/requirements/sources/NAME_MODERATION.txt`](../../docs/requirements/sources/NAME_MODERATION.txt)
- [`package.json`](../../package.json)
- [`packages/shared/src/api.ts`](../../packages/shared/src/api.ts)
- [`packages/shared/src/auth.ts`](../../packages/shared/src/auth.ts)
- [`scripts/scan-names.mjs`](../../scripts/scan-names.mjs)
- [`tests/name-filter.test.mjs`](../../tests/name-filter.test.mjs)
- [`tests/name-player.browser.mjs`](../../tests/name-player.browser.mjs)
- [`tests/names-moderation.browser.mjs`](../../tests/names-moderation.browser.mjs)
- [`tests/names-scan.integration.mjs`](../../tests/names-scan.integration.mjs)
- [`tests/names.integration.mjs`](../../tests/names.integration.mjs)
