# Visuelle Prüfung · 10. Dezember 2026

Grundlage sind gerenderte Oberflächen auf demselben Windows-Rechner. Als Ausgangspunkt dient der Entwicklungsstand 07df4f4. Gastaufnahmen verwenden eine kontrollierte Störung, Fachaufnahmen synthetische Konten, Testdatenbanken oder ausdrücklich eingerichtete Browser-Fixtures. Aufnahmen mit dem Präfix admin zeigen eine isolierte visuelle Testidentität. Die servergestützten Fachsuiten prüfen die entsprechenden Berechtigungen und Mutationen unabhängig davon.

| Aufgabe | Beobachtung im Ausgangsstand | Änderung und erneute Prüfung |
| --- | --- | --- |
| Eine Runde finden | Das Emblem überlagert im mobilen Begrüssungsblock die Überschrift. Der erste Button öffnet den Moduskatalog. Das Training folgt an zweiter Stelle. [Vorher](evidence/before/dashboard-guest-390.png) | Der erste Button öffnet den Trainer. Der Einstieg benötigt auf dem schmalen Bildschirm weniger Höhe. [Nachher](evidence/after/dashboard-guest-390.png) |
| Welten entdecken | Welt-Embleme, Verbindungslinien und Farbakzente konkurrieren um Aufmerksamkeit. Namen tragen einen grossen Teil der Orientierung. [Vorher](evidence/before/world-map-1440.png) | A1 bis F4 bezeichnen Kategoriepositionen in sechs Sektoren. Namen bleiben im Kartenbild lesbar, Auswahl und Navigation besitzen eigene Bedienelemente. [Nachher](evidence/after/world-map-1440.png) |
| Gegner und Modus wählen | Der Vorbereitungsbereich setzt mehrere grosse Flächen vor die Einstellungen. [Vorher](evidence/before/training/01-desktop-trainingszentrum.png) | Die Auswahl steht in einer kompakten Arbeitsfläche. Ein gewählter Gegner erhält eine Kennzeichnung und ein aufklappbares Vergleichsangebot. [Bot-Auswahl](evidence/after/training/05-bot-auswahl.png) |
| Eine Frage auflösen | Zeit, Ergebnis und Teilnehmer sind in eigenen stark gerahmten Bereichen verteilt. [Vorher](evidence/before/match-ui/05-desktop-richtig.png) | Das Ergebnis markiert die Runde im Fortschrittsstreifen. Die Auflösung zeigt Antwortzeit, Erläuterung und bestätigte Punkte. [Nachher](evidence/after/match-ui/05-desktop-richtig.png) |
| Eine Revision finden | Die Navigation verbraucht mobil einen grossen Teil der Ansicht. Bei Tabellen verlieren lange Bezeichnungen ihre Lesbarkeit. [Vorher](evidence/before/admin-questions-390.png) | Mobile Verzeichnisnavigation, kompakte Filter und horizontal begrenzte Datentabelle. [Nachher](evidence/after/admin-questions-390.png) |

## Zwei Überarbeitungsschleifen

Im ersten Umsetzungsstand beanspruchte der Dashboard-Einstieg weniger Höhe, wiederholte jedoch den Zugang zum Wissensuniversum und zeigte dieselbe Verbindungsinformation erneut als Karte. Die zweite Fassung entfernt diese doppelten Wege, nennt die erste Aufgabe „Quick start“ und verknüpft die kompakte Darstellung mit dem Katalog. Der Test für helle Oberflächen deckte ausserdem eine dunkle Füllung bei sekundären Buttons und schwachen Kontrast von Rangnamen auf. Die Korrektur erfolgte an den gemeinsamen Komponenten.

Im Match blieb nach der ersten Umstellung die Zeitanzeige nach der Auflösung missverständlich. Die zweite Fassung ersetzt sie am selben Ort durch die bestätigte Antwortzeit. Tastenziffern sind dem Antworttext typografisch untergeordnet. Die getrennte Prozessführung in der Administration führte im mobilen Header zunächst zu einer zusätzlichen Sicherheitsleiste. Die zweite Fassung integriert den sicheren Einstieg in die Kopfzeile. [Zwischenstände](evidence/iteration-1)

## Gewichtete Entwurfsbewertung

Subjektive Sichtprüfung von Gast-, Spiel- und Redaktionsabläufen. Der Summenwert ist die Summe aus Note mal Prozentgewicht geteilt durch zehn.

| Kriterium | Gewicht | Vorher /10 | Nachher /10 | Begründung |
| --- | ---: | ---: | ---: | --- |
| Identität | 15 | 5 | 8 | Das Emblem dominierte den Einstieg. Registerkoordinaten und Rundenstreifen geben Orientierung auch ohne Marke. |
| Hierarchie | 12 | 5 | 9 | Der verfügbare Trainingsweg ist zuerst erreichbar. Die Matchauflösung konkurriert auf kleinen Geräten weiterhin mit mehreren Detailwerten. |
| Typografie | 8 | 6 | 8 | Stabile Ziffern und ruhigere Titel. Kleine Metadaten im Katalog verdienen weitere Beobachtung. |
| Farbe | 7 | 5 | 8 | Petrol bezeichnet Aktionen. Die dunkle Matchfläche hebt Fragen hervor. Themenfarben treten im grossen Weltregister stellenweise noch zurück. |
| Komponenten | 10 | 6 | 8 | Auswahl, Tabellen und Dialoge teilen Komponenten. Fachbereiche haben weiterhin eigene Layoutregeln. |
| Abstände und Dichte | 7 | 5 | 8 | Der mobile Einstieg gewinnt sichtbare Handlungsmöglichkeiten. Dichte Tabellen erfordern seitliches Scrollen. |
| Benutzerführung | 15 | 5 | 9 | Training ist direkt erreichbar, Optionen und Redaktion richten sich nach der nächsten Entscheidung. Geplante Informationen bleiben per Direktlink erreichbar. |
| Interaktion und Zustände | 10 | 7 | 8 | Serverseitige Antwortannahme und Feedback bleiben getrennt. Fehlerzustände und erneute Versuche sind sichtbar. |
| Responsivität und Zugänglichkeit | 8 | 6 | 7 | Kontrollen, Fokus und Tabellen wurden im Browser geprüft. Physische Geräte und Screenreader sind offen. |
| Texte und Glaubwürdigkeit | 8 | 6 | 8 | Keine Begrüssungswerbung im Einstieg. Fachbegriffe und längere Verwaltungsbeschriftungen bleiben anspruchsvoll. |

Vorher **55,4/100**, nachher **81,9/100**. Das empfohlene Ziel von 85 Punkten bleibt offen. Eine höhere Wertung erfordert über die technische Prüfung hinaus Beobachtungen darüber, ob neue Spieler die Registerkennung verstehen und Redakteure längere Tabellen auf kleinen Geräten effizient bedienen können.
