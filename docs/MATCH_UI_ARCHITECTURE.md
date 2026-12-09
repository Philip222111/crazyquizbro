# Architektur der Matchoberfläche

Die eigenständige, lazy-geladene Route /match/:matchId verwendet den bestehenden AuthProvider und eine kompakte Matchnavigation. useMatch verwaltet ausschliesslich autorisierte Snapshots, Bestätigungen und Matchresultate. Die Engine aus Task 16 bewertet weiterhin Fristen, Eingaben und Zustandsübergänge. Task 17 liefert die Scoring-Regeln, Rundenbelege und Platzierungen.

GET /api/v1/matches/:matchId liefert zusätzlich eine Projektion mit Spielsituation, sicheren Profilfeldern, eigenen Rundenresultaten, Rundenkategorie sowie zulässigen Host-Aktionen. Raumeintritt, Bereitschaft, Start, Antwort und Abbruch bleiben dieselben geschützten POST-Routen. GET /api/v1/matches/:matchId/result liefert die autoritative Schlussabrechnung. Datenbankschema und Matchregeln verwenden den Vorgängerstand.

Das Entwicklungslabor /dev/match-ui erstellt Einzelspieler-Referenzmatches mit tatsächlich publizierten Fragen. Produktions-Builds sparen diese Route aus. Die Game Engine und die Match-Events sind über GAME_ENGINE_ENABLED ausschliesslich in Entwicklung und Test freischaltbar.

[Komponenten](MATCH_UI_COMPONENTS.md) · [Status und Wiederherstellung](MATCH_UI_STATE.md) · [Echtzeitkanal](MATCH_UI_REALTIME.md)
