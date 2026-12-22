# QL4 · Startseite und Weltredaktion

[Originalauftrag und Kriterien](../requirements/TASK_PARALLEL_WORLDS.md) · 22. Dezember 2026 · Ausgangsstand `fac28b1`

## QL4-01 · Lokal geprüft

Die Startseite zeigt den Prüfhinweis auch im öffentlichen Testbetrieb nicht mehr an. Die Bedingung in `apps/web/src/app/Shell.tsx` verwendet den Pfad und funktioniert auch mit Suchparametern. Die entfallene Höhenkorrektur in `apps/web/src/app/flight.css` gab dem Hinweis Platz. Die Spielauswahl und die übrigen Routen behalten die Testkennzeichnung. Übersetzungen, Quellen, Tastaturbedienung, Ton, Spielablauf und Backend bleiben unverändert.

Vor und nach dem Eingriff bestanden alle 20 Tests in den drei betroffenen Browsersuiten. `mobile-player` prüft den Wechsel zur Spielauswahl und zurück. `stable-layout` prüft die Startseite in allen sechs Sprachen und an mehreren Bildschirmbreiten ab 320 Pixeln. `category-reel` sichert den Spielablauf ab. Der lokale Testbetrieb mit Chromium, Gast-Testdaten und reduzierter Bewegung bestätigte auch am gebauten Frontend bei 390 × 844 und 1440 × 900 den Ablauf von `/?ref=test` über die Eingabetaste zu `/play` und zurück. Es gibt keine neue Farbe oder Animation. Lint, Typprüfung und Build bestanden. Vite meldete grosse Ausgabedateien über 500 kB.

```sh
corepack pnpm lint
VITE_PUBLIC_TRIAL=true VITE_API_URL=same-origin corepack pnpm --filter @mindclash/web run build:app
BROWSER_EXECUTABLE=/usr/bin/chromium node --experimental-strip-types --test --test-concurrency=1 tests/{mobile-player,stable-layout,category-reel}.browser.mjs
VITE_PUBLIC_TRIAL=true corepack pnpm --filter @mindclash/web dev
```

Die zusätzliche Prüfung in `tests/public-host.browser.mjs` ist für die veröffentlichte Fassung vorgesehen. Gegen die bisherige Online-Version wurde sie nicht ausgeführt. Dieser Änderungsstand wurde weder veröffentlicht noch auf einem physischen iPhone getestet.

## QL4-02 · Getrennte Redaktion

Je ein Agent betreut Geschichte, Wissenschaft und Mathematik nach dem [Quizleitfaden](../requirements/TASK_QUIZ_LEITFADEN.md). Die [Arbeitsdateien und Prüfberichte](https://github.com/Philip222111/mindclash-content/tree/editorial/quizshow-parallel-01/sources/quizshow-parallel) liegen im privaten Fragenprojekt. Die Einzelabnahme jeder Sprachfassung bleibt vorgeschrieben. Die Änderung der Startseite verändert weder den Freigabestand noch die aktive Fragenbank.
