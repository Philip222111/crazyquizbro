# SEC-01 bis SEC-05 · Sicherheits- und Datenschutzprüfung

17. Dezember 2026 · [Auftrag](../requirements/TASK_SECURITY_HARDENING.md) · Branch `feat/quality-overhaul`

Ausgangsstand `2eb70e8`. Vor den Änderungen bestanden 122 Unit-Tests und fünf Tests der Anmeldung einschliesslich der Chromium-Reise. Die Umsetzung bis `2f6f85a` ändert weder Datenbankschema noch Passwortformate, Rollen, persönliche Konten oder den Fragenbestand. Die genaue Dateiliste liefert `git diff --name-status 2eb70e8 2f6f85a`.

## Befunde und Entscheidungen

| ID | Befund | Änderung und Nachweis |
| --- | --- | --- |
| SEC-01 | Tabs teilen das Sitzungscookie. Eine ältere Kontoseite konnte Sitzungsaktionen im Kontext des inzwischen aktiven Kontos ausführen. | `auth-api.ts`, `AccountPanel`, `AuthProvider` und `AuthFields` binden Abruf, Widerruf, Passwortwechsel und Abmeldung an die angezeigte Konto-ID. Guard und Logout-Controller prüfen sie gegen die serverseitige Identität. Die Integration prüft sechs Konfliktfälle, unveränderte Sitzungen, leere Nutzdaten und ausbleibende Cookie-Änderungen. In zwei echten Tabs wechselt das Konto. Eine alte Abmeldung endet mit HTTP 409, das neue Konto bleibt nach dem Neuladen angemeldet. |
| SEC-02 | Die cachefreie Auslieferung war von einzelnen Routen und Guards abhängig. | `http-security.ts` setzt vor Parser, Ratenlimit und Routing `Cache-Control: no-store` und deaktiviert Express-ETags. `system.test.mjs` prüft 200, 400, 404 und 503 einschliesslich Referrer-Schutz. Die statischen Webdateien behalten ihre Cache-Strategie. |
| SEC-03 | Die Schutzheader des API-Servers deckten die separat ausgelieferte Weboberfläche nicht ab. | `vercel.ts` und `apps/web/hosting.ts` begrenzen Skripte, Einbettung, Formulare, Verbindungen und Gerätezugriffe. Die freigegebene externe HTTPS-API erhält nur ihren eigenen WSS-Endpunkt. Die Standardkonfiguration nutzt dieselbe Herkunft. Vite und Hosting teilen die Validierung. In Chromium löste Zods JIT-Prüfung zunächst eine CSP-Meldung aus. `schema-runtime.ts` konfiguriert alle sechs betroffenen gemeinsamen Schemamodule im Browser vorab mit `jitless`. Das Backend behält seinen bisherigen Modus. |
| SEC-04 | Vite kopiert den öffentlichen Ordner unabhängig von den Zugriffsbeschränkungen des Entwicklungsservers. | `public-assets.ts` prüft bei Serverstart und Build rekursiv die erlaubten Medien, Schriften und Lizenzdateien. Unbekannte Formate, versteckte Einträge und symbolische Links stoppen den Vorgang. `vite.config.ts` sperrt weitere lokale Konfigurations- und Schlüsseldateien. Die Tests verwenden temporäre, synthetische Dateien. |
| SEC-05 | Die aktive Navigation hatte den Gastimport, die persönliche Themenreihenfolge, die Einstellung der Interessenanzeige und den Hinweis nach Kontolöschung verloren. | `CoreWorlds`, `Page`, `ProfileSettings` und `CoreHome` verwenden wieder die vorhandenen Komponenten und Übersetzungen. Der Import erfordert eine aktive Auswahl. Interessen erscheinen nur im eigenen Konto nach dessen Einstellung. Die Profilreise prüft auch das Abschalten und Neuladen. Veraltete Testannahmen wurden auf den aktuellen Kontonamen und die Werte des Fortschrittsbalkens umgestellt. |

Die Konto-ID im Header ist eine zusätzliche Konsistenzprüfung. Die Identität und Berechtigungen stammen weiterhin aus der serverseitigen Sitzung. Bestehende API-Clients ohne erwartete Konto-ID bleiben kompatibel. Ein Logout ohne Sitzung bleibt wiederholbar.

## Lokale Abnahme

Die Prüfungen verwenden Node 24.22.3, pnpm 10.28.2, Chromium 156, isolierte PostgreSQL-Schemata, Redis-Namensräume, Mailpit und generierte Wegwerfkonten. Der erste kombinierte Lauf für Konten und Echtzeit bestand 22 von 23 Tests. Die fehlgeschlagene Profilreise führte zu SEC-05. Beim ersten WebSocket-Test schlossen Socket.IO und das Testgerüst denselben HTTP-Server. Jetzt übernimmt Socket.IO den Abschluss.

