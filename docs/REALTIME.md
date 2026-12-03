# Echtzeitbetrieb

Zwei NestJS-Prozesse können einen namensgleichen technischen Raum über den Socket.IO-Redis-Adapter bedienen. Die Server prüfen Origin, Sitzung, Eigentümer, Mitgliedschaft und Eingabe. Ein Redis-Ausfall trennt betroffene Verbindungen. Die Liveness bleibt verfügbar und die Readiness meldet den Ausfall. Nach der Wiederherstellung können Clients ihre Sitzung innerhalb ihrer Gültigkeit fortsetzen. Die Socket-Labortests starten eigenständige Prozesse und unterbrechen gezielt den lokalen Transport. [Prüfbefehle](LOCAL_DEVELOPMENT.md) · [Ereignisse](WEBSOCKET_PROTOCOL.md)
