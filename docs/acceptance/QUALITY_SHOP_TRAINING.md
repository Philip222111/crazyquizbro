# Spielauswahl, Training und Shop

Stand 16. Dezember 2026 · [Auftrag und Abnahmekriterien](../requirements/TASK_QUALITY_OVERHAUL.md). Die Prüfungen verwenden isolierte Gastdaten und Chromium. Die neuen Browsertests simulieren die API-Antworten. Die Preise, die Ausrüstung und die Spielwertung bestimmt weiterhin der Server.

## Start und Moduswahl

- Q3-004/005. Beim erneuten Laden nach einem Fehler bleibt die URL erhalten. Der Test löst einen Doppelklick aus und erwartet genau einen neuen Abruf. Bei einem späteren Fehler bleibt die gewählte Bot-Stärke erhalten.
- Q3-007/009. Das erste Schnellduell erklärt Gegner, Fragenzahl, Zeit und Rangwirkung. Nach einem erfolgreichen Start erscheint eine Kurzfassung. Bei der ersten Trainingswahl hat der Gaststart Vorrang. Ein früherer Besuch der Spielauswahl mit angemeldetem Konto gibt der Anmeldung Vorrang. Diese beiden Hinweise speichern nur je einen Wahrheitswert im Browser. Eine Prüfung mit fünf neuen Testpersonen steht aus.
- Q3-011/019–021/093. Die Übersicht benennt Zugang, Teamgrösse und Rangwirkung. Die gewählte Karte ist violett und unterstrichen. Der Modus steht in der Hauptüberschrift, der Rückweg daneben. Die vier aktiven Modusnamen und die URL-Auflösung liegen in `playMode.ts`. Der ältere Vorschaukatalog bleibt separat. Die Galerie wurde mit sechs Sprachen bei 320, 390, 768, 1280 und 1672 Pixeln sowie Fokus, reduzierter Bewegung und axe geprüft.
- Q3-022–025/094. `trainingSelection.ts` prüft gespeicherte Optionen, Varianten und Direktlinks. `LocalPlay.tsx` zeigt die Konfiguration. `useTrainingAvailability.ts` prüft den Fragenbestand des Kontos und der aktuellen Filter. Bei weniger als fünf passenden Fragen erscheint ein Wechsel nur nach erfolgreicher Prüfung eines breiteren Bestands. Ohne Bestand bleibt der Start gesperrt. Der Shop öffnet ein Training mit zehn Fragen. Für die optionale Bot-Steigerung gilt als klare Leistung ein gewonnener Fünf-Fragen-Zweikampf mit mindestens vier richtigen Antworten. Die normale Wiederholung bleibt bestehen.

## Shop und Coins

- Q3-072–075. Beide Einstiege nennen die Coin-Vorschau. Bei einem fehlgeschlagenen Schreibversuch liest der Client den Zustand erneut. Die Rückmeldung unterscheidet Besitz und angelegte Ausrüstung. Bei einem Lesefehler bleibt der letzte bestätigte Stand desselben Kontos als solcher gekennzeichnet. Der Speicher gilt nur innerhalb der laufenden Anwendung.
- Q3-076/077. Der Rückweg aus dem Spiel übernimmt den anprobierten Artikel aus dem Tab. Guthaben und Fehlbetrag kommen aus der erneuten Abfrage. Bei 390 × 800 Pixeln hat der Browser die erste Reihe oben und unten auf freie Klickflächen geprüft. Bei 320 × 740 Pixeln mit Systemfarben und 200 Prozent Schriftgrösse wurde die letzte Kategorie per Tastatur gewählt.
- Q3-078. Die Tabelle simuliert wiederholte, gleich gute Runden ohne Zeitüberschreitung. Ausgangsguthaben null. Je Zelle steht zuerst die Annahme für 40 Prozent richtige Antworten, danach jene für 80 Prozent. Für die Quizshow entsprechen diese Anteile sechs bzw. zwölf erreichten Stufen. Jede Preisschwelle wird unabhängig betrachtet. Wartezeiten, Abbrüche und reale Spielzeiten sind nicht erfasst.

| Modus | Fragen oder Stufen | Coins je Spiel | Spiele bis 20 Coins | Spiele bis 160 Coins |
| --- | ---: | ---: | ---: | ---: |
| Schnellduell oder Blitz | 5 | 32 / 44 | 1 / 1 | 5 / 4 |
| Training oder Online-Duell | 10 | 64 / 98 | 1 / 1 | 3 / 2 |
| Langes Training | 20 | 138 / 186 | 1 / 1 | 2 / 1 |
| Pyramide | 15 | 60 / 130 | 1 / 1 | 3 / 2 |

## Nachweise

Im Produktverzeichnis mit installiertem Workspace, gebautem Shared-Paket und Chromium:

