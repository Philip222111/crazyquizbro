# Ergebnisse der 120 Prüfpunkte

87 lokal erledigt · 30 teilweise · 3 offen. Stand 16. Dezember 2026. Geprüfter Code `024a66d`.

Die Nummern entsprechen den gleich nummerierten MC-Einträgen des Ausgangsaudits. „Lokal erledigt“ bezeichnet die jeweilige Umsetzung oder Messung im Testsystem. „Teilweise“ benennt die verbleibende Arbeit. „Offen“ steht für eine ausstehende eigenständige Abnahme.

[Anforderungen](../requirements/TASK_QUALITY_OVERHAUL.md) · [Tests und Freigabegrenzen](QUALITY_OVERHAUL.md)

## Startseite und Navigation

| ID | Prüfung | Stand | Nachweis und verbleibende Arbeit |
| --- | --- | --- | --- |
| Q3-001 | Duellstart unter der Navigation | Lokal erledigt | Schnellduell vor der unteren Navigation. Neun Klickpunkte bei 320, 360 und 390 px geprüft. |
| Q3-002 | Outfit per Sprache ansteuern | Lokal erledigt | Der sichtbare Name der Garderobe gehört zum zugänglichen Namen. Fokus bleibt auf derselben Fläche. |
| Q3-003 | Fehlender Start bei Netzfehler | Lokal erledigt | Bei ausgefallener Modusabfrage erscheint erneut laden. Der nächste erfolgreiche Abruf stellt die Auswahl wieder her. |
| Q3-004 | Modusauswahl nach Ausfall | Lokal erledigt | Moduswahl kann am selben Link erneut laden. Doppelbetätigung löst einen Abruf aus. |
| Q3-005 | Eingaben über kurze Ausfälle retten | Lokal erledigt | Ein unterbrochener Abruf lässt die bereits gewählte Bot-Stärke stehen. |
| Q3-006 | Stabile Navigation beim Laden | Lokal erledigt | Der letzte bestätigte Stand der Navigation bleibt bei einer kurzzeitigen Störung erhalten. |
| Q3-007 | Das erste Spiel erklären | Teilweise | Beim Erststart stehen Gegner, Fragenzahl, Zeit und Rangwirkung vor dem Klick. Verständlichkeit mit fünf neuen Spielern offen. |
| Q3-008 | Gastfortschritt einordnen | Teilweise | Rückblick und Startseite erklären den Verweis im aktuellen Tab. Wiederherstellung geschlossener Tabs hängt vom Browser ab. |
| Q3-009 | Anmeldung zurück ins Spiel | Lokal erledigt | Für neue Gäste steht Spielen vorne. Anmeldung erhält Spielmodus und Einladungscode. |

## Grafik und Interaktion

| ID | Prüfung | Stand | Nachweis und verbleibende Arbeit |
| --- | --- | --- | --- |
| Q3-010 | Leseflächen gegen die Kulisse | Lokal erledigt | Kontrast der geprüften Texte in Chromium bei Ranked von 2,96 auf 14,71 und auf der Rangliste von 1,51 auf 8,64 erhöht. |
| Q3-011 | Farben nach Funktion | Lokal erledigt | Eigene Farbtokens für Modus, Belohnung und Auswahl. Auswahl und Fokus auch mit Systemfarben geprüft. |
| Q3-012 | Weniger Umrandungen | Lokal erledigt | Rahmen in den geprüften Gruppen bei Ranked von vier auf einen und im Shop von zwölf auf einen reduziert. |
| Q3-013 | Schrift für Nebeninformationen | Lokal erledigt | Kleinste geprüfte Startseitenbeschriftung 14 px und bei doppelter Basisschrift 28 px. Sechs Sprachen. |
| Q3-014 | Aktiver Tab und Hauptaktion | Lokal erledigt | Aktiver Tab und hervorgehobener Spielstart erhalten getrennte Zustände. |
| Q3-015 | Kontoformulare beruhigen | Lokal erledigt | Doppelte Sprachauswahl und Marke im Anmeldebereich entfernt. Globale Sprache bleibt erreichbar. |
| Q3-016 | Einstellungen bündeln | Lokal erledigt | Mobile Einstellungsübersicht für Spiel, Ton, Konto und Datenschutz. Fokus und Sprache geprüft. |
| Q3-017 | Spielhandlungen akustisch unterscheiden | Teilweise | Getrennte Hinweise für Eingabe, Bestätigung und Verbindung. Stumm und Tabwechsel geprüft. Hörprobe auf Geräten offen. |
| Q3-018 | Wiedererkennbare Figur | Lokal erledigt | Neues Outfit erhält beim ersten bestätigten Besuch Licht und Häkchen. Bei 320 px und reduzierter Bewegung bleibt Spielen erreichbar. Neuladen zeigt die normale Bühne. |

