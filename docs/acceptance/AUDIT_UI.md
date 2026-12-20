# AUD19 · Einstieg, Bedienbarkeit und Spielrückmeldungen

Stand 20.12.2026. Lokale Prüfung unter Windows mit temporären Browserprofilen, kontrollierten Antworten und getrennten PostgreSQL-Testschemata. Es wurden keine persönlichen Profile, Gastpartien oder Ranglisten verändert. Die Anwendungsänderungen betreffen Darstellung, Eingaben und Navigation. Die Serverregeln für Anmeldung, Freigaben, Zeit, Auswertung, Bots und Rang bleiben unverändert.

## B13 · Themenbestand und Wechsel der Wissenswelt

Die [Zählung des veröffentlichten Bestands](AUDIT_BANK.md) erfasst 24 Zusatzthemen mit leeren Sprachzählern. Die Zuordnung folgt dem [Importkatalog](../../scripts/content-importers/opentdb/catalog.mjs). Für alle 24 gilt dieselbe Regel. Die englischen Einzelfassungen bleiben der jeweiligen Quelle zugeordnet. Im gemeinsamen Testbestand zählt der [Server](../../apps/server/src/game/questions.ts) nur freigegebene, spielbare Gruppen mit allen sechs Fassungen derselben Kennung, Kategorie und Stufe. Ein übersetzter Kategoriename erzeugt keine zusätzlichen Fragen. Kein Import, keine Änderung der Freigaberegel.

| Oberwelt | Zusatzthemen und Open-Trivia-IDs |
| --- | --- |
| Kuriositäten | Allgemeinwissen 9, Prominente 26 |
| Literatur | Bücher 10, Comics 29 |
| Film und Serien | Film 11, Fernsehen 14, Anime und Manga 31, Zeichentrick und Animation 32 |
| Musik | Musik 12 |
| Kunst und Kultur | Musical und Theater 13, Kunst 25 |
| Gaming | Videospiele 15, Brettspiele 16 |
| Wissenschaft | Wissenschaft und Natur 17 |
| Technologie | Computer 18, Fahrzeuge 28, Geräte 30 |
| Mathematik | Mathematik 19 |
| Mystery | Mythologie 20 |
| Sport | Sport 21 |
| Geografie | Geografie 22 |
| Geschichte | Geschichte 23 |
| Politik | Politik 24 |
| Natur und Tiere | Tiere 27 |

Der vorhandene Filter «Nur spielbar» lässt ab fünf Fragen die jeweilige Sprache zu. Bei leerer Sprachzählung oder weniger als fünf Aufgaben zeigt die Karte die verfügbare Zahl im Verhältnis zu den benötigten fünf. Fehlt die Bestandsinformation selbst, bleibt die Anzeige «Bestand unbekannt». Das gilt auch für «Optische Täuschungen». Auf der Detailseite trägt der alternative Einstieg den Namen der Oberwelt. Ein direkter Trainingseinstieg bleibt beim ausgewählten Unterthema. Die gesonderte Prüfung der Oberwelt berücksichtigt Sprache, Zeit und alle Stufen. Erst nach Wahl der Alternative ändert sich die Auswahl. Der Start verlangt einen weiteren Klick.

Die Browserprüfung in `tests/quality-shop.browser.mjs` nutzt 0, 1, 4, 5, 9, 10, 19 und 20 als wechselnde Sprachzähler sowie einen leeren Zähler für die Importkategorie 22. Sie prüft Suche, Favoriten, den Spielbarkeitsfilter, Detail- und Trainingslinks, erlaubte Fragenzahlen und die übermittelte Oberwelt. Bei gesperrten Umgebungsbildern bleibt der Einstieg verfügbar. Dabei zeigte sich in Firefox ein Fehler beim Drücken des Favoritensterns. Die Taste sprang um 23 px nach unten, wodurch die Themenkarte den Klick erhielt. Die Zentrierung in `core.css` ist nun unabhängig von der Animation beim Drücken.

## D04 · Quizshow mit zehn gleichzeitigen Ansichten

Der [Messlauf](../../tests/show-performance.browser.mjs) startete zehn isolierte Browserkontexte in Chrome 159.0.8154.58 mit jeweils 1’024 × 768 CSS-Pixeln. Jede Ansicht war einem anderen Testsitz zugeordnet. Die Weboberfläche lief über Vite mit echtem HTTP und Server-Sent Events. Kontrolliert waren die Raumzustände, die Antworten und der Sichtbarkeitswechsel per `visibilitychange`. Jede Bewegungsstufe umfasste zwei Ein-Frage-Partien im selben Browser mit Raumwechsel ohne Neuladen. Die Messfenster dauerten je 2,5 Sekunden, der gesamte Test 66,4 Sekunden.

