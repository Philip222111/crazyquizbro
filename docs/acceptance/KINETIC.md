# MC-009-R5 · Interaktive Grafik · ABGESCHLOSSEN

14. Dezember 2026 · [Auftrag](../requirements/TASK_KINETIC.md) · [Vorgänger](PLAY_ART.md)

Die drei Bilddateien von R4 entfallen. Die [Canvas-Grafik](../../apps/web/src/app/Orbit.tsx) reagiert auf Zeigerbewegung, Moduswahl und Tastaturfokus. Sie pausiert ausserhalb des sichtbaren Bereichs. Die 24 Wissenswelten verwenden die bestehenden Themensymbole. Der Bildschirm für Gäste zeigt die gewählte Form. Login und Quizshow haben ruhigere Hintergründe.

Die Sprachtests bestanden vor dem Umbau. Der Web-Build mit Typprüfung, ESLint und alle 63 Unit-Tests bestanden nach Korrektur eines optionalen Observer-Eintrags und sequenzieller Wiederholung nach Dateisperren. Der [Chromium-Spieltest](../../tests/core-game.browser.mjs) bestand mit isolierten Konten nach Präzisierung des Selektors für Ranked und Unranked. Er prüft auch die vier Formen per Tastatur. Die Startseite wurde in sechs Sprachen bei 320 Pixeln mit reduzierter Bewegung und der Einstieg bei 1280 Pixeln mit 125 Prozent Schriftgrösse geprüft. Auf der englischen Startseite meldete axe keine WCAG-2.0-A/AA-Treffer. Zusätzliche Sichtprüfung bei 390 und 1340 Pixeln, Zeigerwechsel und niedrige Qualität bei 1366 Pixeln. Die Browserprüfung beschränkte sich auf Chromium. GitHub Actions blieben ausgesetzt.

[Startseite](http://localhost:5173/) öffnen und die vier Modi per Tab fokussieren. [Lokale Einrichtung](../LOCAL_DEVELOPMENT.md)
