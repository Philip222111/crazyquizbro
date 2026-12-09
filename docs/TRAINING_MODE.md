# Trainingszentrum

Unter /training stehen Solo-Training, entspanntes Training, Themenmeisterschaft, Schwierigkeits-Challenge, Bot-Duell und Bot-Arena zur Verfügung, sobald TRAINING_ENABLED aktiv ist und für die gewählte Konfiguration ausreichend Fragen freigegeben sind. Dashboard, Spielmodusübersicht und Wissensuniversum verlinken in diese Ansicht. Der bisherige Match-Fokusmodus übernimmt Vorbereitung, Fragen, Auflösung und Resultat.

Fragen und Scoring stammen aus derselben Engine wie der Referenzmodus. Die Arena fasst einen Menschen und zwei bis drei Bots. Ein Duell enthält genau einen Bot. Alle Trainingsmatches sind in der Datenbank als TRAINING und ungewertet gekennzeichnet. Der Abschluss erzeugt TRAINING_COMPLETED als Erweiterungspunkt für spätere Fortschrittsfunktionen.

Die Trainings-API liegt unter /api/v1/training. GET /catalog und /statistics liefern Registry und eigene Statistik. POST /availability prüft den Fragenbestand. POST /matches erstellt einen Match und POST /matches/:matchId/repeat wiederholt eine abgeschlossene eigene Konfiguration. Der aktive Match verwendet die vorhandenen Endpunkte unter /api/v1/matches.

Das entspannte Solo-Training verwendet zwei Minuten pro Frage, Pure Accuracy und mindestens acht Sekunden für die Auflösung. Die angenommene Antwort schliesst das Fenster serverseitig vorzeitig. Ohne Antwort greift die normale Deadline. [Konfiguration](TRAINING_CONFIGURATION.md) · [Einstieg](TRAINING_TESTING.md)