Die folgenden Bereiche zeigen jeweils die beiden Messfenster. Die CPU-Spalte gibt verbrauchte CPU-Sekunden der laufenden Chrome-Prozesse pro Sekunde an. Der JavaScript-Speicher ist die Summe der benutzten Heaps aller zehn Ansichten am Fensterende. Die Bildrate misst die mittlere Frequenz der `requestAnimationFrame`-Aufrufe pro sichtbarer Ansicht. Im verdeckten Zustand gab es keinen Messimpuls für die Bildrate und keine Frame-Anforderung der Anwendung.

| Bewegung | Zustand | CPU in Kernen | Heap in MiB | Bilder/s |
| --- | --- | ---: | ---: | ---: |
| Voll | Lobby | 0,20–0,27 | 153,0–161,4 | 56,0–60,3 |
| Voll | Frage | 0,73–0,86 | 178,1–193,9 | 54,9–60,3 |
| Voll | Verdeckt | 0,11–0,18 | 179,2–213,7 | – |
| Voll | Auflösung | 0,66–0,75 | 161,7–211,4 | 59,8–60,1 |
| Reduziert | Lobby | 0,15–0,18 | 160,0–161,8 | 60,4 |
| Reduziert | Frage | 0,17–0,22 | 187,4–200,5 | 60,0 |
| Reduziert | Verdeckt | 0,11–0,25 | 175,2–187,6 | – |
| Reduziert | Auflösung | 0,20–0,41 | 149,0–195,6 | 60,2 |
| Aus | Lobby | 0,18–0,19 | 151,8–157,3 | 60,3 |
| Aus | Frage | 0,21–0,23 | 183,1–197,8 | 60,1–60,2 |
| Aus | Verdeckt | 0,13–0,14 | 202,9–217,9 | – |
| Aus | Auflösung | 0,19–0,21 | 204,2–254,2 | 60,1–60,2 |

Ein erster Lauf zeigte zehn laufende Animationen beim Ausblenden. Das Studio pausiert nun CSS-Animationen und beendet die Bewegung auf der Leiter. Nach der Korrektur liefen im verdeckten Zustand sowie bei reduzierter oder ausgeschalteter Bewegung jeweils null Animationen. Das Testsystem erkennt die Spieler anhand isolierter Testcookies und verarbeitet den öffentlichen Funktionsabruf ohne Sitzzuordnung. Quellcodeprüfung, ESLint, die Messprüfung und der separate Test für unterbrochene Streams und die stabile Spielerliste bestanden.

Pro Ansicht blieben in Lobby, verdeckter Frage und Auflösung drei Zeitgeber aktiv. Bei sichtbarer Frage waren es vier. In jedem Messfenster bestanden genau zehn Streams mit insgesamt 30 bis 40 Herzschlägen. Nach dem Verlassen blieben null. Innerhalb der 24 Messfenster fiel ein zusätzlicher API-Abruf bei reduzierter Bewegung während der Auflösung an. Die Abrufe zur Rückkehr lagen zwischen den Messfenstern. Alle 60 Zeitvergleiche nach Rückkehr stimmten sekundengenau. Vom Antwortklick bis zum ersten Frame mit bestätigter Eingabe vergingen bei voller Bewegung 28,3 bis 30,2 ms, bei reduzierter 30,4 bis 30,8 ms und bei deaktivierter 31,5 bis 31,6 ms.

Die Kurzprüfung belegt weder langfristig stabilen Speicherbedarf noch Energieverbrauch. Für Q3-109 bleiben 20 Minuten je Modus auf schwacher Hardware mit Strommessung und echten Hintergrundtabs offen. Mit `SHOW_SAMPLE_MS=60000` und `SHOW_GAMES=5` lassen sich für einen ergänzenden automatisierten Vergleich 20 Minuten je Modus einstellen. Auch dabei bleibt die Sichtbarkeit simuliert.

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

Bei der Freundesliste verlor WebKit den Fokus nach einem Mausklick auf «Weitere Aktionen» und Escape. Die Schaltfläche erhält vor dem Öffnen den Fokus, damit der Dialog ihn beim Schliessen korrekt zurückgeben kann. Die Wiederholungsprüfung für G01 und G03 bestand in Chromium, Firefox und WebKit. Sie deckte die Freundesliste in allen sechs Sprachen bei 320, 390 und 1’672 CSS-Pixeln ab. Hinzu kamen die Rückkehr zu «Weitere Aktionen», «Herausfordern» nach einem Einladungsfehler und «Freund hinzufügen» nach erfolgloser Suche sowie ein leeres Ergebnis mit 200 % Schriftgrösse. Verwendet wurden ausschliesslich isolierte Testkontakte.