## Spielauswahl und Motivation

| ID | Prüfung | Stand | Nachweis und verbleibende Arbeit |
| --- | --- | --- | --- |
| Q3-019 | Ehrliche Moduskarten | Lokal erledigt | Karten zeigen Verfügbarkeit, Zugang und Format. Galerie in allen sechs Sprachen geprüft. |
| Q3-020 | Ranked und Unranked erklären | Lokal erledigt | Ranked nennt Rangwertung und öffentliches Profil. Unranked erklärt die ungewertete private Lobby. |
| Q3-021 | Sinnvoller Seitentitel | Lokal erledigt | Seitentitel und Hintergrund folgen derselben Modusauswahl einschliesslich alter Links. |
| Q3-022 | Erreichbares Ziel | Lokal erledigt | Trainingsziel und mögliche Belohnung berücksichtigen die Rundenlänge. |
| Q3-023 | Bot als Lerngegner | Lokal erledigt | Nach überzeugendem Sieg in fünf Fragen kann der nächste Bot manuell gewählt werden. |
| Q3-024 | Leerer Fragenpool | Lokal erledigt | Bei zu kleinem Bestand werden Alternativen separat geprüft. Blitz kann im selben Thema eine entspannte Fünferrunde anbieten. Der Spieler entscheidet. |
| Q3-025 | Bestandsangaben präzisieren | Lokal erledigt | Unbekannter und geprüfter Bestand sind getrennt. Längere Runden brauchen eine bestätigte Verfügbarkeit. |
| Q3-026 | Tagesrätsel mit Vielfalt | Lokal erledigt | Wochenrotation ab 17.12.2026 UTC. 730 Tage und drei ältere Rätsel als Vergleich geprüft. |
| Q3-027 | Bedeutung von „täglich“ | Lokal erledigt | Tagesgrenze und Speicherung im Tab erklärt. Zeitwechsel in Tokio und Los Angeles simuliert. |
| Q3-028 | Tipps im richtigen Moment | Lokal erledigt | Kontexthilfe zur ersten Runde ergänzt. Der bisherige Vorrat an Tipps, Pause und Zufallsfolge bleiben erhalten. |

## Match und Quizshow

