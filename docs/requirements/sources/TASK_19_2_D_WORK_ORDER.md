# MINDCLASH – TASK 19.2-D
# INTERNATIONAL QUESTION DATABASE & MULTILINGUAL FOUNDATION
# ENGLISH-FIRST, CC0-CONTENT-IMPORT UND INTERNATIONALE SPRACHARCHITEKTUR

## 1. Neue verbindliche Projektentscheidung

MINDCLASH wird als internationales Online-Quizspiel entwickelt.

Die Standardsprache des Spiels ist ab sofort Englisch.

Deutsch wird als zweite vollständig unterstützte Sprache beibehalten.

Weitere Sprachen sollen später ohne grundlegende Architekturänderung ergänzt werden können.

Die bisherige deutschsprachige Implementierung darf nicht gelöscht werden.

Der Projektinhaber möchte MINDCLASH später öffentlich veröffentlichen und sich die Möglichkeit einer kommerziellen Nutzung offenhalten.

Sämtliche verwendeten externen Quizdaten müssen deshalb für die vorgesehene öffentliche und kommerzielle Nutzung geeignet sein.

Priorisiere ausdrücklich CC0-Daten.

Die bisherige Task 15 wird entsprechend dieser neuen Projektentscheidung aktualisiert.

Die grundlegende Internationalisierung aus Task 54 wird teilweise vorgezogen. Weitere Sprachen und die vollständige spätere Internationalisierungsabnahme bleiben Teil der Roadmap.

## 2. Ausgangsstand

Öffentliches Produktrepository:

https://github.com/Philip222111/crazyquizbro

Aktueller Entwicklungsbranch:

docs/requirements-01-19

Zuletzt bestätigter Produktcommit:

08d522ff0e57d667542b986db627f5321a6dcde8

Privates Content-Repository:

https://github.com/Philip222111/mindclash-content

Branch:

main

Zuletzt bestätigter Content-Commit:

711e1ed1aba9b026f23d7b170563491820ccd44e

Überprüfe beide tatsächlich aktuellen Repository-Stände.

Der bisherige Bestand enthält:

- 352 eigenständige Fragen.
- 295 Single-Choice-Fragen.
- 105 vorbereitete Folgerevisionen.
- 120 separate technische Entwicklungsfragen in der Entwicklungsdatenbank.

Die sechs Trainingsmodi wurden technisch erfolgreich mit Originalfragen geprüft.

Der Projektinhaber hat zusätzlich den persönlichen lokalen Spielbetrieb erfolgreich ausprobiert.

Erhalte sämtliche bisherigen Spiel- und Sicherheitsfunktionen.

## 3. Verbindliche Datenquellen

### Hauptquelle: Open Quiz Bank

Repository:

https://github.com/tamino-martinius/node-open-quiz-bank

Paket:

open-quiz-bank

Laut Anbieter:

- 2'871 englische Fragen.
- 5'075 deutsche Fragen.
- 7'946 Fragen insgesamt.
- Fragendaten CC0-1.0.
- Programmcode MIT.

Überprüfe vor Verwendung:

- Tatsächliche aktuelle Repository-Version.
- Tatsächliche Datendateien.
- Lizenzdateien.
- Geltungsbereich der Datenlizenz.
- Geltungsbereich der MIT-Code-Lizenz.
- Dokumentierte Herkunft der Fragen.
- Hinweise auf Drittanbieterinhalte.
- Tatsächliche Kategorien und Datenqualität.

Importiere ausschliesslich nachweislich geeignete CC0-Fragendaten.

Die Herstellerangabe zur Lizenz ist zu dokumentieren, aber keine Garantie, dass jede einzelne Frage frei von möglichen Rechten Dritter oder sachlichen Fehlern ist.

### Ergänzende Quelle: Wikidata

https://www.wikidata.org/

https://query.wikidata.org/

Lizenzinformationen:

https://www.wikidata.org/wiki/Wikidata:Licensing

Verwende ausschliesslich geeignete strukturierte CC0-Daten.

Übernimm keine urheberrechtlich geschützten Wikipedia-Artikeltexte.

Übernimm keine Bilder, Audioinhalte oder anderen Medien ohne gesonderte Rechteprüfung.

Nutze Wikidata zur Erstellung eigenständiger, nachvollziehbarer Quizfragen für noch nicht ausreichend abgedeckte Wissenswelten.

## 4. Nicht zugelassene Standardquellen