```sh
node --experimental-strip-types --test tests/quality-shop-*.test.mjs
node --test tests/play-gallery.browser.mjs
node --test tests/quality-shop.browser.mjs
```

Der isolierte Galerietest, acht Konfigurations- und Inventartests und die drei gezielten Browserszenarien bestanden. Der erste Klicktest der Artikelreihe zeigte eine Überdeckung durch die Navigation. Nach kürzerer Darstellung und weniger oberem Abstand bestand die Wiederholung. Ein gesonderter Lauf von `solo-presets.browser.mjs` scheiterte zunächst an einem inkonsistenten Serverbuild, danach an mehreren aufklappbaren Elementen im Rückblick. Der übergreifende Prüflauf dokumentiert Wiederholungen mit korrigierter Oberfläche separat.

### Zeitmodell

Als Rechenbeispiel für die Zeit bis zum ersten und teuersten Einzelstück dienen Vorbereitung, vollständige Antwortzeit und Auflösung. Das Modell nimmt eine Antwort unmittelbar vor Fristende an. Im Training mit Bots ergeben sich drei Sekunden Vorbereitung und je 19 Sekunden pro Frage. Blitz verwendet je neun Sekunden. Reale schnelle Antworten können die Dauer verkürzen. Menü, Übertragung, Warteschlange und Spielersuche sind ausgenommen.

| Modus | Bis 20 Coins | Bis 160 Coins bei 40 % | Bis 160 Coins bei 80 % |
| --- | ---: | ---: | ---: |
| Blitz, 5 Fragen | 48 s | 240 s | 192 s |
| Schnellduell, 5 Fragen | 98 s | 490 s | 392 s |
| Bot-Training, 10 Fragen | 193 s | 579 s | 386 s |
| Bot-Training, 20 Fragen | 383 s | 766 s | 383 s |

## Tagesrätsel und Einstiegstipp

Q3-026 erhält bis einschliesslich 16. Dezember 2026 UTC die bisherige Erzeugung. Ab 17. Dezember 2026 ordnet der Server jedem UTC-Wochentag ein Lernziel zu. Die vier Antwortmöglichkeiten sind sprachneutral und ganzzahlig. Erst der Löse-Endpunkt liefert die richtige Position und die Rechnung. Danach zeigt die Oberfläche zusätzlich die passende Begründung in der aktuellen Sprache.

| UTC-Tag | Aufgabe | Regel |
| --- | --- | --- |
| Montag | Kristalle sammeln | Menge pro Planet mal Anzahl der Planeten |
| Dienstag | Kalenderwissen | Zwölf Monate je Jahr plus Restmonate |
| Mittwoch | Warteschlange | Vorne und hinten Wartende plus Nova selbst |
| Donnerstag | Kristalle verteilen | Gesamtzahl durch Anzahl der Schiffe |
| Freitag | Geometrie | Im ebenen Dreieck zwei bekannte Innenwinkel von 180 Grad abziehen |
| Samstag | Flugzeit | Rundenzeit mal Runden plus eine Pause |
| Sonntag | Verdopplung | Vom Zeitpunkt vollständiger Füllung ein Verdopplungsintervall zurückgehen |

Q3-027 behandelt das Rätsel weiterhin als Übung. Die Antwort bleibt im Sitzungsspeicher des jeweiligen Tabs, getrennt nach Konto. Der Wechsel um Mitternacht UTC erscheint mit lokalem Datum, Uhrzeit und Zeitzone. Neue, unabhängig geöffnete Tabs können die Aufgabe wiederholen. Duplizierte Tabs können die ursprünglichen Sitzungsdaten übernehmen. Die Übung verändert weder Rang noch Coins.

Q3-028 führt beim ersten Besuch vor einem Duell mit einer Erklärung zur ersten verbindlichen Antwort und zum Zeitpunkt der Auflösung in das Spiel ein. Danach gilt die gemischte Liste der 100 vorgegebenen Tipps. Bei deaktiviertem Browserspeicher kann die Einführung beim nächsten Laden erneut erscheinen.

Die beiden Tests in `tests/quality-daily.test.mjs` vergleichen drei alte Tagesaufgaben und 730 aufeinanderfolgende UTC-Tage. Sie prüfen eindeutige Optionen, die Sollwerte der sieben Aufgaben und den getrennten Lösungskanal. Der Chromium-Test `tests/quality-daily.browser.mjs` bestand bei 390 × 844 Pixeln mit reduzierter Bewegung, je zwei Tabs in Los Angeles und Tokio, simuliertem UTC-Wechsel, Neuladen, erstem Tipp und Fokus nach manueller Weiterschaltung. Der Test verwendet den echten Generator hinter simulierten API-Aufrufen. Eine unabhängige redaktionelle Prüfung der Erklärungen in allen Sprachen steht aus. Der separate Tastaturtest Q3-108 für den Shop bestand mit 200 Prozent Textgrösse und Systemfarben bei 390 × 844 Pixeln.
