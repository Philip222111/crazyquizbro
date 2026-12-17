# Lokale Namensregeln für MINDCLASH

Die [Wortlisten](../apps/server/src/names/lists.ts) enthalten diskriminierende, gewaltverherrlichende und sexuelle Begriffe zur Abwehr von Missbrauch. Sie bleiben im Backend. Alle Sprachen gelten für alle Konten, unabhängig von der gewählten Oberflächensprache. Es gibt keinen externen Dienst, keinen Laufzeitdownload und keine Übertragung von Namen an Dritte.

## Bestand

Jede Zeile ist ein Eintrag. Eine Wortkombination zählt einmal. Eine sprachübergreifend gleiche Vergleichsform ist nur in einer Liste hinterlegt. Zum Beispiel deckt die englische Rollenregel auch die türkische Schreibweise mit Umlaut ab. Die Zuordnung dient der Pflege und misst keine Erkennungsquote.

| Quellliste | Bestandteil | Vollständiger Name | Kombination | Kontext | Reserviert | Gesamt |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Deutsch | 57 | 35 | 24 | 4 | 13 | 133 |
| Schweizerdeutsch | 39 | 14 | 14 | 0 | 2 | 69 |
| Englisch | 76 | 44 | 41 | 12 | 38 | 211 |
| Französisch | 23 | 23 | 20 | 0 | 7 | 73 |
| Italienisch | 26 | 20 | 19 | 0 | 7 | 72 |
| Spanisch | 20 | 19 | 20 | 0 | 7 | 66 |
| Portugiesisch | 18 | 20 | 23 | 0 | 4 | 65 |
| Türkisch | 21 | 19 | 22 | 0 | 6 | 68 |
| **Gesamt** | **280** | **194** | **183** | **16** | **84** | **757** |

Dazu kommen 23 sprachübergreifende Ausnahmen, insgesamt 780 Einträge im Ausgangsstand. Die Moderationsverwaltung kann den wirksamen Bestand ändern.

## Quellen und Lizenz

- [List of Dirty, Naughty, Obscene, and Otherwise Bad Words](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words/tree/5faf2ba42d7b1c0977169ec3611df25a3c08eb13) von LDNOOBW, © 2012–2020 Shutterstock, Inc. Die Originaldateien `de`, `en`, `fr`, `it`, `es`, `pt` und `tr` stehen unter [Creative Commons Namensnennung 4.0 International](https://creativecommons.org/licenses/by/4.0/deed.de). [Lizenztext der Quelle](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words/blob/5faf2ba42d7b1c0977169ec3611df25a3c08eb13/LICENSE). Diese Namensnennung und beide Links bei Weitergabe der übernommenen Listen beibehalten.
- Für die Nutzung im Spiel wurden Einträge manuell ausgewählt, bereinigt, teilweise umgeschrieben, gruppiert, ergänzt und den sechs Regelarten zugeordnet. Die ursprüngliche Liste dient Suchvorschlägen. Sie enthält auch alltägliche Wörter und neutrale Bezeichnungen für Menschen, die sich für eine automatische Sperre nicht eignen. Daher wurde nur eine Auswahl übernommen.
- Schweizerdeutsche Schreibweisen, zusätzliche Ausdrücke, extremistische Parolen und Codes, Teamnamen, Ausnahmen und die kleine Tabelle visuell ähnlicher Zeichen wurden projektbezogen zusammengestellt. Grundlage waren auch die [Anforderungen des Projektinhabers](requirements/sources/NAME_MODERATION.txt) und die bereits reservierten Rollenbezeichnungen des Spiels. Die Filterlogik verwendet die Unicode-Funktionen der JavaScript-Laufzeit.

## Pflege und Verhalten

Für Änderungen im laufenden Spiel die geschützte Namensverwaltung verwenden. Für einen geänderten Auslieferungsstand die Listen im Backend bearbeiten, neu bauen und die Tests ausführen. Eine Zeile enthält einen Begriff oder eine zusammenhängende Wortgruppe. Reguläre Ausdrücke werden nicht aus Eingaben erzeugt. Vor einer Übernahme für Bestandskonten immer die Vorschau mit den geänderten Regeln prüfen.

- `PART` erfasst Bestandteile auch in längeren Namen. Einträge bis drei Zeichen und reine Zahlen benötigen Wortgrenzen, etwa die eigenständige Abkürzung NHH.
- `EXACT` gilt für den gesamten Vergleichsnamen. Bei Begriffen ab vier Zeichen werden auch vor- und nachgestellte Ziffern sowie dekorative X-Zeichen geprüft.
- `COMBINATION` erfasst die geordnete Wortgruppe auch zusammengeschrieben, durch Satzzeichen getrennt oder durch eingefügte Ziffern verfremdet. Einzelne Wörter der Gruppe lösen allein keine Kombinationsregel aus.
- `CONTEXT` merkt einen Namen zur Prüfung vor. Mehrdeutige Codes können diese Prüfung auslösen. Die enthaltenen zweistelligen Codes gelten nur für den gesamten Vergleichsnamen. Die Meldungszahl hat keinen Einfluss auf die Einstufung als eindeutiger Verstoss.
- `RESERVED` schützt Rollen und offizielle Namen. Häufige Teambezeichnungen werden zusätzlich als Präfix und Suffix verglichen. Berechtigte Teamkonten bleiben an die übrigen Regeln gebunden.
- `ALLOW` gilt für einen vollständigen Vergleichsnamen und seine Varianten mit äusseren Ziffern. So bleiben etwa Nazim und Benazir trotz eines problematischen Wortteils zulässig. Eine Ausnahme gibt keinen reservierten Rollennamen frei. Eine zusätzliche Zeichenfolge hebt den Schutz durch eine Ausnahme grundsätzlich auf.

Die [Vergleichslogik](../apps/server/src/names/filter.ts) verwendet NFKD, Kleinschreibung, eine lokale Auswahl ähnlicher Zeichen, Satzzeichen- und Leerzeichenbereinigung sowie Varianten für Wiederholungen und Leetspeak. Der Originaltext bleibt unverändert. Pro Name entstehen höchstens 17 Grundvarianten und je drei Schreibweisen für Zeichenwiederholungen. Vier feste Belegungen behandeln die Ziffer 1. Suchbäume, Hash-Indizes und eine auf längere Wörter begrenzte Prüfung auf einen einzelnen Tippfehler werden beim Erstaufruf für die jeweilige Regelversion vorbereitet. Ein unscharfer Treffer in der vertieften Prüfung führt ausschliesslich zur Vormerkung.

## Grenzen

Die Auswahl enthält keine vollständige Sammlung aller Dialekte, Flexionen, Insidercodes oder ähnlich aussehenden Unicode-Zeichen. Schweizerdeutsch hat regional unterschiedliche Schreibweisen. Auch mehrsprachige Wortspiele, beliebige Mischungen aus Ziffern und Buchstaben, absichtlich vertauschte Zeichen und neue Codes können unentdeckt bleiben. Der Abgleich kann weder Absichten noch einen sozialen Kontext verlässlich beurteilen. Akzente, Umschriften und normale Personen- oder Familiennamen können unbeabsichtigt mit einer Sperrregel zusammenfallen. Auffällige Fälle vor dem Ausrollen prüfen, Fehlentscheidungen in der Moderationsverwaltung korrigieren und passende Grenzfälle in [den Tests](../tests/name-filter.test.mjs) ergänzen.

Nach dem Server-Build die isolierten Filtertests mit `node --test tests/name-filter.test.mjs` ausführen.