| ID | Prüfung | Stand | Nachweis und verbleibende Arbeit |
| --- | --- | --- | --- |
| Q3-029 | Rückblick nach Neuladen | Lokal erledigt | Nach Neuladen in Runde sieben stehen alle zehn eigenen Antworten zur Verfügung. Zurückgezogene Einträge werden ausgeblendet. |
| Q3-030 | Fehlerhafte Frage melden | Lokal erledigt | Meldung nach der Runde, dedupliziert und pro Fassung protokolliert. Rollen und Abschluss geprüft. |
| Q3-031 | Aus Fehlern lernen | Lokal erledigt | Ab zwei Fehlern oder Zeitüberschreitungen fünf andere Fragen zum stärksten Fehlerschwerpunkt, sofern verfügbar. |
| Q3-032 | Verlorene Empfangsbestätigung | Lokal erledigt | Verlorene Bestätigung nach Speicherung getestet. 20 Antworten für zwei Personen in zehn Runden, keine Doppelwertung. |
| Q3-033 | Lesedauer bei Blitz | Teilweise | Blitz maximal 56 Zeichen je Frage, 18 je Option und 80 insgesamt. Automatische Bedienung geprüft. Menschliche Lesezeit offen. |
| Q3-034 | Stillstand in der Quizshow | Lokal erledigt | Stiller Quizshow-Kanal löst nach 2,5 s eine Statusabfrage aus. Verbindungserholung simuliert. |
| Q3-035 | Zehn Sekunden Ersatzintervall | Lokal erledigt | HTTP gleicht Störungen und Sichtbarkeitswechsel ab. Test mit unterbrochenem Stream. |
| Q3-036 | Fehlermeldung nach Erholung | Lokal erledigt | Behobene Verbindungsfehler verschwinden. Abgelehnte Aktionen bleiben erkennbar. |
| Q3-037 | Zeitabgleich bei gleicher Version | Lokal erledigt | Aktualisierte Serverzeit wird auch bei gleicher Version berücksichtigt. |
| Q3-038 | Ergebnis fokussieren | Lokal erledigt | Abschluss, bestätigte Wertung und Belohnung separat geprüft. Rückblick und Fehlersuche sind aufklappbar. |
| Q3-039 | Siegerehrung lesbar machen | Lokal erledigt | Plätze und Gleichstände erklärt. Zehn Teilnehmer auf 320 px in sechs Sprachen geprüft. |

## Fragen und Sprachen

| ID | Prüfung | Stand | Nachweis und verbleibende Arbeit |
| --- | --- | --- | --- |
| Q3-040 | Redaktionelle Freigabe | Offen | Alle 144.000 Sprachfassungen der Prüfvorschau bleiben PENDING. Persönliche Freigabe mit zweitem Faktor ausstehend. |
| Q3-041 | Filter und Bestand gemeinsam ausrollen | Teilweise | Vorschau mit Zeitfiltern geprüft. 4.536 von 4.536 Duellkombinationen und 271 von 432 Blitzkombinationen bei freier Stufe ausreichend. Freigegebener Bestand offen. |
| Q3-042 | Handwerk wiederholt Textmuster | Teilweise | Drei zusätzliche Handwerksentwürfe in sechs Sprachen nur im privaten lokalen Arbeitszweig. Redaktioneller Austausch offen. |
| Q3-043 | Vielfalt über weitere Welten | Teilweise | Mustergruppen nach Thema ermittelt und Prioritätenlisten erstellt. Fachliche Prüfung offen. |
| Q3-044 | Identische Antwortgruppen | Teilweise | Wiederholte Antwortsets und identische Optionen werden ermittelt. Plausibilität der Ablenker offen. |
| Q3-045 | Sprachliche Gleichwertigkeit | Teilweise | 144 getrennte Blindlisten vorbereitet. Unabhängige Muttersprachler müssen die Aufgaben lösen. |
| Q3-046 | Schwierigkeitsstufen kalibrieren | Teilweise | Kalibrierungswerkzeug getestet. Belastbare Nutzungsdaten für Schwierigkeitsänderungen fehlen. |
| Q3-047 | Ungleiche Leselast | Teilweise | Leselast je Fassung verglichen. Neue Zeitfilter für Blitz und Duell. Redaktionelle Kürzungen offen. |
| Q3-048 | Interne Vielfalt und Spielerverlauf | Teilweise | 2.400 simulierte Partien ergaben 5.337 erneute Familienkontakte im 50er-Fenster. Eine fachliche Einordnung dieser Varianten steht aus. |
| Q3-049 | Familienindex synchronisieren | Lokal erledigt | Prüfsummen von Manifest und Familienindex gemeinsam gesperrt. Beide abweichenden Varianten werden abgewiesen. |
| Q3-050 | Erklärungen als Lernhilfe | Teilweise | Geprüfte Zwischenschritte für 2.460 mathematische Aufgaben in sechs Sprachen. Weitere fachliche Erklärungen offen. |
| Q3-051 | Veraltende Fakten | Teilweise | Quellendatum, Gültigkeit und nächster Prüftermin werden ausgewertet. Fachliche Nachrecherche bleibt offen. |

