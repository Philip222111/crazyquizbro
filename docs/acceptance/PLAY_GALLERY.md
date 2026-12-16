# PLAY-05 · Spielauswahl

Stand 16. Dezember 2026 · [Auftrag](../requirements/TASK_PLAY_GALLERY.md) · [Gestaltungsregeln](../../DESIGN.md)

## Umsetzung und Vorgänger

Ausgangspunkt war FRIENDS-01 auf `82bedd7`. Vor den Änderungen liefen die beiden Browserprüfungen für Freunde und den Spielablauf erfolgreich. Die neue Auswahl baut auf dem Stand von [PR 22](https://github.com/Philip222111/crazyquizbro/pull/22) auf.

Unter `/play` zeigt die Übersicht freigeschaltete Modi vor der bestehenden Landschaft. Bei aktivem Mehrspielerbetrieb gelangen auch Gäste zur Auswahl. Ist nur Training freigeschaltet, öffnet sich für Gäste wie bisher das Training direkt. Anmelden, Gaststart, Einladungen, alte Direktlinks und die Freigaben des Servers bleiben erhalten. Die Auswahl wechselt in eine kompakte Navigation und setzt den Fokus auf die Einstellungen. Die Anleitung nennt nur verfügbare Modi. Ein Tipp ergänzt die Übersicht.

`ModeGallery.tsx` und `mode-gallery.css` bündeln Anleitung, Karten und Tipp. Die vier neuen Illustrationen teilen sich [eine lokale WebP-Datei](../../apps/web/public/art/play-modes.webp). Namen, Beschreibungen und Aktionen sind übersetzbares HTML. `CorePlay.tsx` und `Shell.tsx` wählen denselben Startmodus und Hintergrund. Die bisherigen Anleitungsstile in `play-art.css` entfallen. Alle sechs Sprachdateien erhielten die neue Überschrift. `package.json` ergänzt den Browserbefehl. Keine neuen Abhängigkeiten, Datenbankänderungen oder Änderungen an Berechtigungen, Wertungen und Spiellogik.

## Prüfnachweise

| Prüfung | Lokales Ergebnis mit isolierten Daten |
| --- | --- |
| Projektbuild, Web-Build nach dem Feinschliff, Typprüfung und ESLint | Bestanden. Die erneute Typprüfung lief nach dem Beenden des Testservers erfolgreich, da Windows während des parallelen Laufs die Prisma-Bibliothek gesperrt hatte. |
| Unit-Tests | 76 bestanden. Ein Test für die privaten Fragenentwürfe wurde ohne diesen Datenbestand übersprungen. |
| [Neue Galerieprüfung](../../tests/play-gallery.browser.mjs) | Bestanden. Sechs Sprachen bei 320, 390, 768, 1280 und 1672 Pixeln, vier Direktlinks, Tastatur, Fokus, Anleitung, reduzierte Bewegung und alle Kombinationen der beiden Freigaben. Axe meldete im geprüften Bereich im hellen und dunklen Modus keine Verstösse. |
| [Spielstart und Lobby](../../tests/core-game.browser.mjs) und [Freunde](../../tests/friends.browser.mjs) | Beide nach der Änderung bestanden. Der Gast wählt Training explizit aus. |
| Kernspiel, Pyramide und Duell in zwei Sprachen | Drei Prüfungen bestanden, darunter ein Ranglistenduell auf Englisch und Portugiesisch. |
| [Umgebungen](../../tests/environments.browser.mjs) | Drei Prüfungen mit lokalem Testserver und isolierter Geografie-Testkategorie bestanden. Die Übersicht bleibt in der Startlandschaft. Erst die Moduswahl wechselt die Szene. |
| [Navigation](../../tests/navigation.browser.mjs), Bewegung und Qualität | Sieben Prüfungen bestanden. |

Auf 390 × 844 Pixeln verdeckte die feste Navigation zunächst die zweite Reihe. Nach der Anpassung von Kopfbereich und Karten liegen die vier Aktionen in der deutschen und englischen Testansicht darüber. Bei kleineren Höhen kann die Seite scrollen. Geprüft wurde mit Chromium. Weitere Browser, manuelle Screenreader-Prüfungen und Produktion waren ausserhalb der lokalen Abnahme. GitHub Actions bleiben ausgesetzt.

## Lokal prüfen

Mit Node 22 und den isolierten Diensten aus dem [README](../../README.md) zuerst `corepack pnpm build`, dann `corepack pnpm test:play-gallery` ausführen. Die Galerieprüfung simuliert nur die Freigaben und den Gastsitzungsstatus. `MODE_VISUAL_DIR` kann auf einen vorhandenen Ordner ausserhalb des Repositorys zeigen. Mit `corepack pnpm test:friends` lassen sich Spielstart und Freundeslobby am Testserver prüfen. Für die interaktive Ansicht `TRAINING_ENABLED=true` und `CORE_MULTIPLAYER_ENABLED=true` in der lokalen Testumgebung setzen, `corepack pnpm dev` starten und `/play` öffnen.
