# Application Shell

`apps/web/src/app/Shell.tsx` hält Navigation und Kopfzeile beim Seitenwechsel montiert. Der Router rendert den Seiteninhalt im Hauptbereich, aktualisiert Titel und Fokus und setzt die Scrollposition zurück. Ein Sprunglink führt direkt zum Inhalt.

Der Gastzustand ist ohne Konto verwendbar. Die Kopfzeile zeigt den Browser-Netzstatus und das Ergebnis der Health-Abfrage. Der Systembereich enthält den vorhandenen API-Client mit Wiederholung, Version und Kategorien. Bei fehlendem Backend bleiben die übrigen Routen erreichbar.

Sidebar, reduzierte Animationen und reduzierte Lichteffekte werden unter `mindclash.display` im Browser gespeichert. Falls der Speicher nicht verfügbar ist, gelten die Einstellungen für die laufende Sitzung. Das vorbereitete MatchLayout hat eine eigene Kopfzeile, einen Statusplatz und einen Inhaltsbereich. Es wird erst mit echten Matches angebunden.

Für spätere Sitzungen sind Gast, authentifizierter Spieler und Administrator getrennte Zustände. Heute stellt die Oberfläche nur den Gast dar. Kontodaten, administrative Berechtigungen und Abmeldung benötigen die serverseitig bestätigte Sitzung.
