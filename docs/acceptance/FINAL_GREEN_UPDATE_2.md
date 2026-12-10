# Prüfentscheidungen zum Final Green Update 2.0

**NOCH NICHT GRÜN – FOLGENDE VERBINDLICHE ANFORDERUNGEN FEHLEN.** Die [Aufgabenmatrix](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) enthält die 19 Einzelentscheidungen. Die nachstehenden Ergebnisse beziehen sich auf die Cloud-Entwicklungsumgebung vom 10. Dezember 2026.

## Content und Redaktion

| Messung | Ergebnis |
| --- | --- |
| Internationale Basis | 2.596 kanonische Fragen aus 14 Basispaketen. Je 2.596 englische, deutsche, französische, italienische, spanische und portugiesische Fassungen. Alle 15.576 haben zugeordnete Antwortidentitäten. |
| Fachlicher Umfang | 24 Wissenswelten, 72 Unterkategorien, 107 leicht, 1.312 mittel, 1.167 schwer und 10 Expertenfragen. Die internationalen Fassungen verwenden Single Choice. Die Weltverteilung liegt zwischen 20 und 313 Fragen. |
| Neue Inhalte | Acht eigene Expertenfragen mit 48 Sprachfassungen. Lösungswege wurden unabhängig von den hinterlegten Erläuterungen rechnerisch überprüft. Folgefassungen korrigieren vorhandene Inhalte und erhöhen den Zähler kanonischer Fragen nicht. |
| Weitere Bestände | 352 historische deutschsprachige Basisfragen, 105 Folgerevisionen und sieben bekannte Überschneidungen. Zusammen 2.941 registrierte Identitäten bzw. 2.940 bei Zusammenfassung einer weiteren Rechenvariante. Die 120 technischen Entwicklungsfragen zählen separat. |
| Quellen | 2.280 Wikidata, 168 Open Quiz Bank und 148 eigene Fragen im internationalen Bestand. Geprüft wurden unter anderem Quellrevision, Lizenzdatei und reproduzierbare Erzeugung der 14 Manifeste. |
| Internetunabhängige Prüfung | Der [Contentbericht](../CONTENT_COVERAGE_REPORT.md) enthält Einzelzahlen nach Welt, Belegverfahren und offene Ähnlichkeitsprüfungen. |
| Isolierter redaktioneller HTTP-Import | Das neue Expertenpaket durchlief mit einem bestätigten 2FA-Testkonto den vollständigen HTTP-Pfad. Alle 48 Fassungen wurden in drei Batches als Entwürfe angelegt. Zweiter Import mit null Schreibvorgängen, 120 Seedfragen erhalten. Der Test dauerte 26,5 Sekunden. Der Versuch, den gesamten internationalen Stapel über dieselbe HTTP-Sitzung zu laden, wurde nach 598 Entwürfen an der regulären Ratenbegrenzung beendet. |
| Cloud-Entwicklungsdatenbank | Regulär gemessen wurden 24 Welten, 72 Unterkategorien, 120 technische Entwürfe, null Konten, null Matches und null veröffentlichte Revisionen. Je Sprache sind aktuell null regulär spielbare Fragen nachgewiesen. |
| Reguläre Solo-Redaktion | Das private Paket ist mit Prüfsumme und privaten Dateirechten vorbereitet. Es enthält 352 Basisfragen und 105 mit Einzelbelegen hinterlegte Kandidaten. Ein zweiter Katalog enthält 918 internationale Basiseinträge, sechs korrigierte Fassungen und 60 Quellennachweise, exakt zehn geeignete Kandidaten pro Sprache. Die Fachprüfung umfasst 240 Antwortoptionen. Die lokale API kann einen der beiden gebundenen Kataloge zur persönlichen Entscheidung vorlegen. Die Redaktionsseite antwortete mit HTTP 200, der geschützte API-Endpunkt ohne Sitzung mit 401. In einem isolierten 2FA-Regeltest waren nach Basisimport 54 Erstfassungen freigabefähig. Nach dem Folgeimport waren es 60. Die bestätigte Freigabe publizierte keine Frage. Erst nach der getrennten Veröffentlichung meldete die Trainings-API genau zehn Fragen je Sprache. Der erste Lauf erhielt bei einer Sammelaktion HTTP 503. Der vollständige Wiederholungslauf bestand in 38 Sekunden. Die reguläre Freigabe bleibt an die persönliche 2FA-Sitzung gebunden. |

Der aktuelle private Gesamtstand, die Befehle für Wiederholungsläufe und die Geräteübergabe sind in den [Contentnachweisen](../CONTENT_COVERAGE_REPORT.md) und im [Gerätewechsel](../CROSS_DEVICE_DEVELOPMENT.md) dokumentiert.

## Internationale Spielprüfung

