# Audiosystem

Audio ist beim ersten Besuch deaktiviert. Einstellungen bieten Gesamtlautstärke, UI-, Spiel- und Musikkanal, Stummschaltung und zwei echte Testtöne. Die Einstellungen liegen lokal unter `mindclash.audio`. Ein Audiokontext wird erst durch eine Soundaktion bei aktivem Audio erzeugt. Bei eingeschränkter Browserunterstützung bleibt die Oberfläche bedienbar und der Testton gibt einen verständlichen Status aus.

`AudioService` verwaltet einen Web-Audio-Kontext, Gain-Kanäle, Hüllkurven und Ressourcenfreigabe. Wiederholte Auslöser haben begrenzte Frequenz und Stimmenanzahl. Ein verborgenes Dokument pausiert Audio. Beim Verlassen der Seite wird der Kontext geschlossen. Produktive UI-Ereignisse umfassen Aktivierung, Menü, Bestätigung sowie Auswahl von Planet, Favorit, Loadout und Roulette.

Hintergrundszenen unterstützen Menü, Universum, Lobby, Draft, Match, Conquest und Resultate. Der Adapter akzeptiert pro Szene optionale Musik- und Atmosphärenlader, lädt diese beim Bedarf und wechselt mit kurzer Überblendung. Der aktuelle Anwendungskatalog enthält keine Hintergrundstücke. Der Musikregler steuert den zugehörigen Gain-Kanal.

Alle Effekte stammen aus projekteigenem Code. `cues.ts` beschreibt Frequenzen und zeitliche Hüllkurven für Synthese im Browser. Der Task fügt keine Audio-Dateien, Samples, Fremdkompositionen oder zugehörigen Drittanbieter-Lizenzen hinzu. Spielsignale für kommende Aufgaben sind im Entwicklungsbereich einzeln probehörbar.
