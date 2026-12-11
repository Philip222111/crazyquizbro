# Task 19.2-D · Wiederaufnahme der technischen Abnahme

**Historischer Stand vom 9. Dezember 2026.** Die aktive Entwicklung und die späteren Prüfnachweise stehen in der [Wiederaufnahme von Final Green](FINAL_GREEN_RESUME.md).

## Ausgangspunkte

Der Produktbranch heisst `docs/requirements-01-19`, der private Contentbranch `main`. Den aktiven Stand vor der Wiederaufnahme mit `git status -sb` und `git ls-remote --heads origin <Branch>` in beiden Repositories vergleichen. Die alten Pakete und Spielhistorien sind vorhanden. Datenbanken und Entwicklungsprozesse können weiterlaufen.

## Lange Importprüfung

Die Datei `tests/international-import.integration.mjs` verwendet ausschliesslich die lokale Testdatenbank und ein neu erzeugtes Schema. Sie legt MFA-geschützte Testkonten an und importiert alle Manifestordner in `CONTENT_TEST_COLLECTION` durch den echten Administratorendpunkt. Sie prüft Paketvollständigkeit, gemeinsame Identitäten, Anzahl der neuen Entwürfe, Bestand der Fixtures, Veröffentlichungsstatus und die Anzahl der Schreibvorgänge nach einem erneuten Import. Der Lauf respektiert die normalen HTTP- und Kontolimits. Ein einmal abgeschlossener Paketordner darf im laufenden Test seinen Digest nicht ändern. Weitere geprüfte, neu hinzugekommene Ordner werden zwischen den Importen erkannt.

```powershell
$env:CONTENT_TEST_COLLECTION = (Resolve-Path ../mindclash-content/international).Path
node --env-file=.env --test tests/international-import.integration.mjs
```

Vor einem erneuten Start den vorhandenen Testlauf und das lokale Protokoll `$env:TEMP/mc-d-full-import.log` prüfen. Ein erfolgreiches Ende meldet die tatsächlichen Zähler und `repeatWrites: 0`. Die Erstprüfung vom 9. Dezember nutzt den privaten, lokal eingefrorenen Checkout `$env:LOCALAPPDATA/mindclash-d-full-content`. Die älteren deutschen Originale bleiben Gegenstand ihres eigenen Regressionstests.

## Reproduzierbare Prüfungen

```powershell
corepack pnpm build
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm test:unit
corepack pnpm test:integration
node --env-file=.env --test --test-concurrency=1 tests/locales.integration.mjs tests/question-locales.integration.mjs
$env:CONTENT_TEST_ROOT = (Resolve-Path ../mindclash-content).Path
$env:CONTENT_GAME_LOCALES = 'en,de,fr,it,es,pt'
node --env-file=.env --test --test-concurrency=1 tests/private-english-training.browser.mjs
```

Nach Änderungen gezielt die dokumentierten Browserprüfungen der betroffenen Oberfläche und die Upgradeprüfung wiederholen. Bei gesperrter Prisma-Bibliothek des laufenden Entwicklungsservers einen isolierten Checkout mit eigenen installierten Abhängigkeiten verwenden. Die Installation im persönlichen Checkout und die lokalen Dienste können dabei weiterlaufen.

## Redaktion und verbleibende Punkte

Die nächste fachliche Arbeit richtet sich nach der Matrix, insbesondere nach den schwach besetzten Schwierigkeiten und Welten. Jede fachliche Quellenprüfung und Freigabe gehört zur konkreten Sprachrevision. Die automatische Abnahme legt neue Inhalte als Entwürfe an. Nach Abschluss der ausstehenden Läufe die Ergebnisse, den Produktcommit und den privaten Contentcommit im Abnahmebericht aktualisieren. [Matrix](../content/INTERNATIONAL_COVERAGE.md) · [Abnahmebericht](TASK_19_2_D.md)
