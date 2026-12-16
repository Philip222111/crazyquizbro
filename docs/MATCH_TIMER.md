# Anzeige der Serverzeit

Der Server setzt Öffnung und Deadline anhand der autoritativen Datenbankuhr. Der Browser nimmt serverTime aus dem Snapshot und korrigiert den Anzeigeschätzwert mit der halben gemessenen Roundtrip-Zeit. performance.now liefert danach die verstrichene lokale Dauer unabhängig von der Geräteuhr. Der nächste Snapshot aktualisiert den Schätzwert.

Der Timer verwendet einen kleinen, getrennt gerenderten Balken und zeigt volle Sekunden. Warnfarben wechseln bei 40 und 15 Prozent Restzeit. Bei null sperrt der Client lediglich neue Eingaben und fordert einen neuen Snapshot an. Auflösung, Timeout und die Gültigkeit einer Antwort hängen allein vom Server ab.

Eine unsichtbare Seite pausiert dekorative Aktualisierungen. Beim Sichtbarwerden werden Zeit und Matchzustand erneut gelesen. Der Countdown zählt bis zur geplanten Serveröffnung und kann bis zur Bestätigung der Engine kurz GO anzeigen.