Das Raster verwendet echte, einzeln sprachgebundene Open-Quiz-Bank-Revisionen und getrennte 2FA-Testkonten für Redaktion und Freigabe. Jede erfolgreiche Zelle bedeutet fünf vollständig abgeschlossene Runden im Chromium-Browser. Geprüft wurden vier richtige Antworten, eine falsche Antwort, positive Punkte, eine längste Serie von drei, erwartete Teilnehmer, gespeichertes Ergebnis und die nächste kumulierte Statistik des Testkontos. Die getestete Auswahl umfasst fünf leichte Single-Choice-Fragen. Im Kategorietraining wurde die Unterkategorie für Städte ausgewählt. Im entspannten Modus galten 120 Sekunden Antwortzeit und die reine Trefferwertung. Die übrigen fünf Prüfkonfigurationen nutzten fünf Sekunden Antwortzeit je Runde. Für das reguläre Cloud-Datenvolumen ist dieselbe Matrix wegen null veröffentlichter Fragen nicht spielbar.

**36 von 36 Kombinationen bestanden.** Die Zellen nennen die im jeweiligen Lauf gespeicherten Punkte des menschlichen Spielers. Insgesamt wurden 180 Runden abgeschlossen. Durch die zeitabhängige Wertung können Punkte bei Wiederholung abweichen.

| Sprache | Schnelltraining | Entspannt | Kategorie | Schwierigkeit | Bot-Duell | Bot-Arena |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| EN | 472 | 400 | 510 | 516 | 504 | 515 |
| DE | 526 | 400 | 508 | 521 | 532 | 531 |
| FR | 472 | 400 | 531 | 516 | 492 | 517 |
| IT | 479 | 400 | 510 | 526 | 512 | 509 |
| ES | 518 | 400 | 525 | 522 | 519 | 522 |
| PT | 479 | 400 | 505 | 508 | 493 | 509 |

Die erste Matrix nutzte die damaligen Originalfassungen. Die sprachliche Einzelprüfung fand bei einer dieser Fragen einen Lösungshinweis im Wortstamm. Der private Bestand enthält für diese Frage sechs korrigierte, quellengestützte Folgerevisionen.

Die zusammenhängende 27-Schritte-Spielerreise mit zehn privaten Originalfragen bestand ebenfalls. Das Duell verwendete fünf davon und prüfte unter anderem drei richtige Antworten, eine falsche Antwort, ein abgelaufenes Zeitfenster, das Ergebnis nach erneutem Öffnen und die Wiederholung über das Dashboard. [Ergebnisse der einzelnen Tests](FINAL_GREEN_REGRESSION.md)

## Design, Sicherheit und Regression

- Vorher-Nachher-Aufnahmen, Layoutprüfungen und Labormessungen mit identischer Drosselung sind im [Designbericht](GLOBAL_REDESIGN_ACCEPTANCE.md) hinterlegt. Der geforderte Gesamtscore liegt bei mindestens 85/100. Der [visuelle Audit](../design/ANTI_SLOP_AUDIT.md) enthält Begründung und aktuell gemessenen Stand.
- Die Regression verwendet isolierte PostgreSQL-Schemas, lokale Redis-Instanzen, Mailpit und Chromium. Einzelzahlen, Fehlversuche und Wiederholungen stehen im [Testprotokoll](FINAL_GREEN_REGRESSION.md). Sichtbare Änderungen im Frageneditor sind zusätzlich mit Rollen- und Sprachtests belegt. [Internationalisierung](TASK_19_2_D_UI.md)
- Die zusammenhängende 16-Schritte-Administrationsreise verband dieselbe verifizierte 2FA-Adminsitzung mit Benutzer- und Kategorienverwaltung, Solo-Import, separaten lokalen Entscheidungen, unabhängiger Freigabe eines vom Testautor erstellten Datensatzes, Kontrolle der Freigaben im Content Health Center und akteursgebundenem Audit. Der reguläre Testbefehl für Administration bestand mit fünf von fünf Fällen. [Administration](TASK_13.md)
- Das Konto- und Datenschutzpaket prüft neben Rollen, MFA, Wiederherstellung und Sitzungswiderruf auch den tatsächlichen HTTP-Export befüllter Matchdaten eines Spielers und das Weiterbestehen dieser Matchdaten nach der erlaubten Anonymisierung des isolierten Testkontos. [Abnahme der Kontofunktionen](TASK_19_2_B.md)
- Der Abhängigkeitsaudit meldete keine bekannten Advisories für die geprüften 500 Pakete. Die [Sicherheits- und Datenschutzprüfung](FINAL_GREEN_SECURITY_PRIVACY.md) ordnet die Laufzeitnachweise den einzelnen Punkten aus Abschnitt 50 zu. Produktions-HTTPS, externe E-Mail-Zustellung und Betriebsmaßnahmen bleiben im [Gesamtbericht](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) einzeln beschrieben.

## Zusatzpakete

