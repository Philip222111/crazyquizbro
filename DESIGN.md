# MINDCLASH gestalten

**Verbindlich für jede Änderung an der Oberfläche ab 10. Dezember 2026.** MINDCLASH verwendet ein Wettkampfprotokoll als gestalterisches Vorbild. Vor einer Runde steht die Entscheidung über Modus, Thema und Gegner im Vordergrund. Während einer Frage zählen verbleibende Zeit, Frage und Antwort. Nach der Auflösung dürfen Ergebnis und Herleitung Platz einnehmen.

## Eine neue Seite oder Aktion entwerfen

1. Benenne die Aufgabe, den Akteur und den serverseitig belegten Zustand. Schreibe den Text der wichtigsten Aktion zuerst. Auf dem Dashboard führt sie zum verfügbaren Training. Bei fehlender Berechtigung oder fehlendem Fragenbestand erkläre die konkrete Voraussetzung.
2. Wähle das Layout nach der Aufgabe. Entdeckung verwendet ein durchsuchbares Register mit wiedererkennbaren Kategorien. Ein Match bündelt Frage, Antwort und Rundenstand. Redaktion braucht Filter, vergleichbare Spalten, Quellennachweise und unterscheidbare Entscheidungen für Freigabe und Veröffentlichung.
3. Verwende [semantische Tokens](apps/web/src/design-system/tokens.css) und die [vorhandenen Komponenten](apps/web/src/components/ui.tsx). Prüfe vor einer neuen Variante, welche Aufrufer sie teilen. Kategorieakzente kennzeichnen Themen. Petrol kennzeichnet Interaktion. Eigene Statusfarben tragen immer auch Text oder ein erkennbares Symbol.
4. Formuliere echte Produkttexte in den sechs Katalogen für en, de, fr, it, es und pt. Englisch ist die Vorgabe für neue Gäste. Lange Labels dürfen umbrechen. Eigennamen und private Frageninhalte behalten ihre fachliche Herkunft.
5. Baue und prüfe den gesamten Weg vom Einstieg über die Entscheidung bis zur Rückmeldung. Ladezeit, leerer Bestand, ungültige Eingabe, Netzfehler, Sitzungsablauf, fehlende Rechte und erfolgreich gespeicherte Änderungen brauchen jeweils eine verständliche Darstellung. Bewahre Eingaben bei behebbaren Fehlern.
6. Öffne die tatsächliche Anwendung. Bediene den geänderten Weg mit Tastatur sowie bei schmaler und breiter Ansicht. Kontrolliere Fokus nach Navigation und Dialogschluss, Textvergrösserung, Kontraste, lange Sprachfassungen und reduzierte Bewegung. Halte Viewport, Datenzustand, Befund und Regressionstest in der Task-Abnahme fest.

## Formen, Farbe und Schrift

Die Standard-Arbeitsfläche hat einen kühlen Papiergrund, dunkle Schrift und matte Petrol-Aktionen. Das dunkle Farbsystem hebt Arbeitsflächen durch abgestufte Helligkeit ab. Die Matchansicht erhält eine eigene dunkle Arena-Palette. Ein Rahmen kennzeichnet ein Steuerelement, eine Tabelle oder eine tatsächliche Gruppe. Schatten gehören auf schwebende Ebenen. Konkurrierende Akzentflächen, flächige Glows, bewegte Hintergründe und dekorative Diagramme erschweren die Orientierung.

Die lokale UI-Schrift und ihre System-Fallbacks halten Fragezeichen, Akzente und mehrzeilige Antworten lesbar, ohne einen Fontdownload auszulösen. Titel nutzen die Display-Familie der Tokens. Fliesstext beginnt bei 1 rem. Die kleine Stufe dient ergänzenden Labels. Zahlen in Timern, Ergebnissen und Vergleichen verwenden tabellarische Ziffern. Abstände von 4, 8 und 12 px verbinden Inhalte; 16, 24 und 32 px trennen Arbeitsgruppen. Begrenze die Lesebreite einer Frage unabhängig von der Breite des Spielfelds.

## Wiedererkennbare Spielinformation

- **Themenregister.** Nutze eine stabile Kennzeichnung der Wissenswelt über Entdeckung und Vorbereitung hinweg. Suche, Favoriten und Filter ändern die Trefferliste. Die Identität des Themas bleibt dabei lesbar.
- **Rundenstand.** Zeige die aktuelle Frage im Verhältnis zur Matchlänge und trenne bereits bestätigte Ergebnisse von der laufenden Entscheidung. Verwende ausschliesslich den Serverzustand. Auflösung und Wertung erscheinen erst nach dessen Freigabe.
- **Bildmarke.** Zwei gegeneinander gerichtete, unterbrochene Bahnen zeigen die beiden Seiten eines Duells. Die einfache Silhouette funktioniert auch im Favicon. Wortmarke und Bildmarke stehen als lokale SVGs bereit.

