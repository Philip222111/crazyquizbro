# Qualitätsumbau Q3 · 16. Dezember 2026

[Originalauftrag](sources/QUALITY_OVERHAUL.md) · [Abnahme](../acceptance/QUALITY_OVERHAUL.md)

Die IDs Q3-001 bis Q3-120 entsprechen der Reihenfolge der Arbeitsliste MC-001 bis MC-120 vom 16. Dezember 2026. Die eigene Vorsilbe trennt sie von älteren MC-Designrevisionen. Die Vorschläge dienen als Arbeitsgrundlage. Nachweise und Grenzen werden separat geführt.

## Startseite und Navigation

### Q3-001 · Duellstart unter der Navigation

Bei 320 × 568 beginnt der 56 px hohe Startknopf bei y 524. Die feste Navigation liegt darüber. Erst Scrollen legt ihn frei. Auf kurzen Displays die Bühne verkleinern und das Duell vor die Garderobe setzen.

Abnahme · Die ganze Schaltfläche ist beim Einstieg sichtbar und an Mitte und Rändern anklickbar. Bei grosser Schrift bleibt sie erreichbar.

Quelle · FlightDeck.tsx · flight.css · Bild 1

### Q3-002 · Outfit per Sprache ansteuern

„Outfit anpassen“ fehlt im zugänglichen Namen „Anzug · Nova · Inventar“. axe meldet label-content-name-mismatch. Sichtbares Label voranstellen, Anzug als Beschreibung ergänzen.

Abnahme · Sprachsteuerung findet den sichtbaren Wortlaut in allen sechs Sprachen. axe bleibt auf der Lobby ohne diesen Treffer.

Quelle · FlightDeck.tsx · .locker

### Q3-003 · Fehlender Start bei Netzfehler

Ein simuliertes 503 für die Modusabfrage ersetzt das Spiel lautlos durch „Wissenswelten“. Die Überschrift verspricht weiterhin ein Schnellduell. Laden, Wartung, Fehler und deaktivierte Modi getrennt anzeigen.

Abnahme · Beim 503 steht am Startplatz eine verständliche Meldung mit sofortigem Wiederholen. Nach Erfolg kehrt der Start zurück.

Quelle · CoreFeatures.tsx · FlightDeck.tsx

### Q3-004 · Modusauswahl nach Ausfall

/play nennt den Fehler. Die Seite hat keinen direkten Wiederholungsbutton. Der nächste Intervallversuch folgt nach 30 Sekunden. Wiederholen direkt neben dem Fehler anbieten und laufende Abrufe zusammenfassen.

Abnahme · Zweimal schnell drücken startet nur eine Abfrage und erhält den gewünschten Modus.

Quelle · CorePlay.tsx · CoreFeatures.tsx

### Q3-005 · Eingaben über kurze Ausfälle retten

Ein fehlgeschlagener Folgeabruf setzt beide Modi auf false. Dadurch kann die gewählte Konfiguration aus dem React-Baum verschwinden. Letzten bekannten Stand als veraltet markieren, Eingaben halten, Start serverseitig neu prüfen.

Abnahme · Ein 503 nach der Bot-Auswahl verwirft weder Thema noch Anzahl noch Stärke. Eine echte Sperre verhindert den Start.

Quelle · CoreFeatures.tsx · CorePlay.tsx

### Q3-006 · Stabile Navigation beim Laden

Mit Onlinezugang steht Welten vor Spielen, ohne Onlinezugang dahinter. Beim ersten Laden beginnt die Navigation mit drei Einträgen. Reihenfolge beibehalten und Platz für spätere Einträge vorsehen.

Abnahme · Bei langsamem Kaltstart wandert das Ziel unter einem bereits aufgelegten Finger nicht.

Quelle · Shell.tsx · Navigation

### Q3-007 · Das erste Spiel erklären

„Bereit zum Abheben?“ und die Figur vermitteln Stimmung. Für neue Gäste steht die Quizidee nur in den kleinen Regeldetails. Ersten Start „5 Quizfragen gegen einen Bot“ nennen. Im Wiederbesuch den kürzeren Text testen.

Abnahme · Fünf neue Testende können vor dem Klick Gegner, Dauer pro Frage und Rangwirkung benennen.

Quelle · QuickPlay.tsx · Bild 2

### Q3-008 · Gastfortschritt einordnen

Der Gastlink zur Statistik erklärt die Lebensdauer des letzten Ergebnisses nicht. Der Verweis lebt im sessionStorage. Beim ersten Ergebnis die tatsächliche Speicherdauer und den Kontovorteil präzise nennen.

Abnahme · Neuladen, Tab schliessen und Kontowechsel entsprechen der Erklärung. Keine erfundene Übernahme versprechen.

Quelle · CoreOnlinePages.tsx · GuestResult

### Q3-009 · Anmeldung zurück ins Spiel

Bei neuem Gast ist Anmelden im Trainingsdialog primär. Der kostenlose Gaststart rangiert dahinter. Bei Erstbesuch den direkten Gaststart hervorheben, bei Rückkehr das vorhandene Konto.

Abnahme · Eine Testperson startet Training ohne Konto, und ein Login über eine Einladung behält Code und Modus.

Quelle · SignInActions.tsx · CorePlay.tsx

## Grafik und Interaktion

### Q3-010 · Leseflächen gegen die Kulisse

In Ranked liegt das helle Pokalmotiv hinter Text, Schild und Rahmen. In der Rangliste laufen Lichtstreifen durch den Erklärungstext. Die Illustration an den Rand setzen, hinter Nutztext ein ruhiges dunkles Feld vorsehen.

Abnahme · An den hellsten Bildstellen mindestens 4,5 zu 1 für normalen Text, 3 zu 1 für grossen Text messen.

Quelle · rankings.css · Bild 4

### Q3-011 · Farben nach Funktion

Orange am Training, Gold am Shop, Violett für Auswahl und Koralle an Aktionen konkurrieren mit Neonrahmen. Modusfarben auf Illustration und kleine Markierung begrenzen. Primärfarbe gezielt am nächsten Schritt einsetzen.

Abnahme · In Graustufen bleiben Auswahl, Fokus und Aktion unterscheidbar. Pro Aufgabe ist eine Hauptaktion erkennbar.

Quelle · DESIGN.md · mode-gallery.css

### Q3-012 · Weniger Umrandungen

Im Rangmodus und Shop verschachteln sich Rahmen der Seite, Karte, Auswahl und Unteraktion. Eine Hauptfläche je Aufgabe, innerhalb davon Abstand und Typografie zur Gliederung nutzen.

Abnahme · Ein Vergleich vor und nach dem Umbau zeigt weniger Rahmen bei gleicher Erkennbarkeit der Bedienelemente.

Quelle · Shop.tsx · CorePlay.tsx

### Q3-013 · Schrift für Nebeninformationen

Auf dem Desktop sind Regeln und Kontowerte sehr klein neben der grossen Figur und kursiven Überschrift. Leseskala für Zahlen, erklärenden Text und Überschriften definieren. Regeln etwa ab 14 px testen.

Abnahme · Alle zeitkritischen Angaben sind bei 100 und 200 Prozent ohne Abschneiden lesbar.

Quelle · flight.css · Bild 3

### Q3-014 · Aktiver Tab und Hauptaktion

Auf der Startseite ist Start markiert und Spielen zusätzlich umrandet. Beide wirken ausgewählt. Nur den aktuellen Bereich als aktiv gestalten, den Schnelleinstieg über eigenes Symbol kennzeichnen.

Abnahme · Testpersonen benennen bei Start, Spielen und Freunden sofort die aktuelle Seite.

Quelle · navigation.css · Bild 2

### Q3-015 · Kontoformulare beruhigen

Auf der mobilen Anmeldung stehen Logo und Sprache sowohl oben als auch in der Karte. Dahinter liegt die detailreiche Spielwelt. Im gemeinsamen Seitenrahmen Marke und Sprachwahl nur einmal anbieten. Formulare auf eine ruhige Fläche setzen.

