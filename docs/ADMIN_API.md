# Administrative REST-API

Alle Verwaltungsrouten verwenden `/api/v1/admin` und die bestehende JSON-Hülle. `GET` auf `dashboard`, `users`, `roles`, `categories`, `questions`, `content-health`, `moderation/reports`, `security/events`, `audit-log`, `system`, `settings` und `announcements` liefert die jeweilige Sicht. UUID-Detailrouten gibt es für Benutzer, Kategorien und Meldungen. Schreibzugriffe erfolgen über `POST users/:id/actions`, `POST categories`, `PATCH categories/:id`, `POST categories/:id/archive`, `POST moderation/reports/:id`, `PATCH settings`, `POST announcements` und `PATCH announcements/:id`.

Die meisten Listen geben bis zu 25 Einträge mit `page` und `hasNext` zurück. Die Kategoriehierarchie verwendet einen eigenen Antworttyp mit einer Grenze von 2’000 Knoten. Anfragen werden nach Session, Route und striktem DTO überprüft. Änderungen verwenden den vorhandenen Origin-Schutz und `X-Mindclash-Auth`. Der Webclient bindet Requests zusätzlich mit `X-Mindclash-Account` an das angezeigte Konto. Öffentliche Routen sind `GET /api/v1/platform` und die authentifizierte Meldung via `POST /api/v1/profiles/:id/reports`.

Im lokal aktivierten Solo-Ablauf liefert `GET /api/v1/admin/local-editorial` den Katalog und die zulässige Aktion für jede importierte Revision. `POST /api/v1/admin/local-editorial/decision` erwartet den Katalogdigest in `catalog`, die Versionspaare `{ id, version }` in `entries`, eine UUID in `batchId`, die begründete Bestätigung `confirmed: true` und die Aktion `approve` oder `publish`. Die API akzeptiert höchstens 25 Einträge pro Entscheidung. Freigabe und Veröffentlichung benötigen jeweils eine explizite Bestätigung. Vorschau und Import erfolgen mit dem [lokalen CLI](CONTENT_IMPORT_WORKFLOW.md#lokaler-import-in-der-eigenen-adminsitzung).

## Moderation von Spielernamen

Die bestehende Profilmeldung verwendet für Namen `GET /api/v1/profiles/{id}/reports/options` und `POST /api/v1/profiles/{id}/reports`. Die Auswahl übermittelt `reason: "NAME"`, einen neutralen Anzeigetext als `detail` und die aktuelle Ganzzahl `nameVersion`. Ein erneutes Laden nach HTTP 409 ist erforderlich. Die API ermittelt die Namen und beide Identitäten selbst. Sie speichert für die Namensprüfung ausschliesslich den Grund NAME und keine freien Meldungstexte. Allgemeine Meldungen, Sperren und Einsprüche bleiben eigenständig. Der frühere generische Entscheidungsweg akzeptiert kein `remove: "name"` mehr. Der direkte privilegierte Befehl `reset-name` verlangt das Passwort und die aktuelle `nameVersion` des Zielkontos.

| Route unter `/api/v1/admin/names` | Zugriff und Wirkung |
| --- | --- |
| GET `cases?page=1&closed=false` | 20 Fälle pro Seite und Gesamtzahl. `closed=true` zeigt geschlossene Fälle. Keine Melderidentitäten. |
| GET `history/{targetId}` | Letzte 50 Namensänderungen im zulässigen Bereich, nach Generation absteigend |
| POST `cases/{caseId}` | `action` ist `confirm`, `reject` oder `undo`. `reason` hat 5 bis 300 Zeichen. `updatedAt` ist der ISO-Zeitstempel der geladenen Fallfassung. Bestätigungen erfordern `field` mit USERNAME, DISPLAY oder BOTH. |
| GET `rules` | Wirksame lokale Einträge einschliesslich administrativer Änderungen |
| POST `rules` | `kind`, `term`, `enabled` und `reason`. Ausschalten entfernt einen eigenen Eintrag oder deaktiviert einen Listeneintrag. Erneutes Aktivieren hebt die Ausnahme auf. |

Fallzugriffe benötigen `moderation.manage`, Regelzugriffe `platform.manage`. Der Server prüft die Rolle und die aktuelle Zweitfaktorbestätigung. Moderatoren bearbeiten nur Spielerkonten. Eigene und selbst gemeldete Fälle bleiben ausgeblendet. Ein veralteter Fall darf keine spätere Namenswahl zurücksetzen. Siehe [Betrieb, Datenschutz und Tests](acceptance/NAME_MODERATION.md).