Verwende in diesem Arbeitspaket nicht:

- The Trivia API unter ihrer nicht kommerziellen Standardlizenz.
- Ungeprüfte Fragen-Sammlungen aus dem Internet.
- Kopierte Fragen kommerzieller Quizspiele.
- Scraping geschützter Quizplattformen.
- Datensätze mit unbekannter Lizenz.
- Datensätze mit ausschliesslich nicht kommerzieller Lizenz.
- Datensätze mit ungeklärten Share-Alike-Pflichten.

Open Trivia Database und OpenTriviaQA werden vorerst nicht integriert.

Ihre CC-BY-SA-Lizenz ist grundsätzlich auch kommerziell nutzbar, verursacht aber zusätzliche Lizenzpflichten, die wir für den initialen Bestand vermeiden möchten.

Keine kostenpflichtigen Datenquellen ohne ausdrückliche Freigabe.

## 5. Herkunfts- und Lizenzregister

Erstelle ein nachvollziehbares Quellenregister.

Beispielsweise:

docs/content/CONTENT_SOURCES.md

docs/content/CONTENT_LICENSE_POLICY.md

Private quellenspezifische Manifeste im Content-Repository.

Dokumentiere je Quelle:

- Anbieter.
- Repository oder Datensatz.
- URL.
- Exakte Version oder Commit.
- Abrufdatum.
- Datenlizenz.
- Lizenzdatei beziehungsweise Lizenznachweis.
- Tatsächlicher Herkunftsnachweis.
- Erforderliche Namensnennung.
- Kommerzielle Nutzung laut Lizenz.
- Bearbeitungsmöglichkeiten.
- Weitergabebedingungen.
- Bekannte Risiken.
- Tatsächlich verwendete Datenmenge.

Bewahre die Herkunft jeder importierten Frage.

Ergänze bei Bedarf den vorhandenen Content-Vertrag um geeignete Herkunfts- und Lizenzmetadaten.

Die Aufnahme externer CC0-Inhalte darf nicht automatisch die eigenen MINDCLASH-Inhalte unter CC0 stellen.

Eigene Inhalte und externe Inhalte müssen nachvollziehbar unterscheidbar bleiben.

## 6. Wiederverwendbarer Importadapter

Entwickle eine geeignete Importpipeline für Open Quiz Bank.

Beispielsweise unter:

scripts/content-importers/open-quiz-bank/

Verwende vorhandene Architekturkonventionen.

Die Pipeline soll:

- Eine festgelegte Quelldatenversion beziehen.
- Lizenzinformationen prüfen und dokumentieren.
- Originaldaten lesen.
- Sprache erkennen.
- Kategorien normalisieren.
- Schwierigkeiten normalisieren.
- Frageformate konvertieren.
- Stabile Herkunftskennungen erzeugen.
- Duplikate erkennen.
- Ungültige Einträge aussortieren.
- Herkunftsmetadaten ergänzen.
- Geeignete Content-Pakete erzeugen.
- Manifeste aktualisieren.
- Den vorhandenen Validator verwenden.

Verwende keine externe Quiz-API während aktiver Matches.

Alle zugelassenen Fragen werden vorab in den eigenen serverseitigen Content-Bestand übernommen.

## 7. Englische Fragen priorisieren

Importiere zuerst geeignete englischsprachige Fragen.

Die englische Fragenbasis ist für die internationale Version von MINDCLASH entscheidend.

Prüfe sämtliche vorhandenen englischen Kategorien.

Laut Anbieter umfassen diese:

- Arts.
- Film.
- Food.
- Geography.
- History.
- Language.
- Math.
- Music.
- Mythology.
- Nature.
- Science.
- Space.
- Sports.
- Technology.

Ordne sie den tatsächlichen MINDCLASH-Kategorien zu.

Ergänze nicht ausreichend abgedeckte Kategorien gezielt.

## 8. Deutsche Fragen erhalten und ergänzen

Erhalte sämtliche bisherigen deutschen MINDCLASH-Fragen.

Verwende die geeigneten deutschen Open-Quiz-Bank-Fragen ergänzend.

Bestehende deutsche Fragen sollen schrittweise eine fachlich gleichwertige englische Version erhalten.

Geeignete englische Fragen sollen schrittweise eine fachlich gleichwertige deutsche Version erhalten.

Eine Übersetzung darf nicht als zusätzliche eigenständige Quizfrage gezählt werden.

## 9. Internationales Fragenziel

