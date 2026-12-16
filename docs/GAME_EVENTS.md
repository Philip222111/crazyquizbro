# Matchereignisse

Die Engine schreibt je Zustandsänderung ein oder mehrere Ereignisse atomar mit dem Match. Jedes Ereignis besitzt eine UUID, den Matchbezug, optional eine Runden-ID, die fortlaufende Matchversion, Ereignistyp, Datenbankzeit und Schemaversion 1.

`GET /api/v1/matches/:matchId/events?after=<version>` liefert bis zu 100 freigegebene Ereignisse in aufsteigender Version. `ANSWER_ACCEPTED` bleibt intern. Lücken in der sichtbaren Folge sind möglich. Clients können anhand der Version einen aktuellen Snapshot nachladen. Das Journal enthält keine Frageinhalte, Optionen, Lösungen oder Spielerprofile.

Task 18 bindet das Journal zusätzlich an den bestehenden authentifizierten Socket.IO-Namespace an. Bei Wiederholungen ermöglichen Ereignis-ID und Version Deduplizierung. Persistierte Ereignisse sind nach Prozessneustart erneut lesbar. Eine Garantie für genau einmal zugestellte Netzwerkereignisse gibt es erst mit einem entsprechenden Transportprotokoll. [Match-Echtzeitkanal](MATCH_UI_REALTIME.md)
