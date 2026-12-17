# Ranglisten und Spielersuche

Stand 16. Dezember 2026 auf `feat/quality-overhaul`, Basis `bf48fa2`. Die Messungen stammen aus isolierten, lokal erzeugten Testschemas. Sie sind keine Messwerte des öffentlichen Betriebs.

## Q3-055, Q3-089 und Q3-097

Die Suche prüft in der gesperrten Transaktion bis zu vier Seiten mit je 64 Kandidaten. Die Sortierung nach Einreihungszeit und Konto-ID bleibt über Seitengrenzen erhalten. Blockierungen, Sprache und die maximale Differenz von 250 Punkten beziehen bereits gewählte Mitspieler ein. Eine gruppierte Abfrage ersetzt die einzelweisen Abfragen nach aktiven Onlinematches und Mitgliedschaften. Unmittelbar vor dem Anlegen eines Matches prüft der Server erneut Warteschlange, Frist, Profilfreigabe und Mitgliedschaften.

Im Integrationstest war der 65. Kandidat geeignet. Vor ihm standen zunächst 64 Spieler ohne gemeinsamen Fragenpool, dann 64 blockierte Spieler. Die erste Suche benötigte bis einschliesslich Auswahl sieben Datenbankabfragen. Im ursprünglichen Ablauf entstanden für 64 nicht blockierte, inaktive Kandidaten allein 128 einzelne Mitgliedschaftsprüfungen. Zwei gleichzeitige Anmeldungen desselben Spielers lieferten im Test dieselbe Match-ID und genau eine Partie. Für Kandidaten nach Position 256 gibt es keine Garantie.

## Q3-056

Die Simulation erzeugte mit Startwert 56 je Teamformat 2.000 Suchende im Abstand von einer bis zwölf Sekunden. Alle waren in einem gemeinsamen Sprachpool und hatten zwischen 700 und 1.499 Punkte. Die Simulation berücksichtigte die Suchfrist von 180 Sekunden und maximal 250 Punkte Abstand. Für jede zustande gekommene Gruppe führte der Test die bestehende Teamzuweisung aus. Der Vergleichswert ist die kleinste Differenz der Teamdurchschnitte unter allen gleich grossen Aufteilungen derselben Gruppe.

Die drei Werte je Zelle nennen Median, 95. Perzentil und Maximum. Wartezeiten gelten für vermittelte Spieler. Die letzte Spalte nennt die zum Simulationsende noch Wartenden.

| Format | Gruppen | Punktabstand | Bestmöglicher Abstand | Wartezeit in Sekunden | Abgelaufen | Offen |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 gegen 1 | 1.000 | 110 / 235 / 250 | 110 / 235 / 250 | 0 / 31 / 104 | 0 | 0 |
| 2 gegen 2 | 499 | 24,5 / 77,5 / 113,5 | 24,5 / 77,5 / 113,5 | 19 / 76 / 145 | 1 | 3 |
| 3 gegen 3 | 329 | 17 / 45,33 / 67,67 | 6,33 / 35,33 / 56 | 36 / 124 / 178 | 18 | 8 |
| 4 gegen 4 | 233 | 10,75 / 29,25 / 50 | 1,5 / 9,75 / 40,5 | 54 / 149 / 179 | 120 | 16 |

Die Teamregel blieb unverändert. Das grösste Verbesserungspotenzial im 95. Perzentil liegt in der Viererteam-Zuordnung. Die simulierte Ankunftsrate ist eine Annahme.

## Q3-062 bis Q3-071