Abnahme · Bei 390 px lassen sich Anmeldung und Passwortwiederherstellung mit geöffneter Tastatur erreichen.

Quelle · AuthPage.tsx · Bild 6

### Q3-016 · Einstellungen bündeln

Der Bereich Allgemein zeigt im Gastzustand im Wesentlichen dieselbe Sprachwahl wie die Kopfzeile. Fünf Reiter laufen über zwei Zeilen. Auf Mobilgeräten eine strukturierte Einstellungsübersicht mit aktuellem Wert und eindeutiger Rückkehr anbieten.

Abnahme · Sprache, Stumm und Datenschutz sind in höchstens zwei Entscheidungen ab den Einstellungen erreichbar.

Quelle · SettingsOptions.tsx · /settings

### Q3-017 · Spielhandlungen akustisch unterscheiden

Match und Quizshow besitzen getrennte Audiowege. Gleichartige Ereignisse sollen sich gleich anfühlen. Kurze gemeinsame Signale für Eingabe, Bestätigung, Ergebnis und Verbindungsverlust abstimmen.

Abnahme · Bei stummem Gerät bleiben alle Ereignisse sichtbar. Nach Tabwechsel ertönt kein verspätetes Ergebnis.

Quelle · AudioService.ts · show-audio.ts

### Q3-018 · Wiedererkennbare Figur

Nova ist ein starker Mittelpunkt. Auf kleinen Geräten kann die grosse Figur den eigentlichen Start verdrängen. Grosse Bühne bei Rückkehr mit neuer Ausrüstung, kompakter Zustand im normalen Spielstart.

Abnahme · Beide Varianten funktionieren mit reduzierter Bewegung und ohne Verlust des sichtbaren Starts.

Quelle · LaunchSite.tsx · Pilot.tsx

## Spielauswahl und Motivation

### Q3-019 · Ehrliche Moduskarten

Vier Karten sagen „Spielen“. Bei Gästen führen drei zunächst zur Anmeldung. Training enthält auch Solovarianten. Vor dem Klick Gast, Konto und öffentliches Profil kennzeichnen. Training als Solo oder Bot benennen.

Abnahme · Jede Karte zeigt Voraussetzung, Teamgrösse und Rangwirkung im Überblick.

Quelle · ModeGallery.tsx · Bild 5

### Q3-020 · Ranked und Unranked erklären

Beide Texte betonen Teams, obwohl auch 1 gegen 1 möglich ist. Kurze deutsche Erläuterungen wie „Mit Rangpunkten“ und „Freies Duell“ ergänzen.

Abnahme · Die beiden Modi sind ohne Englischkenntnisse und ohne Öffnen der Anleitung unterscheidbar.

Quelle · ModeGallery.tsx · OnlinePlay.tsx

### Q3-021 · Sinnvoller Seitentitel

Konfigurierte Modi verwenden „Modus wechseln“ als h1. Das beschreibt die Rücknavigation. Modusname als Überschrift und Zurück als Link trennen. Browser-Titel an den Modus binden.

Abnahme · Die Überschriftenliste zeigt genau den gewählten Modus, auch nach Wechsel per URL.

Quelle · ModeHeading · Shell.tsx

### Q3-022 · Erreichbares Ziel

Schnellduell und Blitz enden nach fünf Fragen. Der Bonus für acht richtige ist in beiden unerreichbar. Beim Bonus auf geeignete längere Varianten verweisen. Kein Bonusversprechen für Kurzspiele.

Abnahme · Vom Shop gelangt man zu einer passenden Runde. Die Anzeige berücksichtigt 5, 10 und 20 Fragen.

Quelle · QuickPlay.tsx · training.ts · shop.ts

### Q3-023 · Bot als Lerngegner

Das Schnellduell verwendet immer ROOKIE und normale Fragen. Wiederkehrende sehen keinen Entwicklungspfad. Nach klaren Siegen eine stärkere Stufe optional anbieten und Schwierigkeit der Fragen separat lassen.

Abnahme · Nächste Stufe wird bewusst gewählt. Ein erneutes Standardspiel bleibt direkt möglich.

Quelle · QuickPlay.tsx · CorePlay.tsx

### Q3-024 · Leerer Fragenpool

Der Ausweichknopf setzt teils nur fünf Fragen und alle Stufen. Ist diese Kombination bereits aktiv, kann die Auswahl gleich bleiben. Nur tatsächlich andere und verfügbare Alternativen vorschlagen.

Abnahme · Ein Thema mit weniger als fünf geeigneten Fragen führt mit einem Klick in ein startbares Training oder zu einem klaren Leerzustand.

Quelle · CorePlay.tsx · LocalPlay

### Q3-025 · Bestandsangaben präzisieren

Fehlende trainingCounts gelten in topicPlayable als spielbar. Tatsächliche Verfügbarkeit hängt von weiteren Filtern ab. Unbekannt als eigenen Zustand darstellen und das Ergebnis der Startprüfung anzeigen.

Abnahme · Bei fehlender Zahl, 4 und 5 Fragen sowie einem eingeschränkten Schwierigkeitsfilter passen Karte und Start zusammen.

Quelle · topicAvailability.ts · CorePlay.tsx

### Q3-026 · Tagesrätsel mit Vielfalt

Der Server wechselt in einer festen Dreierfolge zwischen Multiplikation, Division und Multiplikation plus fünf. Kuratierten Mix aus Wissen, Schlussfolgern und Rechnen planen, mit sprachneutraler Bewertung.

Abnahme · Ein Wochenplan enthält unterschiedliche Lernziele und fachlich geprüfte Erläuterungen.

Quelle · daily-puzzle.ts · Daily.tsx

### Q3-027 · Bedeutung von „täglich“

Die Antwort wird pro Tab abgelegt, der Wechsel erfolgt um Mitternacht UTC. „Morgen“ kann lokal abweichen. Nächsten Wechsel lokal anzeigen und entscheiden, ob Wiederholung Übung oder verbindliche Tagesleistung ist.

Abnahme · Zwei Tabs und ein Datumswechsel in zwei Zeitzonen zeigen den vereinbarten Stand.

Quelle · Daily.tsx · sessionStorage

### Q3-028 · Tipps im richtigen Moment

Spieltipp mischt allgemeine Fakten und Hinweise zufällig. Ein neuer Gast kann gerade eine Erklärung der Steuerung brauchen. Beim ersten Start gezielte Hilfen voranstellen, später mischen und Pause beibehalten.

Abnahme · Der erste Tipp beantwortet eine Frage zur aktuellen Aufgabe. Der Wechsel stört weder Fokus noch Lesefluss.

Quelle · GameTip.tsx

## Match und Quizshow

### Q3-029 · Rückblick nach Neuladen

Der Rückblick sammelt nur seit dem letzten Laden empfangene Auflösungen und entfällt bei leerer Liste. Abgeschlossene Antworten für berechtigte Teilnehmende serverseitig aus den festgehaltenen Runden rekonstruieren.

Abnahme · Nach Reload in Runde 7 von 10 sind am Ende zehn Einträge sichtbar. Vor Freigabe wird keine Lösung geliefert.

Quelle · AnswerReview.tsx · useMatch.ts

### Q3-030 · Fehlerhafte Frage melden

Der Rückblick bietet einen Fehlerfilter, aber keinen direkten Weg zur fachlichen Meldung. An freigegebener Auflösung „Frage melden“ mit Grund, Sprachrevision und Ticketstatus anbieten.

Abnahme · Eine doppelte Übermittlung ergibt einen Vorgang. Der Inhalt ist nur für berechtigte Prüfer sichtbar.

Quelle · AnswerReview.tsx · QuestionScreen.tsx

### Q3-031 · Aus Fehlern lernen

Training erneut starten und falsche Antworten anzeigen sind voneinander getrennt. Aus dem Rückblick eine Übung zu schwachen Themen mit anderen geeigneten Fragen anbieten.

Abnahme · Nach zwei Fehlern führt ein Klick in eine Übung mit erklärter Themenwahl und ohne Rangwirkung.

