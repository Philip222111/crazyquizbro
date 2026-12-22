# MINDCLASH gestalten

[MC-R8](docs/requirements/TASK_MINDCLASH_DESIGN.md) aktualisiert den Spielerbereich. Die Hauptaktion ist goldgelb mit dunkler Schrift, Alternativen sind dunkel umrandet, die Auswahl ist violett und kritische Aktionen sind rot. Für Fliesstext und Bedienelemente gilt Inter. Überschriften verwenden Space Grotesk. Diese Vorgaben haben Vorrang vor den früheren Revisionen.

[ASC-01 bis ASC-03](docs/requirements/TASK_ASCENT.md) ergänzen HUB-01 am 15. Dezember 2026. Die eigene Figur steht auf einer beleuchteten Plattform zwischen Duell und Tagesrätsel. In der Quizshow steigt sie auf der linken Pyramidenseite hoch oder fällt zurück. Die Stufen, gesicherten Werte und Ergebnisse bleiben ohne Bewegung verständlich. Das private Profil trennt Identität, Rang und persönliche Leistungen von der öffentlichen Vorschau.

[HUB-01 bis HUB-06](docs/requirements/TASK_LOBBY_FEEDBACK.md) präzisieren R5 bis R7 ab 15. Dezember 2026. Die Startlobby zeigt die eigene Figur, Fortschritt und Startaktionen. Die Kataloge bleiben über die Navigation erreichbar. Vor einem Duell steht das Modussymbol oder Rangwappen über den persönlichen Kennzahlen. In der Auflösung stehen Ergebnis, Lösung und eine kurze Begründung zusammen. Rätselzeichen haben gleich grosse Zellen und beschriftete Vektorgrafiken.

[ENV-01 bis ENV-04](docs/requirements/TASK_ENVIRONMENTS.md) verwenden die zehn gelieferten Illustrationen als durchgehende Kulissen. Eingaben, Navigation und Karten bleiben ortsfest. Bewegungen folgen dem jeweiligen Bildmotiv. Laufende Spiele, reduzierte Bewegung und reduzierte Hintergründe erhalten ein Standbild. Bei ausgeschalteten Hintergründen, niedriger Qualität und erzwungenen Systemfarben bleibt die bisherige Darstellung erhalten.

[FAIR-04](docs/requirements/TASK_FAIR_POOL.md) ergänzt die Sprachbezeichnungen mit kleinen dekorativen Flaggen. Die Namen bleiben in der jeweiligen Sprache lesbar.

[PLAY-01 bis PLAY-04](docs/requirements/TASK_PLAYER_JOURNEY.md) trennen das schnelle Bot-Duell von der Konfiguration, zeigen die Antwortbestätigung direkt bei der Frage und platzieren den aufklappbaren Rückblick nach der Spielstatistik.

[UX-01/02](docs/requirements/TASK_LOBBY_UX.md) verankert Shop und Sprachauswahl in der Kopfzeile. Die Lobby zeigt die ausgerüstete Figur mit Inventarzugang. Alle starten mit Nova.

[MC-009-R7](docs/requirements/TASK_LOBBY_3D.md) ergänzt R6 um den perspektivischen Hangar. Plattform und Pilot teilen eine Mittelachse. Reduzierte Bewegung stoppt auch die Mausparallaxe.

[MC-009-R6](docs/requirements/TASK_LOBBY.md) ersetzt auf der Startseite die Linienform durch eine animierte Raumbasis mit eigenem Anzug und Spielerwerten. Modusfokus färbt die Plattform. Die Spielauswahl behält die Liniengrafik.

Seit [MC-009-R5](docs/requirements/TASK_KINETIC.md) verwenden Startseite und Spielauswahl eine mit Canvas gezeichnete Liniengrafik. Ein Fokus- oder Zeigerwechsel über den Modus ändert die Form. Das Themenregister nutzt die bestehenden Symbole und Themenfarben. Die Vorgaben zur Bewegung gelten auch für Canvas.

**Verbindlich ab 11. Dezember 2026.** MINDCLASH öffnet mit einer futuristischen Quiz-Arena. Bildgeführte Einstiege helfen bei der Wahl von Modus und Thema. Während einer Frage zählen verbleibende Zeit, Frage und Antwort. Nach der Auflösung erhalten Ergebnis und Herleitung Platz. [Gestaltungsrevision MC-009-R2](docs/requirements/TASK_MC_009_R2.md)

## Eine neue Seite oder Aktion entwerfen