## Online-Spiel und Freundeskreis

| ID | Prüfung | Stand | Nachweis und verbleibende Arbeit |
| --- | --- | --- | --- |
| Q3-052 | Suche läuft ohne sichtbares Ende | Lokal erledigt | Restzeit, Ablaufhinweis und manuelle erneute Suche. Server entscheidet über Ende der Warteschlange. |
| Q3-053 | Veralteter Suchfehler | Lokal erledigt | 503 und anschliessend 200 getestet. Suchfehler verschwindet, abgelehnter Befehl bleibt sichtbar. |
| Q3-054 | Suche nach Verlassen der Seite | Lokal erledigt | Status und Abbruch auch ausserhalb der Suche. Wechsel über Einstellungen und Freunde im Browser geprüft. |
| Q3-055 | Auswahlfenster für Gegner | Lokal erledigt | Suche prüft bis zu vier Seiten mit 64 Kandidaten. Geeigneter Eintrag auf Platz 65 berücksichtigt. |
| Q3-056 | Faire Gruppen | Lokal erledigt | Je Teamformat 2.000 synthetische Teilnehmer simuliert. Wartezeiten und optimale Aufteilung dokumentiert. Spielregel unverändert. |
| Q3-057 | Kleine Spielerbasis | Lokal erledigt | Expliziter Wechsel ins Bottraining nach bestätigtem Abbruch. Ein bereits gefundenes Match hat Vorrang. |
| Q3-058 | Einladungen auf anderen Seiten | Lokal erledigt | Leichter Einladungszähler mit Direktlink zum Einladungs-Tab. Akzeptierte Einladungen verschwinden, laufendes Match bleibt ungestört. |
| Q3-059 | Doppelte Teilnehmerdarstellung | Lokal erledigt | Mobile Lobby zeigt Details auf Abruf. Platz, Regeln und Bedienelemente auf 360 und 1.440 px geprüft. |
| Q3-060 | Auffindbarkeit erklären | Lokal erledigt | @Name verlangt exakte Übereinstimmung. Öffentliche Präfixsuche und Grenze von 20 erklärt. Blockierte bleiben ausgeschlossen. |
| Q3-061 | Missbrauch melden | Lokal erledigt | Soziale Meldung und Einspruch für eigene abgeschlossene Fälle. Berechtigungen, Blockierung und Datenschutz geprüft. |

## Rang, Profil und Fortschritt

| ID | Prüfung | Stand | Nachweis und verbleibende Arbeit |
| --- | --- | --- | --- |
| Q3-062 | „Anonym“ ist missverständlich | Lokal erledigt | Profil heisst privat. Sichtbarkeit von Spielernamen und privater Wertung wird getrennt erklärt. |
| Q3-063 | Entscheidung beim ersten Besuch | Lokal erledigt | Gleich gewichtete Optionen für Profilfreigabe. Speicherung und bisherige Auswahl geprüft. |
| Q3-064 | Kein Rang oder privater Rang | Lokal erledigt | Private eigene Wertung vom fehlenden öffentlichen Platz getrennt. |
| Q3-065 | Eigene Saisonposition | Lokal erledigt | Eigener Saisonplatz auch ausserhalb der ersten 100 ermittelt. Platz 101 geprüft. |
| Q3-066 | Gleichstand an der Grenze | Lokal erledigt | Gleiche Punktzahl teilt die Platznummer. Stabile Reihenfolge begrenzt die Anzeige auf 100 Profile. |
| Q3-067 | Siegquote verstehen | Lokal erledigt | Aufklappbare Siege, Remis und Niederlagen. Prozentwerte mit sechs regionalen Formaten geprüft. |
| Q3-068 | Rangänderung erklären | Lokal erledigt | Neue Ergebnisse speichern den Ausgangswert. Ältere zeigen die bekannte Differenz. Sieg, Remis und Niederlage geprüft. |
| Q3-069 | Quizshow in der Historie | Lokal erledigt | Quizshow hat eine eigene Statistik mit XP, erreichter und gesicherter Stufe. |
| Q3-070 | Stufe und Serie auseinanderhalten | Lokal erledigt | Stufen der Quizshow werden nicht als richtige Antwortserie oder Serienabzeichen gezählt. |
| Q3-071 | Stärken mit Stichprobe | Lokal erledigt | Unter zehn Antworten erscheint ein Hinweis zur kleinen Stichprobe. Training wird bei Verfügbarkeit verlinkt. |