### Ergebnisse

Insgesamt 165 unterschiedliche Tests bestanden. Die wiederholte Spielreise zählt einmal. Kein Test in diesen erfolgreichen Durchläufen wurde übersprungen.

| Prüfgruppe | Ergebnis |
| --- | --- |
| Vollständiges Unit-Profil einschliesslich privater Testbank | 122 von 122 |
| Konten, Zwei-Faktor-Anmeldung, Migrationen, Profile und Echtzeit einschliesslich Redis-Ausfall | 21 von 21 |
| Browserreisen für Anmeldung, Profil und Kernspiel nach den letzten Korrekturen | 3 von 3 |
| Spielpaket mit Rangliste, privaten Räumen, Sprachwechsel, Fairness und Quizshow | 11 von 11 einschliesslich der wiederholten Kernspielreise |
| Hosting, Weiterleitungen, Richtlinien und Schutz öffentlicher Dateien | 4 von 4 |
| Chromium mit Produktionsrichtlinie, sechs Sprachen, mobile Einstellungen, Ton und Dialoge | 5 von 5 |
| Build, Typprüfung, ESLint und Git-Differenzprüfung | Bestanden |
| pnpm audit | Keine bekannten Meldungen bei 208 Produktionsabhängigkeiten und bei insgesamt 500 geprüften Abhängigkeiten |

Der vollständige Spielblock lief vor der letzten Profilkorrektur. Die betroffene Browserreise wurde danach auf `2f6f85a` zusammen mit Anmeldung und Profil wiederholt. Alle anderen aufgeführten Testgruppen liefen ebenfalls auf diesem Code. Die Profilreise verwendet Deutsch und prüft mehrere Bildschirmgrössen, darunter 390 und 1920 Pixel Breite, reduzierte Bewegung sowie einen automatisierten Barrierefreiheitstest in den Spieleinstellungen. Die Sprachprüfung deckt die Umschaltung und Speicherung in allen sechs Sprachen ab. Eine manuelle Abnahme aller Profilzustände in jeder Sprachfassung auf physischen Geräten steht aus.

## Nachprüfung

Vorbereitung gemäss Projekt-README mit lokaler Testkonfiguration und installiertem Chromium. Der vollständige Unit-Lauf setzt den freigegebenen privaten Testbestand voraus. Der Entwicklungsstart erfolgt mit `corepack pnpm dev`. Diese Befehle benötigen keine GitHub Actions.

```sh
corepack pnpm infra:test:up
corepack pnpm audit --prod
corepack pnpm audit
corepack pnpm test:web-build
corepack pnpm build
corepack pnpm typecheck
corepack pnpm lint
node scripts/quality-release.mjs full
node --experimental-strip-types --test --test-concurrency=1 tests/web-security.browser.mjs tests/i18n.browser.mjs tests/quality-prefs.browser.mjs
corepack pnpm test:auth
corepack pnpm test:profiles
corepack pnpm test:factor
node --env-file=.env --test --test-concurrency=1 tests/realtime.integration.mjs tests/realtime-browser.integration.mjs
corepack pnpm test:core
corepack pnpm infra:test:down
```

## Grenzen und Betrieb

- Der Test von Login, Spielauswahl, Training und Einstellungen verwendet den lokal gebauten Client mit den vorgesehenen CSP-Headern und simulierten API-Antworten. Der Engine.IO-Verbindungsaufbau erfolgt über einen echten lokalen WebSocket. Die externe HTTPS/WSS-Konfiguration ist über den generierten Header geprüft. Vor einer Produktionsfreigabe müssen die tatsächlich ausgelieferten Header, Cookies, Weiterleitungen und TLS-Verbindungen auf den vorgesehenen Domains geprüft werden.
- Die Browserrichtlinie erlaubt Inline-Stilangaben für dynamische Spielwerte. Skripte dürfen nur aus eigener Herkunft geladen werden. Andere Hosting-Plattformen müssen die Header entsprechend übernehmen.
- Die Dateiprüfung bewertet Typen und Pfade beim Start und Build. Sie erkennt keine geheimen Inhalte in erlaubten Mediendateien. Neue öffentliche Dateiformate müssen bewusst freigeschaltet werden.
- Der Paketabgleich erfasst bekannte Meldungen zum Prüfzeitpunkt. Diese lokale Prüfung ersetzt weder eine vollständige Sicherheitsbegutachtung noch einen Test der produktiven Infrastruktur. Es gab keinen Zugriff auf persönliche Konten und keine Änderungen an produktiven Daten.