- **G01** In Chromium, Firefox und WebKit wurden jeweils 17 Layout- und Bewegungstests bestanden. Die Logo-Prüfung umfasst 320, 360, 390, 430, 768, 820, 1’024, 1’280, 1’440, 1’920, 2’560 und 3’440 CSS-Pixel. Alle drei Browser prüften ausserdem eine Antwort und das Öffnen der Auswertung per Touch bei 390 × 844, 844 × 390, 390 × 430 und 320 × 640. Mobilansichten im Desktop-Browser sind Emulation. Physische iOS- und Android-Geräte samt Tastatur, Drehung und sicheren Bildschirmrändern bleiben offen.
- **G02 · offen** Tastatur, Fokus, Dialogrückkehr und Statusmeldungen wurden automatisiert geprüft. Die Uhr hat `aria-live="off"`. Die gesonderte Statusmeldung kündigt bei zwölf Sekunden Laufzeit nur zehn und fünf Sekunden sowie den Ablauf an. Der Barrierefreiheitsbaum enthält den Lösungshinweis erst nach der Auflösung. Es liegt kein beobachteter Durchlauf mit hörbarem Screenreader vor.
- **G03** Bei 200 % Schrift und erzwungenen Systemfarben führen Tab und Umschalt-Tab in en, de, fr, it, es und pt durch die Antwortfelder. Die Prüfung umfasst Sichtbarkeit am Fokuspunkt, abgeschnittene Inhalte, horizontales Überlaufen und Auswahl mit Eingabetaste oder Leertaste. Weitere deutsche Szenarien prüfen den Rücksprung mit Escape nach Einladungsfehler, Shop und Rangliste. Bei Sprachwechsel über einen zweiten Tab in allen sechs Sprachen blieben der Fokus der Weltensuche, der Text, die Markierung von Zeichen 2 bis 7 und die Scrollposition in allen drei Browsern erhalten.
- **G04** Zusätzlich zu Guthaben und Kaufaktion enthalten die Bildprüfungen acht geprüfte Referenzen für Start, Weltendetail, Training, Mehrspielerlobby, aktive Antworten, Auflösung, Ergebnis und Ladefehler. Grundlage sind deutsche Testdaten in Chromium bei 390 × 844, feste Uhr, geladene Schriften und reduzierte Bewegung. Die Referenzen speichern pro Ausschnitt 32 × 12 Pixel. Ein Raster aus neun Punkten prüft Mitte und Randbereiche des Bedienelements. Eine absichtlich verdeckte Kaufaktion muss sowohl an der Trefferprüfung als auch am Bildvergleich scheitern.
- **G05 · teilweise** Firefox unterdrückte bei Rückkehr gelegentlich das erste Ereignis, weil die unterbrochene Audiouhr noch die zeitliche Sperre bereits abgebrochener Töne enthielt. Das Stoppen löscht jetzt auch diese Sperre. Die Web-Audio-Prüfung nutzt die aktuellen Navigationsziele Gameplay und Start. Chrome und Firefox prüften native Tonerzeugung, Lautstärke, Stummschaltung, erneutes Laden und doppelte Bestätigung. WebKit bot unter Windows keinen `AudioContext`. Hier wurde das Verhalten ohne Ton geprüft. Die Hörprobe mit Lautsprecher und Kopfhörer auf realen Geräten steht aus.
- **G06** Die Bewegungstests vergleichen die auf Millisekunden normalisierten CSS-Zeiten in der Produktionsausgabe mit 300 ms für Seiten sowie 240 ms für Sprache und Reiter. Sie prüfen auch die reduzierte und deaktivierte Bewegung. Die Frage schliesst in 20 kontrollierten Abläufen mit und ohne Hintergrundlast sowie einem Echtzeitdurchlauf einmal. Eine physische Energiemessung ist damit nicht abgedeckt.

## I04 · Wiederverwendbare Farben

Der Zwischenstand Q3 nannte 345 unterschiedliche Hexschreibweisen. Die Textsuche für den hier geprüften Git-Stand ergab vor der Überarbeitung 341 unterschiedliche Werte bei 418 Vorkommen. Nach den Änderungen inklusive Shop verbleiben 256 Werte bei 282 Vorkommen. Die gesonderte Stichprobe für direkte Hexfarben in Bedienelementen sank von 29 auf 0.

<code>node scripts/ui-colors.mjs</code> zählt CSS-Hexwerte ausserhalb von <code>design-system/tokens.css</code> einschliesslich Motiven, Schatten und Masken. Die zweite Auswertung prüft Farb-, Hintergrund-, Rahmen- und Fokusregeln für Schaltflächen, Eingaben, Auswahllisten, Schalter und aufklappbare Zusammenfassungen. Die Textsuche ist kein vollständiger CSS-Parser. Motivfarben des Astronauten werden zentral über <code>data-suit</code> bereitgestellt. Die sechs bisherigen Kopien entfallen. Text und Eingaben auf dunklen Spielgrafiken verwenden eigene gemeinsame Tokens, damit die Lesbarkeit auch im hellen Schema erhalten bleibt.