Das ursprüngliche Mindestziel bleibt:

2'400 eigenständige Wissensfragen.

Neue Sprachversionen zählen getrennt als Übersetzungen, aber nicht als zusätzliche eigenständige Fragen.

Zielbestand für die internationale Hauptversion:

- Mindestens 2'400 eigenständige Fragen.
- Für jede dieser Fragen eine vollständige englische Version.
- Für jede dieser Fragen eine vollständige deutsche Version als Ziel für die vollständig zweisprachige Abnahme.
- Alle 24 Wissenswelten.
- Alle tatsächlich vorhandenen Unterkategorien.
- Vier Schwierigkeitsstufen.

Das entspricht bei vollständiger Zweisprachigkeit mindestens 4'800 sprachabhängigen Inhaltsversionen, jedoch nur 2'400 eigenständigen Wissensfragen.

Dokumentiere beide Mengen getrennt.

Prüfe nach dem Import, ob die zugelassenen externen Inhalte den Zielbestand erreichen.

Importiere nicht blind sämtliche 7'946 Einträge.

Qualität, Herkunft, Sprachabdeckung und Kategorienverteilung haben Vorrang vor einer möglichst hohen Anzahl.

## 10. Die 24 internationalen Wissenswelten

Verwende stabile bestehende Kategorie-IDs.

Ergänze geeignete englische Anzeigenamen.

Vorgesehene Zuordnung:

- Geography / Geografie.
- History / Geschichte.
- Science / Wissenschaft.
- Mathematics / Mathematik.
- Sports / Sport.
- Movies & TV / Film und Serien.
- Music / Musik.
- Technology / Technologie.
- Space / Weltraum.
- Nature & Animals / Natur und Tiere.
- Literature / Literatur.
- Languages / Sprachen.
- Gaming / Gaming.
- Economics / Wirtschaft.
- Politics / Politik.
- Psychology / Psychologie.
- Food & Drink / Essen und Trinken.
- Arts & Culture / Kunst und Kultur.
- Medicine / Medizin.
- Logic & Puzzles / Logik und Rätsel.
- Current Affairs / Aktualität.
- Crafts & Practical Skills / Handwerk.
- Curiosities / Kuriositäten.
- Mystery / Mystery.

Verändere nicht unkontrolliert bestehende Kategorie-Slugs oder historische Referenzen.

Alle Unterkategorien benötigen ebenfalls lokalisierte Anzeigenamen und Beschreibungen.

## 11. Schwierigkeitsverteilung

Verwende weiterhin:

- EASY.
- MEDIUM.
- HARD.
- EXPERT.

Open Quiz Bank verwendet laut Dokumentation Schwierigkeitswerte von 1 bis 5.

Untersuche deren tatsächliche Bedeutung.

Definiere eine nachvollziehbare Abbildung auf die vier MINDCLASH-Stufen.

Automatisch zugewiesene Schwierigkeiten bleiben redaktionell überprüfbar.

Richtwerte:

- Rund 100 eigenständige Fragen pro Hauptwissenswelt.
- Rund 25 Fragen pro Schwierigkeitsstufe innerhalb jeder Hauptwissenswelt.

Beachte die ursprünglichen Anforderungen von Task 15.

Keine künstliche Umstufung ausschliesslich zur Erfüllung statistischer Quoten.

## 12. Wissenslücken ergänzen

Ermittle nach dem Import die tatsächlich noch unzureichend abgedeckten Kategorien.

Voraussichtlich insbesondere:

- Gaming.
- Literature.
- Economics.
- Politics.
- Psychology.
- Medicine.
- Logic & Puzzles.
- Current Affairs.
- Crafts & Practical Skills.
- Curiosities.

Verwende geeignete deutsche Bestandsfragen, Wikidata-Fakten und eigenständig formulierte Fragen zur Ergänzung.

Für politische, medizinische und zeitabhängige Fragen müssen die sachlichen Nachweise besonders sorgfältig geprüft werden.

Keine ungeprüfte Übernahme mehrdeutiger oder veralteter Fakten.

## 13. Wikidata-Fragengenerierung

Implementiere wiederverwendbare kontrollierte Fragevorlagen für geeignete strukturierte Fakten.

Beispielsweise:

- Hauptstadt eines Landes.
- Kontinent.
- Geografische Lage.
- Erscheinungsjahr.
- Filmregisseur.
- Autor eines Werkes.
- Historisches Ereignis.
- Wissenschaftliche Klassifikation.
- Astronomische Eigenschaften.
- Tierarten.
- Pflanzenarten.
- Internationale Organisationen.

