# QL2 · Lesbarkeit und Abwechslung

20.12.2026 · [Auftrag](../requirements/TASK_QUIZ_REDAKTION.md) und [Ausgangsbericht](QUIZ_LEITFADEN.md). GitHub-Stände 55d95c2 und 781b72c geprüft. Ausgangstests vor Änderungen bestanden. 169/169 mit Q3 und 14/14 mit 9ef943ca. Die bisherige technische Abnahme bleibt von der offenen Redaktion und Spielerkalibrierung getrennt.

## QL2-01 · Was spielbar vorbereitet ist

**Private Vorschau, Veröffentlichung BLOCKIERT.** In 24 Wissenswelten stehen je 1’000 Aufgaben, aufgeteilt auf drei Unterkapitel mit 334, 333 und 333 Plätzen. Die 144’000 Fassungen enthalten gebundene Antworten und Erklärungen in Englisch, Deutsch, Französisch, Italienisch, Spanisch und Portugiesisch. Es gab keinen Import in ein Livesystem.

## QL2-02 · Was sich beim Spielen ändert

- **Aktualität** · Statt bis zu fünf Datumsangaben im Kopf zu behalten, sieht man die Monate bei den zur Wahl stehenden Ereignissen. Wer die Nachrichtensendung zusammenstellt, muss sowohl das Ressort als auch das Zeitfenster beachten. Gleichstände beim entscheidenden Monat werden ausgeschlossen. Andere Aufgaben unterscheiden Prozentpunkte, Fallzahlen, Überschneidungen und gewichtete Durchschnitte.
- **Geografie, Sprachen und Alltag** · Eine Reiseroute ergänzen, ein fehlendes Paar erkennen oder Gruppen so vervollständigen, dass jede gleich oft vorkommt. Ortszusätze unterscheiden etwa Guadalajara in Jalisco vom spanischen Guadalajara. Bei Staaten mit Gebieten auf mehreren Kontinenten zählt der Regierungssitz. In den Aufgaben zu Küchengeräten unterscheidet der Text jetzt trockenes Mehl von Klumpen in einer Sauce.
- **Kultur, Geschichte und Sport** · Neue Ausschlussfragen und Instrumentenrätsel ersetzen einen Teil der Zuordnungsreihen. Bei der Orchesterprobe liegen die Ersatzsaiten zusammen im Koffer. Die Anzahl pro Instrument lässt sich so von der Gesamtreserve trennen. Die neun im Bericht markierten Zahlentreffer wurden überarbeitet.
- **Fachwissen** · Entscheidungen in konkreten Situationen ersetzen viele Abfolgen. Der Lösungsabgleich für 6’000 Gruppen prüft die Begriffe und Optionen gegen den privaten Katalog. Ein Fehler im Katalog bleibt eine mögliche Fehlerquelle.
- **Rätsel und Handwerk** · 51 neue Lösungswege in Mathematik und Logik. Bei Toleranzen muss die Breite auch im ungünstigsten Fall passen. Die Texte nennen den nötigen Spielraum und die erlaubten Masse. Bei den Tiervergleichen stehen die Messwerte für die Halbierung direkt neben den Tiernamen.

### Fehler aus den Zwischenläufen

Der erste Zeitachsentest fand zwei gleich gute Sportmeldungen aus demselben Monat. Bei der Durchsicht kamen Mehrdeutigkeiten in Ortsnamen und die unklare Zahl der Ersatzsaiten hinzu. Ein gekürzter deutscher Garntext nannte das Gewicht zweimal. Der Abgleich der sechs Zahlensätze schlug an. Alle drei Fehlerarten sind nach der Korrektur erneut geprüft worden. Ein vor dem Abschluss des Paketbaus gestarteter Test fand die Zuordnungsdateien noch nicht und wurde mit dem fertigen Paket wiederholt.

## QL2-03 · Messung gegenüber QL