1. Benenne die Aufgabe, den Akteur und den serverseitig belegten Zustand. Schreibe den Text der wichtigsten Aktion zuerst. Auf dem Dashboard führt sie zum verfügbaren Training. Bei fehlender Berechtigung oder fehlendem Fragenbestand erkläre die konkrete Voraussetzung.
2. Wähle das Layout nach der Aufgabe. Entdeckung verwendet ein durchsuchbares Register mit wiedererkennbaren Kategorien. Ein Match bündelt Frage, Antwort und Rundenstand. Redaktion braucht Filter, vergleichbare Spalten, Quellennachweise und unterscheidbare Entscheidungen für Freigabe und Veröffentlichung.
3. Verwende [semantische Tokens](apps/web/src/design-system/tokens.css) und die [vorhandenen Komponenten](apps/web/src/components/ui.tsx). Kategorieakzente kennzeichnen Themen. Violett kennzeichnet eine aktive Auswahl und Korallrot den wichtigsten nächsten Schritt. Eigene Statusfarben tragen immer auch Text oder ein erkennbares Symbol.
4. Formuliere echte Produkttexte in den sechs Katalogen für en, de, fr, it, es und pt. Englisch ist die Vorgabe für neue Gäste. Lange Labels dürfen umbrechen. Eigennamen und private Frageninhalte behalten ihre fachliche Herkunft.
5. Baue und prüfe den gesamten Weg vom Einstieg über die Entscheidung bis zur Rückmeldung. Ladezeit, leerer Bestand, ungültige Eingabe, Netzfehler, Sitzungsablauf, fehlende Rechte und erfolgreich gespeicherte Änderungen brauchen jeweils eine verständliche Darstellung. Bewahre Eingaben bei behebbaren Fehlern.
6. Öffne die tatsächliche Anwendung. Bediene den geänderten Weg mit Tastatur sowie bei schmaler und breiter Ansicht. Kontrolliere Fokus nach Navigation und Dialogschluss, Textvergrösserung, Kontraste, lange Sprachfassungen und reduzierte Bewegung. Halte Viewport, Datenzustand, Befund und Regressionstest in der Task-Abnahme fest.

## Formen, Farbe und Schrift

Die Standardpalette verbindet tiefe Indigotöne, helle Schrift und klar abgestufte Arbeitsflächen. Die App verwendet vorläufig nur die dunkle Darstellung. Karten für Spieleinstiege zeigen Modussymbole und eigene Akzente. Die Arena verwendet Themenfarben für Timer und Auswahl und getrennte Signale für bestätigte Ergebnisse. Redaktion und Kontofunktionen erhalten kontrastreiche, ruhige Formulare und Tabellen. Grosse Bilder gehören an Einstiege. Bei ausgeschalteten Hintergründen oder niedriger Grafikqualität treten einfarbige Flächen an ihre Stelle.

Seit [MC-009-R3](docs/requirements/TASK_ARENA_VISUAL.md) verwenden Überschriften, Moduskarten und kurze Anzeigen Space Grotesk. Fliesstext und Formularwerte verwenden Manrope mit System-Fallbacks. Beide variablen Schriften werden lokal als WOFF2 ausgeliefert. Zahlen in Timern, Ergebnissen und Vergleichen verwenden tabellarische Ziffern. Begrenze die Lesebreite einer Frage unabhängig von der Breite des Spielfelds.

## Wiedererkennbare Spielinformation

- **Themenregister.** Nutze eine stabile Kennzeichnung der Wissenswelt über Entdeckung und Vorbereitung hinweg. Suche, Favoriten und Filter ändern die Trefferliste. Die Identität des Themas bleibt dabei lesbar.
- **Rundenstand.** Zeige die aktuelle Frage im Verhältnis zur Matchlänge und trenne bereits bestätigte Ergebnisse von der laufenden Entscheidung. Verwende ausschliesslich den Serverzustand. Auflösung und Wertung erscheinen erst nach dessen Freigabe.
- **Bildmarke.** Zwei gegeneinander gerichtete, unterbrochene Bahnen zeigen die beiden Seiten eines Duells. Die einfache Silhouette funktioniert auch im Favicon. Wortmarke und Bildmarke stehen als lokale SVGs bereit.

## Ranglisten

[RANK-03](docs/requirements/TASK_RANKED_WIN_RATE.md) zeigt die Siegquote neben der Matchzahl im gewählten Zeitraum. Ranked-Punkte bleiben für die Platzierung massgeblich und visuell hervorgehoben. Prozentwerte verwenden tabellarische Ziffern und die aktive Sprache. In der mobilen Ansicht bleiben die Kennzahlen beschriftet.