Quelle · MatchPage.tsx · AnswerReview.tsx

### Q3-032 · Verlorene Empfangsbestätigung

Das Match unterscheidet unsichere Befehle. Die Anzeige muss auch bei Antwort kurz vor Ablauf zuverlässig bleiben. Gezielt unterbrochene Bestätigungen und verspätete Snapshots testen. Gesendet und gewertet getrennt benennen.

Abnahme · Pro Runde entsteht genau eine Wertung. Nach Wiederverbindung stimmt die Anzeige mit dem Server überein.

Quelle · useMatch.ts · state.ts

### Q3-033 · Lesedauer bei Blitz

Blitz lässt fünf Sekunden. Im Entwurf erreichen Fragen 213 und einzelne Optionen 97 Zeichen, je nach Sprache. Zeitkritische Pools nach gemessener Lesedauer prüfen. Für gemischte Duelle die längste benötigte Fassung berücksichtigen.

Abnahme · Mit langen Texten, 320 px und grosser Schrift ist jede Antwort vor Ablauf bedienbar oder die Frage für Blitz ausgeschlossen.

Quelle · training.ts · QuestionScreen.tsx · Sprachmessung

### Q3-034 · Stillstand in der Quizshow

Bei live=true pausieren HTTP-Lesezugriffe. Der Client aktualisiert den Zustand erst nach einem weiteren Ereignis oder Fehler. Letzten bestätigten Kontakt überwachen und bei ausbleibenden Aktualisierungen einen Abgleich ausführen.

Abnahme · Ein stiller Stream mit ausbleibendem Phasenwechsel erholt sich innerhalb des definierten Zeitbudgets ohne Reload.

Quelle · QuizshowPage.tsx · useShow

### Q3-035 · Zehn Sekunden Ersatzintervall

Ist der Ereignisstrom ausgefallen, kann der nächste Statusabruf zehn Sekunden entfernt liegen. Ersatzabruf auf offene Antwortfenster und bekannte Fristen abstimmen, bei langen Pausen zurückfahren.

Abnahme · Auch bei reinem HTTP sieht ein Spieler kurze Phasen rechtzeitig. Request-Budget je Raum ist gemessen.

Quelle · QuizshowPage.tsx · refresh

### Q3-036 · Fehlermeldung nach Erholung

Der Empfang eines gültigen Stream-Ereignisses setzt online, löscht jedoch keinen vorherigen Lesefehler. Der HTTP-Weg löscht ihn. Verbindungsfehler getrennt von Befehlsfehlern halten und bei erfolgreichem Empfang auflösen.

Abnahme · Nach fehlgeschlagenem Lesen und anschliessendem Ereignis verschwindet nur der Verbindungsfehler.

Quelle · QuizshowPage.tsx · stream.onmessage

### Q3-037 · Zeitabgleich bei gleicher Version

Ein Frame gleicher Version ersetzt die Zeitprobe unabhängig von seinem Serverzeitpunkt. Bei gleicher Version nur neuere Zeitproben akzeptieren und Restzeit bei Wiederkehr sofort synchronisieren.

Abnahme · Zwei Antworten in vertauschter Reihenfolge erhöhen die Restzeit ohne legitime Pause nicht.

Quelle · QuizshowPage.tsx · accept

### Q3-038 · Ergebnis fokussieren

Wiederholung, Rückkampf, Spielmodi, Shop und Rückblick konkurrieren im Abschlussbereich. Erst Ergebnis und ausschlaggebenden Grund, dann eine nächste Spielaktion, danach Vertiefung und Belohnung.

Abnahme · Nach Ende erkennen Testende Sieggrund, Rangänderung und nächsten Schritt innerhalb weniger Sekunden.

Quelle · MatchPage.tsx · MatchPanels.tsx · MatchReward.tsx

### Q3-039 · Siegerehrung lesbar machen

Die Quizshow sortiert nach gesicherter Stufe, richtigen Antworten und Antwortzeit. Im Ergebnis stehen fünf Werte je Person ohne expliziten Entscheidungsgrund. Eigenen Platz und bei engem Ausgang das entscheidende Kriterium vor den Detailwerten hervorheben.

Abnahme · Zwei Personen mit gleicher gesicherter Stufe verstehen die Reihenfolge und erkennen ein echtes Unentschieden.

Quelle · quizshow.service.ts · ShowArena.tsx · Bild 8

## Fragen und Sprachen

### Q3-040 · Redaktionelle Freigabe

24.000 Kennungen in sechs Sprachen sind im rekonstruierten Entwurf als PENDING geführt. Die unabhängige Abnahme ist offen. Zuerst einen ausreichend grossen, geprüften Teilbestand je angebotener Sprache und Spielform abgrenzen. Jede eingesetzte Revision einzeln freigeben.

Abnahme · Jede spielbare Fassung ist auf Fakten, Sprache, eindeutige Lösung, Quellen und Rechte geprüft. Keine automatischen Freigaben.

Quelle · QUESTION_BALANCE.md · HOST-07

### Q3-041 · Filter und Bestand gemeinsam ausrollen

Der Abnahmebericht nennt im alten Bestand nach Filter nur eine deutsche Aufgabe zu optischen Täuschungen. Fünf sind für den kürzesten Start nötig. Für den tatsächlich vorgesehenen Snapshot vor dem Rollout je Modus, Thema, Sprachkombination und Stufe Startbarkeit berechnen.

Abnahme · Alle beworbenen Kombinationen starten mit freigegebenen Fragen. Leere Angebote sind korrekt gekennzeichnet. Filter und Bestand sind gemeinsam rücksetzbar.

Quelle · QUESTION_BALANCE.md · topicAvailability.ts

### Q3-042 · Handwerk wiederholt Textmuster

Nach Vereinheitlichung von Ziffernfolgen bleiben im deutschen Entwurf 41 Muster bei 1.000 Fragen. Das misst Struktur, nicht fachliche Gleichheit. Pro Muster Lernziel bestimmen. Rechenvarianten bündeln und fachliche Fragen zu Material, Verarbeitung und Qualität ergänzen.

Abnahme · Ein Redakteur kann für jede Gruppe das Lernziel nennen. Zehn Testpartien protokollieren Wiederholungen nach Lernziel.

Quelle · Entwurf b7b483d · eigene Messung

### Q3-043 · Vielfalt über weitere Welten

Nach demselben Verfahren gibt es 642 weitere Treffer in Logik, 454 in Mathematik, 358 in Mystery und 320 in Kuriositäten. Diese Themen nach dem Handwerk prüfen. Häufige Schablonen von legitimen Rechenserien trennen.

Abnahme · Für jedes Cluster ist dokumentiert, welche Varianten zusammengehören und wo Aufgaben ersetzt werden.

Quelle · Entwurf · deutsche Textmuster

### Q3-044 · Identische Antwortgruppen

4.256 deutsche Einträge verwenden ein bereits vorkommendes sortiertes Antwortset. Manche Sets können thematisch sinnvoll sein. Regelmässig wiederkehrende Sets nach Thema priorisieren. Plausibilität aller falschen Optionen prüfen.

Abnahme · Häufigste Sets sind fachlich bewertet. In einer Testpartie wiederholen sich Antwortgruppen nur mit dokumentiertem Grund.

Quelle · Entwurf · Optionenvergleich

### Q3-045 · Sprachliche Gleichwertigkeit

Strukturelle Tests prüfen IDs und Mengen. Wortspiel, verräterische Grammatik und kulturelle Vorannahmen erfordern eigene Prüfung. Erst blind lösen, danach Übersetzungen vergleichen. Strittige Fälle getrennt entscheiden.

Abnahme · Alle sechs Fassungen unterstützen dieselbe Lösung mit vergleichbarem Hinweisgehalt. Sprachspezifische Fragen sind korrekt abgegrenzt.

Quelle · balanced-bank-fixture.mjs · HOST-07

### Q3-046 · Schwierigkeitsstufen kalibrieren