| Paket | Lokale Entscheidung und Umfang |
| --- | --- |
| 19.2-A | Pflichtfaktor, privilegierte Sitzung, einmalige Wiederherstellung und Migration wurden im isolierten Stack geprüft. [Admin-2FA](TASK_19_2_A.md) |
| 19.2-B | Profil, getrennte Kontodatenänderungen, Export und Anonymisierung wurden mit Testkonten geprüft. Die persönliche Datenbank des Inhabers ist an dessen Gerät gebunden. [Kontofunktionen](TASK_19_2_B.md) |
| 19.2-C und C.1 | Basis-/Folgeimport, Idempotenz und getrennte Solo-Entscheidungen bestanden in der Testdatenbank. Die technische Spielabnahme und reguläre Publikation haben getrennte Ergebnisse. |
| 19.2-D | Der strukturelle sechssprachige Mindestbestand ist erreicht. Redaktionelle Prüfung und reguläre Spielbarkeit bleiben je Sprachversion offen. |
| 19.2-R | Das Dashboard und die übrigen belegten Routen wurden überarbeitet. Die globale Designabnahme ist offen. |
| 19.2-E | Lokale Regression fortgeschritten. Browserübergreifende und manuelle Nachweise sind offen. |
| 19.2-F | Gesamtabnahme und Integration in main offen. |

## Entscheidungen nach Abschnitt 68

| Nr. | Entscheidung |
| ---: | --- |
| 1 | **Offen.** Für den kompletten Pflichtumfang der Tasks 01–19 fehlen die in der Aufgabenmatrix ausgewiesenen Nachweise. |
| 2 | **Nein.** Bestandene Einzelsuiten und Laborprüfungen sind belegt. Firefox und WebKit konnten in dieser Instanz noch nicht vollständig ausgeführt werden. |
| 3 | **Ein Spielstart im regulären Cloud-Bestand ist blockiert.** Es fehlen veröffentlichte Sprachrevisionen. Für eine pauschale Fehlerfreiheit aller Pflichtwege reicht der Prüfstand nicht aus. |
| 4 | **Nein.** Die visuelle Gesamtabnahme ist offen. |
| 5 | **Offen.** Der dokumentierte gewichtete Audit liegt unter dem geforderten Wert für die gesamte Oberfläche. |
| 6 | **Teilweise.** Alle sechs Oberflächensprachen sind vorhanden. Textkataloge, Sprachwahl und konkrete Nutzerwege sind getestet. Die fachsprachliche Gesamtprüfung und der regulär spielbare Fragenpool bleiben offen. |
| 7 | **Das strukturelle Mindestziel ist erreicht.** Die internationale Sammlung enthält 2.596 kanonische Single-Choice-Fragen. Der fachliche Nachweis der Eigenständigkeit wird separat im Contentbericht bewertet. |
| 8 | **Ja für die internationalen Basispakete.** Jede der 2.596 kanonischen Fragen liegt in allen sechs vorgesehenen Sprachen vor. Die zusätzlichen historischen deutschsprachigen Fragen und Folgerevisionen werden separat ausgewiesen. |
| 9 | **Die Herkunft ist für alle 14 internationalen Basispakete dokumentiert.** CC0-Quelldaten und eigene Inhalte sind zugeordnet. Einzelheiten zur öffentlichen Verwendung und zu abgegrenzten Fremdrechten stehen im Quellenregister. |
| 10 | **In der regulären Cloud-Datenbank derzeit nein.** Das separat bestehende, vom Inhaber bereits bespielte Gerät war hier nicht zugänglich. |
| 11 | **Alle sechs technischen Modi wurden mit echten privaten Originalfragen abgeschlossen.** Das Sprach-Modus-Raster oben gibt die tatsächliche Abdeckung an. Die Spielbarkeit im regulären Bestand benötigt publizierte Revisionen. |
| 12 | **Produkt-Sicherung** erfolgt auf dem Entwicklungsbranch des Entwurfs-PR #20. Der abschliessende Git-Abgleich ist über die unten angegebenen Referenzen reproduzierbar. |
| 13 | **Privater Bestand** ist auf dem geschützten Content-Repository im Branch feat/final-green-content gesichert. |
| 14 | **Nein.** Der geprüfte Hauptbranch steht bei b890180. Die vollständige Abnahme ist Voraussetzung für den Merge. |
| 15 | **Ja für Code und private Paketdateien**, sofern das Gerät Zugriff auf beide Repositories hat. Für persönliche Konten, 2FA und Spielhistorie werden die vorhandenen lokalen Daten und zugehörigen Schlüssel benötigt. |
| 16 | **Nein.** Die aktuelle Anzahl lokal abgenommener Haupttasks und alle Teilstände stehen in der 19-zeiligen Aufgabenmatrix. |
| 17 | **Offen für Produktion** sind Hosting, produktive Datenbank und Redis, TLS, externe SMTP-Zustellung, unabhängige redaktionelle Freigaben, rechtliche und betriebliche Aufbewahrung, getestete Backups, Realgeräte, manuelle assistive Bedienung und Felddaten. |

[Verifizierbare Git-Referenzen und Geräteübergabe](../CROSS_DEVICE_DEVELOPMENT.md) · [Offene Anforderungs-IDs, Prioritäten und nächste Schritte](FINAL_GREEN_RESUME.md) · [Produkt-PR #20](https://github.com/Philip222111/crazyquizbro/pull/20)
