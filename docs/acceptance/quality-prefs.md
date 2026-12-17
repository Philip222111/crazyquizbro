# Einstellungen, Spieltöne und Dialoge

Die Prüfung vom 16. Dezember 2026 auf `feat/quality-overhaul` bezieht sich auf [Q3-016, Q3-017 und Q3-099](../requirements/TASK_QUALITY_OVERHAUL.md).

## Q3-016 · Einstellungen

Bis 42 rem Bildschirmbreite erscheinen die fünf Bereiche untereinander. Die Übersicht zeigt die gewählte Sprache, Grafikqualität, Lautstärke oder Stummschaltung, das aktuelle Konto und die Sichtbarkeit des Profils. Fehlende Kontodaten erscheinen als Gedankenstrich. Bei Gästen führt der Datenschutzbereich zur Anmeldung. Die Auswahl setzt den Fokus auf die Überschrift des Bereichs, „Zur Übersicht“ wieder auf den aktiven Link. Die bestehenden Direktlinks bleiben gültig.

Der Chromium-Test prüfte bei 320 × 740 CSS-Pixeln alle sechs Sprachen, mindestens 44 Pixel hohe Ziele, vollständige Zeilen und die Dokumentbreite. Die Stummschaltung blieb nach dem Neuladen erhalten. Die Navigation mit der Eingabetaste erreichte den Datenschutzbereich. Bei 1.440 × 900 Pixeln entfällt die zusätzliche Rückkehraktion.

## Q3-017 · Spieltöne

Die beiden Spielarten nutzen gemeinsame Signale für Eingabe, gespeicherte Antwort, Auflösung und Verbindungsverlust. Die Quizshow behält ihre eigene Hintergrundmusik und die Schalter des Raums. Die Audioausgabe setzt bei Abwesenheit aus. Der erste Spielstand nach der Rückkehr dient als Ausgangspunkt. Bereits geplante Rückmeldungen verfallen beim Verbergen, Stummschalten oder Freigeben des Audiokontexts. Die sichtbaren Hinweise bleiben unabhängig vom Ton.

Der Test nutzte beide Web-Audio-Dienste im Chromium-Browser. Er bestätigte, dass auch unmittelbar aufeinanderfolgende Eingabe und Bestätigung angenommen werden, der Verbindungston angefordert werden kann und bei Stummschaltung kein Ton startet. Nach dem simulierten Sichtbarkeitswechsel wurde die zuvor geplante Auflösung verworfen. Lautstärke und Unterscheidbarkeit an echten Geräten erfordern einen Hörtest.

## Q3-099 · Dialoge

Die gemeinsame Dialogkomponente bietet die Grössen 30, 36 und 43 rem mit begrenzter Höhe und einheitlichen Abständen. In den Dialogen für Einladungen, Spielregeln und Lobby-Profil scrollt der Inhalt zwischen Kopf und gegebenenfalls Fussaktionen. Bei sehr niedrigen Ansichten bleibt der ganze Dialog scrollbar.

Der Browserlauf öffnete über die Quizshow-Lobby den Einladungsdialog mit 20 synthetischen Freunden und den Regeldialog mit aufgeklappten Zeitlimits. Bei 320 × 740 Pixeln blieben auch absichtlich lange Titel innerhalb der verfügbaren Breite. Die Fussaktionen waren im sichtbaren Bereich. Escape gab den Fokus jeweils an die auslösende Schaltfläche zurück.

## Prüfungen

- `node --env-file=.env --test --test-concurrency=1 tests/quality-prefs.browser.mjs` bestand mit drei von drei Prüfungen. Der Lauf verwendet isolierte API-Antworten, Chromium und reduzierte Bewegung.
- `corepack pnpm --filter @mindclash/web check` und die gezielte ESLint-Prüfung der bearbeiteten TypeScript-Dateien und des Browsertests liefen fehlerfrei.
- Der vorherige Stand bestand die fünf Prüfungen in `tests/motion.browser.mjs`. Dieser Lauf ist ein Ausgangsvergleich. Die neue Prüfung arbeitet mit dem Vite-Entwicklungsserver.
