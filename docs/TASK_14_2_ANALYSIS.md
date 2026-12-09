# Task 14.2-A · Bestandsaufnahme und Testanalyse

Stand: 9. Dezember 2026 · Basis: `main` @ `c0cc08b`

## 1. Auftrag und Vorgehen

Das Arbeitspaket 14.2-A umfasst die Vervollständigung der Roadmap, die Untersuchung eines zuletzt beobachteten Testfehlschlags und die Pflege der Projektdokumentation. Es werden keine Authentifizierungs-, Rate-Limit- oder Spielfunktionen geändert.

Gelesen wurden `AGENTS.md`, `PROGRESS.md`, `ROADMAP.md`, `package.json`, `KNOWN_ISSUES.md`, `TEST_REPORT.md`, `tests/api.test.mjs`, `apps/server/src/application.ts`, `apps/server/src/common/http-security.ts`, `apps/server/src/config/runtime-config.ts` und `tests/system-fixture.mjs`.

Der Arbeitsbaum enthielt vor Beginn eine nicht zu diesem Paket gehörende Änderung an `infrastructure/redis-start.sh`. Sie wurde nicht verändert und nicht in die Dokumentationsänderungen einbezogen.

## 2. Repository-Stand

| Prüfung              | Ergebnis                                                                 |
| -------------------- | ------------------------------------------------------------------------ |
| Branch               | `main`, Tracking `origin/main`                                           |
| Commit               | `c0cc08b` (Merge von PR #8, Qualitätsprüfung nach Task 14)               |
| GitHub-Acceptance    | `local-stack` für `c0cc08b` abgeschlossen und erfolgreich                |
| Offene lokale Änderung | `infrastructure/redis-start.sh` (nicht Teil dieses Arbeitspakets)      |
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

### 4.5 Mögliche Ursachen (Vermutungen, nicht bewiesen)

1. **Testisolations- oder Port-Race:** `freePort()` bindet kurz Port 0, schliesst den Listener und gibt die Nummer an die Anwendung weiter (`tests/system-fixture.mjs:7`). Zwischen Schliessen und erneutem Binden kann ein anderer Prozess denselben Port belegen. Parallele Testdateien oder ein noch nicht beendeter Vorlauf könnten dazu führen, dass Anfragen einen anderen Server mit bereits verbrauchtem Zähler treffen.
2. **Bereits verbrauchter Status-Zähler:** Falls vor der Live-Schleife zwei Anfragen an einen öffentlichen Statusendpunkt denselben Zähler getroffen haben, wäre der erste oder zweite Live-Aufruf 429. Im Testcode ist keine solche Anfrage sichtbar; sie könnte aus einem fremden Prozess stammen.
3. **Gleichzeitiger Shared-Build:** Der erste Fehlschlag fiel mit einem parallelen `pnpm typecheck` zusammen, das `packages/shared/dist` neu schreibt. Ein inkonsistenter Import von `API.live` würde die Zuordnung zum Status-Endpunkt verändern und den beobachteten 429 erklären. Diese Erklärung ist plausibel, aber nicht reproduziert.

Ausgeschlossen werden kann eine Fehlfunktion der Header-Weiterleitung: Würden die Header als Schlüssel dienen, wären alle drei Live-Anfragen 200 und die dritte Zusicherung (429) würde fehlschlagen.

### 4.6 Vorgeschlagene Korrektur (für ein späteres Arbeitspaket)

1. **Port-Race beseitigen:** Die Anwendung auf Port 0 starten und den tatsächlich gebundenen Port aus `server.address()` zurückgeben. Dafür müsste `startApplication` den Port exportieren oder einen Testhelfer erhalten; `readConfig` erlaubt derzeit nur 1–65535.
2. **Testdateien isolieren:** HTTP-Suiten mit `--test-concurrency=1` ausführen oder die Rate-Limit-Prüfung in eine eigene Datei mit eigener Prozessisolation legen.
3. **Build und Test trennen:** Tests nicht parallel zu einem Shared- oder Server-Build starten. `pnpm test` baut vorher; die CI-Schritte sollten sequenziell bleiben.
4. **Schlüssel explizit machen:** Optional einen `keyGenerator` mit `ipKeyGenerator(request.ip)` setzen, damit die Sicherheitsabsicht unabhängig von der Standardimplementierung sichtbar bleibt. Das ändert das Verhalten nicht, macht es aber prüfbar.
5. **Diagnose verbessern:** Im Test den Schleifenindex und die `RateLimit`-Header protokollieren, damit ein erneuter Fehlschlag eindeutig zuordenbar ist.

In Task 14.2-A wurde keine dieser Änderungen umgesetzt, weil Rate-Limit- und Authentifizierungscode ausdrücklich ausgeschlossen sind.

## 5. Ausgeführte Prüfungen

| Prüfung | Ergebnis |
| --- | --- |
| `corepack pnpm lint` | Erfolgreich. |
| `corepack pnpm typecheck` | Erfolgreich für Shared, Server und Web. |
| `corepack pnpm test:unit` | Zwei Anfangsfehlschläge; danach drei vollständige Läufe mit 12/12 bestanden. |
| `node --test tests/api.test.mjs` | Acht Wiederholungen bestanden. |
| Sechs Läufe mit gleichzeitigem Shared-Build | Bestanden. |
| GitHub-Acceptance `c0cc08b` | `local-stack` erfolgreich. |

Nicht ausgeführt: Datenbank- und Browserabnahme, weil die isolierte Testdatenbank beziehungsweise der vollständige Teststack für dieses Dokumentationspaket nicht gestartet wurde. `pnpm test:db` scheiterte ausserdem an der nicht laufenden Testdatenbank auf `127.0.0.1:55432`; das ist eine Umgebungsvoraussetzung, kein Codebefund.

## 6. Offene Arbeiten

- Den Rate-Limit-Test deterministisch reproduzieren und anschliessend gemäss Abschnitt 4.6 härten.
- Die Testdatenbank und den vollständigen Browserpfad in der nächsten geeigneten Prüfung ausführen.
- Die lokale Redis-Prüfung mit LF-Zeilenenden oder in einer Linux-Umgebung wiederholen.
- Task 15 (initialer Fragenpool) erst nach ausdrücklicher Zuweisung beginnen.
