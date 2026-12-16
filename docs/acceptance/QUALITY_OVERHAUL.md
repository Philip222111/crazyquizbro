# Qualitätsumbau · Lokales Testprotokoll

**16. Dezember 2026** · Ausgangspunkt `bf48fa2` · geprüfter Code `024a66d` · Entwicklungszweig `feat/quality-overhaul`

[Alle 120 Ergebnisse](QUALITY_STATUS.md) · [Abnahmekriterien](../requirements/TASK_QUALITY_OVERHAUL.md) · [Betrieb und Freigabe](../QUALITY_RELEASE.md)

87 Punkte sind im lokalen Umfang erledigt, 30 teilweise umgesetzt. Drei eigenständige Abnahmen stehen aus. Dazu zählen die persönliche Freigabe der Fragen, die Prüfung auf weiteren Browsern und realen Geräten sowie der Live-Test mit Screenreader. Die öffentliche Veröffentlichung bleibt offen. Es gab weder eine Bereitstellung noch einen Merge nach `main`. Alle Commits enthalten `[skip ci]`.

## Testsystem und Messumfang

Node 24.22.3, pnpm 10.28.2, lokales Chromium 156 unter Linux, PostgreSQL, Redis und Mailpit. Die Tests verwenden getrennte Datenbankschemata, synthetische Konten und eigene Testfragen. Für die private Vorschau wurde der lokale Stand `7147d1b` mit der Manifest-Prüfsumme `85fd8a78f8698fb3a6b95f8823f478a6fc1f63c0997691c44996e0e2923377a8` verwendet. Keine privaten Fragen oder Lösungsdaten liegen im Produkt-Repository.

Der Ausgangsstand bestand 77 Unit-Tests und neun von elf Kernprüfungen. Bei 320 px belegte das Einladungsraster 252 statt 248 px. Der zweisprachige Ranked-Test übersprang die Sichtbarkeitswahl. Nach beiden Korrekturen bestand der erste kombinierte Durchlauf 15 von 15 Fällen einschliesslich Shop und Solo-Spiel.

Im weiteren Umbau deckte der erneute Test drei Regressionen auf. Die direkte Freundeseite brauchte ihren eigenen CSS-Import und eine Begrenzung des dekorativen Hintergrunds. Die Profilwahl und die Online-Hinweise verwendeten denselben React-Schlüssel. Während der ersten Kontaktabfrage ging ein früh abgeschickter Suchauftrag verloren. Die Fehler wurden behoben und erneut geprüft. Ein weiterer Test deckt beim Wechsel zu Blitz die Neuberechnung des Fragenbestands und die ausdrückliche Wahl einer entspannten Alternative ab.

Die folgenden Ergebnisse stammen aus den sequenziellen Arbeitspaketen mit abschliessenden Wiederholungen. Die Gruppen überschneiden sich. Nach der letzten Änderung an der Blitz-Auswahl wurden die betroffenen Browserfälle, Web-Build, Lint, Format und die vollständigen Unit-Tests erneut ausgeführt.

| Prüfung | Ergebnis | Umfang |
| --- | --- | --- |
| Projektbuild, Typprüfung, ESLint, Prettier | Bestanden | Geänderte TS-, JS- und CSS-Dateien separat formatiert. Beim Web-Build entfernt Rollup einen nicht interpretierbaren Optimierungskommentar aus Zod. |
| Vollständiges Unit-Profil | 122/122 | Keine Auslassungen. Letzter Lauf auf sauberem Code- und privatem Quellenstand. |
| Kernabläufe | 11/11 | Navigation, Teamspiel, Ranked, Revanche, Sprachwechsel, Quizshow und Wiederholungsgrenzen |
| Oberflächen | 35/35 | Browserprüfungen in 15 Dateien. 320 px, 200 Prozent Schrift, Fokus, Systemfarben, sechs Sprachen und unterbrochene Netzverbindungen |
| Konten | 13/13 | Anmeldung, Wiederherstellung, Sitzungen, Faktor, Kontowechsel und Mailpit |
| Weitere Integrationen | 12/12 | Moderation, Profile, Ranglisten, Zeitfilter, Rückblick und Quizshow-Last |
| Web-Build und Routing | 2/2 | Lokaler Vercel-Build sowie Proxyregeln für HTTP und Socket.IO |
| Gastkauf und Garderobe | 1/1 | Fünf echte Fragen im lokalen Testspiel, Kauf, Wechsel der Ausrüstung und Rückkehr zur Startseite |
| Sechs Solo-Spiele | 1/1 | Abwechselnd Blitz und entspannt, sechs Sprachen und je fünf Antworten |
| Bestand und Shop | 3/3 | Wechsel des Zeitlimits, Ausfall beim Kauf, Besitz in zwei Tabs und alternative Trainingsauswahl |
| Wiederherstellungsprobe | Zweimal bestanden | Acht Testtabellen, Integritätsvergleich, Wiederherstellung mit Migration 36 auf 37, 3,925 und 5,837 Sekunden |

## Reproduzierbare Aufrufe

Nach [lokaler Einrichtung](../DEVICE_HANDOFF.md) mit isolierten Testdiensten und gesetzten Pfaden der privaten Vorschau wie in [Betrieb und Freigabe](../QUALITY_RELEASE.md) beschrieben. Die Dateilisten verwenden die Klammererweiterung der Bash. Das Web-Build-Experiment schreibt das Testbundle und steht daher vor dem normalen Build.

