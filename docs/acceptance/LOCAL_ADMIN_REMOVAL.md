# Lokaler Betrieb ohne Admin-Panel

14. Dezember 2026 · [LOCAL-ADMIN-01 bis LOCAL-ADMIN-03](../requirements/TASK_ADMIN_UI_REMOVAL.md)

**ABGESCHLOSSEN**

Der bisherige Administrationsablauf bestand vor der Änderung 5/5 Prüfungen. Das Admin-Panel, seine Styles, die Browser-Routen und der Menüeintrag sind entfernt. Der zweite Faktor lässt sich über Einstellungen → Konto verwalten. Für den bestehenden Import und die Redaktion stehen weiterhin die geschützten Server-Endpunkte mit ihrem Audit zur Verfügung. [Router](../../apps/web/src/main.tsx) · [Kontoeinstellungen](../../apps/web/src/auth/IdentitySettings.tsx) · [Server-API](../ADMIN_API.md)

## Prüfung

- Die Browser-Regressionsprüfung verwendet ausschliesslich isolierte Konten. Sie prüft die alten Adressen als Gast und als angemeldeter Administrator. Am Desktop bestätigt sie die TOTP-Einrichtung und erneuert die Wiederherstellungscodes. Auf dem Mobilformat bestätigt sie eine separate Sitzung mit einem erneuerten Code. Fokus, 390-Pixel-Breite, reduzierte Bewegung und axe wurden geprüft. Die reguläre lokale App und die getrennte Testvorschau zeigten bei der alten Redaktionsadresse die 404-Seite.
- In sechs Oberflächensprachen bestand je ein Chromium-Lauf mit zwölf Spieler- und Fallback-Routen und dem Zwei-Faktor-Dialog. Alle zehn Admin- und 2FA-Prüfungen bestanden. Der umgestellte Redaktionsablauf prüft Vorschau, Wiederholungsschutz, getrennte Freigabe und Veröffentlichung sowie Audit direkt über die API. [Browserprüfung](../../tests/admin.browser.mjs) · [Sprachprüfung](../../tests/localized-routes.browser.mjs) · [Redaktionsprüfung](../../tests/solo-editorial.integration.mjs)
- 63 Unit-Tests, TypeScript, ESLint für die geänderten Quell- und Testdateien und der Web-Produktionsbuild bestanden. Die bisherigen Browser-Tests für Bedienoberflächen der Redaktion wurden mit der entfernten UI aus dem Testpaket genommen. Serverprüfungen für diese Vorgänge laufen weiterhin.
- Die vier aktuellen Core-Spielprüfungen und alle sieben Prüfungen für Fragenverwaltung und Content-Import bestanden. Die letzte Fragenprüfung wurde nach einer temporären OneDrive-Dateisperre erfolgreich separat wiederholt. Die API-Suite prüft jetzt den Feldnamen `editorial` gezielt und erwartet die vom Vertrag gelieferten Kategorie-Slugs.
- Der ältere private Trainingslauf bestätigte über die geschützte API den Import von 352 und die Veröffentlichung von 105 Testfragen. Der zusätzliche vollständige Browserdurchlauf der früheren Trainingsvarianten bleibt offen. Die Auswertung numerischer Antwortoptionen nutzt den barrierefreien Namen des Buttons, da die Tastenkürzel denselben Zifferntext anzeigen. [Privater Trainingslauf](../../tests/private-training.browser.mjs)

Die lokalen Startbefehle stehen in der [Entwicklungsanleitung](../LOCAL_DEVELOPMENT.md). Zum Nachprüfen in der laufenden App die frühere Adresse `/admin/questions/local` öffnen. Für den 2FA-Test mit einem isolierten Konto den Testdatenbank-Port konfigurieren und `corepack.cmd pnpm test:admin` ausführen. Persönliche Konten, Faktoren und Matchergebnisse wurden für diese Änderung nicht bearbeitet. [Lokale App](http://localhost:5173) · [Fragenabnahme](WORLD_QUESTION_BANK.md)
