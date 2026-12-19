# AUD19 · Einstieg, Bedienbarkeit und Spielrückmeldungen

Stand 20.12.2026. Lokale Prüfung unter Windows mit temporären Browserprofilen, kontrollierten Antworten und getrennten PostgreSQL-Testschemata. Es wurden keine persönlichen Profile, Gastpartien oder Ranglisten verändert. Die Anwendungsänderungen betreffen Darstellung, Eingaben und Navigation. Die Serverregeln für Anmeldung, Freigaben, Zeit, Auswertung, Bots und Rang bleiben unverändert.

## E01 bis E05

- **E01** Die verlinkte SVG-Grafik hatte in Firefox trotz geladener Datei eine Breite von 0. Die Marke erhält im Navigationsraster eine eigene Breite. Der Test prüft Grafik, Abmessungen, Tastaturfokus, erreichbare Klickfläche und den Weg zur Startseite. Alle neun zuvor abgebrochenen Firefox-Layoutfälle durchlaufen die Messung bis zum Ende. Die Positionsgrenze bleibt bei 1 px.
- **E02** Der Spielstart las gespeicherte Parameter, wählte aber stets Bots. Die Initialisierung berücksichtigt die zum aktiven Konto oder Gast gehörende, validierte Variante. Direkte Themen-, Bonus-, Bot- und Schnellduellaufrufe behalten Vorrang. Alte oder ungültige Daten sowie nicht verfügbarer Speicher werden abgefangen. Der Browser reproduzierte den Fehler vor der Korrektur. Der neue Test wechselt zwischen entspanntem Solo, Bots und Blitz, lädt die Seite neu, navigiert zurück und wechselt die Identität. Reale isolierte Blitzstarts übermittelten fünf Fragen zu je fünf Sekunden.
- **E03 · offen** Fünf unabhängige Erstnutzer standen nicht zur Verfügung. Die sichtbaren Regeln im Schnellduell nennen den Bot, fünf Fragen, 15 Sekunden und den fehlenden Ranggewinn. Eine Aussage zum Verständnis durch neue Personen setzt die Beobachtungen aus dem Auftrag voraus.
- **E04** Vor dem Gaststart und beim Ergebnis wird in allen sechs Sprachen erklärt, wann die Kontostatistik beginnt und wie sich ein neuer oder wiederhergestellter Tab auswirken kann. Der Verweis wird in `sessionStorage` unter der Gastkennung gespeichert. Das Ergebnis bleibt beim Server. In jedem der drei Browser öffneten sechs getrennte Gäste eine Partie, beantworteten insgesamt 30 Fragen und sahen ihre Auswertung. Der deutsche Testfall prüfte zusätzlich den Tabwechsel und den Wechsel zur Anmeldeseite.

| Browser | Neuladen im selben Tab | Separater Tab im selben Profil | Neuer Tab nach Schliessen des Spieltabs |
| --- | --- | --- | --- |
| Chrome / Chromium | Richtiger Link vorhanden | Kein Verweis | Kein Verweis |
| Firefox | Richtiger Link vorhanden | Kein Verweis | Kein Verweis |
| WebKit | Richtiger Link vorhanden | Kein Verweis | Kein Verweis |

Ein separat geöffneter Tab bildet keine Duplikation durch das Browsermenü ab. Die Wiederherstellung geschlossener Tabs hängt von den Browsereinstellungen ab.

- **E05** Vor Anmeldung sind Training als Gast und die Anforderungen der drei Online-Modi sichtbar. Bei einer noch ausstehenden Bestätigung verlor der Wechsel zur E-Mail-Prüfung das validierte Ziel. Die Korrektur bewahrt es auch bei Adresseingabe, Korrektur und zweitem Faktor. Der Login-Test prüft mit isoliertem Konto den Unranked-Einladungscode und das Teamformat. Unbestätigte Konten erhalten vom Server keine aktive Kontositzung. Der Browser prüft die vier Modusansichten als Gast sowie mit simuliertem privatem und öffentlichem Profil. Bei privatem Profil bleibt Ranked bis zur bewussten Freigabe gesperrt. Die Freigabe im Dialog lässt den gewählten Modus aktiv.

## G01 bis G06