Deutsch und die anderen Sprachfassungen teilen die vorgegebene Verteilung. Die individuelle Schwierigkeit ist empirisch offen. Anonymisierte Trefferquoten und Antwortzeiten nach Sprache und Vorerfahrung auswerten. Erst bei tragfähiger Stichprobe umstufen.

Abnahme · Schwierigkeitsreihenfolge, Stichprobengrösse und Unsicherheit je Themenbereich sind nachvollziehbar.

Quelle · QUESTION_BALANCE.md · question-diversity.ts

### Q3-047 · Ungleiche Leselast

1.056 deutsche gegenüber 94 englischen Fragen liegen über 140 Zeichen. Die Differenz allein beweist keine Benachteiligung. Dieselben Kennungen paarweise vergleichen, grosse Abweichungen kürzen und unter Zeitdruck testen.

Abnahme · Die längsten Paare zeigen in jeder Sprache alle relevanten Angaben und vergleichbare verfügbare Antwortzeit.

Quelle · Entwurf · Sprachmessung

### Q3-048 · Interne Vielfalt und Spielerverlauf

Ein Verlauf über 1.000 Fakten schützt vor identischen Kennungen. Gleiche Aufgaben mit anderen Zahlen bleiben möglich. Ein gemeinsames Lernziel oder eine Variantenfamilie bei der Ziehung nutzen und knappe Pools gesondert ausweisen.

Abnahme · Simulation je Welt misst wiederholte Lernziele in 10, 50 und 100 Spielen, auch nach Sprachwechsel.

Quelle · question-history.ts · question-diversity.ts

### Q3-049 · Familienindex synchronisieren

Generierte Gruppen-Hashes sind an einen bestimmten Privatbestand gebunden. Manifest-Prüfsumme und Indexversion in einem Freigabeprotokoll zusammenführen.

Abnahme · Bei geändertem Bestand ohne passenden Index schlägt der lokale Vergleich vor Veröffentlichung fehl.

Quelle · applied-families.generated.ts · question-families.generated.ts

### Q3-050 · Erklärungen als Lernhilfe

Der Unit-Test fordert eine nicht leere Kurzfassung bis 180 Zeichen. Das garantiert keine Erklärung des Lösungswegs. Pro Typ eine fachliche Begründung formulieren. Bei Rechenaufgaben mindestens einen Zwischenschritt prüfen.

Abnahme · Eine Blindstichprobe kann mit dem Text die Lösung herleiten. Die blosse Wiederholung der Antwort fällt durch.

Quelle · brief-explanation.test.mjs · briefExplanation.ts

### Q3-051 · Veraltende Fakten

Währungen, Auszeichnungen und aktuelle Rekorde ändern sich. Quellen allein regeln den Zeitpunkt der nächsten Prüfung nicht. Betroffene Fragen mit Gültigkeit, Quellenstand und Termin für erneute Prüfung führen.

Abnahme · Eine abgelaufene Aufgabe wird für neue Spiele gesperrt, ein laufendes Spiel bleibt reproduzierbar.

Quelle · CONTENT_SOURCE_POLICY.md · questions.ts

## Online-Spiel und Freundeskreis

### Q3-052 · Suche läuft ohne sichtbares Ende

Die Warteschlange endet nach drei Minuten. Der Bildschirm zeigt die Suche und Abbrechen, verbraucht expiresAt aber nicht. Verstrichene Zeit, Ablauf und erneute Suche anzeigen. Auf Wunsch einen passenden alternativen Modus anbieten.

Abnahme · Nach Ablauf erscheint eine Erklärung. Es entsteht weder eine stille Neuanmeldung noch ein Wechsel in ein gewertetes Spiel.

Quelle · core-online.ts · OnlinePlay.tsx

### Q3-053 · Veralteter Suchfehler

Nach einem fehlgeschlagenen Abruf setzt OnlinePlay den Fehler. Der nächste Erfolg setzt nur queue. Fehler für Statusabrufe und bewusste Befehle getrennt verwalten.

Abnahme · Auf 503 gefolgt von 200 verschwindet der Abruffehler, ein abgelehnter Spielstart bleibt erklärbar.

Quelle · OnlinePlay.tsx · refresh

### Q3-054 · Suche nach Verlassen der Seite

Beim Abbau stoppt der Client die Abfrage. Die serverseitige Warteschlange kann fortbestehen. Die laufende Suche appweit kenntlich machen und Abbrechen sowie Wiedereinstieg anbieten.

Abnahme · Über Start, Freunde und Einstellungen ist eine aktive Suche stets erkennbar. Ein gefundener Gegner wird rechtzeitig angezeigt.

Quelle · OnlinePlay.tsx · Friends.tsx · core-online.ts

### Q3-055 · Auswahlfenster für Gegner

Die Abfrage nimmt die ersten 64 Kandidaten und prüft anschliessend Blockierungen und Sprachpools. Mit ungeeigneten Kandidaten am Listenanfang testen und bei Bedarf begrenzt weiterblättern.

Abnahme · Ein geeigneter Kandidat hinter 64 unpassenden Einträgen wird innerhalb des Suchbudgets berücksichtigt.

Quelle · core-online.ts · enqueue

### Q3-056 · Faire Gruppen

Die maximale Bewertungsdifferenz ist 250. Die Teamzuweisung verwendet das Muster A B B A. Für alle angebotenen Teamgrössen die Differenz der Teamdurchschnitte und Wartezeiten simulieren.

Abnahme · Verteilung, Ausreisser und Vergleich mit bestmöglicher Einteilung sind vor einer Regeländerung dokumentiert.

Quelle · core-online.ts · teams.ts

### Q3-057 · Kleine Spielerbasis

Sprache, Pool, Teamgrösse und Rating begrenzen die Trefferchance. Suchende sehen keinen sinnvollen Ausweg bis zum Abbruch. Bei längerer Wartezeit unverbindlich 1 gegen 1, private Einladung oder klar markiertes Botspiel anbieten.

Abnahme · Bei leerer Warteschlange ist ohne verdeckten Moduswechsel eine Runde erreichbar.

Quelle · OnlinePlay.tsx

### Q3-058 · Einladungen auf anderen Seiten

Die Freundeseite fragt Einladungen alle acht Sekunden ab. In der Hauptnavigation ist kein entsprechender Zähler erkennbar. Ausstehende Einladungen mit zurückhaltendem Hinweis und direktem Weg zum passenden Raum anzeigen.

Abnahme · Einladung auf der Startseite sichtbar, nach Annahme oder Ablauf entfernt. Im aktiven Match keine Unterbrechung.

Quelle · Friends.tsx · Shell.tsx

### Q3-059 · Doppelte Teilnehmerdarstellung

Auf der mobilen Teamseite erscheinen dieselben zwei Spieler auf der Bühne und direkt darunter in der Teilnehmerliste. Regeln folgen weit unten. Beitritt, Team und Bereitstatus an den Figuren zusammenführen. Detailansicht bei Bedarf öffnen.

Abnahme · Ein Blick zeigt freie Plätze, eigenen Status und nächste Aktion. Einstellungen bleiben vor dem Start erreichbar.

Quelle · TeamRoom.tsx · Testaufnahme der Zweierlobby

### Q3-060 · Auffindbarkeit erklären

Bei der Suche unterscheiden sich genaue Benutzernamen und öffentliche Präfixsuche. Die Ergebnisliste ist auf 20 begrenzt. Im Suchfeld die Bedeutung von @Name und bei vielen Treffern einen Hinweis zum Eingrenzen geben.

Abnahme · Exakter Name, ähnlicher Name, keine Treffer und blockierte Kontakte zeigen jeweils den erwarteten Zustand.

Quelle · core-social.ts · FriendControls.tsx

### Q3-061 · Missbrauch melden

Blockierung und Freundschaftsverwaltung sind vorhanden. Im untersuchten Spielerweg fehlt eine erkennbare Moderationsmeldung. Meldeweg mit begrenztem Kontext und Zuständigkeit für Prüfung und Einspruch definieren.

Abnahme · Eine Testmeldung erreicht nur die zuständige Rolle. Blockierung wirkt unabhängig vom Ausgang.