## Freigabe einer UI-Änderung

Pro Arbeitsbereich erhält eine primäre Aktion Gewicht. Links navigieren, Buttons führen Aktionen aus. Jede Icon-Aktion benötigt einen zugänglichen Namen. Formulare behalten sichtbare Labels, Feldfehler und notwendigen Schutz für Kontolöschung, Faktoren und Redaktion. Prüfe Normaltext auf 4,5:1 und grosse Schrift sowie relevante Bedienelemente auf 3:1. Die wichtigsten Touchziele sind mindestens 44 CSS-Pixel hoch. Tabellen dürfen innerhalb eines beschrifteten Bereichs scrollen. Die Dokumentbreite muss der Gerätebreite folgen.

Für gestalterische Änderungen gelten die aktuelle [Art Direction](docs/design/ART_DIRECTION.md) und der [Originalauftrag](docs/requirements/sources/GLOBAL_ANTI_SLOP_REDESIGN_WORK_ORDER.md). Fachliche Kriterien und Sicherheitsverträge der früheren Tasks bleiben verbindlich. Weiterentwicklungen mit neuer Markenentscheidung benötigen Datum, autorisierende Quelle, betroffene Regeln und visuelle Nachweise.

## Fachregeln für Komponenten und Nachweise

| Bereich | Regel für eine neue Änderung | Referenz |
| --- | --- | --- |
| Match | Die Reihenfolge ist Rundenstand, Frage, Antwort, Rückmeldung. Tastaturziffer und sichtbare Antwort gehören zusammen. Nach der bestätigten Antwort endet der Eingabestatus; die Auflösung kann Antwortzeit und Punkte erklären. Fokus und Scrollposition sollen dabei stabil bleiben. | [Matchansicht](apps/web/src/match/QuestionScreen.tsx) |
| Register | A–F entsprechen den sechs Wissenssektoren. Die Ziffer identifiziert den Platz einer Welt in ihrem Sektor. Koordinate und lesbarer Kategoriename bleiben zusammen. Unbekannte Kategorien behalten eine neutrale Darstellung. | [Katalog](apps/web/src/universe/catalog.ts) |
| Profil | Öffentliche Identität, private Kontodaten und Trainingsstatistik haben unterschiedliche Zielgruppen. Die eigene Statistik wird mit dem Konto geladen; Gäste erhalten einen klaren Zugang zu Anmeldung oder Registrierung. | [Profil](apps/web/src/profiles/ProfilePage.tsx) |
| Verwaltung | Gruppen nach Arbeitsaufgabe, Suchfelder nahe der Liste, Filter in der URL und zentrale Tabelle mit Fokus für horizontales Scrollen. Prüfen und Veröffentlichen bleiben getrennte Schritte. | [Redaktionsregeln](docs/design/ADMIN_UI_GUIDELINES.md) |
| Lokalisierung | Dynamische Werte mit Intl für die aktive Sprache formatieren. Bestehende Sprachwahl und Konto-Revisionsprüfung nutzen. Bei einem Wechsel darf ein noch ungesicherter Formularentwurf erhalten bleiben. | [Spracharchitektur](docs/LOCALIZATION_ARCHITECTURE.md) |
| Bewegung | Zeiten und Easing aus den Tokens beziehen. Zeitablauf, richtig/falsch und Auswahl müssen auch bei vollständig reduzierter Bewegung unmittelbar lesbar sein. | [Bewegungsregeln im Code](apps/web/src/design-system/motion.css) |
| Nachweis | Bei geänderten Routen auf gleichem Datenstand vor und nach der Änderung vergleichen. Den belasteten Zustand prüfen, etwa eine lange Frage oder eine lange Tabelle. Technische Messung, Designurteil und verbleibende Prüfgrenze einzeln angeben. | [Browserverfahren](docs/design/VISUAL_REGRESSION.md) |

Systemschriften werden durch das jeweilige Betriebssystem bereitgestellt. Das Projekt verteilt dafür keine Fontdateien. Bei einer neuen mitgelieferten Schrift sind Herkunft, Lizenz, Zeichenvorrat für die sechs Sprachen und Transfergrösse vor Aufnahme zu dokumentieren.
