# QL · Einzelprüfung aller Fragen

20.12.2026 · [Leitfaden und Anforderungen](../requirements/TASK_QUIZ_LEITFADEN.md) · [Vorgängerprüfung](QUIZSHOW_85.md). Produkt 64f4da4 und private Quellen 7018e27 mit GitHub abgeglichen. Vor der Überarbeitung 165 von 165 Tests im vollständigen Projektprofil und fünf von fünf Prüfungen am privaten Ausgangsbestand bb419f2b bestanden. Keine Live-Freigabe.

## Überarbeitung am 20.12.2026

Der zweite Anhang hat nach Trennung an den Zeilenumbrüchen denselben Text. SHA-256 des erneuten Uploads afd03601002317fee1efbd9fa2ca5320a50c89381be8269e430204fa2023dda5. Die Kriterien bleiben gleich. Der Ausgangslauf erfasste 144’000 Fassungen. Davon gehörten 1’998 zu 333 Aufgaben über Bevölkerungsdaten. 3’605 enthielten eine auffällige Formulierung zu Buchstaben und 138 nannten wörtlich genau eine Lösung nach der ersten Suchregel. Das sind Prüfhilfen, keine Urteile über die Verständlichkeit oder den Wahrheitsgehalt.

- Die betroffenen Geografieaufgaben wurden neu angelegt. Kurze Fragen liefern verwertbare Hinweise. Zeitachsen liefern Daten, die für die Reihenfolge und Zeitabstände gebraucht werden. Umfragen und Berichte kennzeichnen erfundene Zahlen als Beispiele. Der Lösungsweg unterscheidet Anteile, absolute Fallzahlen und Prozentpunkte. Für Tiervergleiche mit Nachschlagewerten werden die für das Ergebnis relevanten Messwerte mitgeliefert.
- Privater Stand 77f0aeb überarbeitet die zehn Rätselkapitel. Der Prüfcode berechnet die Lösung getrennt vom Generator aus der englischen Aufgabenstellung und prüft die Bindung der Antworten. Der bestandene Teilbau zählt 3’333 Aufgaben.
- Zwölf Tests zum Leitfaden und den bisherigen Prüfwerkzeugen bestanden lokal. Der Beispielbogen erreicht rechnerisch 86,5 Punkte. Es gelten die ungerundeten Schwellen. Ein bestätigter Faktenfehler, eine mehrdeutige Lösung, ein veralteter Stand oder null Punkte für Richtigkeit oder Eindeutigkeit sperren den Bogen. Eine fehlende Bewertung kann keine Freigabe ergeben.
- Für spätere anonyme Vergleiche wurde als technische Mindestmenge je Stärkeklasse und Sprachrevision 100 Erstbegegnungen gewählt. Das ist ein Prüfparameter und kein statistischer Nachweis. Berücksichtigt werden getrennte Summen für richtige Antworten, drei falsche Alternativen, übersprungene Fragen und Zeitabläufe. Die Quote bezieht sich auf alle Erstbegegnungen. Es wurde kein persönliches Spielergebnis ausgelesen.

## QL-01 · Was bei allen 24’000 Fragen tatsächlich geprüft wurde

**Freigabe BLOCKIERT.** Der Stand vom 20.12.2026 enthält 24 private Pakete mit je 1’000 Fragen in drei Unterkapiteln mit 334, 333 und 333 Plätzen. Das sind 144’000 Sprachfassungen. Alle bleiben PENDING. Es liegt keine individuelle redaktionelle Freigabe vor. Für 8,5 von 10 bei Vielfalt, Natürlichkeit, Schwierigkeit und Unterhaltung fehlt ein unabhängiger Bewertungsdurchgang.

