# Bot Engine

Die Engine legt Bots als MatchParticipant mit kind BOT und ohne playerId an. Match-Erstellung fixiert Profilkennung, Version, Parameter und privaten Zufallsseed. Der Planner simuliert Wissen aus Frageschwierigkeit, Themenprofil und Risikoverhalten. Er recherchiert keine Inhalte. Zur geplanten Zeit akzeptiert die zentrale Antwortlogik die zulässige Option, die anschliessend denselben Auswertungs- und Scoring-Pfad wie menschliche Antworten durchläuft.

Bot-Antworten erzeugen neutrale Fortschrittsereignisse. Sichtbare Zustände werden aus tatsächlich verbuchten Antworten abgeleitet. Die öffentliche Matchansicht enthält Profil, Schwierigkeit, Verhalten und bestätigte Werte. [Planung](BOT_SCHEDULER.md) · [Sicherheit](TRAINING_SECURITY.md)