Quelle · Friends.tsx · core-social.ts

## Rang, Profil und Fortschritt

### Q3-062 · „Anonym“ ist missverständlich

Der Dialog sagt zugleich, dass Mitspieler den Spielernamen sehen. Im geschlossenen Zustand bleibt das kurze Label „Anonym“. „Privates Profil“ und „Öffentliches Profil“ verwenden und Sichtbarkeit im Match dazuschreiben.

Abnahme · Vor der Entscheidung können Testende angeben, was Gegner und Besucher sehen.

Quelle · RankingVisibility.tsx

### Q3-063 · Entscheidung beim ersten Besuch

Ein verifiziertes Konto ohne Auswahl erhält die Ranglistenentscheidung schon beim Lobbybesuch. Die Bedeutung in zwei Sätzen voranstellen. Unranked und Training ohne öffentliche Freigabe klar anbieten.

Abnahme · Die private Auswahl ist gleich gut erreichbar und bleibt nach Reload gespeichert. Ranked verlangt weiter die Freigabe.

Quelle · Shell.tsx · RankingVisibility.tsx

### Q3-064 · Kein Rang oder privater Rang

Die Abfrage filtert private Profile vor der Platzierung. Eine fehlende Zeile kann „Noch ohne Rang“ ergeben, obwohl Punkte gespeichert bleiben. Privat, noch nie gewertet und aktuell nicht platziert unterscheiden.

Abnahme · Ein Spieler mit Wertung wechselt auf privat und zurück. Die Anzeige erläutert die erhaltene Wertung und verrät sie keinem Dritten.

Quelle · core-rating.ts · CoreProgress

### Q3-065 · Eigene Saisonposition

Nur die Weltansicht zeigt die eigene Platzierung separat. In der Saison fehlen Personen ausserhalb der ersten 100. Eigene Saisonposition nach denselben Regeln ermitteln und getrennt anzeigen.

Abnahme · Ein Konto auf Platz 101 erkennt die eigene Saisonleistung, private Profile bleiben ausgeblendet.

Quelle · CoreOnlinePages.tsx · seasonBoard

### Q3-066 · Gleichstand an der Grenze

SQL rank() teilt Plätze bei Punktegleichheit, LIMIT 100 schneidet die Liste nach Zeilen ab. Regel für Gleichstand am Listenende festlegen und die 100er-Grenze verständlich beschriften.

Abnahme · Test mit mehreren gleichen Punktzahlen um Platz 100 zeigt stabile und erklärte Reihenfolge.

Quelle · core-rating.ts · rankingFor · topPlayers

### Q3-067 · Siegquote verstehen

Ein Unentschieden zählt als Spiel. Aus einer Prozentangabe und wenigen Matches wird das nicht unmittelbar klar. Siege, Unentschieden und Niederlagen im Detail ausweisen. Die Berechnung kurz erläutern.

Abnahme · Zwei Siege und ein Remis werden als 66,7 Prozent erklärt. Ohne historische Daten erscheint kein erfundener Nullwert.

Quelle · core-rating.ts · RANKED_WIN_RATE.md

### Q3-068 · Rangänderung erklären

Die Wertung nutzt Teamdurchschnitte und einen Faktor von 32. Eine blosse Punktedifferenz erklärt wenig. Im Ergebnis einen kurzen Hinweis auf Gegnerstärke und Teamergebnis sowie alten und neuen Wert zeigen.

Abnahme · Die Anzeige stimmt mit dem verbuchten Delta bei Sieg, Niederlage und Remis überein.

Quelle · core-rating.ts · rateMatch

### Q3-069 · Quizshow in der Historie

Quizshow-Ergebnisse tragen zu den Meilensteinen bei. Die letzten 20 Einträge stammen aus Match und MatchResult. Eine gemeinsame Chronik oder klar getrennte Statistikbereiche anbieten.

Abnahme · Nach einer Quizshow ist erkennbar, warum XP gestiegen sind und welche Statistik das Spiel umfasst.

Quelle · core-rating.ts · progress

### Q3-070 · Stufe und Serie auseinanderhalten

Die beste Serie kombiniert longestCombo mit der höchsten erreichten Quizshow-Stufe per Maximum. Beide Begriffe fachlich abgleichen und gegebenenfalls getrennt führen.

Abnahme · Stufenfortschritt, gesicherte Stufe und Antwortserie sind in einem Test mit Joker und Ausstieg eindeutig.

Quelle · core-rating.ts · quizshow-state.ts

### Q3-071 · Stärken mit Stichprobe

Beste Kategorien sortieren primär nach Trefferanteil. Ein Treffer von einem kann vor 90 von 100 stehen. Kleine Stichproben als vorläufig markieren oder separat anzeigen und Übungsoption ergänzen.

Abnahme · Eine einzelne richtige Antwort verdrängt keine belastbare Stärke ohne Hinweis.

Quelle · core-rating.ts · categories

## Shop und Belohnung

### Q3-072 · Echtgeld-Erwartung

„Coins kaufen“ und der Plusknopf führen zu vier Vorschaupaketen. Die fehlende Zahlfunktion wird erst dort erklärt. Solange Käufe deaktiviert sind, vor dem Öffnen „Vorschau“ nennen oder den Einstieg als „Coins verdienen“ gestalten.

Abnahme · Es gibt keinen scheinbar ausführbaren Geldkauf, keine Zahlungsdaten und keine Abbuchung.

Quelle · Shop.tsx · HOST-10

### Q3-073 · Ausrüstung nach Ladefehler

Bei Fehler verwirft useInventory den bisherigen Stand. Die Lobby greift bei fehlenden Daten auf den Standardanzug zurück und blendet das Guthaben aus. Letzten bestätigten Stand desselben Kontos als veraltet kennzeichnen und Wiederholen anbieten. Bei Kontoänderung den Stand löschen.

Abnahme · Ein Leseausfall erklärt das fehlende Outfit. Nach Wiederholung stimmen Anzug und Guthaben mit dem Server überein.

Quelle · useInventory.ts · FlightDeck.tsx

### Q3-074 · Verbindung beim Kauf

Kauf- und Lesefehler landen in derselben generischen Shopmeldung. Bei unklarem Kauf zuerst Besitz und Guthaben neu lesen. Danach Erfolg oder nächste Handlung eindeutig ausgeben.

Abnahme · Bei verlorener Antwort nach Buchung stimmt das Inventar nach Wiederkehr. Keine Doppelbelastung.

Quelle · useInventory.ts · game/shop.ts

### Q3-075 · Bereits gekaufte Artikel

Der Server liefert bei erneutem Kauf eines bereits erworbenen Artikels den aktuellen Zustand. Der Client meldet bei Erfolg pauschal „Ausrüstung gespeichert.“ Rückmeldung mit dem tatsächlich ausgerüsteten Artikel vergleichen, besonders nach Käufen in einem zweiten Tab.

Abnahme · Bei zwei Tabs wird ein bereits vorhandener Artikel korrekt als Besitz angezeigt. Nur tatsächlich aktive Ausrüstung erscheint als angelegt.

Quelle · game/shop.ts · Shop.tsx · apply

### Q3-076 · Anprobe fortsetzen

„Coins erspielen“ öffnet allgemeines Training. Das anprobierte Objekt steckt nur im lokalen Zustand. Auswahl und Rücksprung für die aktuelle Sitzung merken und nach verdientem Guthaben anbieten.

Abnahme · Nach dem Spiel führt ein Link zum selben Artikel mit aktualisiertem Fehlbetrag.

Quelle · Shop.tsx · MatchReward.tsx

### Q3-077 · Mobilen Katalog vereinfachen

Zehn Kategorien beanspruchen auf dem Handy drei Zeilen. Die ersten Artikel stehen unter der grossen Vorschau. Kompakte Kategorieauswahl mit sichtbarer aktueller Gruppe und verkleinerbarer Vorschau testen.

Abnahme · Auf 390 px sind Preis, Anprobe und mindestens eine komplette Artikelzeile ohne Überdeckung sichtbar.

Quelle · Shop.tsx · shop.css