Die private Fassung 781b72c auf feat/quizshow-85 gehört zur Anwendung 90380eb auf feat/abschluss-audit-19. [Manifest und Zuordnung](../../scripts/question-guide.mjs) sind im Produkt mit Prüfsummen verankert. Manifest 9ef943ca50306b61e59c9fb9065aad7d936a51437218263bab58b7fb50f12934, review-map 82ecff96d64708d21c1aa88a2eb0de701050b2e0b344fcfae9306a000ab8cb01. Die Anwendung erhält keine Lösungspakete.

Der Abgleich behandelt jeden Platz des Ausgangsstands 7018e27 genau einmal. Er ordnet Welt, Unterkapitel, frühere und neue Kennung zu und vergleicht die sechs Sprachen einzeln. Er prüft vier unterscheidbare Antworttexte, genau eine markierte Lösung, die sprachübergreifende Bindung der Lösung, vorhandene Erklärungen und den vorgesehenen Schwierigkeitsgrad. Er prüft ausserdem festgelegte Anzeichen für Detailabfragen und Lösungshinweise. Die Protokolle enthalten je Fassung die Prüfsumme, die geänderten Felder, die Vorher- und Nachher-Hinweise und den offenen Redaktionsstatus.

| Merkmal | Ergebnis |
| --- | ---: |
| Plätze mit mindestens einer Änderung | 22’295 |
| Plätze ohne Änderung an Frage, Lösung, Auflösung oder Stufe | 1’705 |
| Plätze mit verändertem Fragetext | 21’593 |
| Plätze mit anderer Antwortauswahl oder Lösung | 21’588 |
| Plätze mit veränderter Auflösung | 21’686 |
| Geänderte Sprachfassungen | 132’619 |
| Unveränderte Sprachfassungen | 11’381 |
| Geänderte deutsche Fassungen | 22’262 |

Die Kategorien überschneiden sich. Eine reine Umordnung der vier Optionen wird nicht gezählt. Bei Neubelegung eines Platzes kann auch eine andere Frage an dieselbe Stelle gerückt sein. Die Zahlen belegen daher keine 22’295 neu geschriebenen oder nachweislich besseren Einzelfragen. Die Zielstufe des Platzes blieb in diesem Durchgang erhalten. Geändert wurden die Anforderungen innerhalb der Aufgaben, z. B. durch mitgelieferte Vergleichsdaten, andere Hinweise und mehrstufige Lösungswege.

## QL-02 und QL-03 · Was sich verbessert hat und wo es noch hakt

| Messung über sechs Sprachen | Vorher | Jetzt |
| --- | ---: | ---: |
| Fassungen mit Bevölkerungsabfragen aus der beanstandeten Gruppe | 1’998 | 0 |
| Richtige Textoption als einzige wörtlich in der Frage erkannt | 138 | 0 |
| Treffer der Wortsuche nach Buchstabenhinweisen | 3’605 | 141 |
| Nur numerische Antworttexte einschliesslich Prozent- und Bruchzahlen | 33’300 | 20’412 |
| Wiederholte Vierersets innerhalb derselben Welt und Sprache | 22’308 | 19’746 |
| Fragen mit mehr als 140 Zeichen | 3’918 | 7’304 |
| Auffällig grosse Längenunterschiede zur kürzesten Übersetzung | 449 | 417 |
| Mindestens eine Quelle ohne Abrufdatum | 15’222 | 0 |
| Zeitbezogene Fassungen ohne abgeschlossene Aktualitätsprüfung | 3’144 | 3’258 |

Die Suche nach einer allein zitierten Lösung erfasst normalisierte Textantworten mit mindestens drei Zeichen und ohne führende Ziffer. Sprachliche Anspielungen und versteckte Hinweise können übrig bleiben. Die 141 Worttreffer betreffen Ausgangsmasse vor einer Beschichtung, führende Nullen, den Anfangsinhalt eines Behälters, die Drehung einer Buchstabenfolge oder die Bedeutung von Akronym. Zwei weitere Treffer fragen nach dem Begriff Inventarnummer. Es wird keine Nummer eines Kunstwerks abgefragt. Die ursprünglichen Treffer bleiben mit Begründung sichtbar.

