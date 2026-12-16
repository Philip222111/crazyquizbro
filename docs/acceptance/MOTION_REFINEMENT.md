# MC-009-M1 · Navigation und Integration in main

Am 16. Dezember 2026 beauftragte der Projektinhaber die Zusammenführung des gesamten Stands auf main. Der [ursprüngliche Bewegungsauftrag](../requirements/sources/MOTION_REFINEMENT_WORK_ORDER.md) nennt die neueste Version als Grundlage. Die [Anforderungen](../requirements/REQUIREMENTS_MATRIX.md#mc-009-m1--weiche-bewegungen) bleiben unter ihren bisherigen Kennungen auffindbar.

## Zusammengeführte Änderungen

- Grundlage ist `7df697d` mit Multiplayer, Freundeslobby, aktuellen Spielmodi, Fragenrotation, den aktuellen [Gestaltungsregeln](../../DESIGN.md) und dem [Hosting über denselben Origin](../DEPLOYMENT_PREPARATION.md).
- Der Redis-Start aus `1a220bb` lag bereits identisch vor. Die [frühere Designabnahme](https://github.com/Philip222111/crazyquizbro/blob/39b37c9/docs/acceptance/GLOBAL_REDESIGN_ACCEPTANCE.md) bleibt in der Historie erhalten. Für die Anwendung gelten die neueren Revisionen mit aktueller Navigation und Spielerprofil.
- Der [Animationsstand](https://github.com/Philip222111/crazyquizbro/blob/5ad071b/docs/acceptance/MOTION_REFINEMENT.md) wurde auf die heutige Kopfzeile und die mobile Navigation übertragen. Unabhängige Suchfilter der Wissenswelten bleiben einzeln bedienbar. Der frühere Seitenleistenmechanismus entfällt mit der alten Navigation.
- Die aktive Linie folgt dem Link mit `aria-current`. Der Browser behält die statische Linie, bis die Position messbar ist. Der ResizeObserver berücksichtigt nachgeladene Schriftarten sowie Änderungen benachbarter Beschriftungen. Eine Abweichung auf dem Desktop beim ersten Laden wurde damit behoben.
- Der einzige lokale Unterschied im Desktop-Arbeitsbaum war der fehlende Schlussumbruch in `tests/question-public-probe.mjs`. Die Testlogik ist unverändert.

## Prüfung

Vor der Integration bestanden Build und 76 Unit-Tests auf `7df697d`. Der Test des privaten Fragenentwurfs wurde übersprungen. Danach bestanden Build, Typprüfung, ESLint und dieselben 76 Unit-Tests. Der Web-Build prüft auch die zuletzt angepasste TypeScript-Komponente. Die Browserprüfung erfasst 375 und 1440 Pixel, Einstellungswechsel, Wissenswelten und Freunde sowie die lokalen Bewegungsstufen und die Systemvorgabe.

### Ergebnisse auf dem Integrationsbranch

- 10 von 10 Browserprüfungen für Navigation, Designsystem, Sprachen und Bewegung bestanden. Ein zusätzlicher Browserdurchlauf der Gastansicht unter /friends mit simuliertem Online-Flag prüfte Deutsch, Englisch, Französisch, Italienisch, Spanisch und Portugiesisch auf beiden Breiten. In allen zwölf Fällen sass die Markierung am aktiven Link und die Seite blieb ohne horizontalen Überlauf.
- 10 von 10 Prüfungen aus `corepack pnpm test:core` bestanden. Abgedeckt sind unter anderem die Freundeslobby, private Rückspiele, die Teampyramide, zweisprachige Duelle, die Fragenhistorie und die Quizshow.
- 2 von 2 Prüfungen aus `corepack pnpm test:web-build` bestanden. Geprüft wurden die Hosting-Routen und der Vercel-Build mit Testkonfiguration. Der Test auf private Inhalte im Web-Bundle bestand.

## Lokal reproduzieren

Mit Node 22 und Corepack im Projektstamm `corepack pnpm install --frozen-lockfile` und `corepack pnpm build` ausführen. Für die Vorschau `corepack pnpm --filter @mindclash/web exec vite preview` nutzen. Mit `corepack pnpm test:motion` die Navigation prüfen. Für `corepack pnpm test:core` die isolierten Testdienste und Testvariablen gemäss [README](../../README.md) verwenden.

Die Integrationsprüfung verwendet lokale Testdaten. Keine produktive Migration oder Freigabe privater Fragen. GitHub Actions bleiben für diesen Vorgang ausgesetzt. Ein produktiver Rollout ist separat zu prüfen.