Die [Prüfsummen](../../scripts/question-guide.mjs) trennen beide Vorschauen. Die 24 privaten Einzelprotokolle vergleichen die 24’000 Plätze in den 72 Unterkapiteln über alle sechs Sprachen. Sie prüfen unter anderem die Sprachbindung der richtigen Antwort, vier verschiedene Alternativen, vorhandene Erläuterungen und markierte Risiken. Die Reihenfolge der vier Alternativen allein zählt nicht als Änderung. Eine Neubelegung desselben Platzes zählt mit. Deshalb sind die Angaben keine Zahl neu verfasster Fragen.

- 21’069 Plätze mit mindestens einer Änderung, 2’931 ohne Änderung. Auf 21’040 Plätzen änderte sich der Fragetext, auf 20’389 die Auswahl oder Lösung und auf 20’397 die Erklärung. Die drei Gruppen überschneiden sich.
- Insgesamt änderten sich 124’067 Fassungen. 19’933 blieben inhaltlich unverändert. Alle 24’000 Stufenplätze blieben erhalten.

| Sprache | Geändert | Unverändert |
| --- | ---: | ---: |
| en | 20’618 | 3’382 |
| de | 20’960 | 3’040 |
| fr | 20’648 | 3’352 |
| it | 20’599 | 3’401 |
| es | 20’643 | 3’357 |
| pt | 20’599 | 3’401 |

### Lesbarkeit und Wiederholungen

| Messung | QL | QL2 |
| --- | ---: | ---: |
| Fragetexte über 140 Zeichen | 7’304 | 0 |
| Auffällige Längenabweichungen zwischen Übersetzungen | 417 | 217 |
| Korrekte Option mindestens zehn Zeichen und doppelt so lang wie die längste falsche | 1’121 | 58 |
| Nur der Lösungstext im Fragetext, breite Suche ab vier Zeichen | 48 | 0 |
| Lösung und eine weitere Option wörtlich genannt | 6 | 6 |
| Alle vier Optionen ausdrücklich genannt | 10’280 | 6’435 |
| Wiederholte Vierersets pro Welt und Sprache | 19’746 | 12’683 |
| Rein numerische Optionen, einschliesslich Brüchen und Prozenten | 20’412 | 21’594 |
| Hinweise auf Wortteile oder Schreibweise | 141 | 117 |
| Stichwörter aus der Detailsuche | 2 | 10 |
| Fassungen mit offener Aktualitätsprüfung | 3’258 | 3’246 |
| Quellenangaben ohne Abrufdatum | 0 | 0 |

Die [breite Suche](../../scripts/audit-bank-shortlist.mjs) erkennt auch Zahlen. Die sechs verbleibenden Zweiertreffer stammen von einer Instrumentenaufgabe, in der einzelne Instrumente in mehreren Paaren vorkommen. Keiner der neun beanstandeten Zahlenfälle ist übrig. Die zehn Detailtreffer enthalten den Begriff Inventarnummer als Lerninhalt. Die Suche im engeren Sinn nach einer allein wörtlich verratenen Textlösung blieb bei null. Das schliesst indirekte Hinweise nicht aus. Besonders in Wirtschaft (12) und Technologie (10) sollten die unterschiedlich langen Alternativen gegengelesen werden.

Bei der [Simulation](../../scripts/quality-content-simulation.mjs) mit 100 Spielen je Welt gingen Wiederholungen einer Aufgabenfamilie von 12’212 auf 10’107 zurück, Wiederholungen eines deutschen Satzmusters von 626 auf 416 und wiederholte Antwortsets in der jeweiligen Spielsprache von 1’121 auf 545. Die Zahl der Familien je Unterkapitel summiert sich nun auf 1’754 statt 1’504. Die Lernzielbeschreibungen ergeben 18’321 verschiedene Texte statt 16’976. Auch die Bezeichnungen haben sich verändert. Das belegt keine eigenständige Spielidee für jeden Platz.

### Schwierigkeitsgrade

Die Zeichenangaben sind Mediane für Deutsch, einmal für den Fragetext und einmal für Text und Optionen zusammen. Die letzte Spalte verwendet dieselben fünf Suchausdrücke wie in QL. Die Quoten sind Zielbereiche für Erstbegegnungen.