Zu 93 Quellen wurden Abrufangaben nachgeschlagen. 44’028 Verweise in 25’542 Sprachfassungen sind der privaten Bibliografie zugeordnet. 92 Seiten lieferten Inhalte, darunter [OpenStax](https://openstax.org/books/psychology-2e/pages/8-4-ways-to-enhance-memory), [NASA](https://science.nasa.gov/dwarf-planets/eris/) und [NIST](https://www.nist.gov/pml/special-publication-330/sp-330-section-2). Für 402 Erwähnungen des [PubMed-Eintrags](https://pubmed.ncbi.nlm.nih.gov/4877155/) war nur der bibliografische Nachweis über den Index verfügbar. Die Quellen bleiben fachlich zu prüfen. Ein Abrufdatum allein sagt nichts darüber aus, ob ein Beleg die konkrete Behauptung trägt.

### Inhaltliche Eingriffe und Kontrollen

- **Rätsel und Mathematik** · Bei 3’333 Aufgaben wurden Ergebnisse aus dem englischen Aufgabentext separat berechnet und die Antworten in den sechs Sprachen abgeglichen. 117 Aufgaben mit zweiteiligen Lösungen bieten jede Komponente an jeder Position gleich häufig an.
- **Wissenschaft und weitere Fachwelten** · Fachbezogene Situationen verdrängen 1’805 fachfremde Rechenaufgaben. Für 6’000 Gruppen wurden richtige Antworten und Alternativen gegen die zugrunde liegenden Begriffszuordnungen geprüft. Die Begriffslisten sind eine gemeinsame Fehlerquelle. 165 vormals verräterische Kombinationen waren Anlass für eine eigene Kontrolle.
- **Kultur und Geschichte** · Sieben fächerübergreifende Textdoppelungen und eine neue Verwechslung der Begriffe für Kamera und Browser wurden behoben. 434 Zeitachsen wurden aus den angezeigten Jahren nachgerechnet. Dreierreihen verwenden gleichmässig verteilte Begriffe. Sprinttexte fragen ausdrücklich nach der Zahl der Reimgruppen, Tonhöhen oder Tasten.
- **Weitere 23 Unterkapitel** · 2’018 Paaraufgaben mit gleich häufigen Hälften, 82 geografische Richtungsvergleiche mit unabhängig geprüften Koordinaten, 696 Fassungen zu zeitlichen Abständen oder Reihenfolgen und 1’932 Fassungen zu Prozenten und Berichten bestanden ihre Gegenproben. In einer älteren Filmrevision wurde die vollständige Sprachgruppe wiederhergestellt.

### Vielfalt und Lesbarkeit je Wissenswelt

Die erste Zahl je Welt zählt betroffene Plätze über alle Sprachen. Die restlichen Spalten beziehen sich auf die jeweils 1’000 deutschen Fragen. Die [Profilprüfung](../../scripts/quality-content-profile.mjs) zählt Wiederholungen der vier normalisierten Antworttexte unabhängig von der markierten Lösung. Bei einem Antwortset mit drei Vorkommen sind das zwei Wiederholungen. Die Längenspalte ist eine Hilfe für die Vorleseprüfung.

| Welt | Geänderte Plätze | Wiederholte Sets vorher | Wiederholte Sets jetzt | Über 140 Zeichen jetzt |
| --- | ---: | ---: | ---: | ---: |
| Aktualität | 991 | 50 | 319 | 322 |
| Essen und Trinken | 1000 | 53 | 63 | 176 |
| Film und Serien | 1000 | 116 | 91 | 145 |
| Gaming | 999 | 173 | 98 | 137 |
| Geografie | 947 | 6 | 10 | 60 |
| Geschichte | 999 | 21 | 21 | 55 |
| Handwerk | 971 | 211 | 116 | 57 |
| Kunst und Kultur | 1000 | 32 | 19 | 116 |
| Kuriositäten | 817 | 29 | 31 | 100 |
| Literatur | 1000 | 51 | 58 | 99 |
| Logik und Rätsel | 487 | 83 | 74 | 20 |
| Mathematik | 334 | 48 | 15 | 0 |
| Medizin | 1000 | 397 | 322 | 84 |
| Musik | 1000 | 192 | 165 | 72 |
| Mystery | 822 | 4 | 4 | 78 |
| Natur und Tiere | 1000 | 61 | 71 | 127 |
| Politik | 929 | 28 | 22 | 132 |
| Psychologie | 1000 | 418 | 327 | 78 |
| Sport | 999 | 148 | 114 | 170 |
| Sprachen | 1000 | 20 | 66 | 43 |
| Technologie | 1000 | 379 | 320 | 50 |
| Weltraum | 1000 | 405 | 322 | 113 |
| Wirtschaft | 1000 | 410 | 317 | 70 |
| Wissenschaft | 1000 | 383 | 326 | 65 |
| **Gesamt** | **22’295** | **3’718** | **3’291** | **2’369** |

Im Deutschen stieg die Zahl der unterscheidbaren Satzmuster von 20’221 auf 20’501. Die längeren deutschen Fragen nahmen von 1’541 auf 2’369 zu. Zusätzliche Informationen können das Herleiten ermöglichen und zugleich das Vorlesen erschweren. Besonders Aktualität braucht weitere Abwechslung bei den Alternativen und eine Lesbarkeitsprüfung. In Mathematik und Logik unterscheiden sich viele Übungen nur in ihren Werten.

Die [Simulation](../../scripts/quality-content-simulation.mjs) mit je 100 Spielen pro Welt ergab 626 Wiederholungen eines deutschen Satzmusters im Vergleich zu 834 zuvor. Die Wiederholungen gleicher Alternativen in der jeweiligen Spielsprache sanken von 1’481 auf 1’121. Zugleich stiegen die Wiederholungen von Aufgabenfamilien von 10’674 auf 12’212. Auch die Einteilung der Familien wurde geändert. Insgesamt gibt es 16’976 unterschiedliche Beschreibungen der Lernziele, zuvor 17’969. 2’438 Beschreibungen treten mehrfach auf. Die Simulation und unterschiedlich formulierte Lernziele liefern keinen Beleg für 24’000 eigenständige Ideen.

## QL-04 · Geplante und tatsächliche Schwierigkeit

| Stufe | Je Welt | Gesamt | Zielquote |
| --- | ---: | ---: | ---: |
| Easy | 250 | 6’000 | 75–95 % |
| Medium | 400 | 9’600 | 55–75 % |
| Hard | 250 | 6’000 | 35–55 % |
| Expert | 100 | 2’400 | 25–35 % |

### Wie gut unterscheiden sich die Stufen schon?

In den deutschen Fassungen wächst die Lesemenge mit der Stufe. Die folgende Messung zählt Zeichen im Fragetext bzw. im Fragetext zusammen mit den vier Optionen. Eine längere Aufgabe verlangt nicht automatisch tieferes Wissen. Die Spalte zur Reihenfolge zählt fünf typische Formulierungen, etwa «der Reihe nach» oder «in dieser Reihenfolge».

| Stufe | Median der Fragelänge | Median mit Optionen | Über 140 Zeichen | Reihenfolge erwähnt |
| --- | ---: | ---: | ---: | ---: |
| Easy | 74 | 119 | 37 | 20 |
| Medium | 102 | 150 | 1’192 | 1’312 |
| Hard | 108 | 180 | 694 | 2’111 |
| Expert | 116 | 195 | 446 | 864 |

Bei Hard und Expert kommen solche Anweisungen in gut einem Drittel der deutschen Fragen vor. Das ist ein konkreter Hinweis auf zu oft verwendete Zuordnungsaufgaben. Bei der unabhängigen Prüfung sind vor allem diese drei Fragen zu klären. Lässt sich eine leichte Aufgabe ohne Spezialkenntnisse lösen? Fordert eine schwere Aufgabe einen zusätzlichen Gedankenschritt? Bleibt der Text beim einmaligen Vorlesen verständlich?

Der [Bewertungsbogen](../../scripts/question-guide.mjs) erwartet acht Einzelnoten, acht Kontrollfragen und eine Begründung der Stufe je Sprachrevision. Das [Prüfwerkzeug](../../scripts/audit-bank.mjs) behält die bisherigen Blindbögen und die vier gesonderten Weltbewertungen bei. Es nimmt für die spätere Kalibrierung ausschliesslich aggregierte Erstversuche je Revision und Stärkeklasse an. Es wurde keine laufende Auswertung produktiver Konten eingerichtet. Vorschläge für Umstufungen ändern keine Spieldaten.

Die Prüfung mit frisch erzeugten Bögen endete wie vorgesehen mit Exitcode 1. Für 144’000 von 144’000 Sprachfassungen fehlt die abschliessende Leitfadenbewertung. Null von 24’000 Gruppen haben die vollständige C-R1-Abnahme. Null von 144 Welt-Sprach-Bewertungen liegen vor. Auch Fehlerfreiheit, Eindeutigkeit aller Alternativen, Rechte, Muttersprachlichkeit, Erstlösungsquoten und der Unterhaltungswert sind offen. Für eine Veröffentlichung müssen diese Nachweise separat vorliegen. Kein Ergebnis wurde hochgerechnet.

## QL-05 · Prüfstand und Wiederaufnahme

Die [breitere Hinweissuche](../../scripts/audit-bank-shortlist.mjs) markiert 10’334 Fassungen, in denen die richtige Antwort mit mindestens vier normalisierten Zeichen vorkommt. 10’280 davon nennen alle vier Optionen, etwa für das Sortieren einer Zeitachse. Sechs nennen zwei der vier und 48 nur die richtige Zahlenfolge oder einen Wert mit Einheit. Diese 54 Fassungen gehören zu neun Aufgaben aus Musik, Leichtathletik und Film. Das Fragliche ergibt sich hier erst durch Rechnen oder die vorgegebene Regel für Tonfolgen. Die numerischen Übereinstimmungen bleiben ausdrücklich zum Gegenlesen markiert. Bei 1’121 Fassungen ist die korrekte Option auffällig lang. Beide Suchverfahren sind Indizien und ersetzen die inhaltliche Beurteilung der Alternativen nicht.

### Tatsächlich ausgeführt

- Private Erzeugung aus AUD19 Plus, Struktur-, Import-, Sprach- und Zeitprüfung, 14 von 14 privaten Tests erfolgreich. Die Importprüfung gibt weiterhin 59’465 Hinweise auf ähnliche Texte und 11’714 auf gleiche Optionen aus. Diese Warnungen werden mit einem anderen Vergleichsverfahren erzeugt als die obige Profilzählung.
- Lokaler TypeScript-Check für die Arbeitspakete, ESLint und Web-Build bestanden. Der Web-Build warnt zur Grösse von JavaScript-Paketen. Die gebauten Server- und Shared-Pakete des Vorgängers wurden wiederverwendet. Es gab keine Änderung am Anwendungscode, Layout oder Datenbankschema. Keine erneute visuelle Browserabnahme, da es in QL um private Inhalte und lokale Prüfwerkzeuge geht.
- Auf Anwendungsstand 90380eb im Schnellprofil 167 bestanden, zwei Prüfungen mit Datenabhängigkeit ausgelassen. Im Vollprofil mit der festgelegten Q3-Vorschau 85fd8a78 aus b7b483d alle 169 Tests bestanden. Die neue Vorschau wird getrennt vom freigegebenen Testprofil geprüft.
- [Sechs Sprachen und alle Welten](../../tests/world-bank-six.integration.mjs) mit 10’064 Importteilen, 144 Trainingsstarts und Duellprüfung bestanden. Rechnerisch verfügbar wären nach einer Freigabe 4’536 Kombinationen für Duelle, 432 für Sprints mit gemischten Stufen und 72 Pyramiden mit Fragewechsel. Ein Start ist kein vollständig gespieltes Match.
- [Unterkapitel](../../tests/world-bank-topics.integration.mjs) im ersten Stand 44b85ca4 mit 1’296 Trainingsstarts, 432 Sprintstarts und 1’296 korrekt abgelehnten Anfragen bei zu kleinem Vorrat bestanden. Die Wiederholung auf dem Endstand 9ef943ca bestand mit denselben Zahlen. Für jede Sprache wurde jedes Unterkapitel bei 5, 10 und 20 Fragen geprüft. Dazu kamen die Sprints und die Kontrollen bei fehlenden Fragen.

### Lokale Prüfanleitung

Wie in [SHOW85](QUIZSHOW_85.md) die isolierten Testdienste bereitstellen, Server und Shared-Paket bauen und AUDIT_FOLLOWUP_ROOT setzen. Für den Vorgänger einen separaten privaten Checkout von 7018e27 verwenden, die damalige Vorschau erstellen und in QL_BASE behalten. Für die neue Ausgabe bezeichnet privateRoot den privaten Checkout von 781b72c. Beide Generatoren aus dem Produktverzeichnis unter Node 22.14.0 starten. Kein Import in ein Live-System.

~~~powershell
$env:QL_BASE = $env:SHOW85_OUTPUT
$show = Join-Path $privateRoot "sources/quizshow-85"
$env:SHOW85_BASE = $env:AUDIT_FOLLOWUP_ROOT
$line = node --no-warnings --experimental-strip-types --max-old-space-size=7000 "$show/build.mjs" | Select-Object -Last 1
if ($LASTEXITCODE -ne 0 -or $line -notmatch '^PENDING (.+) 9ef943ca50306b61e59c9fb9065aad7d936a51437218263bab58b7fb50f12934$') { throw "Ausgabe prüfen" }
$env:SHOW85_OUTPUT = $Matches[1]
node --test "$show/*.test.mjs"
node "$show/guide-audit.mjs"
$env:AUDIT_BANK_ROOT = $env:SHOW85_OUTPUT
node --experimental-strip-types scripts/audit-bank.mjs guide summary
$review = node --experimental-strip-types scripts/audit-bank.mjs guide prepare | ConvertFrom-Json
$env:AUDIT_REVIEW_ROOT = $review.reviewFolder
$env:QL_TEST_ROOT = $env:SHOW85_OUTPUT
$env:BALANCED_BANK_TEST_ROOT = $env:SHOW85_OUTPUT
node --experimental-strip-types --max-old-space-size=7400 --env-file=.env --test --test-concurrency=1 tests/world-bank-six.integration.mjs tests/world-bank-topics.integration.mjs
node --experimental-strip-types scripts/audit-bank.mjs guide check
~~~

Die Ausgabe von guide-audit nennt den privaten Ordner mit 24 Einzelprotokollen und einer Zusammenfassung. Für eine begonnene Bewertung den vorhandenen passenden Ordner als AUDIT_REVIEW_ROOT einsetzen, prepare überspringen und keine Stimmen über Revisionen hinweg kopieren. In einer separaten Shell für das Vollprofil wieder Q3 einsetzen. Die Erzeugung und Auswertung verwenden keine personenbezogenen Daten. Für die Spieltests wurden isolierte lokale Datenbanken verwendet. GitHub Actions blieben ausgesetzt. Keine Freigabe, kein Start von Haupttask 20. Die Arbeitsliste bleibt bis zur vollständigen Abnahme erhalten.