## Kontakte und Einladungen

[FRIENDS-01](docs/requirements/TASK_FRIENDS_LOUNGE.md) bündelt Freunde, Anfragen, Einladungen und Blockierungen in einer Liste mit Reitern. Die Suche filtert die aktuelle Ansicht. Mit der Eingabetaste oder „Freund hinzufügen“ beginnt die Spielersuche. Der aktive Reiter erhält die violette Füllung der gemeinsamen Auswahlleiste. Die wichtigste Aktion steht direkt beim Kontakt. Melden, Entfernen und Blockieren bleiben über die benannte Schaltfläche mit drei Punkten erreichbar. Statuspunkte tragen zusätzlich Text. Fehlende Angaben bei privaten Profilen dürfen weder als offline noch als Level 1 erscheinen. Auf schmalen Geräten wechseln Reiter und Zeilen in mehrere Reihen.

## Auswahl eines Spielmodus

[PLAY-05](docs/requirements/TASK_PLAY_GALLERY.md) zeigt für jeden freigeschalteten Modus eine illustrierte Karte. Die Reihenfolge bleibt Pyramide, Training, Unranked und Ranked. Motiv, Name und Kurzbeschreibung erklären gemeinsam die Wahl. Alle Texte bleiben übersetzbar. Die ganze Karte bildet genau einen Link mit sichtbarem Tastaturfokus. Die Spielaktionen einer Reihe stehen auf gleicher Höhe.

Auf dem Desktop stehen bis zu vier Karten nebeneinander, auf schmalen Geräten zwei. Die Anleitung lässt sich im Seitenfluss öffnen. Nach der Wahl wechseln die Karten in eine kompakte Ansicht. Der Fokus folgt den Einstellungen. Bei neuen Modi sind Übersicht, Anleitung, Direktlink, Fokus und gesperrter Zustand zusammen zu prüfen.

## Mehrspieler-Lobbys

[PLAY-06](docs/requirements/TASK_MULTIPLAYER_LOBBY.md) trennt Erstellen, Codebeitritt und Spielersuche sichtbar. Neue Mehrspielermodi verwenden die gemeinsamen Komponenten in `apps/web/src/lobby`. Die Auswahl entspricht den serverseitig erlaubten Beitrittswegen. Bei gewerteten Spielen bleiben private Codes ausserhalb der Rangwertung. Auf schmalen Bildschirmen muss eine Einladung ohne Suche nach dem Eingabefeld nutzbar sein.

Auf der Bühne stehen Name, Profilbild und freigeschaltete, ausgerüstete Kleidung des jeweiligen Spielers. Eine Krone gehört nur zur tatsächlichen Gastgeberrolle. Ein freier Platz führt zu einer nutzbaren Einladung. Regeln, Verbindung, Bereitschaft und Teamzuordnung kommen aus dem Spielzustand. Eine Verbindung ersetzt keine Bereitschaftsmeldung. Im Wartebereich erscheinen keine Zwischenstände der Partie.

[PLAY-09](docs/requirements/TASK_DIRECT_LOBBY_INVITES.md) öffnet über den freien Platz und „Freunde einladen“ dieselbe durchsuchbare Freundesliste. Code und Link haben eigene Aktionen. „Eingeladen“ erscheint erst nach Bestätigung durch den Server. Private Profile zeigen in der Auswahl ein Initial.

### Lobby-Dialoge und Sprache

[PLAY-07](docs/requirements/TASK_LOBBY_SETTINGS.md) verwendet pro Dialog einen Titel. Die Aktionsleiste bleibt beim Scrollen der Einstellungen erreichbar. Sichtbarkeit nutzt dieselbe Privat-/Öffentlich-Auswahl wie die Lobby-Erstellung. Binäre Regeln haben beschriftete Schalter. Mehrfachauswahlen zeigen Zustand und Symbol, aufklappbare Gruppen eine Zusammenfassung. Gäste können die Regeln lesen.

Neue Modi übernehmen die Sprache aus dem Hauptmenü. In der Spielkonfiguration, in Einladungen und auf dem Weg über eine Wissenswelt gibt es keinen weiteren Sprachwähler. Der Spielstart hält die ausgewählte Sprachfassung für die Partie fest.

## Freigabe einer UI-Änderung

### Schaltflächen und Priorität ab [PLAY-08](docs/requirements/TASK_BUTTON_HIERARCHY.md)

