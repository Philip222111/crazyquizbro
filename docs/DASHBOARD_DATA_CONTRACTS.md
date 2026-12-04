# Dashboard-Datenverträge

| Quelle | Verwendung |
| --- | --- |
| `GET /api/v1/categories?level=root&sort=order&limit=6` | Der vorhandene API-Client validiert die Antwort mit seiner Kategorie-Decodierung. Dashboard-Karten verwenden `PublicCategory` aus dem Shared-Paket und das Theme zum Kategorie-Slug. |
| `GET /api/health` und Browser-Netzzustand | Die Shell prüft alle 30 Sekunden und bei Verbindungswechsel. Das Dashboard nutzt denselben Zustand. Die Kategorieabfrage läuft unabhängig davon und wird bei Offline-Wechsel oder Verlassen der Route abgebrochen. |
| `catalog.ts`, `availability.ts` | Ein Moduskatalog für Informationsrouten und Karten. Statuswerte sind `AVAILABLE`, `IN_DEVELOPMENT`, `PLANNED` und `TEMPORARILY_UNAVAILABLE`. |
| `publicUpdates` in `DashboardPage.tsx` | Explizit für die öffentliche Anzeige formulierte Produktinformation. |
| `dev/DashboardPreview.tsx` | Beispielspieler und Beispielaktivitäten. Die Route und das Modul sind im Produktionsbuild ausgeschlossen. |
| `localStorage` | Nur die Darstellungsoption `mindclash.dashboard.compact`. |

`contracts.ts` hält Darstellungstypen für Besucher, Spieler, Herausforderung, Match, Freunde, Wissens-DNA und Events. `WidgetData<T>` modelliert Lade-, Fehler-, Nichtverfügbarkeits- und Ergebniszustände. Eine leere Ergebnisliste ist ein eigener Darstellungsfall. Persönliche Werte werden aus übergebenen Daten dargestellt. In der Hauptroute ist der Besucher ein Gast.

Künftige Anbieter stammen aus Konten (Task 11), Darstellungseinstellungen (Task 12), Trainings- und Fortschrittsfunktionen, Wissens-DNA (Task 32), Matchhistorie (Task 33), sozialen Funktionen (Task 46) und Events (Task 55). REST und WebSockets bleiben die bestehenden Integrationspfade. Der Modusstatus in der Oberfläche ist eine Produktinformation. Künftige spielentscheidende Aktionen erfordern serverseitige Prüfung.
