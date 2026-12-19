# AUD19 · Persönliche Ziele und Lernen

Stand 20.12.2026. Der [Auftrag](../requirements/TASK_AUDIT_19.md) umfasst K01–19. Umsetzung in ddab115, 5fd4825 und 1c70915. Die folgenden Schwellen sind lokale Produktentscheidungen im delegierten Umfang. [K08 Shop](AUDIT_ONLINE.md) und [K16–19 Reaktionen, Welten, Ton und Bots](AUDIT_UI.md) sind getrennt nachgewiesen.

## K01–K03 · Ziele

Das eigene Konto erhält nach Anmeldung drei sichtbare, rein kosmetische Sterne. Für den Tagesstern zählt ein bestätigtes Training oder Duell, für die Wochensterne zählen drei verschiedene Spieltage und drei Welten. Die Tagesauswahl wechselt anhand des UTC-Datums zwischen Welten mit mindestens fünf Aufgaben in der aktiven Sprache. Für die Themenbreite wird wenn möglich eine noch unbesuchte Welt vorgeschlagen. Das Ziel akzeptiert auch eine andere geeignete Runde. Ein Themenlink startet die Konfiguration mit fünf Fragen und allen Stufen. Ohne Bestand bleibt der Weg zur manuellen Auswahl offen. Das aktuelle Tagesrätsel und das Schnellduell für Gäste bleiben erhalten.

Tageswechsel ist 00 Uhr UTC, Wochenbeginn Montag. Eine aktive Ansicht fragt beim Wechsel und bei erneuter Sichtbarkeit den Stand ab. Es entstehen keine zusätzlichen Buchungen. Mehrere Clients lesen denselben Abschlussstand aus den persönlichen Resultaten. Ein verspäteter Abruf ändert die Zuordnung zum Tag des Spielendes nicht. Dieselbe Partie kann nur einmal in die Auswertung eingehen. Bei einem Fehler wird eine erneute Abfrage angeboten. Ein Kontowechsel verwirft den vorherigen Lesestand.

## K04, K09, K10 und K15 · Themen

Die Auswertung ordnet das Ergebnis der Welt der gespielten Runde zu. Die Themenzahl misst unterschiedliche Kategorien. Für die Trefferquote zählt pro kanonischer Faktenkennung der jüngste Erstversuch eines abgeschlossenen Spiels, einschliesslich Zeitüberschreitungen. Alias und gebundene Kennungen führen Übersetzungen zusammen. Die Zahlen beziehen sich auf die gesamte eigene Spielhistorie mit diesen Antworten. Der Nenner ist unabhängig von der aktuellen Kataloggrösse. Die vorhandene Statistik aller Antwortversuche bleibt separat erhalten.

Unter zehn Fakten ist die Quote vorläufig. Die Empfehlung wählt die niedrigste Quote unter spielbaren Welten ab zehn Fakten, bei Gleichstand die grössere Stichprobe. Thema und Länge sind änderbar. Die Spiellogik prüft den aktuellen Bestand erneut. Fehlen ausreichende Daten, führt ein neutraler Link zur Auswahl. «Beherrscht» verlangt mindestens 80 Prozent richtige Fakten, zehn im aktuellen Index verschiedene Familien und drei abgeschlossene Spiele. Der letzte Übungszeitpunkt ist sichtbar. Unbekannte Familien fallen auf die Faktenkennung zurück. Die Vollständigkeit des redaktionellen Familienindex wirkt sich deshalb auf die Qualität der Aussage aus. Über den Rückblick im Ergebnis sind die Erklärungen wieder erreichbar.

## K05–K07 · Auszeichnungen und Rang

Die Auswahl verwendet die vorhandenen Meilensteine für erste richtige Antwort, Serie, Themenbreite, Pyramide und Siege. Eine Vorschau zeigt Ziele und verbleibende Schritte. Nur erworbene Titel sind auswählbar. Die Auswahl bleibt pro Konto im lokalen Browser. Bei gesperrtem Speicher gilt sie für die aktuelle Ansicht. Zusätzlich zählt das Profil perfekte Partien ab fünf Treffern ohne Fehler und Timeouts. Es entstehen weder zusätzliche XP noch Coins oder Vorteile in der Suche.

Für Training, Ranked und Unranked bestimmt die letzte Partie je Modus die Vergleichsgruppe. Massgeblich sind Regelversion, Wertungsversion und Konfiguration inklusive Länge und Zeit, ausgenommen Sprache, Direktstart und Lobbykennzeichen. Bei Gleichstand bleibt der frühere Rekord erhalten. Für die Pyramide zählen Stufen bei gleichem Zeitplan, gleichen Welten, Jokern und Sicherungen. Neue Quizshow-Ergebnisse halten die Regeln ohne Lösungen im vorhandenen Ergebnisdatensatz fest. Historische Ergebnisse ohne diese Angaben bleiben in der Historie. Nur eine Verbesserung gegenüber einem vorherigen Versuch löst die Rekordreaktion aus.

