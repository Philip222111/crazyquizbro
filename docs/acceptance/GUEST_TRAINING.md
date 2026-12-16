# Gasttraining

14. Dezember 2026 · [GUEST-01 bis GUEST-03](../requirements/TASK_GUEST_TRAINING.md)

**ABGESCHLOSSEN**

Auf der Seite Spielen öffnet **Als Gast spielen** das Bot-Training. Der Themeneinstieg aus dem Wissensuniversum übernimmt beim Gaststart die vorausgewählte Wissenswelt. Die vorhandene Trainingskonfiguration und der Spielserver prüfen Fragenbestand, Sprache, Timer, Antworten, Punkte und den Zugang zu den eigenen Runden. Pyramide, Unranked, Ranked und Kontofunktionen setzen eine Kontoanmeldung voraus. [Spieloberfläche](../../apps/web/src/app/CorePlay.tsx) · [Spielserver](../../apps/server/src/game/engine.ts)

Die Route `POST /api/v1/auth/guest` verlangt den üblichen Origin- und Anfrageschutz und begrenzt neue Sitzungen pro IP. Sie speichert eine pseudonyme Trainingsidentität mit privatem Sitzungs-Cookie. Die Sitzung gilt höchstens zwölf Stunden und läuft nach 30 Minuten Inaktivität aus. Der Gast hat keine Anmeldedaten, keine verifizierte Mailadresse und keinen öffentlichen Rang. Ein anderes Konto kann die Trainingsrunde nicht öffnen. [Gast-API](../../apps/server/src/auth/auth.controller.ts) · [Sitzungen](../../apps/server/src/auth/sessions.ts) · [Migration](../../apps/server/prisma/migrations/202612140001_guest_training/migration.sql)

## Prüfung

- Vor der Änderung bestanden die vier Core-Prüfungen nach Wiederholung des Browserlaufs bei einer temporären OneDrive-Dateisperre. Die vier Core-Prüfungen bestanden auch nach der Änderung, einschliesslich Gastzugang, Sitzungsablauf, Schutz der Kontofunktionen und Zugang zur eigenen Trainingsrunde nach einem Neuladen. [Browser](../../tests/core-game.browser.mjs) · [Integration](../../tests/core-game.integration.mjs)
- In Chromium erschien der Einstieg in allen sechs Oberflächensprachen auf 390 Pixeln Breite bei reduzierter Bewegung und ohne horizontales Überlaufen. Axe meldete für den deutschen Gastbereich keine Verstösse gegen die geprüften WCAG-2-A- und AA-Regeln. In der isolierten Testvorschau startete Handwerk per Tastatur, überstand ein Neuladen und nahm die Antwort an. Physische Mobilgeräte und weitere Browser-Engines wurden für diesen Auftrag nicht geprüft.
- Alle 63 Unit-Tests bestanden. Die Anmelde-, Administrations- und Zwei-Faktor-Regressionen bestanden einschliesslich beider historischen Upgrade-Fälle. Der Anmelde-Browserlauf prüft die aktuelle Kontonavigation, die Upgrade-Fixture verwendet die zum damaligen Stand vorhandenen Datenbankspalten. Der Prisma-, Shared- und Server-Build, der Web-Produktionsbuild, TypeScript und ESLint für die geänderten Quell- und Testdateien bestanden. GitHub Actions blieben ausgesetzt.

Die additive Gastmigration wurde auf der lokalen Entwicklungsdatenbank angewendet. Die App läuft unter [Spielen](http://localhost:5173/play), die isolierte Vorschau unter [Wissenswelten](http://127.0.0.1:5174/universe). Für einen neuen lokalen Checkout zuerst die Migrationen anwenden und anschliessend den Entwicklungsstack starten. [Lokaler Start](../LOCAL_DEVELOPMENT.md)