## Shop und Belohnung

| ID | Prüfung | Stand | Nachweis und verbleibende Arbeit |
| --- | --- | --- | --- |
| Q3-072 | Echtgeld-Erwartung | Lokal erledigt | Coin-Angebot als Vorschau ausgewiesen. Keine Zahlung ausgelöst. |
| Q3-073 | Ausrüstung nach Ladefehler | Lokal erledigt | Letzte bestätigte Ausrüstung bleibt bei einem Ladefehler sichtbar. |
| Q3-074 | Verbindung beim Kauf | Lokal erledigt | Nach unterbrochenem Kauf wird der Besitz erneut gelesen. Zwei Tabs und getrennte Zustände getestet. |
| Q3-075 | Bereits gekaufte Artikel | Lokal erledigt | Besitz, Auswahl und angelegte Artikel sind unterscheidbar. Erneutes Abbuchen verhindert. |
| Q3-076 | Anprobe fortsetzen | Lokal erledigt | Anprobe übersteht eine Spielrunde im selben Tab. Konten bleiben getrennt. |
| Q3-077 | Mobilen Katalog vereinfachen | Lokal erledigt | Mobile Filter und Kaufsteuerung vereinfacht. Bei doppelter Schrift verdeckt die Anprobe keinen fokussierten Filter. |
| Q3-078 | Wirtschaft durchspielen | Lokal erledigt | Spielrunden und Zeit für 20 und 160 Coins mit 40 und 80 Prozent Erfolg simuliert. Preise unverändert. |

## Performance und Netz

| ID | Prüfung | Stand | Nachweis und verbleibende Arbeit |
| --- | --- | --- | --- |
| Q3-079 | Veraltetes Dashboard im Startpfad | Lokal erledigt | Das alte Dashboard wird beim Besuch der Startseite nicht mehr vorgeladen. |
| Q3-080 | Ranked-Hintergrund auf Mobilgeräten | Lokal erledigt | Ranked-Hintergrund von 1,54 MB auf rund 189 kB und mobil 82 kB reduziert. |
| Q3-081 | Gemeinsames JavaScript | Teilweise | Shell separat geladen. Hauptdatei nach Aufteilung von 625 auf rund 459 kB reduziert. Kein Nachweis einer kürzeren Ladezeit auf echten Geräten. |
| Q3-082 | Kosten pro Quizshow-Zuschauer | Lokal erledigt | Bei zehn gleichzeitigen Ansichten im lokalen Test neun statt 90 Datenbankabfragen. Persönliche Daten getrennt geprüft. |
| Q3-083 | Viele parallele Statusabrufe | Lokal erledigt | Sichtbarkeitswechsel pausiert neue Abfragen. Kontowechsel verwirft alte Antworten und bricht laufende Lesezugriffe ab. |
| Q3-084 | Langsamer Gesundheitscheck | Lokal erledigt | Langsame Verbindungsprüfung wird nicht durch den nächsten Intervallstart ersetzt. Offline beendet offene Prüfungen. |
| Q3-085 | Ersatzbetrieb über HTTP | Lokal erledigt | HTTP-Ersatzbetrieb über lokalen Proxy für zehn Runden. Höchstens 38 bzw. 39 Abrufe pro Minute. Wartefrist nach HTTP 429 gesondert geprüft. |
| Q3-086 | Rendering der Quizshow | Teilweise | Uhr und Anzeigedaten entkoppelt. Volle Lobby getestet. Langzeitmessung für Rendering und Energie offen. |
| Q3-087 | Wiederholte Statistikabfragen | Lokal erledigt | Kurzstatistik braucht im Test zwei Abfragen statt sechs. 252 statt 3.441 Byte bei 100.000 Ergebnissen. |
| Q3-088 | Rangliste unter Wachstum | Lokal erledigt | Lokaler Vergleich mit 10.000 und 100.000 Ergebnissen. Privatsphäre greift nach Änderung sofort. |
| Q3-089 | Gegnersuche mit vielen Kandidaten | Lokal erledigt | Gruppierte Abfragen für aktive Mitgliedschaften. Sieben Datenbankabfragen im geprüften Auswahlfall. |

