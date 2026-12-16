# Task 14.2 · Bestandsaufnahme, Testanalyse und Stabilisierung

Stand: 9. Dezember 2026 · Basis: `main` @ `b890180` (technische Endabnahme 14.2-C/D)

## 1. Auftrag und Vorgehen

Die Arbeitspakete 14.2-A bis 14.2-D umfassen die Vervollständigung der Roadmap, die Untersuchung eines beobachteten Testfehlschlags, dessen Stabilisierung, die technische Endabnahme und die Pflege der Projektdokumentation. Es werden keine produktiven Authentifizierungs-, Rate-Limit- oder Spielfunktionen geändert.

Gelesen wurden `AGENTS.md`, `PROGRESS.md`, `ROADMAP.md`, `package.json`, `KNOWN_ISSUES.md`, `TEST_REPORT.md`, `tests/api.test.mjs`, `apps/server/src/application.ts`, `apps/server/src/common/http-security.ts`, `apps/server/src/config/runtime-config.ts` und `tests/system-fixture.mjs`.

Der Arbeitsbaum enthielt vor Beginn eine nicht zu diesem Paket gehörende Änderung an `infrastructure/redis-start.sh`. Sie wurde nicht verändert und nicht in die Dokumentationsänderungen einbezogen.

## 2. Repository-Stand