- Beide Sichtbarkeitsoptionen sind gleich gewichtet. Die Erklärung benennt die weiterhin sichtbaren Spielernamen. Nur die authentifizierte Person erhält im privaten Fortschritt die gespeicherte Wertung. Öffentliche Listen filtern vor der Vergabe der Plätze.
- Beide Listen zeigen höchstens 100 Profile. Bei Gleichstand bleibt die Platznummer gleich und die aufsteigende Konto-ID bestimmt die Reihenfolge. Der persönliche Saisonplatz stammt aus derselben Auswertung, einschliesslich ausserhalb der 100 sichtbaren Zeilen.
- Die aufgeklappte Matchzahl zeigt Siege, Remis und Niederlagen. Die Siegquote berücksichtigt alle abgeschlossenen Ranked-Matches des Zeitraums. Fehlende Historie ergibt einen Gedankenstrich.
- Neue Ranked-Ergebnisse speichern die Ausgangswertung gemeinsam mit der Abrechnung. Der Endwert folgt aus Ausgangswert und gebuchter Differenz. Historische Ergebnisse ohne Ausgangswert behalten die vorhandene Differenz. Der Test für 1.000 gegen 1.100 Punkte ergab für Sieg, Niederlage und Remis entsprechend +20, −12 und +4.
- Die Quizshow erhält einen eigenen Statistikbereich einschliesslich XP, höchster erreichter und höchster gesicherter Stufe. Die längste Antwortserie und das zugehörige Abzeichen berücksichtigen ausschliesslich Matches ausserhalb der Quizshow. Die Quizshow-Abnahme bestätigte zwei Partien mit zusammen 20 richtigen Antworten und einer höchsten erreichten und gesicherten Stufe von 15. Ohne weitere Matches beträgt die beste Trefferfolge jetzt null.
- Die vorläufige Mindeststichprobe von zehn Antworten entspricht einer regulären Duelllänge. Kategorien mit kleineren Stichproben folgen nach den übrigen Kategorien und erhalten einen Hinweis und bei aktivem Training einen Übungslink.

## Q3-087 und Q3-088

PostgreSQL mit 1.000 synthetischen Konten, zwei Spielern pro Partie und einer festen Saison. Die ersten 10.000 und danach 100.000 Ergebnisse wurden jeweils nach `ANALYZE` geprüft. Nach jeder Messung verschwand ein auf privat umgestellter Spieler unmittelbar aus beiden Ranglisten.

| Ergebnisse | Global in ms | Saison in ms | Kurzübersicht in Byte | Vollprofil in Byte |
| ---: | ---: | ---: | ---: | ---: |
| 10.000 | 50,133 | 34,794 | 245 | 1.932 |
| 100.000 | 52,204 | 251,560 | 252 | 3.441 |

Die Zeitangaben sind einzelne Ausführungen mit `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` unter wechselnder lokaler Last. Sie sind keine Latenzgarantie. Die globale Abfrage verwendete Indexzugriffe, Sortierung, Fensterfunktion und begrenzte verschachtelte Schleifen. Die Saison erforderte sequenzielle Scans und Hash-Verknüpfungen. Bei 100.000 Ergebnissen kam eine parallele Zusammenführung hinzu. Weil hier der gesamte Bestand in die Saison fiel, wurde kein zusätzlicher Zeitindex eingeführt.

Die Kurzübersicht fragt Platz und Statistiken mit zwei Abfragen ab, das Vollprofil verwendet sechs. Die Zeitpaare betrugen lokal 82 und 216 ms bei 10.000 sowie 18 und 42 ms bei 100.000 Ergebnissen. Die Grössen sind UTF-8-kompatible ASCII-JSON-Nutzdaten vor Kompression ohne HTTP-Umschlag. Im separaten Integrationstest stimmten alle Werte der Kurzübersicht mit denselben Feldern des Vollprofils überein.

## Q3-083, Q3-090 und Q3-095

Der Browserlauf prüfte die aufgeklappten Rankings mit Tastatur in de, en, fr, it, es und pt bei 320, 430, 860 und 1.440 CSS-Pixeln sowie eine ungültige Antwort und anschliessende Wiederholung. Der Hook-Test wechselte mit einer verzögerten Antwort von einem Konto zum anderen und dann zur nächsten Ressource. Nach 120 simulierten Sekunden im Hintergrund war keine zusätzliche Abfrage erfolgt. Beim Einblenden wurde sofort aktualisiert. Die Tests nutzten Chromium mit verringerter Bewegung.

## Reproduktion nach dem Projektbuild

Die Tests benötigen die vorhandene lokale Testinfrastruktur und die isolierte Testkonfiguration. Sie wurden für die Einzelabnahme teils nach Testnamen getrennt ausgeführt.

```sh
node --test tests/quality-ranking.test.mjs
node --env-file=.env --test tests/quality-ranking.integration.mjs
node --env-file=.env --test tests/quality-ranking.browser.mjs
node --env-file=.env --test tests/quizshow.integration.mjs
```

Während paralleler Builds und Browsertests erreichte der erste gemeinsame Lauf von `tests/core-game.integration.mjs` die Grenze von 120 Sekunden. Die übergreifende Abnahme dokumentiert den seriellen Wiederholungslauf.