## Code und Wartbarkeit

| ID | Prüfung | Stand | Nachweis und verbleibende Arbeit |
| --- | --- | --- | --- |
| Q3-090 | Antwortdaten zur Laufzeit prüfen | Teilweise | Laufzeitprüfungen für Spielmodi, Shop, Suche, Ranglisten, Statistik, Ergebnisse und Quizshow. Weitere ältere API-Antworten nutzen Typumwandlungen. |
| Q3-091 | Fehlergrenzen für Spielrouten | Lokal erledigt | Eigene Fehleransicht für direkte Match- und Quizshow-Links. Fehlende Module im Browser simuliert. |
| Q3-092 | App-Start bei fehlendem Modul | Lokal erledigt | Ohne Hauptmodul lädt eine unabhängige Schaltfläche in der gespeicherten Sprache das Spiel neu. |
| Q3-093 | Konkurrierende Moduslisten | Lokal erledigt | Historische Vorschaukarten getrennt. Aktive Titel, URL-Auswahl und Galerie nutzen gemeinsame Modusnamen. |
| Q3-094 | Trainingskonfiguration aufteilen | Lokal erledigt | Trainingsparameter, Bestandsabfrage und Ansicht getrennt. Tabellenfälle und Browserablauf geprüft. |
| Q3-095 | Allgemeine Lesezustände auslagern | Lokal erledigt | Allgemeine Lesezustände in useRead. A–B–A, langsame Antworten und versteckter Tab geprüft. |
| Q3-096 | Erklärungen von Textmustern entkoppeln | Teilweise | Vier stabile Rechenoperationen mit verifizierten Parametern. Alte textbasierte Herleitungen anderer Typen bestehen weiter. |
| Q3-097 | Serverlogik nach Aufgaben trennen | Teilweise | Rückblick, Lesegrenzen und getrennte Projektionen ausgelagert. Weitere Aufteilung der grossen Dienste offen. |
| Q3-098 | Farben konsolidieren | Teilweise | Direkte Farbschreibweisen ausserhalb zentraler Tokens im Zwischenstand von 439 auf 345 reduziert. Illustrationen und Restbestand getrennt weiterprüfen. |
| Q3-099 | Wiederkehrende Dialoge standardisieren | Lokal erledigt | Gemeinsame Dialogregeln für Einladung und Regeln. Escape, langer Titel, Fokus und Scrollen bei 320 px geprüft. |
| Q3-100 | Formate im Quelltext vereinheitlichen | Lokal erledigt | Angefasste Skripte, CSS und TypeScript separat formatiert und mit Prettier geprüft. |

## Qualitätssicherung und Zugang