### Q3-078 · Wirtschaft durchspielen

Die gemeinsame Formel zahlt zehn Coins für richtige, vier für falsche Antworten, dazu den Bonus. Kurz- und Langspiele unterscheiden sich stark. Verdienstrate nach Modus sowie Zeit bis zum ersten und letzten Wunschobjekt simulieren.

Abnahme · Eine Tabelle zeigt die Spanne für Einsteiger und Geübte. Eine Anpassung wahrt rein kosmetischen Nutzen.

Quelle · packages/shared/src/shop.ts

## Performance und Netz

### Q3-079 · Veraltetes Dashboard im Startpfad

Die Route / rendert CoreHome, lädt aber parallel DashboardPage. Der Produktionsbuild fordert dessen JS mit 18,17 kB beziehungsweise 6,10 kB gzip an. Den Vorabimport entfernen oder auf die aktuelle Startseite ausrichten und Abhängigkeiten vergleichen.

Abnahme · Ein kalter Start fordert DashboardPage nicht an. Der Zeitpunkt des ersten spielbaren Klicks verschlechtert sich nicht.

Quelle · start.ts · main.tsx · Netzwerkprotokoll

### Q3-080 · Ranked-Hintergrund auf Mobilgeräten

Bei 390 und 320 px wird ranked.webp geladen. Die Datei belegt 1.540.232 Byte und übertrifft die übrigen grossen Kulissen deutlich. Bild neu codieren, mobile Variante hinterlegen, Bildausschnitt und Farbverläufe prüfen.

Abnahme · Als Startziel maximal 200 kB für die mobile Variante. Netzwerkprotokoll bestätigt genau eine passende Datei je Ansichtsgrösse.

Quelle · public/environments · Environment.tsx

### Q3-081 · Gemeinsames JavaScript

Shell hat 398,04 kB und main 219,26 kB vor Kompression. Daraus allein folgt keine messbare Verzögerung. Abhängigkeitsgraph auswerten, selten gebrauchte Module erst am jeweiligen Einstieg laden.

Abnahme · Transfer, Ausführung und Interaktionszeit vor und nach dem Umbau auf demselben Mobilprofil vergleichen.

Quelle · Produktionsbuild · Shell.tsx

### Q3-082 · Kosten pro Quizshow-Zuschauer

Jede offene Ereignisverbindung liest im Abstand von 750 ms plus Bearbeitungszeit einen Spielstand. Bei zehn Verbindungen sind rechnerisch bis rund 13 Abrufe pro Sekunde möglich. Snapshot-Kosten messen, gemeinsamen Raumzustand bündeln und persönliche Sicht erst bei der Ausgabe bilden.

Abnahme · Lastprobe dokumentiert DB-Abfragen, Antwortzeit und isolierte persönliche Sichten je 1, 5 und 10 Verbindungen.

Quelle · quizshow.controller.ts · poll

### Q3-083 · Viele parallele Statusabrufe

Die Spielsuche liest alle 2,2 s, Freunde alle 8 s plus Warteschlange alle 15 s. Das passiert je geöffnetem relevanten Tab. Bei unsichtbaren Tabs unwichtige Abrufe pausieren, bei Rückkehr sofort aktualisieren. Aktive Spiele gesondert behandeln.

Abnahme · Drei offene Tabs bleiben innerhalb des gemessenen Kontingents und verpassen keine laufende Partie.

Quelle · OnlinePlay.tsx · Friends.tsx · useRead

### Q3-084 · Langsamer Gesundheitscheck

useNetwork bricht beim 30-Sekunden-Takt den vorherigen Healthcheck ab. Die Feature-Abfrage schützt bereits vor Überschneidung. Eine laufende Abfrage bis zu ihrer eigenen Frist beenden lassen. Den Unterschied zu offline erhalten.

Abnahme · Eine 31-Sekunden-Antwort bei 60 Sekunden Timeout wird verarbeitet und löst keine Endlosschleife aus.

Quelle · Shell.tsx · useNetwork

### Q3-085 · Ersatzbetrieb über HTTP

Match synchronisiert regulär alle fünf Sekunden und ohne Echtzeitkanal etwa jede Sekunde. Verbindung und Hosting beeinflussen die Last. Anteil des Ersatzbetriebs und HTTP 429 im Testbetrieb erfassen. Plan für längere Ausfälle erproben.

Abnahme · Ein kompletter Mehrspielerablauf über den vorgesehenen Proxy bleibt im Budget und verbucht jede Antwort einmal.

Quelle · useMatch.ts · stream.ts · vercel.ts

### Q3-086 · Rendering der Quizshow

Während die Uhr läuft, aktualisiert Studio alle 125 ms seinen Zustand. Dabei können auch Leiter und Spielerliste erneut rendern. Profiling bei voller Lobby durchführen, Uhr isolieren, verdeckte Tabs berücksichtigen.

Abnahme · Bei unverändertem Stand rendert die Spielerliste nicht allein wegen eines Zeittakts neu.

Quelle · QuizshowPage.tsx · Studio

### Q3-087 · Wiederholte Statistikabfragen

progress kombiniert sechs Abfragen für Rang, Auswertung, Historie, Themen, Gesamtwerte und Quizshow. Auch kompakte Ansichten fragen Fortschritt ab. Bedarf der Lobby messen und bei Bedarf kompakte Zusammenfassung anbieten.

Abnahme · Mit umfangreicher Historie spart die Startseite Arbeit und zeigt nach einem Match dieselben Zahlen wie das Profil.

Quelle · core-rating.ts · progress

### Q3-088 · Rangliste unter Wachstum

Die Quartalsauswertung gruppiert alle Ergebnisse des Zeitraums. Die globale Quote nutzt eine Unterabfrage je angezeigtem Spieler. Mit realistischen synthetischen Mengen Abfragepläne und Laufzeiten messen. Erst dann Index oder Aggregat wählen.

Abnahme · Test mit 10.000 und 100.000 Ergebnissen dokumentiert Laufzeit, Aktualität und sofortige Wirkung privater Profile.

Quelle · core-rating.ts · seasonBoard · leaderboard

### Q3-089 · Gegnersuche mit vielen Kandidaten

Für Kandidaten werden in einer Schleife aktive Spiele und Mitgliedschaften separat abgefragt. Abfragezahl instrumentieren und Kandidatenzustände gebündelt lesen. Finale Prüfung in der Transaktion erhalten.

Abnahme · Mit 64 Kandidaten sinkt die Abfragezahl. Gleichzeitige Suchen führen weiterhin zu genau einer Paarung.

Quelle · core-online.ts · enqueue

## Code und Wartbarkeit

### Q3-090 · Antwortdaten zur Laufzeit prüfen

core-api und quizshow/api übernehmen data über einen TypeScript-Cast. Ungültige Antworten fallen unter Umständen erst beim Rendern auf. Geteilte Schemas für Warteschlange, Shop, Rangliste und ShowFrame an der Netzgrenze verwenden.

Abnahme · Fehlender Schlüssel, falscher Typ oder alte API-Version ergeben einen erklärten Fehler mit Rückweg.

Quelle · core-api.ts · quizshow/api.ts

### Q3-091 · Fehlergrenzen für Spielrouten

Die allgemeine Fehlerseite liegt unter Shell. Die Geschwisterrouten für Match und Quizshow besitzen diese Grenze nicht. Lokalisierte Fehlergrenze mit Wiederverbindung und sicherem Ausgang an beiden Spielrouten einrichten.

Abnahme · Eine simulierte fehlende Moduldatei zeigt auf beiden Routen einen Wiederholungsweg ohne technische Detailausgabe.

Quelle · main.tsx

### Q3-092 · App-Start bei fehlendem Modul

Der dynamische Import von main hat keine eigene sichtbare Fehlerbehandlung. Der Root-Container beginnt leer. Kleine Startmeldung und einmalige kontrollierte Neuabfrage bei Versionswechsel vorsehen.

Abnahme · Blockierter main-Chunk zeigt eine bedienbare Hilfe. Kein automatisches Dauerneuladen.