| Stufe | Plätze | Zielquote | Frage | Mit Optionen | Über 140 Zeichen | Reihenfolge erwähnt |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Easy | 6’000 | 75–95 % | 74 → 79 | 119 → 121 | 37 → 0 | 20 → 44 |
| Medium | 9’600 | 55–75 % | 102 → 94 | 150 → 144 | 1’192 → 0 | 1’312 → 382 |
| Hard | 6’000 | 35–55 % | 108 → 98 | 180 → 155 | 694 → 0 | 2’111 → 184 |
| Expert | 2’400 | 25–35 % | 116 → 105 | 195 → 184 | 446 → 0 | 864 → 235 |

Bei Hard und Expert sinkt der Anteil solcher Anweisungen von 2’975 auf 419 von 8’400 Aufgaben. Das sind rund 5 % statt 35 %. Bei Easy steigt die Zahl von 20 auf 44, auch die mittlere Leselänge wächst leicht. Die Stufe Easy braucht daher weiter besondere Aufmerksamkeit. Ein längerer Text ist kein Beleg für eine anspruchsvollere Wissensfrage. Reale Lösungsquoten liegen nicht vor.

### Vergleich der Wissenswelten

Die zweite Spalte zählt die geänderten Plätze je Welt über alle Sprachen. Der Rest vergleicht die jeweils 1’000 deutschen Fassungen mit dem [Profil aus QL](../../scripts/quality-content-profile.mjs). Wiederholte Antwortsets zählen ab dem zweiten Vorkommen unabhängig von der Reihenfolge der Optionen.

| Welt | Geändert | Satzmuster | Wiederholte Sets | Über 140 Zeichen |
| --- | ---: | ---: | ---: | ---: |
| Aktualität | 961 | 775 → 746 | 319 → 40 | 322 → 0 |
| Essen und Trinken | 910 | 1’000 → 1’000 | 63 → 32 | 176 → 0 |
| Film und Serien | 997 | 934 → 934 | 91 → 14 | 145 → 0 |
| Gaming | 1’000 | 985 → 989 | 98 → 65 | 137 → 0 |
| Geografie | 873 | 999 → 999 | 10 → 6 | 60 → 0 |
| Geschichte | 1’000 | 988 → 987 | 21 → 1 | 55 → 0 |
| Handwerk | 219 | 158 → 158 | 116 → 116 | 57 → 0 |
| Kunst und Kultur | 999 | 1’000 → 1’000 | 19 → 0 | 116 → 0 |
| Kuriositäten | 456 | 1’000 → 1’000 | 31 → 24 | 100 → 0 |
| Literatur | 1’000 | 1’000 → 1’000 | 58 → 49 | 99 → 0 |
| Logik und Rätsel | 851 | 207 → 216 | 74 → 75 | 20 → 0 |
| Mathematik | 845 | 67 → 97 | 15 → 25 | 0 → 0 |
| Medizin | 998 | 1’000 → 1’000 | 322 → 235 | 84 → 0 |
| Musik | 997 | 797 → 802 | 165 → 63 | 72 → 0 |
| Mystery | 349 | 820 → 820 | 4 → 4 | 78 → 0 |
| Natur und Tiere | 924 | 1’000 → 1’000 | 71 → 46 | 127 → 0 |
| Politik | 867 | 965 → 964 | 22 → 31 | 132 → 0 |
| Psychologie | 996 | 1’000 → 1’000 | 327 → 229 | 78 → 0 |
| Sport | 999 | 806 → 807 | 114 → 98 | 170 → 0 |
| Sprachen | 851 | 1’000 → 1’000 | 66 → 49 | 43 → 0 |
| Technologie | 995 | 1’000 → 1’000 | 320 → 234 | 50 → 0 |
| Weltraum | 992 | 1’000 → 1’000 | 322 → 234 | 113 → 0 |
| Wirtschaft | 996 | 1’000 → 1’000 | 317 → 220 | 70 → 0 |
| Wissenschaft | 994 | 1’000 → 1’000 | 326 → 223 | 65 → 0 |
| **Gesamt** | **21’069** | **20’501 → 20’519** | **3’291 → 2’113** | **2’369 → 0** |

