# Visuelle Regression

Für öffentliche Routen prüft `node scripts/redesign-visual.mjs <checkout> <ausgabeverzeichnis>` den dort gebauten Webclient. Das Werkzeug startet eine lokale Produktionsvorschau, öffnet eine neue Browsersitzung mit englischer Sprache und reduzierter Bewegung und verwendet einen ausdrücklich simulierten Gast mit leerem Katalog und nicht verfügbaren Diensten. Es speichert PNGs bei 390 und 1440 px und dokumentiert Seitenüberschrift und Dokumentüberlauf bei elf Breiten von 320 bis 3440 px. Die Tablet-Prüfung bei 768 × 390 berücksichtigt geringe Höhe. Für Firefox und WebKit dient die vorhandene Variable TEST_BROWSER.

Diese Aufnahmen prüfen Darstellung unter kontrollierten Fehlerbedingungen. Die produktnahen Spieler- und Verwaltungsabläufe verwenden zusätzlich die Datenbank- und Browser-Fixtures der Fachsuiten. Nur synthetische Daten verwenden. Keine Faktoren, Recovery-Codes, privaten Lösungen, Importdateien oder persönlichen IDs in Nachweise aufnehmen.

Für einen Vergleich denselben Commit bauen, beide Varianten mit derselben Browserengine, Datenlage und Sprache aufnehmen und den sichtbaren Arbeitsablauf bedienen. Einen Screenshot mit Routenname und Viewport der sichtbar gemachten Änderung zuordnen. Eine Behauptung zur Bedienbarkeit setzt eine ausgeführte Interaktion voraus.

Die JSON-Messwerte beschreiben den lokalen Vorschauaufruf ohne CPU-/Netzwerkdrosselung. LCP ist der zuletzt gelieferte Paint-Eintrag am Messzeitpunkt. Der Layout-Shift-Wert summiert Layoutverschiebungen ohne Benutzereingabe während dieses kurzen Aufrufs. Fehlende Observerwerte bleiben null. Diese Stichprobe liefert keine INP-Felddaten.