| Prüfung              | Ergebnis                                                                 |
| -------------------- | ------------------------------------------------------------------------ |
| Branch               | `main`, Tracking `origin/main`                                           |
| Commit               | `b890180` (Merge von PR #11, Task 14.2-B)                                |
| GitHub-Acceptance    | Lauf `48273423526` zu `610ee6b`: alle 28 Schritte erfolgreich            |
| Offene lokale Änderung | `infrastructure/redis-start.sh` (nicht Teil dieses Arbeitspakets, unverändert) |
| Werkzeuge            | Node 22.14.0, Corepack/pnpm 10.28.2, Docker 29.7.2, Chrome und Edge vorhanden |

## 3. Dokumentierter Stand der Haupttasks

| Tasks | Nachweisstand |
| --- | --- |
| 01–03 | Vollständig abgenommen; Einzelheiten in `TEST_REPORT.md`. |
| 04 | Teilweise implementiert; native Prisma- und gemeinsame Readiness-Abnahme offen. |
| 05 | Ausstehend; CI-Workflow vorhanden, aber keine dokumentierte Task-05-Abnahme. |
| 06 | Implementiert; Abnahme offen. |
| 07–14 | Implementiert und in `main` integriert; einzelne manuelle, geräte- oder produktionsbezogene Abnahmen offen. |
| 15–60 | Ausstehend; Task 49 ist vorerst zurückgestellt. |

Die vollständige Zuordnung steht in `ROADMAP.md`.

## 4. Testanalyse

### 4.1 Betroffener Test

- Datei: `tests/api.test.mjs`
- Test: „rate limiting ignores caller-supplied forwarding headers“
- Zeile: 207, Zusicherung in Zeile 221
- Ausführung: `node --test tests/api.test.mjs` beziehungsweise `corepack pnpm test:unit`

### 4.2 Erwartetes Verhalten

Der Test startet eine Anwendung mit `RATE_LIMIT_MAX=2` und prüft zwei Dinge:

1. Drei Anfragen an `/api/version` ergeben nacheinander 200, 200 und 429. Damit ist das Anwendungslimit erschöpft.
2. Drei Anfragen an `/api/health/live` mit jeweils unterschiedlichen `X-Forwarded-For`- und `Forwarded`-Headern ergeben 200, 200 und 429. Die Header dürfen den Rate-Limit-Schlüssel nicht verändern; alle drei Anfragen müssen demselben Zähler zugeordnet werden.

### 4.3 Tatsächliches Verhalten

Am 9. Dezember 2026 trat zweimal folgender Fehlschlag auf:

```text
Expected values to be strictly equal:
429 !== 200
```

Die Zusicherung in Zeile 221 erwartete HTTP 200 und erhielt HTTP 429. Der genaue Schleifenindex wurde nicht protokolliert; betroffen war mindestens einer der ersten beiden Durchläufe. Der dritte Durchlauf erwartet bereits 429 und kann die Meldung nicht erzeugen.

Der erste Fehlschlag trat auf, während `pnpm typecheck` und `pnpm test:unit` parallel liefen. Ein weiterer Fehlschlag trat bei einem anschliessenden Einzellauf auf. Danach war der Fehler nicht mehr reproduzierbar.

In Task 14.2-B wurde der Fehlschlag deterministisch nachgestellt: Wurde `apps/server/dist/common/http-security.js` durch den kompilierten Stand aus `be3608d` ersetzt, lieferte der gezielte Test exakt „expected 200, actual 429“. Mit dem aktuellen Build bestand er wieder. Damit war die Ursache nicht mehr nur eine Vermutung.

### 4.4 Nachgewiesene Zusammenhänge

| Nachweis | Ergebnis |
| --- | --- |
| `trust proxy` | In `setupHttp` ausdrücklich auf `false` gesetzt (`apps/server/src/common/http-security.ts:57`). |
| Schlüsselbildung | express-rate-limit 8.7.5 verwendet ohne eigenen `keyGenerator` `request.ip`; bei deaktiviertem Trust-Proxy ist das die Socket-Adresse. |
| Header-Validierung | `validate: { xForwardedForHeader: false, forwardedHeader: false }` unterdrückt nur die Warnungen; die Header werden nicht zum Schlüssel. |
| Getrennte Zähler | Status- und Anwendungsanfragen verwenden zwei unabhängige `MemoryStore`-Instanzen (`statusStore`, `applicationStore`). |
| Experiment A | Drei Live-Anfragen mit unterschiedlichen Weiterleitungsheadern ergaben 200, 200, 429. |
| Experiment B | Nach erschöpftem Status-Limit ergab `/api/version` weiterhin 200. Die Zähler sind also getrennt. |
| Wiederholungen | 17 Läufe ohne Fehlschlag: acht Einzelläufe, drei vollständige Unit-Läufe, sechs Läufe mit gleichzeitigem Shared-Build. |

Damit ist nachgewiesen: Die Weiterleitung von Verifikationsheadern ist nicht die Ursache. Die Header umgehen das Limit nicht, und die beiden Zähler vermischen sich im regulären Betrieb nicht.

### 4.5 Ursache (in Task 14.2-B nachgewiesen)

**Veralteter Server-Build.** Die Zeitleiste ist eindeutig:

| Zeit | Ereignis |
| --- | --- |
| 08:43 | Klon des Repositories auf `be3608d` (Task-12-Basis). |
| 08:50 | Build dieses Stands; `apps/server/dist` enthielt einen einzigen `MemoryStore` für alle Anfragen. |
| 09:25 | `git pull --ff-only` auf `c0cc08b`; die Server-Quellen, darunter `http-security.ts`, wurden aktualisiert, der Server-Dist aber nicht neu gebaut. |
| 09:44–09:47 | Die API-Tests scheiterten mit 429, weil der alte gemeinsame Zähler durch die drei `/api/version`-Anfragen erschöpft war. |
| 09:51 | `pnpm test:db` führte `pnpm build` aus und erneuerte den Server-Dist. |
| danach | Alle Wiederholungsläufe bestanden. |

Der Quellvergleich bestätigt den Unterschied: `be3608d` besass einen gemeinsamen `store`/`limiter`; der aktuelle Stand trennt `statusStore` und `applicationStore` und ordnet `/api/health/live` dem Statuszähler zu. Der Test war also korrekt; ausgeführt wurde veralteter Servercode.

**Nicht ursächlich:**

- **Weiterleitungsheader:** `trust proxy` ist deaktiviert, der Standardschlüssel verwendet `request.ip`. Unterschiedliche `X-Forwarded-For`-/`Forwarded`-Header ergaben weiterhin 200, 200, 429. Würden sie als Schlüssel dienen, wäre die dritte Zusicherung nicht 429.
- **Port-Race:** `freePort()` hat theoretisch ein Zeitfenster zwischen Schliessen und erneutem Binden. Ein doppelter Bind wird auf diesem System jedoch mit `EADDRINUSE` abgewiesen; er könnte einen Testabbruch, aber nicht den beobachteten 429 erzeugen. Der Fall wurde nicht verändert.
- **Testprozesse und Zustände:** Nach den Läufen blieben keine Testserver-Prozesse zurück. `startApplication` wartet auf `app.listen`, bevor `serve()` zurückkehrt. Die HTTP-Limits verwenden pro App eigene `MemoryStore`-Instanzen, nicht Redis; ein Redis-Zustand wird nicht geteilt.
- **Gleichzeitiger Shared-Build:** Sechs Läufe mit parallelem Shared-Build bestanden. Der Fehlschlag lässt sich vollständig durch den veralteten Server-Dist erklären.

### 4.6 Durchgeführte Korrektur (Task 14.2-B)

1. **Build vor dem Test:** `package.json` führt in `test:unit` zuerst `corepack pnpm build:base` aus. Damit werden Prisma-Client, Shared- und Server-Dist vor dem Test aktualisiert. Das entspricht dem Vorgehen der übrigen Integrationsskripte.
2. **Aussagekräftige Diagnose:** `tests/api.test.mjs` nennt bei einem Fehlschlag den Schleifenindex, den Status und den `RateLimit`-Header und weist auf einen möglicherweise veralteten `apps/server/dist` hin.
3. **Unverändert:** Die Sicherheitsprüfung selbst, `trust proxy`, die Limitgrenzen, die Headerbehandlung und die produktive Rate-Limit-Architektur. Es wurde kein Test gelöscht, übersprungen oder abgeschwächt.

Nicht umgesetzt wurde eine Port-0-/`server.address()`-Umstellung, weil der Port-Race nicht die Ursache des beobachteten 429 war und die Änderung Produktionscode berühren würde.

## 5. Ausgeführte Prüfungen

### 5.1 Task 14.2-A

| Prüfung | Ergebnis |
| --- | --- |
| `corepack pnpm lint` | Erfolgreich. |
| `corepack pnpm typecheck` | Erfolgreich für Shared, Server und Web. |
| `corepack pnpm test:unit` | Zwei Anfangsfehlschläge; danach drei vollständige Läufe mit 12/12 bestanden. |
| `node --test tests/api.test.mjs` | Acht Wiederholungen bestanden. |
| Sechs Läufe mit gleichzeitigem Shared-Build | Bestanden. |
| GitHub-Acceptance `c0cc08b` | `local-stack` erfolgreich. |

### 5.2 Task 14.2-B

| Prüfung | Ergebnis |
| --- | --- |
| Gezielter Test vor der Korrektur, fünf unabhängige Läufe | 5/5 bestanden (nach aktuellem Build). |
| Vollständige `tests/api.test.mjs` vor der Korrektur, fünf Läufe | 5/5 bestanden (je 6/6 Fälle). |
| Deterministische Reproduktion mit `be3608d`-`http-security.js` | 1/1 fehlgeschlagen mit „expected 200, actual 429“. |
| Shared-Build | Erfolgreich. |
| `corepack pnpm test:unit` nach der Korrektur | 12/12 bestanden. |
| Gezielter Test nach der Korrektur, zehn unabhängige Läufe | 10/10 bestanden. |
| Vollständige Basissuite, drei unabhängige Läufe | 3× 12/12 bestanden. |
| `corepack pnpm lint` | Erfolgreich. |
| Realistischer Stale-Dist-Fall mit Quelländerung und anschliessendem `test:unit` | 12/12 bestanden; der Build erneuerte den Dist. |
| Testprozesse nach den Läufen | Keine zurückgebliebenen Testserver-Prozesse gefunden. |

**Restgrenze:** Wird ausschliesslich das kompilierte `http-security.js` ersetzt, ohne dass sich eine Quelle ändert, überspringt `tsc` die Ausgabe wegen des aktuellen `.tsbuildinfo`. Dieser künstliche Fall wurde beobachtet; der reale Fehlschlag war ein Quell-/Dist-Versatz nach einem Pull, den der Build anhand der geänderten Quelldatei erkennt.

Nicht ausgeführt: Datenbank- und Browserabnahme, weil die isolierte Testdatenbank beziehungsweise der vollständige Teststack für dieses Arbeitspaket nicht gestartet wurde. `pnpm test:db` scheiterte ausserdem an der nicht laufenden Testdatenbank auf `127.0.0.1:55432`; das ist eine Umgebungsvoraussetzung, kein Codebefund.

### 5.3 Task 14.2-C/D · Technische Endabnahme

| Prüfung | Ergebnis |
| --- | --- |
| PR #11 Status | Offen, mergebar (`clean`), keine Branch-Protection, keine fehlenden Pflichtfreigaben. |
| GitHub-Checks | Beide `local-stack`-Prüfungen erfolgreich. |
| Acceptance-Lauf `48273423526` | 28/28 Schritte erfolgreich (Build, Typecheck, Lint, Audit, Coverage, DB, Auth, Profile, Admin, Fragen/Import, Browser, Realtime). |
| Merge | `610ee6b` als `b890180` nach `main` gemergt; `HEAD` = `origin/main`. |
| Integration | `610ee6b` ist Vorfahre von `b890180`; alle sechs PR-Dateien vorhanden. |
| `corepack pnpm test:unit` | 12/12 bestanden. |
| `corepack pnpm lint` | Erfolgreich (Exit 0). |
| Lokale Fremdänderung | `infrastructure/redis-start.sh` unverändert, nicht committet. |

Die umfangreichen Testreihen wurden nicht erneut lokal ausgeführt, weil der vollständige GitHub-Acceptance-Lauf sie bereits belegt. Es wurden keine Systeminstallationen oder Betriebssystemänderungen vorgenommen.

## 6. Offene Arbeiten

- Die in `KNOWN_ISSUES.md` dokumentierten Grenzen bleiben bestehen: inkrementeller Build, Redis/CRLF lokal, externe SMTP-Zustellung, Produktionshosting/HTTPS, Pflicht-2FA, Profilmedien, manuelle Barrierefreiheit, physische Geräte sowie produktionsbezogene Performance- und Datenschutzabnahme.
- Task 15 (initialer Fragenpool) erst nach ausdrücklicher Zuweisung beginnen.