Verwende stabile Wikidata-Identitäten.

Speichere:

- Entitätskennung.
- Verwendete Eigenschaft.
- Tatsächlichen Faktenwert.
- Datenstand.
- Quellenverweis.
- Generierungsvorlage.

Prüfe Mehrfachwerte, veraltete Werte, widersprüchliche Aussagen, historische Einschränkungen und fehlende Qualifikatoren.

Verwende begrenzte Abfragen und respektiere die jeweiligen Nutzungsregeln.

Keine unkontrollierte Massenabfrage.

## 14. Sprachunabhängige Fragenidentität

Überprüfe die bestehende Datenbank- und Fragenarchitektur.

Eine Wissensfrage soll unabhängig von ihrer Sprache eine stabile kanonische Identität besitzen.

Verwende vorhandene Revisionen und stabile IDs, sofern diese geeignet sind.

Entwickle bei Bedarf eine sichere Erweiterung für:

- Kanonische Frage-ID.
- Sprachversion.
- Englischen Fragetext.
- Deutschen Fragetext.
- Englische Antwortoptionen.
- Deutsche Antwortoptionen.
- Englische Erklärung.
- Deutsche Erklärung.
- Sprachabhängigen redaktionellen Status.
- Sprachabhängige Revisionen.
- Übersetzungsstatus.

Vermeide redundante oder widersprüchliche Lösungen.

Erhalte bestehende veröffentlichte Fragen und Matchhistorien.

Neue Migrationen müssen nicht destruktiv und rückwärts nachvollziehbar sein.

## 15. Sprachunabhängige Antwortidentitäten

Eine korrekte Antwort muss dieselbe stabile technische Antwortidentität besitzen, auch wenn ihr Anzeigetext zwischen Sprachen wechselt.

Beispiel:

Kanonische Antwort: Identität der Stadt Tokio.

Englischer Text: Tokyo.

Deutscher Text: Tokio.

Beide Texte bezeichnen dieselbe korrekte Antwort.

Die Game Engine darf nicht unterschiedliche Korrektheitsentscheidungen treffen, nur weil sich die Sprache unterscheidet.

Bewahre stabile Optionskennungen.

Eine Übersetzung darf die richtige Antwort nicht unbeabsichtigt ändern.

Sprachspezifische Fragen, beispielsweise Wortspiele oder bestimmte Grammatikfragen, benötigen eine eindeutige Kennzeichnung und dürfen später nicht in ungeeignete sprachübergreifende Matches gelangen.

## 16. Übersetzungsqualität

Übersetzungen müssen fachlich gleichwertig sein.

Prüfe:

- Tatsächliche Bedeutung.
- Antwortgleichheit.
- Eindeutigkeit.
- Plausible falsche Antworten.
- Eigennamen.
- Einheiten.
- Datumsformate.
- Zahlenformate.
- Sprachabhängige Mehrdeutigkeiten.
- Unbeabsichtigte Lösungshinweise.
- Unterschiedliche regionale Begriffe.

Keine wortwörtlichen Übersetzungen, die die Quizfrage verändern.

Die richtige Antwort darf nicht allein durch grammatikalische Übereinstimmung erkennbar werden.

## 17. Erklärungstexte

Alle regulären Quizfragen benötigen geeignete Antworterklärungen.

Wenn externe Daten nur Frage und Lösung enthalten, ergänze eine sachlich nachvollziehbare Erklärung.

Englische Fragen benötigen englische Erklärungen.

Deutsche Fragen benötigen deutsche Erklärungen.

Erfinde keine Quellen und keine angeblich überprüften Zusatzinformationen.

Die Erklärung muss nicht umfangreich sein, aber tatsächliches Verständnis vermitteln.

## 18. Duplikaterkennung

Prüfe:

- Exakte IDs.
- Exakte Fragetexte.
- Normalisierte Texte.
- Semantisch ähnliche Fragen.
- Dieselben zugrunde liegenden Wissensfakten.
- Übersetzungen derselben Frage.
- Duplikate zwischen Englisch und Deutsch.
- Duplikate zwischen externen Quellen.
- Duplikate mit den bisherigen 352 Fragen.

Übersetzungen werden derselben kanonischen Frage zugeordnet.

Eine englische und eine deutsche Version derselben Frage zählen nicht als zwei eigenständige Fragen.