Quelle · start.ts · index.html

### Q3-093 · Konkurrierende Moduslisten

catalog.ts führt etwa Ranked Duel als geplant, ModeGallery bietet Ranked an. Die alte Liste ist kein Beweis für eine falsche Live-Karte. Aktiv genutzte Modusdaten zusammenführen und alte Vorschaupfade klar trennen.

Abnahme · Jeder sichtbare Einstieg und jede Weiterleitung lassen sich einer aktuellen Definition zuordnen.

Quelle · catalog.ts · ModeGallery.tsx · playMode.ts

### Q3-094 · Trainingskonfiguration aufteilen

CorePlay koppelt URL-Parameter, Kontostatus, Bestandsprüfung, Bot-Konfiguration und Start in 475 Zeilen. Reine Konfigurationsfunktion, Hook für Verfügbarkeit und getrennte Ansichten extrahieren.

Abnahme · Tabellentests decken Varianten, Level, ungültige Themen und erneutes Starten ohne DOM ab.

Quelle · CorePlay.tsx

### Q3-095 · Allgemeine Lesezustände auslagern

CoreOnlinePages enthält neben Ranglisten und Statistik einen generischen Hook, den auch Freunde und Lobbys importieren. Den Hook mit expliziten Regeln für Aktualisierung und veraltete Werte in ein neutrales Modul verschieben.

Abnahme · Wechsel von Konto, Schlüssel und Route ist mit verzögerten Antworten getestet. Keine Daten des vorigen Kontos bleiben sichtbar.

Quelle · CoreOnlinePages.tsx · useRead

### Q3-096 · Erklärungen von Textmustern entkoppeln

1.100 Zeilen im Browser verknüpfen unter anderem reguläre Ausdrücke mit sechs Textfassungen. Kleine Textänderungen können die Zuordnung ändern. Stabile Typkennungen und geprüfte Parameter für häufige Erklärungen vorsehen. Freigegebenen Originaltext als Rückfall behalten.

Abnahme · Ein redaktionell geändertes Wort beschädigt keine Herleitung. Referenzfälle pro Typ und Sprache bestehen.

Quelle · briefExplanation.ts

### Q3-097 · Serverlogik nach Aufgaben trennen

core-online umfasst Suche, private Lobby, Beitritt und Revanche. Der Quizshow-Service bündelt Raumaktionen und Ergebnisbehandlung. Zuerst die Fachregeln durch Tests festhalten. Dann gezielt Zuständigkeiten auslagern und Transaktionen sichtbar halten.

Abnahme · Die Integrationsfälle für konkurrierende Starts, Abbruch und erneuten Abschluss bleiben unverändert korrekt.

Quelle · core-online.ts · quizshow.service.ts

### Q3-098 · Farben konsolidieren

Ausserhalb tokens.css zählen die CSS-Dateien 439 unterschiedliche Schreibweisen für Hexfarben per Textsuche. Motivfarben sind darin enthalten. Bedienelemente von Illustrationen trennen. Wiederkehrende Rahmen-, Fokus-, Text- und Statusfarben auf semantische Tokens umstellen.

Abnahme · Kein neuer direkter Farbwert für Standardbedienelemente ohne begründete Ausnahme. Sichtprüfung unter Systemfarben.

Quelle · design-system/tokens.css · CSS-Auswertung

### Q3-099 · Wiederkehrende Dialoge standardisieren

Die grosse UI-Sammlung und seitenspezifische CSS-Regeln kombinieren Schaltflächen, Dialoge und Varianten. Verbindliche Dialogbreiten, Innenabstände, Scrollflächen und Fussaktionen definieren. Einladung und Regeldialog zuerst umstellen.

Abnahme · Gemeinsame Tests prüfen Escape, Fokusrückgabe, lange Titel und 320 px auf beiden Dialogen.

Quelle · components/ui.tsx · invite-friends.css · ShowSettingsForm.tsx

### Q3-100 · Formate im Quelltext vereinheitlichen

In core-api, main und CorePlay stehen mehrere lange Einzeiler neben formatierten Funktionsblöcken. Das erschwert Reviews. Geänderte Dateien mit vorhandener Prettier-Version prüfen und Formatänderungen von Logik trennen.

Abnahme · Der lokale Formatcheck für bearbeitete Dateien besteht und funktionale Änderungen sind separat lesbar.

Quelle · package.json · core-api.ts · main.tsx

## Qualitätssicherung und Zugang

### Q3-101 · Einladung bei 320 px

Im unveränderten Core-Test scheitert Zeile 853 zweimal. In der Diagnose misst .invite-friends in sechs Sprachen 252 px Inhalt auf 248 px Innenbreite. Der Dialog selbst passt. Grid-Spalten und Mindestbreiten von Suche und Liste korrigieren. Die bestehende Breitenprüfung erhalten.

Abnahme · Bei 320 × 740 gilt im Dialog, Container und in der Liste scrollWidth ≤ clientWidth. Escape stellt den Fokus wieder her.

Quelle · core-game.browser.mjs:853 · invite-friends.css · Bild 7

### Q3-102 · Mehrsprachiger Ranked-Test

Der Test sucht direkt „Find a match“. Beide frischen Konten erhalten zuerst den Sichtbarkeitsdialog. Nach bewusster öffentlicher Auswahl gelingt das Duell im separaten Diagnosetest. Beide isolierten Testprofile ausdrücklich entscheiden lassen und zusätzlich die private Ablehnung prüfen.

Abnahme · Der unveränderte Testbefehl nach Anpassung der Testdatei deckt private Sperre, EN/PT-Paarung und getrennte Auflösung ab.

Quelle · duel-languages.browser.mjs:101 · OnlinePlay.tsx

### Q3-103 · Tests unterscheiden sich je Umgebung

Ohne BALANCED_BANK_TEST_ROOT überspringt der Unit-Lauf den Test für alle Kurzbegründungen. Mit Bestand bestehen alle 77. Schnellen und vollständigen Lauf getrennt ausweisen. Pflichtprüfungen mit fehlenden Voraussetzungen explizit markieren.

Abnahme · Ein vollständiges Freigabeprotokoll zeigt bestanden, fehlgeschlagen und übersprungen sowie die Bestandsrevision.

Quelle · brief-explanation.test.mjs · package.json

### Q3-104 · Zeitabhängige Browserprüfungen

Der Core-Test wartet an mehreren Stellen nur 3,5 oder 4,5 Sekunden auf die Auflösung. Der frühere Bericht erwähnt einen Zeitfehler unter paralleler Last. Uhr in isolierten Szenarien kontrollieren und auf fachliche Ereignisse warten. Einen echten Zeitablauf separat prüfen.

Abnahme · Zehn Wiederholungen mit und ohne Hintergrundlast bleiben reproduzierbar. Echte Fristverletzungen bleiben sichtbar.

Quelle · core-game.browser.mjs · PUBLIC_RANKED.md

### Q3-105 · Langer zusammenhängender Browserlauf

Ein einziger Fehler in der Einladung verhindert die nachfolgenden Prüfungen der Quizshow im selben Test. Kurze unabhängige Szenarien für Start, Teams, Einladung und Ergebnis ergänzen. Einen durchgehenden Lauf behalten.

Abnahme · Ein defekter Dialog liefert seinen eigenen Befund, alle unabhängigen Prüfungen laufen weiter.

Quelle · core-game.browser.mjs

### Q3-106 · Browser und echte Eingaben

Diese Prüfung nutzte Chromium 156 mit simulierten Bildschirmgrössen. Reale Berührung, Bildschirmtastatur und Browserleisten können die Geometrie ändern. Kernwege zusätzlich auf iOS Safari, Android Chrome und Firefox prüfen, inklusive Hintergrundwechsel und Kopieren eines Links.

Abnahme · Testprotokoll pro Gerät mit Betriebssystem, Browser, Sprache, Netzwechsel und Ergebnis.

Quelle · BROWSER_COMPATIBILITY.md

### Q3-107 · Screenreader im Live-Spiel