| ID | Prüfung | Stand | Nachweis und verbleibende Arbeit |
| --- | --- | --- | --- |
| Q3-101 | Einladung bei 320 px | Lokal erledigt | Einladungsdialog auf 320 px korrigiert. Tastatur und Rückkehr zum Auslöser geprüft. |
| Q3-102 | Mehrsprachiger Ranked-Test | Lokal erledigt | Zwei echte Browsersitzungen mit englischer und portugiesischer Spielsprache sowie expliziter Profilwahl. |
| Q3-103 | Tests unterscheiden sich je Umgebung | Lokal erledigt | Schnellprüfung und Vollprüfung unterscheiden ausgelassene Fälle, Datenstand und Prüfsummen. |
| Q3-104 | Zeitabhängige Browserprüfungen | Lokal erledigt | Zehn Fristen pro Lastzustand mit kontrollierter Uhr und zusätzlichem realem Zeitablauf geprüft. |
| Q3-105 | Langer zusammenhängender Browserlauf | Lokal erledigt | Vier kurze Einzelprüfungen ergänzen den beibehaltenen vollständigen Spielablauf. |
| Q3-106 | Browser und echte Eingaben | Offen | Lokales Chromium unter Linux geprüft. Offizielle Browserdownloads blockiert. Gerätematrix und andere Browser offen. |
| Q3-107 | Screenreader im Live-Spiel | Offen | Automatische Zugänglichkeitsprüfung und Fokus vorhanden. Manueller Test mit Screenreader im Live-Spiel offen. |
| Q3-108 | Textvergrösserung und Fokus | Teilweise | Antworten, Fehler, Dialog, Shop und Rangliste mit 200 Prozent Schrift und Systemfarben geprüft. Weitere Geräte offen. |
| Q3-109 | Bewegung und Stromverbrauch | Teilweise | Reduzierte Bewegung und versteckte Tabs geprüft. Akkumessung auf echten Geräten offen. |
| Q3-110 | Visuelle Regressionen | Teilweise | Bild- und Klickprüfung für zwei Shopflächen mit absichtlich verdecktem Ziel verifiziert. Weitere Referenzen offen. |

## Veröffentlichung und Betrieb

| ID | Prüfung | Stand | Nachweis und verbleibende Arbeit |
| --- | --- | --- | --- |
| Q3-111 | Abweichender Bereitstellungszweig | Lokal erledigt | Render folgt main, automatische Bereitstellung bleibt ausgeschaltet. Kein Deployment. |
| Q3-112 | Kapazität vor öffentlicher Freigabe | Teilweise | 50 lokale Verbindungen, fünf Räume, 500 Nachrichten sowie Training mit bis zu 50 Partien. Kapazität und Kaltstart beim Hoster offen. |
| Q3-113 | Schalter und Zielumgebung | Teilweise | Zielbuild prüft Revision und protokolliert Schema. Öffentliche Schalter und freigegebener Bestand unbestätigt. |
| Q3-114 | Übertragungswege über den Proxy | Teilweise | Proxy für API und Socket.IO lokal geprüft. Live-Verbindung über die Hostinganbieter offen. |
| Q3-115 | Daten wiederherstellen | Teilweise | Zwei lokale Wiederherstellungen aus acht Testtabellen einschliesslich Migration erfolgreich. Sicherung beim Anbieter und Betrieb unter Schreiblast offen. |
| Q3-116 | Betrieb sichtbar machen | Teilweise | Redis-Störung lokal geprüft. Laufende Überwachung, Alarmzuständigkeit und echte Zustellung offen. |
| Q3-117 | Kontolebenszyklus neu abnehmen | Teilweise | 13 Kontotests mit lokaler E-Mail, Rücksetzung, Kontowechsel und Sitzungswiderruf bestanden. Externe Zustellung offen. |
| Q3-118 | Auskunft und Löschung | Lokal erledigt | Lokaler Export und Löschung mit erweitertem Datenumfang geprüft. Bestehende Aufbewahrungsregeln dokumentiert. |
| Q3-119 | Transparenz für Spieler | Teilweise | Hilfe und Datenschutz vor Anmeldung und im Kontomenü erreichbar. Bestätigte Betreiberseiten, Kontakt und rechtliche Prüfung offen. |
| Q3-120 | Aktueller Projektstatus | Lokal erledigt | Aktueller Projektstand, Testprofile, Zielzweig und Freigabegrenzen dokumentiert. |
