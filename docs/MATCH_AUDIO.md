# Match-Audio

Der bestehende AudioService erzeugt die kurzen Spieltöne mit eigenen Web-Audio-Oszillatoren. Die Matchansicht verwendet die vorhandenen Szenen, Lautstärke-Kanäle, Master-Lautstärke und Stummschaltung. Vor der ersten zulässigen Interaktion gibt es keine automatischen Spieltöne. Musik ist in der vorhandenen Audioarchitektur konfigurierbar. Der Referenzmodus lädt keine Musikstücke.

Signalquellen sind Matchstart, Countdown, neue Frage, Auswahl, gespeicherte Antwort, Zeitwarnung, Auflösung, Combo und Matchende. Die neutrale Bestätigung einer Antwort verwendet für alle Optionen dasselbe Signal. Zur Auflösung wird der Ton aus dem bestätigten Resultat gewählt. Wiederholte Snapshots, wiederholte Events und die erste Wiederherstellung eines Matches geben die vorherigen Töne nicht erneut aus.