Ein automatischer Lauf im Gastzustand erfasst keine echte zeitkritische Runde mit Sprachansagen. VoiceOver und NVDA für Frage, Optionen, bestätigte Antwort, Auflösung und erneute Runde einsetzen.

Abnahme · Keine sekündliche Ansage verdrängt die Frage. Eine Antwort bleibt eindeutig per Tastatur und Screenreader möglich.

Quelle · ACCESSIBILITY.md · QuestionScreen.tsx

### Q3-108 · Textvergrösserung und Fokus

Keine horizontale Dokumentüberbreite bei 42 Gastmessungen schliesst verdeckte Ziele und innere Überläufe nicht aus. 200 Prozent Textgrösse, Systemfarben und Fokusnavigation durch Dialoge, Shop und Tabellen prüfen.

Abnahme · Jedes fokussierte Ziel bleibt erreichbar und sichtbar. Keine Antwort oder Fehlermeldung ist abgeschnitten.

Quelle · Eigene Messung · DESIGN.md

### Q3-109 · Bewegung und Stromverbrauch

Die Effekte besitzen reduzierte Varianten. Verhalten bei längerer Sitzung auf schwachen Geräten ist offen. Lobby und aktive Partie über 20 Minuten bei voller, reduzierter und deaktivierter Bewegung vergleichen.

Abnahme · Keine dauerhafte Parallaxe bei reduzierter Bewegung. Bildrate, Speicher und Eingabeverzögerung sind dokumentiert.

Quelle · Environment.tsx · FlightDeck.tsx · display.ts

### Q3-110 · Visuelle Regressionen

Breitentests und einzelne Stilprüfungen erkennen verdeckte Elemente nicht zuverlässig. Feste Bildreferenzen mit gleichem Kontostand und Uhrzeit sowie Treffertests an kritischen Buttons ergänzen.

Abnahme · Ein absichtlich verdecktes Ziel löst den lokalen Test aus. Unterschiede durch dekorative Bewegung werden kontrolliert.

Quelle · tests/action-style.mjs · play-gallery.browser.mjs

## Veröffentlichung und Betrieb

### Q3-111 · Abweichender Bereitstellungszweig

render.yaml und DEVICE_HANDOFF nennen feat/final-green-19-2-f. Der Remote-Zweig zeigt auf 7df697d, main auf bf48fa2. Die Live-Konfiguration wurde nicht eingesehen. Eine verbindliche Release-Revision für Web, API und Schema dokumentieren. Abweichende Testzweige explizit kennzeichnen.

Abnahme · Die Buildnachweise beider Dienste nennen die erwartete Revision. Ein frischer Rechner reproduziert genau den freigegebenen Stand.

Quelle · render.yaml · DEVICE_HANDOFF.md · Git-Abgleich

### Q3-112 · Kapazität vor öffentlicher Freigabe

HOST-08 verlangt Kaltstart-, Last- und Kontingentprüfung nach der redaktionellen Prüfung. Ein aktueller Nachweis für diesen Stand fehlt im geprüften Material. Im isolierten Testbetrieb Startlast, laufende Matches, Quizshows und Wiederverbindungen messen, danach die vorgesehene Umgebung kontrolliert abnehmen.

Abnahme · Definierte Nutzerzahl und Kostenobergrenze werden eingehalten. Keine verlorenen Antworten oder doppelten Auszahlungen.

Quelle · TASK_FREE_HOSTING.md · QUALITY_ROLLOUT.md

### Q3-113 · Schalter und Zielumgebung

Die Render-Vorlage setzt beide Spielschalter auf false und automatisches Deployment auf aus. Das ist ein sicherer Ausgangswert, kein Nachweis aktiver Modi. Je Umgebung Sollwerte für verfügbare Modi, öffentliche Testkennzeichnung und API-Ziel dokumentieren.

Abnahme · Eine Startprobe zeigt genau die vorgesehenen Modi. Ungeprüfte Inhalte erscheinen nur im gekennzeichneten Test.

Quelle · render.yaml · Shell.tsx

### Q3-114 · Übertragungswege über den Proxy

vercel.ts beschreibt /api und eine SPA-Weiterleitung. Match verwendet WebSocket und die Show einen Ereignisstrom. Lokale Tests belegen nicht das Verhalten jeder Zielroute. Beide Verbindungsarten und HTTP-Ersatz über den vorgesehenen Ingress separat prüfen.

Abnahme · Pro Modus ist festgehalten, welcher Kanal tatsächlich trägt, wie lange Wiederverbindung dauert und wann ein Spiel blockiert.

Quelle · vercel.ts · stream.ts · quizshow/api.ts

### Q3-115 · Daten wiederherstellen

36 Migrationen sind im Testschema anwendbar. Das sagt wenig über eine Wiederherstellung bestehender Guthaben und Historien aus. Sicherung und Wiederherstellung einer isolierten repräsentativen Kopie einschliesslich Vorwärtsmigration üben.

Abnahme · Zeit bis zur Wiederherstellung, tolerierter Datenverlust und Abgleich von Ergebnissen, Inventar und Rang sind dokumentiert.

Quelle · DEPLOYMENT_PREPARATION.md · migrations

### Q3-116 · Betrieb sichtbar machen

Historische lokale Lastläufe sind kein fortlaufender Nachweis für diesen Build. Pro Revision Kaltstartdauer, Startabbrüche, Wartedauer, API-Fehler, abgebrochene Streams und doppelte Finalisierung beobachten.

Abnahme · Ein simulierter Ausfall in der Testumgebung ist erkennbar und einem Dienst zuzuordnen. Logs enthalten keine Lösungen oder Zugangsdaten.

Quelle · QUALITY_ROLLOUT.md · DEPLOYMENT_PREPARATION.md

### Q3-117 · Kontolebenszyklus neu abnehmen

Es gibt ältere Nachweise für Zustellung und Reset. Der aktuelle Build wurde hier nicht mit externen Postfächern getestet. Registrierung, Bestätigung, Reset, zweiten Faktor, Widerruf und erneuten Login mit getrennten Testkonten prüfen.

Abnahme · Alte Sitzungen verhalten sich nach der dokumentierten Regel. Zustellung und verständliche Fehlermeldungen sind je Sprache geprüft.

Quelle · FREE_HOSTING.md · AUTH_TESTING.md

### Q3-118 · Auskunft und Löschung

Seit den frühen Kontonachweisen sind soziale Beziehungen, Einladungen, Ranglisten und Quizshow-Daten gewachsen. Feldliste für Export, Aufbewahrung und Löschung mit dem aktuellen Datenmodell abgleichen.

Abnahme · Ein isoliertes Konto mit Käufen, Freunden und Ergebnissen wird exportiert und gelöscht. Öffentliche Verweise verschwinden nach den geltenden Regeln.

Quelle · ACCOUNT_DATA_EXPORT.md · ACCOUNT_DELETION.md

### Q3-119 · Transparenz für Spieler

Die untersuchten öffentlichen Routen zeigen keinen klaren eigenständigen Einstieg für Kontakt, Nutzungsbedingungen und Datenschutzhinweise. Für die geplanten Länder und Altersgruppen die erforderlichen Informationen prüfen lassen und vor Registrierung verlinken.

Abnahme · Gast und angemeldeter Spieler erreichen aktuelle Informationen und Hilfe. Zuständigkeit und Fassungsdatum stehen fest.

Quelle · catalog.ts · main.tsx · Shell.tsx

### Q3-120 · Aktueller Projektstatus

AGENTS.md beginnt mit dem historischen Auftrag 19.2-F. DESIGN.md enthält mehrere aufeinanderfolgende Revisionen. Achtzig Markdown-Dateien unter docs/acceptance erschweren den Überblick. Eine kurze aktuelle Startseite für Betrieb, Design und Freigaben mit Links zu den historischen Belegen pflegen.

Abnahme · Eine neue Person findet den gültigen Branch, aktive Modi, offene Abnahmen und reproduzierbare Testbefehle an einer Stelle.

Quelle · AGENTS.md · DESIGN.md · docs/acceptance