```sh
corepack pnpm test:web-build
corepack pnpm build
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm exec prettier --check $(git diff --name-only bf48fa2 | grep -E '\.(tsx?|jsx?|mjs|css)$')
node scripts/quality-release.mjs full
corepack pnpm test:core
node --env-file=.env --test --test-concurrency=1 tests/{friends,i18n,lobby-tips,quality-recovery,quality-queue,quality-visual,quality-scenarios,quality-prefs,quality-shop,play-gallery,quality-ranking,quality-show,quality-team-room,quality-daily,quality}.browser.mjs
node --env-file=.env --test --test-concurrency=1 tests/{auth.browser,auth.integration,account-changes.integration,factor.integration}.mjs
node --env-file=.env --test --test-concurrency=1 tests/{quality-abuse,quality-review-reading,quality-ranking,quality-review,quality-show-load,profiles}.integration.mjs
node --env-file=.env --test --test-concurrency=1 tests/{shop,solo-presets,quality-review-http,quality-review-reading}.browser.mjs
node --env-file=.env --test tests/quality-restore.integration.mjs
node --experimental-strip-types scripts/quality-content.mjs
node --experimental-strip-types scripts/quality-reading.mjs
```

## Spielfluss und Last

- Die neue Matchansicht bezieht freigegebene eigene Antworten aus dem gespeicherten Ergebnis. Im HTTP-Ersatzbetrieb mit zwei Spielern auf Englisch und Portugiesisch, simulierter verlorener Bestätigung und Neuladen in Runde sieben endeten zehn Runden mit 20 eindeutigen Wertungen und zwei vollständigen Rückblicken. Die zwei Clients erreichten höchstens 38 und 39 Statusabfragen pro rollender Minute. Eine separat simulierte Wartefrist von zwei Sekunden nach HTTP 429 dauerte 2,01 Sekunden.
- Die Quizshow benötigte bei zehn gleichzeitigen Ansichten für eine lokale Aktualisierung neun statt 90 Datenbankabfragen. Der Median der Messreihe fiel von 108,7 auf 65,3 ms. Persönliche Sichten, gesperrte Sitzungen und das Beenden nach dem letzten Abmeldevorgang wurden geprüft.
- Die Suche berücksichtigt bis zu 256 Kandidaten. Der Test mit 64 ungeeigneten Kandidaten und einem passenden 65. Eintrag bestand. Weitere Werte zur [Teamaufteilung und Rangliste](quality-ranking.md), [Trainingsauswahl und Coin-Ökonomie](QUALITY_SHOP_TRAINING.md), [Bedienung und Ton](quality-prefs.md) und [Wiederherstellung](quality-restore.md).
- Das mobile Ranked-Bild umfasst rund 82 kB gegenüber 1,54 MB im Ausgangsstand. Die Hauptdatei liegt nach dem Trennen der Shell bei rund 459 kB. Weitere Dateien werden je nach Route zusätzlich geladen. Eine Messung der gesamten Ladezeit auf einem echten Telefon fehlt.

## Inhalt und externe Abnahmen

Die Vorschau umfasst 24.000 Aufgaben in je sechs Sprachen. **Alle 144.000 Sprachfassungen bleiben PENDING.** Die folgenden Zahlen beschreiben eine rechnerische Prüfung nach den Inhalts- und Zeitfiltern. Durch diese Rechnung entsteht keine Veröffentlichung.

| Modus | Ergebnis der Simulation |
| --- | --- |
| Duell | 72 Unterthemen × 63 Sprachgruppen, alle 4.536 Kombinationen erreichen rechnerisch die Mindestzahl. |
| Blitz mit freier Schwierigkeit | 271 von 432 Kombinationen erreichen fünf kurze Aufgaben. Von je 72 Unterthemen reichen 39 auf Deutsch, 48 auf Englisch, 43 auf Französisch, 48 auf Italienisch, 46 auf Spanisch und 47 auf Portugiesisch. |
| Quizshow | Alle 72 Unterthemen erreichen rechnerisch die Mindestgrössen für die Stufen samt Wechseloptionen. |
| Rückblick | Je 2.460 geprüfte Rechenwege pro Sprache. Der Test vergleicht die Zwischenschritte aller Fassungen und das gespeicherte Ergebnis. Bei nicht eindeutig prüfbaren Formeln bleibt der Originaltext allein erhalten. |

Die Textgrenzen für Blitz sind eine Heuristik. Eine Messung menschlicher Lesegeschwindigkeit fehlt. Der Bestand erfordert weiterhin unabhängige Sprach- und Fachprüfungen, eine persönliche 2FA-Entscheidung, Ersatz für wiederkehrende Vorlagen und eine Kalibrierung mit ausreichender Stichprobe. Das Prüfen der Endgeräte, der externe Mailversand, die öffentlich erreichbare Infrastruktur, der Ausfall eines kompletten Datenbankdienstes und freigegebene Betreiberangaben bleiben offen. Die offiziellen Playwright-Downloads für zusätzliche Browser brachen bereits beim Firefox-Paket mit HTTP 403 ab.
