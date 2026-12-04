# Dashboard-Komponenten

Die Implementierung liegt in `apps/web/src/dashboard/`. Die Module verwenden UI-Bausteine aus dem vorhandenen Designsystem.

| Komponente | Aufgabe |
| --- | --- |
| `Dashboard`, `DashboardHero` | Gemeinsame Gast- und Vorschau-Ansicht, begrüssungsabhängiger Hero, lokale Darstellungsoption und Widget-Fehlergrenzen |
| `QuickPlaySection`, `QuickPlayCard`, `GameModeShowcase` | Schnellzugriff, Modusformat, optionale Dauer, Verfügbarkeit und Karte. Das Showcase wird auch unter `/play` eingesetzt. |
| `KnowledgeDiscovery` | Echte Kategorieabfrage mit Themenkarten, Ladezustand, leerem Katalog, Offlinezustand sowie Wiederholung nach Fehler |
| `PlayerProgress`, `DailyChallenges` | Gastdarstellung oder übergebene Rang-, XP-, Meisterschafts- und Herausforderungsdaten |
| `MatchHistoryPreview`, `SocialPreview` | Ergebniszusammenfassung mit optionalem Bericht sowie Avatar, Präsenz, Aktivitäten und Einladungsstatus |
| `KnowledgeDnaPreview`, `TrainingPreview`, `EventPreview` | Geordnete Kategoriequoten mit Antwortzeiten und Entwicklung, Trainingsbereiche und zeitgebundene Events |
| `UpdateFeed` und Verbindungsstatus | Kuratierte öffentliche Produktmeldung und aus der Application Shell übernommener Systemstatus |

Eine Kartenaktion ist ein einzelner Link. Geplante Modi führen zu ihrer Beschreibung und verwenden dieselbe Verfügbarkeitsanzeige auf Dashboard, Spielübersicht und Detailroute. Fehler beim Abruf der Kategorien bleiben im Widget. Der Rest der Navigation bleibt bedienbar.