Erkenne offensichtliche inhaltliche Überschneidungen auch dann, wenn sie nicht durch den bestehenden Textähnlichkeitsvalidator gefunden werden.

## 19. Internationalisierung des Frontends

Implementiere eine zentrale wiederverwendbare Internationalisierungsarchitektur.

Verwende eine etablierte geeignete i18n-Lösung oder die vorhandene Architektur, sofern sie dafür ausreichend ist.

Standardsprache:

en

Zweite Sprache:

de

Keine unkontrollierte Verteilung von Sprachbedingungen über sämtliche Komponenten.

Verwende:

- Zentrale Übersetzungsschlüssel.
- Strukturierte Sprachdateien.
- Typisierte Übersetzungsverträge, soweit sinnvoll.
- Kontrollierte Fallback-Sprache.
- Prüfung fehlender Übersetzungsschlüssel.
- Wiederverwendbare Sprachformatierung.

Alle bestehenden Oberflächen bleiben funktional erhalten.

## 20. Sprachauswahl

Integriere eine sichtbare Sprachauswahl.

Geeignete Positionen:

- Hauptnavigation.
- Kontoeinstellungen.
- Authentifizierungsseiten.

Unterstützte Sprachen:

English.

Deutsch.

Englisch ist die Standardsprache für neue Benutzer beziehungsweise einen frischen Gastzustand ohne Präferenz.

Bei bereits bestehenden Konten muss eine gespeicherte deutsche Präferenz erhalten bleiben.

Gastpräferenzen können lokal gespeichert werden.

Angemeldete Benutzer erhalten eine serverseitig gespeicherte Kontopräferenz.

Eine Sprachänderung soll nach Möglichkeit ohne vollständigen Seitenreload wirksam werden.

## 21. Vollständige bisherige Benutzeroberfläche übersetzen

Überprüfe sämtliche bereits implementierten Oberflächen aus Tasks 01–19.

Insbesondere:

- Hauptnavigation.
- Dashboard.
- Spielmodusübersicht.
- Wissensuniversum.
- Kategorien.
- Registrierung.
- Anmeldung.
- E-Mail-Bestätigung.
- Passwort-Wiederherstellung.
- Spielerprofile.
- Kontoeinstellungen.
- Datenschutz.
- Zwei-Faktor-Authentifizierung.
- Wiederherstellungscodes.
- Administrationspanel.
- Benutzerverwaltung.
- Kategorienverwaltung.
- Fragenverwaltung.
- Content Health Center.
- Solo-Redaktion.
- Trainingszentrum.
- Bot-Auswahl.
- Trainingskonfiguration.
- Matchvorbereitung.
- Matchoberfläche.
- Antwortauflösung.
- Punktesystem-Anzeigen.
- Combo-Anzeigen.
- Matchabschluss.
- Trainingsstatistiken.

Keine gemischtsprachigen Ansichten aufgrund fehlender Übersetzungsschlüssel.

Eigennamen und technische Bezeichnungen können unverändert bleiben.

## 22. Backend- und Systemmeldungen

Verwende stabile maschinenlesbare Fehlercodes.

Die Benutzeroberfläche soll diese Fehlercodes in der gewählten Sprache darstellen.

Übersetze geeignete benutzerbezogene Systemmeldungen.

Verändere nicht die technische Bedeutung bestehender Fehlerverträge.

Administrative Audit-Ereignisse behalten stabile technische Aktionskennungen.

Keine lokalisierungsabhängigen Berechtigungsentscheidungen.

## 23. E-Mail-Lokalisierung

Unterstütze englische und deutsche Versionen der vorhandenen E-Mails:

- E-Mail-Bestätigung.
- Passwort-Wiederherstellung.
- Sicherheitsbenachrichtigungen.
- Benutzernamenänderung.
- E-Mail-Änderung.
- Weitere tatsächlich vorhandene Kontosicherheitsnachrichten.

Verwende die zum jeweiligen Vorgang geeignete gespeicherte Sprachpräferenz.

Teste die vorhandene Mailpit-Infrastruktur.

Keine neuen externen SMTP-Dienste erforderlich.

## 24. Sprachabhängige Fragenauswahl

Erweitere die vorhandene Game Engine kontrolliert.

Eine Matchkonfiguration muss die erforderliche Quizsprache eindeutig berücksichtigen.

Die Fragenauswahl verwendet ausschliesslich:

- Tatsächlich vorhandene Sprachversionen.
- Gültige veröffentlichte Revisionen.
- Aktive Kategorien.
- Unterstützte Fragetypen.
- Geeignete redaktionelle Freigaben.

Keine unbemerkte Verwendung deutscher Fragen in einem englischen Match.

Wenn eine Kategorie für die gewählte Sprache zu wenig geeignete Fragen enthält, muss die Oberfläche dies nachvollziehbar anzeigen.

Keine ungeprüfte automatische Live-Übersetzung während des Matches.

## 25. Vorbereitung internationaler Multiplayer-Matches

Entwickle noch keine echten Multiplayer-Duelle.

Bereite jedoch die Fragenarchitektur darauf vor, dass später mehrere Spieler mit unterschiedlichen Sprachen dieselbe kanonische Frage erhalten können.

Beispielsweise:

Spieler A erhält Englisch.

Spieler B erhält Deutsch.

Beide beantworten dieselbe Wissensfrage.

Beide verwenden dieselben technischen Antwortidentitäten.

Die Scoring Engine bleibt sprachunabhängig.

Spätere sprachübergreifende Matches müssen ausschliesslich Fragen verwenden, deren erforderliche Sprachversionen vorhanden, freigegeben und fachlich gleichwertig sind.

Historische Matches müssen ihre tatsächlich verwendeten Sprachrevisionen nachvollziehbar behalten.

## 26. Bestehenden Spielbetrieb schützen

Erhalte:

- Alle sechs Trainingsmodi.
- Alle zwölf Bot-Persönlichkeiten.
- Alle fünf Bot-Schwierigkeitsstufen.
- STANDARD.
- PURE_ACCURACY.
- Punkte.
- Speed-Boni.
- Combos.
- Bot-Antwortplanung.
- Timer.
- Match-Recovery.
- Gespeicherte Resultate.
- Trainingsstatistiken.
- Administrator-2FA.
- Kontodatenänderungen.
- Solo-Redaktion.

Ändere keine Spielmechaniken allein aufgrund der neuen Sprache.

## 27. Redaktioneller Sprachworkflow

Erweitere die vorhandene Fragenverwaltung um geeignete Sprachinformationen.

Zeige:

- Vorhandene Sprachversionen.
- Fehlende Sprachversionen.
- Übersetzungsstatus.
- Fachlichen Prüfstatus.
- Herkunft.
- Lizenz.
- Redaktionellen Status.
- Publikationsstatus.
- Spielbarkeit je Sprache.

Eine freigegebene deutsche Version darf nicht automatisch eine ungeprüfte englische Übersetzung freigeben.

Erhalte die getrennte lokale Solo-Redaktion und unabhängige Produktionsredaktion.

Keine fingierte menschliche Prüfung.

## 28. Aktualisierung der lokalen Solo-Redaktion

Die vorhandene Solo-Redaktion verwendet bisher einen fest vorbereiteten Content-Katalog.

Erweitere sie nachvollziehbar für neue lizenzierte Content-Pakete und mehrere Sprachversionen.

Erhalte:

- Versionsgebundene Freigaben.
- Quellenprüfung.
- Batch-Limits.
- Audit.
- 2FA.
- Serverautorisierung.
- Produktionsschutz.
- Wiederholbare Imports.

Neue Fragen dürfen nicht automatisch veröffentlicht werden.

Bestehende lokal veröffentlichte Fragen müssen erhalten bleiben.

## 29. Content-Statistiken

Erstelle eine vollständige internationale Content Coverage Matrix.

Zähle getrennt:

- Eigenständige kanonische Fragen.
- Englische Fragenversionen.
- Deutsche Fragenversionen.
- Vollständig zweisprachige Fragen.
- Fragen pro Wissenswelt.
- Fragen pro Unterkategorie.
- Fragen pro Schwierigkeit.
- Fragen pro Fragetyp.
- Fragen pro Herkunft.
- Fragen pro Lizenz.
- Strukturell gültige Fragen.
- Sachlich überprüfte Fragen.
- Redaktionell freigegebene Fragen.
- Veröffentlichte Fragen.
- Tatsächlich spielbare Fragen je Sprache.

Keine Doppelzählung durch Übersetzungen.

## 30. Erweiterbarkeit

Die Content-Infrastruktur soll spätere Bestände von beispielsweise 10'000 oder 100'000 eigenständigen Fragen unterstützen können.

Implementiere:

- Versionierte Quellenadapter.
- Begrenzte Importbatches.
- Wiederholbare Imports.
- Idempotenz.
- Manifeste.
- Nachvollziehbare Fehlerberichte.
- Stabile Fragenkennungen.
- Sprachversionierung.

Importiere noch keine unkontrollierten riesigen Datenbestände.

Das verbindliche aktuelle Mindestziel beträgt 2'400 geeignete eigenständige Fragen.

## 31. Private Content-Sicherheit

Vollständige Fragenpakete und Lösungen bleiben ausschliesslich im privaten Content-Repository.

Die externe CC0-Herkunft bedeutet nicht, dass MINDCLASH seine eigene zusammengestellte Auswahl und Lösungskataloge öffentlich bereitstellen muss.

Produktcode, allgemeine Importadapter und Dokumentation bleiben im öffentlichen Produktrepository.

Keine externen Fragepakete im Client-Bundle.

Keine Lösungen in öffentlichen Build-Artefakten.

Keine privaten Zugangsdaten.

## 32. Technische Tests

Prüfe mindestens:

- Englische Datenimportierung.
- Deutsche Datenimportierung.
- Lizenzmetadaten.
- Quellenversionierung.
- Kategorie-Mapping.
- Schwierigkeit-Mapping.
- Sprachunabhängige IDs.
- Antwortidentitäten.
- Übersetzungszuordnung.
- Duplikaterkennung.
- Sprachabhängige Revisionen.
- Import-Idempotenz.
- Schutz bestehender Fragen.
- Schutz bestehender Matchresultate.
- Sprachabhängige Fragenauswahl.
- Schutz vor vorzeitigen Lösungen.
- Sprachwechsel.
- Persistenz der Kontosprache.
- Trennung verschiedener Konten.
- Fehlende Übersetzungsschlüssel.
- Ungültige Sprachkennungen.

## 33. Browser-Abnahme

Prüfe sämtliche sechs Trainingsmodi entsprechend der tatsächlichen verfügbaren Sprach- und Content-Freigaben.

Mindestens:

- Vollständiges englisches Training.
- Vollständiges deutsches Training.
- Englisches Bot-Duell.
- Deutsches Bot-Duell.
- Sprachwechsel in den Einstellungen.
- Erneute Anmeldung mit gespeicherter Sprache.
- Sprachwechsel im Dashboard.
- Sprachwechsel im Wissensuniversum.
- Sprachwechsel im Adminbereich.
- Mobile englische Darstellung.
- Mobile deutsche Darstellung.
- Englische und deutsche Mailpit-Nachrichten.

Verwende isolierte autorisierte Testkonten für automatisierte Prüfungen.

Keine Verwendung persönlicher Zugangsdaten des Projektinhabers.

## 34. Datenbankmigrationen

Falls zusätzliche Sprachmodelle notwendig sind:

- Bestehende Fragen erhalten.
- Bestehende Revisionen erhalten.
- Bestehende lokale Freigaben erhalten.
- Bestehende Spielerprofile erhalten.
- Bestehende Matches erhalten.
- Bestehende Score-Daten erhalten.
- Bestehende Administratoren und 2FA erhalten.

Migriere bestehende deutsche Inhalte nachvollziehbar.

Teste neue Datenbanken und das Upgrade des bisherigen Entwicklungsstands.

Keine destruktiven Datenbank-Resets.

## 35. Teilpakete und Fortsetzungsstrategie

Bearbeite den Auftrag in getrennten nachvollziehbaren Teilpaketen:

D.1 – Lizenzprüfung und Importadapter.

D.2 – Englischer und deutscher Content-Import.

D.3 – Kanonische Fragenidentität, Übersetzungen und fehlende Wissenswelten.

D.4 – Internationalisierung der bisherigen Benutzeroberfläche.

D.5 – Sprachabhängige Engine- und Redaktionsintegration.

D.6 – Vollständige Content-Validierung und Abnahme.

Sichere jedes abgeschlossene Teilpaket.

Falls ein Ausführungslimit erreicht wird, dokumentiere exakt die nächste verbleibende Arbeit.

Wiederhole bei einem neuen Codex-Chat nicht sämtliche abgeschlossenen Teilpakete.

Der Gesamtauftrag ist erst abgeschlossen, wenn seine verbindlichen Anforderungen tatsächlich erfüllt sind.

## 36. Dokumentation

Aktualisiere:

- AGENTS.md.
- ROADMAP.md.
- PROGRESS.md.
- ARCHITECTURE.md.
- docs/requirements/MASTER_REQUIREMENTS.md.
- docs/requirements/TASK_15.md.
- docs/requirements/REQUIREMENTS_MATRIX.md.
- Relevante Anforderungen der späteren Task 54.
- docs/CONTENT_IMPORT_WORKFLOW.md.

Erstelle:

docs/content/CONTENT_SOURCES.md

docs/content/CONTENT_LICENSE_POLICY.md

docs/LOCALIZATION_ARCHITECTURE.md

docs/QUESTION_TRANSLATION_WORKFLOW.md

docs/acceptance/TASK_19_2_D.md

docs/acceptance/TASK_19_2_D_RESUME.md

Archiviere diesen neuen vollständigen Entwicklungsauftrag.

Dokumentiere die neue Projektentscheidung Englisch-first und vollständige Unterstützung von Deutsch.

## 37. GitHub-Sicherung

Beide vorhandenen Repositories verwenden.

Produktänderungen:

crazyquizbro.

Private Fragepakete:

mindclash-content.

Erstelle keine zusätzlichen Repositories.

Committe und pushe regelmässig.

Prüfe die private Sichtbarkeit des Content-Repositorys.

Verifiziere beide tatsächlichen Remote-Stände.

Keine GitHub Actions.

## 38. Verbindliche Abnahme

Das Ziel umfasst:

- Geeignete und dokumentierte CC0-Datenquellen.
- Wiederverwendbaren Importadapter.
- Mindestens 2'400 eigenständige Quizfragen.
- Vollständige englische Fragenbasis.
- Vollständige deutsche Sprachabdeckung als zweisprachiges Abnahmeziel.
- Alle 24 Wissenswelten.
- Ausgewogene Schwierigkeiten.
- Keine künstliche Doppelzählung von Übersetzungen.
- Nachvollziehbare Quellen- und Lizenzinformationen.
- Vollständige Content-Validierung.
- Erfolgreichen vollständigen isolierten Import.
- Wiederholungsimport ohne Duplikate.
- Englische Standardoberfläche.
- Deutsche Benutzeroberfläche.
- Funktionierenden Sprachwechsel.
- Kontogebundene Spracheinstellung.
- Sprachabhängige Fragenauswahl.
- Erhalt sämtlicher bisheriger Spielmechaniken.
- Erfolgreiche relevante Regressionstests.
- Vollständige GitHub-Sicherung.

Unabhängige redaktionelle Produktionsfreigaben bleiben getrennt dokumentiert.

Keine ungeprüften Inhalte veröffentlichen.

## 39. Abschlussbericht

Berichte:

- Tatsächlich verwendete Datenquellen.
- Exakte Versionen und Commits der Quelldaten.
- Geprüfte Lizenzbedingungen.
- Anzahl übernommener englischer Fragen.
- Anzahl übernommener deutscher Fragen.
- Anzahl verworfener Fragen.
- Anzahl erkannter Duplikate.
- Anzahl zusammengeführter Übersetzungen.
- Anzahl ergänzter eigener Fragen.
- Gesamtanzahl kanonischer Fragen.
- Englische Sprachabdeckung.
- Deutsche Sprachabdeckung.
- Vollständig zweisprachige Fragen.
- Kategorienabdeckung.
- Schwierigkeitsverteilung.
- Fachlicher Prüfstatus.
- Veröffentlichungsstatus.
- Tatsächlich spielbare Fragen pro Sprache.
- Umgesetzte Sprachfunktionen.
- Testergebnisse.
- Produktcommit.
- Content-Commit.
- Verbleibende Abnahmekriterien.

## 40. Abschlussanweisung

Beginne mit der tatsächlichen Prüfung der ausgewählten Datenquellen.

Priorisiere den englischen CC0-Bestand aus Open Quiz Bank.

Ergänze fehlende Inhalte durch geeignete Wikidata-Fakten und eigenständig erstellte Fragen.

Entwickle die wiederverwendbare mehrsprachige Grundlage von MINDCLASH.

Sichere jedes abgeschlossene Teilpaket.

Beginne keine Haupttask ab Task 20.

Implementiere noch keine echten internationalen Multiplayer-Duelle.

Ziel ist ein international nutzbarer, öffentlich und kommerziell grundsätzlich verwendbarer, hochwertiger und sicher versionierter Fragenbestand mit vollständig englischer und deutscher Sprachunterstützung.