Verwende `Button` und `IconButton` aus `components/ui.tsx`. Navigierende Links und aufklappbare Anleitungen verwenden dieselben `ds-button`-Klassen. Lokale Regeln bestimmen Platzierung und verfügbare Breite. Farben, Radius und Zustände kommen aus `design-system/tokens.css` und `design-system/components.css`.

| Rolle | Verwendung |
| --- | --- |
| Primär | Eine korallrote Aktion mit weisser Beschriftung pro Entscheidung. Spiel starten, anmelden, bestätigen oder kaufen. Bei ausgefülltem Einladungscode wechselt der Vorrang von Erstellen zu Beitreten. |
| Sekundär | Umrandete Alternative wie Anleitung, Favorit oder Rückweg. Untergeordnete Hilfsaktionen dürfen als Textlink oder benanntes, dezentes Symbol erscheinen. |
| Auswahl | Zusammengehörige Optionen in einer Leiste mit violettem aktivem Feld. Zustand mit `aria-pressed` oder der vorhandenen Tab-Komponente ausdrücken. |
| Belohnung | Goldene Kontur und Münzsymbol für Guthaben und erspielte Coins. Der Kauf selbst bleibt eine bestätigungspflichtige Hauptaktion. |
| Gefahr | Rosa Warnkontur und eindeutiger Text oder zugänglicher Name für Verlassen und destruktive Aktionen. Bestehende Bestätigungen erhalten. |
| Inaktiv | Gedämpfte, lesbare Fläche mit echter Sperre. Bei laufenden Anfragen Ladezustand und bei Bedarf eine Begründung anzeigen. |

Normale Schaltflächen haben 12 px Radius und 44 bis 48 px Mindesthöhe, grosse Startaktionen 56 bis 64 px. Verwende natürliche Gross- und Kleinschreibung, ähnliche Schriftgewichte und konsistente Symbolabstände. Lange Texte dürfen umbrechen. Antworten behalten ihre Ergebnisfarben und die vier Moduskarten ihre jeweilige Motivfarbe. Wiederholung und Rückweg stehen vor ausführlichen Statistiken und Rückblick. Beschrifte den Rückweg nach seinem tatsächlichen Ziel.

### Bedienung und Prüfung

Pro Arbeitsbereich erhält eine primäre Aktion Gewicht. Links navigieren, Buttons führen Aktionen aus. Jede Icon-Aktion benötigt einen zugänglichen Namen. Formulare behalten sichtbare Labels, Feldfehler und notwendigen Schutz für Kontolöschung, Faktoren und Redaktion. Prüfe Normaltext auf 4,5:1 und grosse Schrift sowie relevante Bedienelemente auf 3:1. Die wichtigsten Touchziele sind mindestens 44 CSS-Pixel hoch. Tabellen dürfen innerhalb eines beschrifteten Bereichs scrollen. Die Dokumentbreite muss der Gerätebreite folgen.

Für gestalterische Änderungen gelten diese Regeln und der [Auftrag zur Gaming-Gestaltung](docs/requirements/sources/GAMING_REDESIGN_WORK_ORDER.md). Die [vorherige Art Direction](docs/design/ART_DIRECTION.md) und der [Originalauftrag aus 19.2-F](docs/requirements/sources/GLOBAL_ANTI_SLOP_REDESIGN_WORK_ORDER.md) dokumentieren die Entwicklung. Fachliche Kriterien und Sicherheitsverträge der früheren Tasks bleiben verbindlich.

## Geprüfte Bedienmuster für den Trainingsweg

Im Trainingszentrum führt die Moduswahl den Fokus in die dazugehörige Konfiguration. Der Schnellstart zeigt fehlende Fragen direkt an seiner Schaltfläche. Das Profil und das Dashboard beziehen Statistiken und Wiederholungen aus dem gespeicherten Spielergebnis. Während einer Runde gibt der Server die Auflösung frei. Diese drei Zustände sind auch bei reduzierter Bewegung und auf schmalen Geräten lesbar zu halten.

Bei Änderungen an Shell, Formularen und Redaktion die Ansichten mit langen Übersetzungen erneut prüfen. Insbesondere müssen Modusnamen umbrechen und native Auswahlfelder in ihrer Spalte bleiben. Referenzbilder für Gast-, Konto-, Redaktions- und Matchzustände sowie reproduzierbare Messbedingungen stehen im [visuellen Abnahmebericht](docs/acceptance/GLOBAL_REDESIGN_ACCEPTANCE.md). Die [gewichtete Designprüfung](docs/design/ANTI_SLOP_AUDIT.md) dokumentiert den nachgewiesenen Gesamtstand.
