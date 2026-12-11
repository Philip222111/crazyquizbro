# Persönliches Dashboard und Gaming-Startseite

Die Route `/` lädt das Dashboard innerhalb der bestehenden Application Shell. Gäste können die Spielmodi und bis zu sechs aktive Wissenswelten erkunden. Die primäre Aktion öffnet das Trainingszentrum. Für angemeldete Konten zeigt die Startseite echte Trainingssummen, das letzte Ergebnis und die Wiederholung. Die Modusinformationen weisen geplante Spiele aus. Unter `/dev/dashboard` zeigt Vite die gekennzeichnete persönliche Vorschau innerhalb derselben Shell.

## Darstellung

Die Startseite führt mit der Orbital-Arena, einer hervorgehobenen Trainingsaktion und Moduskarten in das Spiel. Auf grossen Ansichten steht der Fortschrittsbereich rechts neben der Kategorieauswahl. Tablet und Smartphone ordnen diese Bereiche untereinander an. Die Modusliste passt ihre Spaltenzahl an den verfügbaren Platz an. Bewegung und Hintergrundmotive berücksichtigen die Anzeigeeinstellungen. [Gestaltung und Abnahme](acceptance/GAMING_REDESIGN.md)

Die Option «Kompakte Ansicht» verdichtet Abstände und blendet zusätzliche Beschreibungen sowie optionale Aktivitätsvorschauen aus. Der Schalter bleibt sichtbar und speichert seine Einstellung lokal im Browser. Ohne Browser-Speicher gilt die Auswahl bis zum Verlassen der Ansicht.

## Lokal prüfen

Mit laufendem PostgreSQL und Redis startet `corepack pnpm dev` Anwendung und Backend. Die Dashboard-Tests benötigen einen Build und die temporären Dienste aus `corepack pnpm infra:test:up`. Danach führt `corepack pnpm test:dashboard` den Lauf aus. Mit `DASHBOARD_SCREENSHOT_DIR=artifacts/dashboard` entstehen Bildschirmaufnahmen der Gastansicht und der persönlichen Vorschau. Unter PowerShell wird die Variable über `$env:DASHBOARD_SCREENSHOT_DIR = "artifacts/dashboard"` gesetzt.

[Lokale Umgebung](LOCAL_DEVELOPMENT.md) · [Komponenten](DASHBOARD_COMPONENTS.md) · [Datenverträge](DASHBOARD_DATA_CONTRACTS.md) · [Prüfbericht](../TEST_REPORT.md)

## Historische Übergabe an Task 09

Die Route `/universe` ist bereits registriert. Dashboard-Karten verlinken dorthin. Task 09 kann die bestehende Kategorie-API, Slugs, Hierarchie und die 24 Theme-Zuordnungen verwenden und festlegen, wie ausgewählte Kategorien im Wissensuniversum adressiert werden.
