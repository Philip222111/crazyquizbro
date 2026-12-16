# Antwortannahme und Auswertung

Eine verbindliche Single-Choice-Antwort enthält genau die UUID der sichtbaren Option und eine UUID zur Wiederholungssicherung. Die Sitzung bestimmt die Teilnehmeridentität. Der Server sperrt die Matchzeile, prüft aktuelle Runde, Zeitfenster und die fixierte Optionsliste und speichert höchstens Versuch 1.

Eine Wiederholung derselben akzeptierten Anfrage gibt dieselbe Matchversion zurück. Andere Payload-Daten bei derselben Anfragekennung ergeben `GAME_REQUEST_CONFLICT`. Eine zweite gültige Anfrage mit neuer Kennung ergibt innerhalb des geöffneten Fensters `GAME_ANSWER_SUBMITTED`.

Bis zum Ende der Runde bleibt die Auswertung offen. Ein fehlender Eintrag erhält beim Schliessen `TIMEOUT`. Gespeicherte Antworten erhalten `CORRECT` oder `INCORRECT`. Antwortdauer ist die Differenz zwischen tatsächlicher serverseitiger Öffnung und Annahme. Timeout hat im öffentlichen Vertrag keine Antwortdauer und keine gewählte Option.

Die öffentliche Auflösung enthält die richtige Options-ID, die Erklärung und das eigene Ergebnis. Andere Antworten bleiben privat. Die Engine fasst Ergebniszahlen und Matchpunkte pro Teilnehmer zusammen. [Deadline-Regeln](GAME_TIME_AUTHORITY.md) · [Scoring](SCORING_ENGINE.md)
