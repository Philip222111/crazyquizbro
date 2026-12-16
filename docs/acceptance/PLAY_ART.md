# MC-009-R4 · Bildgeführte Auswahl · ABGESCHLOSSEN

14. Dezember 2026 · [Auftrag](../requirements/TASK_PLAY_ART.md) · [Vorgänger](OPENTDB.md)

Die 29 neuen Motive liegen in drei lokalen WebP-Dateien mit zusammen 492’550 Bytes. Die Startseite zeigt eine Rakete und eine animierte Sternschnuppe. Die Moduswahl verwendet vier Bilder, das Themenregister 24. Die [Gestaltung](../../apps/web/src/app/play-art.css) verbindet Tastaturfokus und Hover mit kurzen Bildübergängen. Bei niedriger Grafikqualität oder deaktiviertem Hintergrund übernehmen die bisherigen Symbole. Die Spielseite öffnet direkt mit der Moduswahl und zeigt das Bild des gewählten Modus im Gastzugang. Suche und Startaktion nutzen die verfügbare Breite.

Der [Chromium-Test](../../tests/core-game.browser.mjs) für Navigation, Training, Online-Duell und Quizshow bestand mit isolierten Daten. Das lokale Gasttraining zeigte für Geografie 383 englische Fragen und bestätigte die Auflösung bei 390 Pixeln. In allen sechs Sprachen wurden bei 320 Pixeln die 24 Bildpositionen, reduzierte Bewegung und der Tastaturweg in die Spielkonfiguration geprüft. Bei 1280 Pixeln und 125 Prozent Schriftgrösse blieb die Dokumentbreite innerhalb des Viewports. Sichtprüfung der Startseite bei 1340 Pixeln und axe auf der englischen Startseite ohne Befund. Die Browserprüfung beschränkte sich auf Chromium. Web-Build, ESLint und 63 Unit-Tests bestanden. GitHub Actions blieben ausgesetzt.

[Startseite](http://localhost:5173/) · [Spielauswahl](http://localhost:5173/play) · [Lokale Einrichtung](../LOCAL_DEVELOPMENT.md)