Die Ansicht unterscheidet laufende Woche, letzte 30 UTC-Kalendertage und laufendes Quartal. Die Saison beginnt bei 1’000. Das Ziel sind drei gewertete Siege. Der Platz wird nur bei vorhandener öffentlicher Wertung gezeigt. Der Saisonplatz stammt aus der bestehenden persönlichen Saisonabfrage. Ein leeres Intervall und eine geringe Stichprobe werden gekennzeichnet. Die interne Anzeige verändert weder die Rangliste noch die Freigabe des Profils.

## K11–K14 · Wiederholung und Tempo

Die serverseitige Fälligkeit folgt ausschliesslich eigenen, abgeschlossenen Trainings- und Duellantworten. Ein Fehler oder Timeout macht den Fakt sofort fällig. Nach dem ersten, zweiten und dritten Treffer seit dem Fehler vergehen jeweils 24, 72 und 168 Stunden ab dem letzten Spielende. Der vierte Treffer entfernt den Fakt aus dem Plan. Ein weiterer Fehler beginnt von vorn. Reguläre Antworten wirken ebenfalls auf die Lernhistorie. Das bisherige Fehlertraining bleibt erhalten. Die neue Option ist auf Solo-Fehlertraining beschränkt. Der Server bindet bei einem neuen Start ausschliesslich verfügbare, aktuelle Fassungen in der gewählten Sprache. Ein abgebrochener Durchgang zählt nicht.

Das Ergebnis trennt Fehler und abgelaufene Zeit. Bei der neuen Übung werden ein bis fünf verfügbare Aufgaben verwendet. Bereits gespielte Fragen werden absichtlich erneut zugelassen. Ein erneuter Klick während des Starts wird ignoriert. Bei unklarer Antwort bleibt die Befehlskennung für denselben Versuch erhalten. Bei fehlenden Aufgaben zeigt die Ansicht einen entsprechenden Hinweis. Der Wechsel zu anderem Training, die normale Wiederholung und die Rückkehr bleiben verfügbar. Die Quizshow hat eigene Stufen und wird nicht in die Einzelantwortstatistik gemischt.

Für das Tempo wird der diskrete Median der vom Server gemessenen Antwortzeiten der letzten 30 UTC-Kalendertage pro Modus und Zeitlimit ausgegeben. Falsche Antworten sind in der Zahl der Eingaben enthalten und einzeln ausgewiesen. Timeouts stehen separat und verändern den Median nicht. Bei fünf Eingaben mit 102, 102, 450, 1’300 und 9’998 ms betrug das Ergebnis 450 ms. Der Hinweis auf mögliche Verzögerungen durch die Verbindung ist sichtbar.

## Ausgeführte Prüfungen

- [Vier Regeltests](../../tests/learning.test.mjs) für UTC-Grenzen, sichere Moduswahl, Rangwerte und Beherrschung bestanden.
- [Training](../../tests/training.integration.mjs) und [Rang](../../tests/quality-ranking.integration.mjs) zusammen 6/6. Für die Zeitsprünge liefen beide synthetischen Sitzungen über den gesamten Testzeitraum. Ein fehlerhafter Testdatensatz ohne Ersteller wurde vom Schema zurückgewiesen und korrigiert. Wiederholungen vor, an und nach den Fristen, anderes Konto, Sprache, zurückgezogene Frage, Ranggleichstand, neue Regeln, Saisonbasis und private Quizshow-Rekorde bestanden.
- [Lernansichten](../../tests/learning.browser.mjs) mit kontrollierten Serverantworten in en, de, fr, it, es und pt bei 320 bis 1’280 Pixeln. Hauptablauf in Chromium, Firefox und WebKit bestanden. Zusätzlicher Chromium-Test mit zwei Tabs, Neuladen und Pacific/Auckland beim Wechsel von Sonntag auf Montag. Die gemeinsame Wiederholung mit Hilfe und Bildprüfungen bestand 9/9.
- [Echtes Testduell](../../tests/training.browser.mjs) mit dem lokalen Dienst und temporärem Konto. Der erste Versuch zeigte eine fehlende Funktionsabfrage ausserhalb der normalen Navigation. Nach Ergänzung auf der Ergebnisseite bestand der Test mit Fokus im Rückblick, einer falschen und einer ausgelassenen Frage. Nur diese beiden Aufgaben lagen im neuen Match vor. Vor der Auflösung war keine Lösung eingeblendet.

Für die Wiederholung die isolierten Dienste starten, das Projekt bauen und den folgenden Befehl im Projektverzeichnis ausführen.

~~~powershell
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/learning.test.mjs tests/training.integration.mjs tests/quality-ranking.integration.mjs tests/learning.browser.mjs tests/training.browser.mjs
~~~