- **G01** In Chromium, Firefox und WebKit wurden jeweils 17 Layout- und Bewegungstests bestanden. Die Logo-Prüfung umfasst 320, 360, 390, 430, 768, 820, 1’024, 1’280, 1’440, 1’920, 2’560 und 3’440 CSS-Pixel. Weitere Prüfungen verwenden ausgewählte Ansichtsgrössen. Mobilansichten im Desktop-Browser sind Emulation. Physische iOS- und Android-Geräte samt Tastatur, Drehung und sicheren Bildschirmrändern bleiben offen.
- **G02 · offen** Tastatur, Fokus, Dialogrückkehr und Statusmeldungen wurden automatisiert geprüft. Es liegt kein beobachteter Durchlauf mit hörbarem Screenreader vor.
- **G03** Bei 200 % Schrift und erzwungenen Systemfarben führen Tab und Umschalt-Tab in en, de, fr, it, es und pt durch die Antwortfelder. Die Prüfung umfasst Sichtbarkeit am Fokuspunkt, abgeschnittene Inhalte, horizontales Überlaufen und Auswahl mit Eingabetaste oder Leertaste. Weitere deutsche Szenarien prüfen den Rücksprung mit Escape nach Einladungsfehler, Shop und Rangliste.
- **G04** Zusätzlich zu Guthaben und Kaufaktion enthalten die Bildprüfungen acht geprüfte Referenzen für Start, Weltendetail, Training, Mehrspielerlobby, aktive Antworten, Auflösung, Ergebnis und Ladefehler. Grundlage sind deutsche Testdaten in Chromium bei 390 × 844, feste Uhr, geladene Schriften und reduzierte Bewegung. Die Referenzen speichern pro Ausschnitt 32 × 12 Pixel. Ein Raster aus neun Punkten prüft Mitte und Randbereiche des Bedienelements. Eine absichtlich verdeckte Kaufaktion muss sowohl an der Trefferprüfung als auch am Bildvergleich scheitern.
- **G05 · teilweise** Der Test beobachtet die Tonereignisse und sichtbaren Bestätigungen. Die Hörprobe mit Lautsprecher und Kopfhörer auf realen Geräten steht aus.
- **G06** Die Bewegungstests vergleichen die auf Millisekunden normalisierten CSS-Zeiten in der Produktionsausgabe mit 300 ms für Seiten sowie 240 ms für Sprache und Reiter. Sie prüfen auch die reduzierte und deaktivierte Bewegung. Die Frage schliesst in 20 kontrollierten Abläufen mit und ohne Hintergrundlast sowie einem Echtzeitdurchlauf einmal. Eine physische Energiemessung ist damit nicht abgedeckt.

## I04 · Wiederverwendbare Farben

Der Zwischenstand Q3 nannte 345 unterschiedliche Hexschreibweisen. Die Textsuche für den hier geprüften Git-Stand ergab vor der Überarbeitung 341 unterschiedliche Werte bei 418 Vorkommen. Nach den Änderungen inklusive Shop verbleiben 256 Werte bei 282 Vorkommen. Die gesonderte Stichprobe für direkte Hexfarben in Bedienelementen sank von 29 auf 0.

<code>node scripts/ui-colors.mjs</code> zählt CSS-Hexwerte ausserhalb von <code>design-system/tokens.css</code> einschliesslich Motiven, Schatten und Masken. Die zweite Auswertung prüft Farb-, Hintergrund-, Rahmen- und Fokusregeln für Schaltflächen, Eingaben, Auswahllisten, Schalter und aufklappbare Zusammenfassungen. Die Textsuche ist kein vollständiger CSS-Parser. Motivfarben des Astronauten werden zentral über <code>data-suit</code> bereitgestellt. Die sechs bisherigen Kopien entfallen. Text und Eingaben auf dunklen Spielgrafiken verwenden eigene gemeinsame Tokens, damit die Lesbarkeit auch im hellen Schema erhalten bleibt.

## K16 bis K19

- **K16** Der vorhandene Vektorastronaut mit Ausrüstung zeigt Rakete, Schloss, Pokal, Herz, Handschlag oder Krone. Die bestätigte Eingabe signalisiert keine Richtigkeit. Sieg, Niederlage und Unentschieden stammen aus dem bestätigten Ergebnis. Die statische Darstellung erhält die Symbole und bleibt bei 320 px ausserhalb der Antworten. Für den persönlichen Rekord steht `PilotReaction` mit `mood="record"` bereit.
- **K17** Die Weltendetailseite verbindet den lokalisierten Namen und das Symbol mit der vorhandenen Planetenposition. Die Lichtfarbe folgt der Welt. Alle 24 Welten verfügen über unterscheidbare Symbole, eigene Akzentwerte und eine Planetenposition. Die Grafik wird unabhängig vom Inhalt dekodiert. Erzwungene Systemfarben und niedrige Qualität schalten den Hintergrund aus.
- **K18** Die Eingabe löst den Auswahlton aus. Die erste Serverbestätigung derselben Frage löst den Schlosston aus, unabhängig davon, ob zuerst die HTTP-Antwort oder das Live-Update eintrifft. Die Auflösung steuert den Ergebniston der Frage. Der Übergang zum abgeschlossenen Match löst den Abschlusston aus. Die erste Synchronisierung nach Verbindungsverlust setzt den Vergleichsstand neu. Der Browser prüft beide Empfangsreihenfolgen, doppelte Versionen, stumme Auswertung, Verbindungsabbruch und erneuten Abschluss.
- **K19** Name, Bot-Kennzeichnung, Stufe und Verhaltensprofil bleiben während der Runde sichtbar. Vier unterschiedliche Symbole begleiten die übersetzten Spielweisen. Der Status zeigt nur die serverseitig bestätigte Antwortabgabe. Die bestehende Simulation vergleicht zusätzlich Treffer und Zeit nach Verhaltensprofil. Bei allen fünf Stufen antworteten tempoorientierte Bots im Median vor ausgeglichenen und diese vor methodischen Bots.

| Stufe | Treffer bei jeweils 10’000 Versuchen | Median abgegebener Antworten |
| --- | ---: | ---: |
| Rookie | 34,81 % | 11’518 ms |
| Casual | 50,22 % | 9’629 ms |
| Competitive | 65,18 % | 7’371 ms |
| Expert | 80,62 % | 5’510 ms |
| Mindmaster | 89,70 % | 4’427 ms |

Die 50’000 Versuche entsprechen 5’000 simulierten Partien. Bei Competitive lagen die Mediane für Tempo, Ausgleich, Spezialisierung und Methode bei 6’095, 7’204, 7’218 und 8’263 ms. Atlas traf bei je 2’000 kontrollierten Versuchen 1’709-mal in Geografie und 1’288-mal in Gaming.