Die grösste Verbesserung bei den Antwortsets zeigt Aktualität. Gleichzeitig wurden dort mehr Aufgaben mit vier Zahlen als Antwortmöglichkeiten eingesetzt. Die Zahl verschiedener Satzmuster sank um 29. In Mathematik, Logik und Handwerk unterscheiden sich weiterhin viele Fragen vor allem durch Werte. Logik, Mathematik und Politik haben mehr wiederholte Sets als vorher. In den Fachwelten treten oft dieselben vier Begriffe auf. Diese Einschränkungen gehören in die unabhängige Bewertung.

## Tests und offene Abnahme

- Private Quellen 24404da, Anleitung 81cdbb9, Branch feat/quizshow-85. Manifest b437363233a6440db87ab2761c8472fbabf43d26c3ca8472d98f6e13f21f64dc, Zuordnung 1ad68f5f1ddb08c0350b18a71556134e23d0c393a9c4aca95ac207ca895634e7. Der [Prüfbefehl](../../scripts/audit-bank.mjs) unterstützt für diesen Stand guide2 und weiterhin guide für den Vorgänger. Einzelprotokolle und Lösungen bleiben ausserhalb des Produktrepositories.
- Erzeugung und Importprüfung bestanden. 59’517 Hinweise auf ähnliche Texte und 7’842 auf gleiche Optionen. Der Abgleich des Importers unterscheidet sich von der Profilzählung, die Werte sind nicht direkt vergleichbar. Bei ähnlichen Texten war der vorige Importwert mit 59’465 leicht niedriger.
- 17 von 17 privaten Tests bestanden. Getrennte Rechnungen für 2’322 Zahlenaufgaben, 722 Auswahlaufgaben und 289 Wahrscheinlichkeitsfragen aus dem englischen Text, jeweils mit Bindungsprüfung der sechs Sprachen. 1’956 Fassungen mit Monatsangaben, 1’884 zu Zahlen in Berichten und 198 zur Halbierung von Tiermesswerten separat nachgerechnet. 12’906 Fassungen der sechs Gruppierungsformate aus den lokalisierten Auflösungen geprüft. 1’188 Paaraufgaben bieten jede Hälfte an der jeweiligen Position gleich häufig an. 65 geografische Richtungsfragen mit Koordinaten abgeglichen. Es gibt Überschneidungen zwischen den Prüfungen.
- Zu den 93 Referenzen der bisherigen Bibliografie gehören jetzt 43’014 Belegverweise in 25’068 Fassungen. Für 396 Nennungen liegt nur der bibliografische Indexnachweis vor. Zum Umfang der ursprünglichen Abrufe siehe [QL](QUIZ_LEITFADEN.md). Die Zuordnung ist keine unabhängige Fakten- oder Rechtefreigabe.
- Bestandsprüfung über 72 Kapitel bestanden. Nach einer späteren Freigabe reichen die Vorräte rechnerisch für 4’536 Duellkombinationen, 432 Sprintvarianten und 72 Quizshows mit Fragenwechsel.
- Der Versuch einer Abnahme mit leeren Bewertungsbögen wurde wie vorgesehen mit Exitcode 1 abgewiesen. 144’000 Fassungen PENDING, 0 von 24’000 Gruppen abschliessend bewertet und 0 von 144 Welt-Sprach-Bewertungen eingegangen. Für die Zielnote von mindestens 8,5 von 10 in Vielfalt, Natürlichkeit, Schwierigkeitswahl und Unterhaltung gibt es weiterhin keinen unabhängigen Nachweis. Redaktion, Sprachprüfung, Quellen und Rechte sowie anonym aggregierte Erstversuche bleiben offen. Persönliche Konten und Spielergebnisse wurden nicht herangezogen. GitHub Actions blieben ausgesetzt. Haupttask 20 wurde nicht begonnen.