## K16 bis K19

- **K16** Der vorhandene Vektorastronaut mit Ausrüstung zeigt Rakete, Schloss, Pokal, Herz, Handschlag oder Krone. Die bestätigte Eingabe signalisiert keine Richtigkeit. Sieg, Niederlage und Unentschieden stammen aus dem bestätigten Ergebnis. Die statische Darstellung erhält die Symbole und bleibt bei 320 px ausserhalb der Antworten. Die Krone in `StudyPanel` setzt einen bestätigten verbesserten Rekord der aktuellen Partie voraus.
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

## Reproduktion und Ergebnisse

Die Befehle setzen die gebauten Projektpakete und die isolierte lokale Testumgebung des Projekts voraus. `TEST_BROWSER` für die angegebenen Wiederholungen auf `chromium`, `firefox` oder `webkit` setzen. Die Bildreferenzen sind auf Chromium kalibriert.

```sh
corepack pnpm --filter @mindclash/web check
node scripts/ui-colors.mjs
node scripts/bot-balancing.mjs
node --experimental-strip-types --test tests/friends.browser.mjs
SHOW_SAMPLE_MS=2500 node --experimental-strip-types --test --test-concurrency=1 tests/show-performance.browser.mjs tests/quality-show.browser.mjs
node --experimental-strip-types --test --test-concurrency=1 tests/stable-layout.browser.mjs tests/motion.browser.mjs
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/solo-presets.browser.mjs tests/login.browser.mjs
node --experimental-strip-types --test --test-concurrency=1 tests/quality-shop.browser.mjs tests/quality-scenarios.browser.mjs tests/quality-daily.browser.mjs tests/quality-visual.browser.mjs
node --experimental-strip-types --test --test-concurrency=1 --test-name-pattern="G01|G02|G03|K16|K17|K18|K19|Q3-016|Q3-017" tests/quality-scenarios.browser.mjs tests/quality-prefs.browser.mjs
node --experimental-strip-types --test --test-concurrency=1 --test-name-pattern="B13|Q3-017|real Web Audio" tests/quality-shop.browser.mjs tests/quality-prefs.browser.mjs tests/phase2.browser.mjs
```

Der kombinierte Chromium-Lauf für Shop, Szenarien, Tagesrätsel und visuelle Prüfungen bestand mit 37/37. Im ersten kombinierten Lauf schlug eine veraltete Erwartung zum Tagesrätsel fehl, und die isolierte Szenarioseite lud bei mehreren Fällen während paralleler Änderungen nicht. Die Prüfung verlangt nun einen anfangs leeren Livebereich, nach der Lösung die Servererklärung und beim Tageswechsel wieder einen leeren Livebereich. Die Szenarioseite meldet zusätzlich Ladefehler direkt. Der vollständige neue Durchlauf endete ohne Fehler.

Die neun ausgewählten Prüfungen zu Einstellungen, Bedienung und Spielrückmeldungen bestanden in allen drei Browsern. Die Web-Audio-Lebenszyklusprüfung bestand in allen drei Browsern mit den oben genannten Einschränkungen. Der B13-Fall bestand in Chrome, Firefox und WebKit einschliesslich des Falls, dass trotz einer höheren Katalogzahl im aktuellen Spielmodus nur vier Fragen in der Oberwelt vorhanden sind. Die Messung mit geladenen Hintergrundgrafiken in Chromium erreichte für normalen Text mindestens 14,67 zu 1 im Ranked-Einstieg und 8,64 zu 1 in der Rangliste. Web-Typprüfung und ESLint für die geänderten TypeScript- und MJS-Dateien liefen ohne Fehler. Die Testdatei `quality-scenes.jsx` wird von der ESLint-Konfiguration nicht erfasst und wurde über die Vite-Browserprüfung ausgeführt.

## K08 und LAY · Nachprüfung am 20.12.2026

Bei 320 px verschob die je nach Sprache längere Coin-Schätzung die Filter in Chromium um 22,06 px, in Firefox um 22,07 px und in WebKit um 22,08 px. Die mobile Kaufansicht reserviert nun Platz für mehrzeilige Schätzung, Fehlbetrag und Aktion. Die vorhandene Toleranz blieb gleich. Der unveränderte LAY-Test mit tests/stable-layout.browser.mjs bestand in allen drei Browsern mit je 10/10. Weitere Prüfungen mit 200 Prozent Schrift, Systemfarben, Guthaben, Kauf und Rückkehr in zwei Tabs bestanden in Chromium mit 3/3.
