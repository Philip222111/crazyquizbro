# MINDCLASH – GLOBAL PRODUCT REDESIGN
# ANTI-AI-SLOP DESIGN, ART DIRECTION & PRODUCT CRAFT
# Vollständige visuelle und funktionale Überarbeitung der gesamten Anwendung

## 1. Deine Rolle

Du arbeitest als erfahrener Creative Director, Product Designer, Art Director, Game UI Designer, UX Researcher, UX Engineer, Accessibility Specialist und Senior Frontend Developer.

Deine Aufgabe ist ein grundlegendes, projektweites Redesign von MINDCLASH.

Du sollst nicht lediglich vorhandene Farben austauschen, Border-Radien verändern oder einzelne Komponenten optisch verbessern.

Du sollst die gesamte bisher entwickelte Anwendung hinsichtlich ihrer visuellen Identität, Informationsarchitektur, Benutzerführung, Interaktionsqualität, Komponentenarchitektur und tatsächlichen Nutzbarkeit grundlegend überarbeiten.

Das Ergebnis soll sich wie ein professionell entwickeltes, eigenständiges internationales Gaming-Produkt anfühlen.

Es darf nicht wie eine generische KI-generierte Website, ein AI-Builder-Template, ein Standard-SaaS-Dashboard oder ein oberflächlich gestaltetes Gaming-Template aussehen.

## 2. Verbindliche Projektentscheidung

Der Projektinhaber autorisiert ausdrücklich ein umfassendes Redesign der bisherigen MINDCLASH-Oberfläche.

Die früheren gestalterischen Entscheidungen bezüglich violetter Farbverläufe, Neonfarben, Glow-Effekten, Glassmorphism, Partikeln, Kartenlayouts und futuristischen Standardkomponenten sind nicht länger unveränderliche Vorgaben.

Du darfst diese Entscheidungen überarbeiten oder ersetzen, wenn dies zu einem hochwertigeren, eigenständigeren Produkt führt.

Funktionale Anforderungen und bestehende Spielmechaniken bleiben hingegen verbindlich.

Die neue Anti-AI-Slop-Designrichtlinie hat bei rein gestalterischen Konflikten Vorrang vor den früheren Designvorgaben.

Dokumentiere diese Entscheidung dauerhaft im Repository.

## 3. Projektbeschreibung

MINDCLASH ist ein kompetitives internationales Allgemeinwissensquiz.

Der langfristige Charakter des Produkts umfasst:

- Kompetitives Quizspielen.
- Wissensbasierte Duelle.
- Strategische Themenwahl.
- 24 Wissenswelten.
- Persönliche Spieleridentität.
- Individuelle Trainingsmöglichkeiten.
- Intelligente Computergegner.
- Dynamisches Punktesystem.
- Geschwindigkeit und Präzision.
- Spätere Multiplayer-Duelle.
- Langfristige Spielerprogression.
- Erweiterte strategische Spielmodi.

Das Produkt richtet sich an Menschen, die gerne ihr Allgemeinwissen testen, sich verbessern und gegen andere antreten.

Es soll kein schulisches Lernportal sein.

Es soll kein generisches Unternehmensdashboard sein.

Es soll keine Kopie eines bestehenden Videospiels sein.

Die Oberfläche muss aus dem tatsächlichen Produktcharakter entstehen.

## 4. Repository und Arbeitsgrundlage

Produktrepository:

https://github.com/Philip222111/crazyquizbro

Zuletzt bekannter gemeinsamer Entwicklungsbranch:

docs/requirements-01-19

Privates Content-Repository:

https://github.com/Philip222111/mindclash-content

Überprüfe den tatsächlichen neuesten Entwicklungsstand beider Repositories.

Berücksichtige insbesondere möglicherweise inzwischen laufende oder abgeschlossene Arbeiten an:

- Task 19.2-D.
- Internationalisierung.
- Mehrsprachigem Fragenpool.
- Content-Import.
- Englischer Standardoberfläche.
- Sechs unterstützten Sprachen.

Arbeite nicht blind auf einem älteren Commit.

Erhalte sämtliche neueren funktionierenden Änderungen.

Falls gleichzeitig an Content oder Internationalisierung gearbeitet wird, verwende einen eigenen Designbranch mit kontrollierter Integration.

Empfohlener Branch:

feat/mindclash-global-anti-slop-redesign

Keine unkontrollierten Merge-Konflikte.

Keine Überschreibung fremder Änderungen.

## 5. Verbindliche Dokumentation

Lies insbesondere:

- AGENTS.md
- README.md
- ROADMAP.md
- PROGRESS.md
- ARCHITECTURE.md
- KNOWN_ISSUES.md
- docs/DESIGN_SYSTEM.md
- docs/requirements/MASTER_REQUIREMENTS.md
- docs/requirements/REQUIREMENTS_MATRIX.md
- docs/requirements/TASK_01.md bis TASK_19.md
- Sämtliche relevanten aktuellen Abnahmeberichte.
- Die tatsächlich vorhandene Lokalisierungsdokumentation.

Prüfe sämtliche vorhandenen Frontend-Routen, Komponenten, Layouts, Stylesheets, Design-Tokens und Assets.

Die in diesem Auftrag enthaltenen Anti-AI-Slop-Regeln sind verbindliche Anforderungen des Projektinhabers.

Archiviere den vollständigen Auftrag vor Beginn der Implementierung.

Beispielsweise:

docs/requirements/sources/GLOBAL_ANTI_SLOP_REDESIGN_WORK_ORDER.md

---

# ABSCHNITT A – ANALYSE UND ART DIRECTION

## 6. Vollständiges Produkt- und Designaudit

Analysiere vor der Implementierung die tatsächlich laufende Anwendung im Browser.

Untersuche sämtliche vorhandenen Seiten.

Erstelle eine vollständige Inventarliste mit:

- Route.
- Zweck.
- Zielgruppe.
- Wichtigsten Nutzeraktionen.
- Aktueller Informationshierarchie.
- Verwendeten Komponenten.
- Vorhandenen Designproblemen.
- Funktionalen Schwächen.
- Responsive-Problemen.
- Accessibility-Problemen.
- Unnötigen visuellen Elementen.
- Generischen AI-Slop-Mustern.

Dokumentiere konkrete Probleme anhand tatsächlicher Screenshots.

Keine ausschliesslich theoretische Designanalyse.

Falls einzelne Seiten aufgrund fehlender Berechtigungen oder Daten nicht erreichbar sind, verwende autorisierte isolierte Testkonten und ausdrücklich gekennzeichnete Testdaten.

## 7. Vollständige Vorher-Screenshots

Erstelle vor den wesentlichen Änderungen Screenshots der tatsächlich gerenderten Anwendung.

Mindestens:

- Dashboard.
- Hauptnavigation.
- Spielmodusübersicht.
- Wissensuniversum.
- Kategorienansicht.
- Registrierung.
- Login.
- Eigenes Profil.
- Öffentliches Profil.
- Profileinstellungen.
- Kontoeinstellungen.
- Datenschutz.
- 2FA-Einrichtung.
- Trainingszentrum.
- Individuelle Trainingskonfiguration.
- Bot-Auswahl.
- Matchvorbereitung.
- Aktive Quizfrage.
- Antwortauflösung.
- Grundlegender Matchabschluss.
- Trainingsstatistiken.
- Administrationsdashboard.
- Benutzerverwaltung.
- Fragenübersicht.
- Frageneditor.
- Solo-Redaktion.
- Content Health Center.
- Mobile Hauptnavigation.
- Mobiles Dashboard.
- Mobiles Training.
- Mobile Matchoberfläche.

Verwende keine generierten Designmockups als Vorher-Nachweis.

Veröffentliche keine Screenshots mit privaten Fragenlösungen, persönlichen Zugangsdaten, TOTP-Geheimnissen oder Recovery-Codes.

## 8. Hauptaufgaben der Nutzer verstehen

Gestalte das Produkt aus den tatsächlichen Arbeits- und Spielabläufen heraus.

Spieler möchten:

- Schnell eine Runde starten.
- Einen geeigneten Spielmodus auswählen.
- Interessante Wissenswelten entdecken.
- Ihre Trainingskonfiguration verstehen.
- Gegner auswählen.
- Fragen konzentriert beantworten.
- Ihre Leistung nachvollziehen.
- Ihre Identität und Einstellungen verwalten.

Administratoren möchten:

- Benutzer finden.
- Fragen importieren.
- Fragen überprüfen.
- Quellen nachvollziehen.
- Revisionen bearbeiten.
- Inhalte freigeben.
- Inhalte veröffentlichen.
- Probleme erkennen.
- Administrative Aufgaben effizient durchführen.

Jede Seite benötigt einen klaren Hauptzweck.

Entferne redundante Präsentationselemente, welche den Hauptzweck verwässern.

## 9. Eigenständige Art Direction entwickeln

Entwickle zunächst mehrere tatsächlich unterschiedliche gestalterische Richtungen.

Keine Varianten, die sich lediglich durch andere Akzentfarben unterscheiden.

Untersuche beispielsweise:

- Welche visuelle Sprache zu einem kompetitiven Wissensspiel passt.
- Wie sich Konzentration, Wissen, Präzision und Wettbewerb gestalterisch ausdrücken lassen.
- Wie sich Entdeckung und Spielvorbereitung von einer aktiven Matchsituation unterscheiden.
- Wie administrative Werkzeuge effizient und hochwertig gestaltet werden können.

Bewerte die Richtungen anhand:

- Eigenständigkeit.
- Wiedererkennbarkeit.
- Funktionalität.
- Lesbarkeit.
- Informationshierarchie.
- Internationaler Nutzbarkeit.
- Erweiterbarkeit.
- Technischer Machbarkeit.
- Abgrenzung von typischen AI-Templates.

Wähle eine begründete Art Direction.

Implementiere anschliessend die gewählte Richtung tatsächlich.

Beende den Auftrag nicht nach der Erstellung mehrerer theoretischer Designkonzepte.

## 10. Eigenständige MINDCLASH-Signature-Elemente

Entwickle mindestens zwei wiedererkennbare visuelle oder interaktive Merkmale.

Diese sollen spezifisch aus dem Wissens- und Wettbewerbskonzept von MINDCLASH entstehen.

Mögliche Ausgangspunkte:

- Eine charakteristische visuelle Darstellung des Rundenfortschritts.
- Eine eigene grafische Sprache für Wissenszusammenhänge.
- Eine unverwechselbare Darstellung kompetitiver Entscheidungen.
- Ein eigenständiges System für Kategorien und Themen.
- Eine besonders präzise und wiedererkennbare Matchinteraktion.

Verwende solche Beispiele als Inspiration, nicht als zwangsläufig zu implementierende Komponenten.

MINDCLASH soll auch ohne sichtbares Logo wiedererkennbar sein.

Vermeide dekorative Signature-Elemente, die lediglich zusätzliche visuelle Unruhe erzeugen.

## 11. Keine Kopie bekannter Designstile

Du darfst Designprinzipien hochwertiger Produkte untersuchen.

Beispielsweise:

- Linear: Informationshierarchie und Präzision.
- Things: verständliche Aufgabenorganisation.
- Stripe: komplexe Daten und Formulare.
- Are.na: Inhaltsorientierung.
- Raycast: effiziente Interaktionen.
- Ableton Live: branchenspezifische Informationsdichte.
- Figma: kontextabhängige Werkzeuge.
- Notion: schrittweise Offenlegung komplexer Funktionen.

Kopiere jedoch weder das Erscheinungsbild noch einzelne unverwechselbare Markenmerkmale dieser Produkte.

Ersetze generischen violetten AI-Slop nicht durch:

- Beige Editorial-Slop.
- Terrakotta mit kursiver Serifenschrift.
- Neo-Brutalism mit dicken Rahmen und Stickern.
- Terminal-Slop mit Neongrün und Monospace.
- Generische Apple-Ästhetik.
- Generische Linear-Kopie.

Die Gestaltung muss aus MINDCLASH selbst entstehen.

---

# ABSCHNITT B – VERBINDLICHER ANTI-AI-SLOP-KATALOG

## 12. Farben und Farbkonzept

Erstelle ein bewusstes, produktspezifisches Farbsystem.

Vermeide:

- Austauschbare violett-blaue Standardverläufe.
- Permanentes Neon auf schwarzem Hintergrund.
- Farbverläufe innerhalb von Text.
- Zufällige Pastellfarben.
- Standardmässiges Creme und Terrakotta.
- Bunte Icons ohne Bedeutung.
- Reinweiss und Reinschwarz als unreflektierte Standardwerte.
- Mehrere gleichwertige konkurrierende Akzentfarben.
- Schlecht lesbare graue Texte.
- Zufällige Farbwerte innerhalb einzelner Komponenten.

Verwende stattdessen:

- Bewusst abgestimmte neutrale Oberflächen.
- Eine dominante Markenfarbe.
- Kontrollierte funktionale Akzente.
- Klare semantische Statusfarben.
- Zentrale semantische Design-Tokens.
- Eine nachvollziehbare Oberflächenhierarchie.

Farben sollen Zustände, Prioritäten und Produktidentität vermitteln.

Die bisherige violette Markenfarbe darf erhalten bleiben, falls sie bewusst neu begründet wird. Sie muss nicht zwangsläufig beibehalten werden.

Keine pauschale Verwendung von Kategorie-Farben für sämtliche Komponenten.

## 13. Typografie

Entwickle ein eigenständiges typografisches Konzept.

Vermeide:

- Inter, Roboto oder Poppins ausschliesslich aus Gewohnheit.
- Überdimensionierte Überschriften.
- Extrem fette Schrift an jeder Stelle.
- Zu kleine Labels.
- Übertrieben negatives Letter-Spacing.
- Unnötig weites Tracking.
- Ständige Grossbuchstaben.
- Willkürliche Schriftkombinationen.
- Schlechte Textumbrüche.
- Generische kursive Editorial-Überschriften.

Definiere:

- Schriftfamilie beziehungsweise begründete Schriftkombination.
- Display-Typografie, falls tatsächlich sinnvoll.
- Überschriftenskala.
- Fliesstext.
- UI-Texte.
- Tabellen- und Zahlenformatierung.
- Zeilenhöhen.
- Schriftgewichte.
- Buchstabenabstände.
- Responsive Schriftgrössen.

Berücksichtige insbesondere die Lesbarkeit von Quizfragen unter Zeitdruck.

Timer, Punkte und Rangfolgen benötigen stabile numerische Darstellung.

Verwende tabellarische Ziffern, sofern die gewählte Schrift dies unterstützt.

Wähle nur Schriftarten, deren Lizenz eine öffentliche und gegebenenfalls kommerzielle Verwendung erlaubt.

Keine unnötigen externen Font-Abhängigkeiten.

## 14. Layout und Komposition

Entwickle sämtliche Layouts aus dem jeweiligen Nutzerworkflow.

Vermeide:

- Alles horizontal zentriert.
- Identische Sektionen.
- Drei gleich grosse Feature-Karten.
- Bento-Grids ohne funktionalen Grund.
- Erzwungene Symmetrie.
- Ständig dieselbe Containerbreite.
- Riesige Leerflächen.
- Jede Produktseite als Landingpage.
- Zusammenhanglose Inhaltsblöcke.
- Aufbau nach Standardtemplate statt Nutzeraufgabe.

Verwende:

- Klare Ausrichtungsachsen.
- Funktionale Informationsdichte.
- Kontrollierte Asymmetrie.
- Unterschiedliche Layoutbreiten nach Aufgabe.
- Durchgängigen visuellen Lesefluss.
- Sinnvollen Negativraum.
- Sichtbare Priorisierung der wichtigsten Inhalte.

Die Matchoberfläche benötigt eine andere Komposition als das Administrationspanel.

Das Trainingszentrum benötigt eine andere Komposition als eine Profilseite.

Nicht jede Seite muss dasselbe Kartenraster besitzen.

## 15. Abstände und visuelle Dichte

Erstelle ein abgestimmtes Spacing-System.

Mögliche Ausgangswerte:

4, 8, 12, 16, 24, 32, 48 und 64 CSS-Pixel.

Passe dieses System bewusst an das Produkt an.

Vermeide:

- Überall identische 24-Pixel-Abstände.
- Übertrieben grosse Innenabstände.
- Riesige Abstände zwischen verwandten Inhalten.
- Zu grosse Dashboard-Karten.
- Verschwendeten Platz oberhalb der wichtigsten Inhalte.
- Unregelmässige Seitenränder.
- Zu enge Formulare.
- Inkonsistente horizontale Ausrichtung.

Nutze Nähe, um zusammengehörige Informationen zu gruppieren.

Unterschiedliche Geräte benötigen unterschiedliche Informationsdichte.

Beurteile die tatsächliche optische Wirkung statt ausschliesslich mathematisch identische Abstände zu erzwingen.

## 16. Rahmen, Rundungen und Oberflächen

Reduziere unnötige Container.

Vermeide:

- Übermässige Border-Radien.
- Jede Information in einer Karte.
- Karten innerhalb von Karten.
- Glassmorphism als Standardoberfläche.
- Schatten an jedem Element.
- Kombination aus starkem Schatten und unnötigem Rahmen.
- Farbige Balken an jeder Karte.
- Jede Beschriftung als Pill.
- Unnötige Trennlinien.
- Dicke Neo-Brutalism-Rahmen aus Prinzip.

Definiere abgestufte Radien nach Elementtyp.

Nutze offene Inhaltsbereiche, wenn keine eigenständige Oberfläche erforderlich ist.

Schatten sollen tatsächliche Ebenen kennzeichnen.

Dialoge und Popovers können eine stärkere Oberflächenabgrenzung benötigen als gewöhnliche Inhalte.

## 17. Dekoration und visuelle Effekte

Entferne beziehungsweise reduziere unbegründete:

- Hintergrund-Blobs.
- Dekorative Rasterlinien.
- Zufällige geometrische Formen.
- Permanente Partikel.
- Glühende Schaltflächen.
- Gradient-Rahmen.
- Fake-Terminal-Elemente.
- Dekorative Fadenkreuze.
- Dauerhafte Noise-Texturen.
- Unkoordinierte Glow-Effekte.

Dekoration braucht einen konkreten kommunikativen Zweck oder einen nachvollziehbaren Beitrag zur Markenidentität.

Spielrelevante visuelle Effekte wie Antwortfeedback, Countdown oder Combo-Animationen dürfen erhalten bleiben, wenn sie funktional sinnvoll und gestalterisch kontrolliert sind.

Die Anwendung soll nicht durch Entfernung sämtlicher visueller Effekte steril werden.

Verwende wenige, prägende und konsistente Gestaltungsmittel.

## 18. Icons

Überprüfe die gesamte Icon-Verwendung.

Vermeide:

- Lucide-Icons vor jeder Überschrift.
- Icons ohne zusätzlichen Informationswert.
- Farbige Icon-Quadrate an jedem Element.
- Austauschbare Sparkles-Symbole.
- Raketen als generisches Startsymbol.
- Blitze ohne funktionalen Kontext.
- Unterschiedliche Icon-Stile und Strichstärken.
- Emojis als Systemnavigation.
- Unverständliche Icon-only-Buttons.

Bestehende Lucide-Icons dürfen weiterhin verwendet werden, wenn sie tatsächlich funktional geeignet sind.

Typografie soll einen wesentlichen Teil der Informationshierarchie übernehmen.

Entwickle bei Bedarf eigene charakteristische Kategorie- oder Spielsymbole.

Verwende ein konsistentes Icon-System.

Icon-only-Aktionen benötigen zugängliche Namen und gegebenenfalls Tooltips.

## 19. Buttons und Aktionen

Erstelle eine klare Aktionshierarchie.

Primäraktionen müssen tatsächlich die wichtigste Handlung darstellen.

Sekundär- und Tertiäraktionen sollen visuell untergeordnet bleiben.

Vermeide:

- Überall Pill-Buttons.
- Jede Aktion in der Akzentfarbe.
- Pfeile hinter jedem Button.
- Generische Aktionsnamen.
- Mehrere gleich dominante Hauptaktionen.
- Übertriebene Button-Schatten.
- Hover-Vergrösserung bei jedem Button.
- Inaktive Aktionen ohne Erklärung.
- Semantisch falsche Links und Buttons.
- Fehlende Rückmeldung nach Aktionen.

Verwende konkrete Aktionsnamen.

Beispiele:

- Start training.
- Choose categories.
- Start duel.
- Confirm answer.
- Import questions.
- Submit for review.
- Publish selected revisions.

Verwende die passende Übersetzung in der gewählten Sprache.

Nicht jede Aktion benötigt ein Icon.

## 20. Header, Navigation und Sidebar

Gestalte die Navigation neu anhand realer Spieler- und Administrationsaufgaben.

Vermeide:

- Floating-Glass-Navigation.
- Überbreite Sidebars.
- Erfunden wirkende Menüpunkte.
- Bunte Navigationsicons ohne Bedeutung.
- Unklare aktive Zustände.
- Unnötige Breadcrumbs.
- Schlecht gruppierte Einstellungen.
- Desktop-Sidebars auf kleinen Smartphones.

Die Navigation muss stabil und vorhersehbar sein.

Überprüfe, welche Funktionen häufig verwendet werden und welche sinnvoll untergeordnet werden können.

Spätere geplante Funktionen sollen nicht die aktuelle Navigation überladen.

Erhalte vorhandene Routen und direkte Links.

Falls die visuelle Navigation reduziert wird, müssen bestehende tatsächlich funktionsfähige Bereiche weiterhin sinnvoll erreichbar bleiben.

## 21. Dashboard und Analyseoberflächen

Vermeide das klassische AI-Dashboard mit vier grossen KPI-Karten, beliebigen Diagrammen und einem überdimensionierten Begrüssungsbereich.

Das Dashboard eines Spielers soll vor allem sinnvolle Spielhandlungen ermöglichen.

Priorisiere:

- Spiel starten.
- Vorhandenes Training fortsetzen oder wiederholen.
- Passenden Gegner auswählen.
- Wissenswelten entdecken.
- Tatsächliche persönliche Leistung einsehen.

Zeige nur tatsächlich vorhandene Kennzahlen.

Diagramme benötigen eine konkrete Fragestellung.

Verwende keine dekorativen Donut-Charts.

Keine erfundenen Wachstumsanzeigen.

Keine fiktiven Ranglisten.

Keine künstliche Online-Aktivität.

Kennzahlen sollen angemessene Einheiten, Bezugsgrössen und nachvollziehbare Bedeutung besitzen.

## 22. Tabellen und Datenlisten

Überarbeite insbesondere die administrativen Arbeitsoberflächen.

Vermeide:

- Jede Tabellenzeile als separate Karte.
- Unnötig grosse Zeilenhöhen.
- Badges in jeder Zelle.
- Zufällige Avatare.
- Unverständliche Spaltennamen.
- Unnötig abgeschnittene Inhalte.
- Dekorative Tabellenaktionen.

Verwende:

- Funktionale Datendichte.
- Geeignete Spaltenbreiten.
- Rechtsbündige vergleichbare Zahlen.
- Sortiermöglichkeiten.
- Suche.
- Filter.
- Mehrfachauswahl.
- Kontextaktionen.
- Zugriff auf vollständige Informationen.
- Eindeutige Statusdarstellung.
- Effiziente Sammelaktionen.

Die vorhandene Fragenredaktion muss mit später mehreren Tausend Fragen effizient bedienbar sein.

Keine unkontrollierte Darstellung aller Einträge gleichzeitig.

## 23. Bilder und Illustrationen

Entwickle eine konsistente eigenständige grafische Sprache.

Vermeide:

- Generische 3D-Illustrationen.
- Austauschbare KI-Geschäftsleute.
- Schwebende abstrakte Kugeln.
- Unnatürlich wirkende Stockfotos.
- Generische Vektorfiguren.
- Bilder mit offensichtlichen Qualitätsfehlern.
- Zufällige Bildzuschnitte.
- Extreme dunkle Overlays.
- Unterschiedliche unvereinbare Bildstile.
- Fake-Produktscreenshots.

MINDCLASH benötigt nicht auf jeder Seite eine Illustration.

Nutze echte Produktinhalte, Wissensvisualisierungen, eigenständige Bot-Charaktere und sinnvoll eingesetzte grafische Elemente.

Alle verwendeten Assets benötigen geeignete Nutzungsrechte.

Keine geschützten Charakterdesigns kopieren.

Keine unautorisierten Bilder aus anderen Spielen übernehmen.

## 24. Landingpages und Hero-Bereiche

Überarbeite vorhandene Gast- und Einstiegsansichten.

Vermeide:

- Badge oberhalb jeder Hauptüberschrift.
- Riesige zentrierte Headline.
- Zwei gleichwertige generische Call-to-Actions.
- Drei beliebige Kennzahlen unter dem Hero.
- Austauschbare Feature-Sektionen.
- Permanentes NEW-Badge.
- Fake-Produktmockups.
- Künstliche Logo-Laufleisten.
- Erfundenes Kundenfeedback.

Der Einstieg soll verständlich erklären, was MINDCLASH tatsächlich ist und welche Funktionen aktuell verfügbar sind.

Die eigentliche Anwendung darf nicht auf jeder Seite erneut wie eine Marketing-Landingpage wirken.

## 25. Texte und Microcopy

Überarbeite sämtliche bisherigen Benutzertexte.

Entferne generische KI-Marketingformulierungen wie:

- Unlock your potential.
- Revolutionize your experience.
- Next-generation platform.
- Seamless experience.
- Take your knowledge to the next level.
- Powerful. Simple. Intuitive.

Vermeide:

- Übertriebene Superlative.
- Leere Versprechen.
- Redundante Beschreibungen.
- Übermässige Gedankenstriche.
- Ständige künstliche Dreierformulierungen.
- Austauschbare Motivationssprüche.
- Unklare Erfolgsnachrichten.

Verwende natürliche, präzise und produktspezifische Sprache.

MINDCLASH benötigt einen eigenen sprachlichen Ton.

Dieser darf kompetitiv und motivierend sein, soll aber nicht künstlich dramatisch oder übertrieben werblich wirken.

Fehlermeldungen müssen konkrete Informationen und sinnvolle nächste Schritte enthalten.

## 26. Animationen und Motion Design

Entwickle ein konsistentes Motion-System.

Vermeide:

- Jede Sektion beim Scrollen einblenden.
- Permanente pulsierende Statuspunkte.
- Schwebende Hintergrundobjekte.
- Automatische Logo-Laufleisten.
- Jede Hover-Interaktion vergrössern.
- Übertriebene Spring-Animationen.
- Schreibmaschinen-Effekte.
- Scroll-Hijacking.
- Unnötig lange Übergänge.

Sinnvolle Ausgangswerte:

- 100–200 ms für gewöhnliches Interaktionsfeedback.
- 200–350 ms für grössere Zustandswechsel.

Diese Werte sind Richtwerte.

Während aktiver Matches dürfen Animationen keine Antwortoptionen verdecken, Eingaben verzögern oder den tatsächlichen Timer verfälschen.

Spielrelevante Zustände dürfen eine bewusst stärkere Inszenierung besitzen als gewöhnliche Navigation.

Reduced Motion muss vollständig respektiert werden.

## 27. Formulare und Eingabefelder

Überarbeite sämtliche Formulare.

Anforderungen:

- Dauerhaft sichtbare Feldbeschriftungen.
- Sinnvolle Gruppierung.
- Angemessene Feldgrössen.
- Verständliche Standardwerte.
- Frühzeitige kontextgerechte Validierung.
- Konkrete Fehlermeldungen.
- Erhalt bereits eingegebener Daten bei Fehlern.
- Verständliche Pflichtfelder.
- Keine unnötigen Pflichtangaben.
- Tastaturbedienung.
- Sichtbare Fokuszustände.

Verwende keine Placeholder als alleinige Beschriftung.

Fehler dürfen nicht ausschliesslich durch rote Rahmen dargestellt werden.

Keine Icons in jedem Eingabefeld ohne tatsächlichen Nutzen.

## 28. Loading-, Empty-, Error- und Success-States

Entwickle sämtliche relevanten Zustände.

Loading:

- Strukturpassendes Ladefeedback.
- Keine unnötig blockierende gesamte Seite.
- Stabile Layoutdimensionen.

Empty:

- Konkrete Erklärung.
- Sinnvoller nächster Schritt.
- Keine leeren Marketingformulierungen.

Error:

- Verständlicher Fehlerkontext.
- Wiederholen beziehungsweise Wiederherstellen, sofern möglich.
- Erhalt von Eingaben.
- Keine Offenlegung vertraulicher technischer Informationen.

Success:

- Tatsächliches Ergebnis der Änderung.
- Angemessene visuelle Rückmeldung.
- Keine unnötigen Toast-Nachrichten für jede kleine Aktion.

Zusätzlich:

- Offline.
- Fehlende Berechtigungen.
- Abgelaufene Sitzung.
- Fehlende Content-Fragen.
- Deaktivierte Funktionen.
- Lange und ungewöhnliche Inhalte.

Keine Seite darf nur im idealen Zustand gestaltet werden.

## 29. Benutzerführung und tatsächliche Funktionalität

Überarbeite die bestehenden Nutzerabläufe.

Vermeide:

- Funktionen ausschliesslich für die Optik.
- Unnötige Zwischenschritte.
- Überflüssige Bestätigungsdialoge.
- Wiederholte Dateneingaben.
- Schlecht organisierte Einstellungen.
- Fehlende Rückmeldung.
- Bedienung, die nur durch ausführliches Onboarding verständlich wird.

Unterstütze geeignete kontextabhängige Aktionen.

Verwende sinnvolle Tastatur-Shortcuts für häufige Aufgaben.

Biete Undo beziehungsweise reversible Änderungen an, wo dies mit dem bestehenden Sicherheits- und Datenmodell vereinbar ist.

Kritische Aktionen wie Kontolöschung, redaktionelle Veröffentlichung oder sicherheitsrelevante Änderungen behalten ihre notwendigen Bestätigungen.

Entferne keine Sicherheitsmechanismen zur Vereinfachung eines Workflows.

## 30. Responsive Design

Entwickle eigenständige geeignete Kompositionen für:

- Smartphone.
- Tablet.
- Laptop.
- Desktop.
- Grosse Monitore.

Verkleinere nicht einfach das Desktop-Layout.

Priorisiere mobile Inhalte neu.

Prüfe insbesondere:

- Touch-Zielgrössen.
- Mobile Navigation.
- Lange Quizfragen.
- Antwortkarten.
- Timer.
- Bot-Auswahl.
- Tabellen.
- Formulare.
- Dialoge.
- Sprach-Dropdown.
- Popovers.
- Scrollverhalten.
- Unterschiedliche Bildschirmhöhen.
- Safe Areas.

Kein horizontales Overflow ausser bewusst kontrolliertem Scrollen geeigneter Tabellen oder Datenbereiche.

## 31. Accessibility

Orientiere dich verbindlich an WCAG 2.2 AA.

Berücksichtige:

- Ausreichenden Textkontrast.
- Mindestens 4,5:1 für normalen Text.
- Mindestens 3:1 für entsprechend grosse Schrift.
- Geeigneten Kontrast relevanter UI-Komponenten.
- Tastaturbedienung.
- Sichtbare Fokuszustände.
- Semantische HTML-Struktur.
- Zugängliche Namen.
- Alt-Texte.
- Logische Überschriftenstruktur.
- Dialog-Fokusmanagement.
- Escape-Unterstützung.
- Browser-Zoom.
- Reduced Motion.
- Verständliche Statusmeldungen.

Richtige und falsche Antworten dürfen nicht allein durch Farbe unterschieden werden.

Der Timer muss auch ohne Farbwahrnehmung verständlich sein.

Keine vollständige WCAG-Konformität behaupten, wenn notwendige manuelle Prüfungen fehlen.

## 32. Dark Mode und gegebenenfalls Light Mode

Entwickle eine eigenständig abgestimmte dunkle Oberfläche.

Keine reine Farbinvertierung.

Vermeide:

- Reinschwarz mit Neongrün als generisches Terminal-Design.
- Dauerhafte violette Glow-Effekte.
- Reinweissen Text überall.
- Ununterscheidbare Oberflächen.
- Unlesbare Statusfarben.
- Unangepasste Diagramme.

Definiere eine wahrnehmbare Hierarchie verschiedener dunkler Oberflächen.

Falls bereits ein Light Mode vorhanden ist, gestalte diesen ebenfalls konsistent.

Falls kein Light Mode vorhanden ist, erzwinge keine neue zusätzliche Hauptfunktion ausschliesslich aus ästhetischen Gründen.

Beide Themes müssen bei vorhandener Unterstützung dieselbe Funktionalität besitzen.

## 33. Markenidentität und Persönlichkeit

Entwickle eine eigenständige visuelle Markenidentität.

Überprüfe:

- Wortmarke.
- Bildmarke.
- Favicon.
- Typografie.
- Farbkonzept.
- Formensprache.
- Kategorie-Symbolik.
- Bot-Charaktere.
- Informationsvisualisierung.
- Motion.
- Sprachlichen Ton.

Der Name MINDCLASH bleibt erhalten.

Eine gestalterische Überarbeitung des Logos ist zulässig, sofern sie zu einer deutlich stärkeren und nachvollziehbaren Produktidentität führt.

Verwende keine generische Initialenmarke.

Keine Kopie eines bekannten Gaming-Logos.

Bewahre bei wesentlichen Änderungen die bisherige Markenfassung im Git-Verlauf.

## 34. Designsystem und Konsistenz

Überarbeite das bestehende Designsystem zentral.

Erstelle semantische Tokens für:

- Markenfarben.
- Oberflächen.
- Textfarben.
- Statusfarben.
- Rahmen.
- Typografie.
- Abstände.
- Rundungen.
- Schatten.
- Ebenen.
- Komponentenvarianten.
- Interaktionszustände.
- Animationen.
- Responsive Breakpoints.
- Z-Index und Layering.
- Diagramme.
- Gaming-spezifische Visualisierungen.

Vermeide:

- Unveränderte UI-Bibliothek-Standardthemes.
- Zufällige Tailwind-Standardfarben.
- Neue Komponenten für jeden Bildschirm.
- Duplizierte Komponenten mit kleinen Abweichungen.
- Unkontrollierte hartcodierte Farbwerte.
- Widersprüchliche Button-Stile.
- Unterschiedliche Designsysteme für einzelne Routen.

Erstelle beziehungsweise aktualisiere die zentrale DESIGN.md.

Das Redesign muss aus dem gemeinsamen Designsystem hervorgehen und nicht aus hunderten isolierten CSS-Korrekturen bestehen.

## 35. Technische Qualität und Performance

Überprüfe die gesamte Anwendung auf:

- JavaScript-Fehler.
- Hydration- beziehungsweise Initialisierungsprobleme, soweit relevant.
- Defekte Bilder.
- Fehlerhafte Fonts.
- Fehlende Metadaten.
- Ungeeignete Seitentitel.
- Layout-Shifts.
- Träge Interaktionen.
- Unnötige Abhängigkeiten.
- Überdimensionierte Bilder.
- Unkontrollierte Re-Renders.
- Fehlerhafte Popovers.
- Horizontales Overflow.
- Unbeabsichtigte Seiteneffekte.

Verwende optimierte Assets.

Erhalte sinnvolles Code-Splitting.

Keine unnötig grossen Animations- oder 3D-Bibliotheken.

Da MINDCLASH eine interaktive React-Anwendung ist, muss nicht künstlich jede Spielfunktion ohne JavaScript funktionieren. Statische Metadaten, verständliche Noscript-Zustände und robuste Initialisierung sollen dennoch vorhanden sein.

## 36. Vertrauen und Glaubwürdigkeit

Verwende ausschliesslich tatsächliche Informationen.

Verboten sind:

- Erfundenes Nutzerwachstum.
- Erfundenes Spielervolumen.
- Fake-Online-Spieler.
- Fake-Aktivitätsmeldungen.
- Erfundenes Kundenfeedback.
- Künstliche Bewertungen.
- Zufällige Partnerlogos.
- Unbelegte Uptime-Angaben.
- Künstliche Verknappung.
- Unbelegte Sicherheitsversprechen.
- Fiktive Ranglisten.
- Erfundenes Matchgeschehen.

Kennzeichne Computergegner eindeutig.

Spätere geplante Funktionen dürfen nicht als bereits verfügbar dargestellt werden.

Rechtlich oder betrieblich noch fehlende Informationen müssen nachvollziehbar offen bleiben.

---

# ABSCHNITT C – KONKRETES REDESIGN ALLER MINDCLASH-BEREICHE

## 37. Gesamte App-Shell

Überarbeite den strukturellen Rahmen der Anwendung.

Ziel:

Die Shell soll das Spielerlebnis unterstützen und nicht den grössten Teil der visuellen Aufmerksamkeit beanspruchen.

Prüfe:

- Header.
- Sidebar.
- Mobile Navigation.
- Profilmenü.
- Spracheinstellung.
- Verbindungszustand.
- Aktive Navigation.
- Inhaltsbreiten.
- Scrollbereiche.
- Fokusmanagement.

Verwende klare Gruppierung der tatsächlich verfügbaren Funktionen.

Reduziere die Sichtbarkeit noch nicht implementierter Bereiche, ohne notwendige bestehende Routen zu entfernen.

Die App-Shell muss flexibel genug für zukünftige Multiplayer- und Competitive-Funktionen bleiben.

## 38. Dashboard

Entwickle das Dashboard vollständig neu aus dem tatsächlichen Spielerworkflow.

Vermeide den bisherigen Ansatz, möglichst viele Funktionen gleichzeitig als gleichwertige Karten darzustellen.

Das Dashboard soll eine klare visuelle Hauptaktion besitzen.

Weitere Inhalte können beispielsweise sein:

- Zuletzt gespieltes Training.
- Direkter Wiedereinstieg.
- Bevorzugte Wissenswelten.
- Tatsächlicher Leistungsüberblick.
- Geeignete Gegner.
- Verfügbare Spielmodi.

Ordne diese Elemente nach ihrer tatsächlichen Bedeutung.

Verwende keine zusätzlichen Widgets, nur um freie Fläche zu füllen.

Unterscheide sinnvoll zwischen Gast, neuem Spieler und erfahrenem Spieler mit gespeicherten Daten.

## 39. Spielmodusübersicht

Überarbeite die Auswahl der Spielmodi.

Jeder Modus benötigt einen erkennbaren Charakter.

Erzeuge jedoch nicht einfach sechs identische Karten mit unterschiedlichen Icons und Akzentfarben.

Mache verständlich:

- Was der Modus ist.
- Wie lange eine Runde ungefähr dauert.
- Welche Gegner beteiligt sind.
- Welche Konfiguration erforderlich ist.
- Ob der Modus tatsächlich verfügbar ist.

Priorisiere verfügbare Modi.

Zukünftige Modi können in einer zurückhaltenden, sinnvoll getrennten Darstellung erscheinen.

Keine künstlichen Startaktionen für nicht implementierte Modi.

## 40. Wissensuniversum

Das Wissensuniversum ist ein zentraler Kandidat für ein eigenständiges Signature-Element.

Überarbeite dessen visuelle Darstellung grundlegend.

Erhalte:

- 24 Wissenswelten.
- Unterkategorien.
- Galaxieansicht.
- Kartenansicht.
- Listenansicht.
- Suche.
- Filter.
- Zoom.
- Pan.
- Auswahl.
- Favoriten.
- Loadouts.
- Wissenskompass.
- Roulette.
- Kategorienvergleich.
- Trainingseinstieg.

Reduziere rein dekorative Sterne, Glows und Partikel, sofern sie keinen funktionalen Wert besitzen.

Entwickle eine verständliche grafische Sprache für:

- Kategorien.
- Themenzusammenhänge.
- Aktuelle Auswahl.
- Verfügbarkeit.
- Favoriten.
- Unterkategorien.

Die Visualisierung soll nicht einfach wie eine Ansammlung leuchtender Kreise aussehen.

Sie soll tatsächlich die Entdeckung und Auswahl von Wissen unterstützen.

## 41. Trainingszentrum

Entwickle das Trainingszentrum als hochwertige Spielvorbereitung.

Überarbeite:

- Schnelltraining.
- Individuelles Training.
- Entspanntes Training.
- Themenbezogenes Training.
- Bot-Duell.
- Bot-Arena.
- Trainingsvorlagen.
- Schwierigkeitsauswahl.
- Fragenanzahl.
- Antwortzeit.
- Bewertungsstrategie.
- Kategorienauswahl.
- Gegnerauswahl.

Reduziere unnötige Konfigurationsschritte.

Verwende progressive Offenlegung.

Einfache Standardkonfigurationen sollen schnell erreichbar sein.

Erweiterte Einstellungen sollen für interessierte Spieler sinnvoll verfügbar bleiben.

Zeige tatsächliche Fragenverfügbarkeit und verständliche Einschränkungen.

Keine künstlichen Konfigurationen, die der Server nicht unterstützt.

## 42. Bot-Charakterauswahl

Überarbeite die zwölf Computergegner als eigenständigen Teil der MINDCLASH-Identität.

Erhalte:

- ATLAS.
- NOVA.
- BYTE.
- ORACLE.
- ECHO.
- TITAN.
- SAGE.
- PULSE.
- FORGE.
- VITAL.
- SPECTRE.
- NEXUS.

Überprüfe vorhandene Avatare und Charaktergrafiken.

Überarbeite diese bei Bedarf zu einer konsistenten, originellen visuellen Familie.

Vermeide:

- Identische Roboterköpfe mit lediglich unterschiedlichen Neonfarben.
- Zufällige generische 3D-Avatare.
- Austauschbare Fantasy-Figuren.
- Kopierte Charaktere anderer Spiele.
- Überladene RPG-Charakterkarten.

Die Persönlichkeit eines Bots soll sich aus seinem tatsächlichen Wissensprofil, Antwortverhalten und seiner Spezialisierung ergeben.

Wichtige Informationen:

- Wissensstärken.
- Wissensschwächen.
- Schwierigkeit.
- Antwortverhalten.

Keine erfundenen Siegquoten oder menschlichen Spielerstatistiken.

## 43. Aktive Matchoberfläche

Die Matchoberfläche besitzt höchste gestalterische Priorität.

Entwickle eine konzentrierte, eigenständige Quiz-Arena.

Die wichtigsten Informationen sind:

1. Die Frage.
2. Die Antwortmöglichkeiten.
3. Die verbleibende Zeit.
4. Der aktuelle Spielstand.
5. Der Rundenfortschritt.

Die Frage und die Antworten müssen visuell dominieren.

Entferne unnötige Navigation, Dekoration und irrelevante Informationen aus dem aktiven Match.

Erhalte notwendige Ausstiegs-, Audio- und Accessibility-Funktionen.

Überprüfe:

- Countdown.
- Kategorieanzeige.
- Fragetext.
- Antwortkarten.
- Timer.
- Punkte.
- Combo.
- Bot-Status.
- Teilnehmer.
- Rundenauflösung.
- Antworterklärung.
- Übergang zur nächsten Runde.

Entwickle eine eigene grafische Sprache für Zeit, Entscheidungen und Spielverlauf.

Verwende keine übertriebenen Neonrahmen oder permanente Hintergrundanimationen, welche die Konzentration erschweren.

## 44. Antwortkarten

Überarbeite die Antwortinteraktion besonders sorgfältig.

Die Karten sollen:

- Schnell erfassbar sein.
- Lange Texte zuverlässig darstellen.
- Klar unterscheidbar sein.
- Mit Maus, Tastatur und Touch funktionieren.
- Eindeutiges Auswahlfeedback besitzen.
- Verbindlich abgegebene Antworten darstellen.
- Netzwerkzustände korrekt anzeigen.
- Richtige und falsche Antworten verständlich unterscheiden.

Richtig, falsch und Timeout benötigen jeweils geeignete visuelle und gegebenenfalls akustische Rückmeldung.

Keine vorzeitige Korrektheitsanzeige.

Keine Veränderung autoritativer Serverzustände.

Keine Animation darf eine Antwortabgabe verzögern.

## 45. Matchfeedback und Grundabschluss

Überarbeite die vorhandene Ergebnisvorschau und den bisherigen grundlegenden Matchabschluss.

Zeige:

- Tatsächliches Ergebnis.
- Punktzahl.
- Genauigkeit.
- Richtige Antworten.
- Falsche Antworten.
- Timeouts.
- Längste Combo.
- Gewinner beziehungsweise Gleichstand.
- Erneutes Spielen.
- Zurück zur Übersicht.

Die Darstellung soll hochwertig und passend zum kompetitiven Charakter sein.

Vermeide unnötiges Konfetti und übertriebene Siegereffekte.

Spielerfolge dürfen bewusst inszeniert werden, sofern die Inszenierung tatsächlichen Ergebnissen entspricht.

Der vollständige spätere erweiterte Ergebnisbildschirm aus Task 20 bleibt eine gesonderte Hauptaufgabe.

## 46. Spielerprofile

Überarbeite die gesamte Spieleridentität.

Erhalte:

- Eigenes Profil.
- Öffentliches Profil.
- Avatar.
- Banner.
- Anzeigename.
- Benutzername.
- Beschreibung.
- Profilakzent.
- Wissenspass.
- Wissenssignatur.
- Profilvollständigkeit.
- Interessen.
- Favoriten.
- Privatsphäre.

Vermeide die typische KI-Profilseite mit einer riesigen dekorativen Headerkarte und mehreren identischen Statistikboxen.

Das Profil soll eine persönliche Spieleridentität vermitteln.

Tatsächliche Profilinformationen stehen im Vordergrund.

Unvollständige spätere Progressionsfunktionen dürfen nicht durch künstliche Zahlen ersetzt werden.

Überarbeite die vorhandenen Avatar- und Banner-Kataloge konsistent mit der neuen Art Direction, falls erforderlich.

Bestehende stabile Asset-IDs und persönliche Auswahlen müssen erhalten bleiben beziehungsweise nachvollziehbar kompatibel migriert werden.

## 47. Authentifizierung und Kontosicherheit

Überarbeite sämtliche Authentifizierungsoberflächen.

- Registrierung.
- Anmeldung.
- E-Mail-Bestätigung.
- Passwort vergessen.
- Passwort zurücksetzen.
- Passwort ändern.
- Benutzername ändern.
- E-Mail ändern.
- Sitzungsverwaltung.
- Administrator-2FA.
- Authenticator-Einrichtung.
- Recovery-Code-Verwaltung.

Ziel:

Hohe Verständlichkeit, Vertrauen und geringe Bedienungsfriktion.

Verwende keine generischen Login-Templates mit austauschbaren Marketingbildern.

Die Gestaltung soll unmittelbar zu MINDCLASH gehören.

Kritische Sicherheitsinformationen müssen klar verständlich sein.

Erhalte sämtliche Sicherheitsmechanismen.

Keine TOTP-Geheimnisse oder Recovery-Codes in Screenshots, Logs oder öffentliche Berichte aufnehmen.

## 48. Einstellungen

Ordne die Einstellungen nach tatsächlichen Nutzerabsichten.

Beispielsweise:

- Profil und Identität.
- Konto und Sicherheit.
- Sprache.
- Datenschutz.
- Darstellung.
- Audio.
- Trainingspräferenzen.

Verwende eine klare Navigationsstruktur.

Vermeide verstreute, doppelte oder widersprüchliche Einstellungsmöglichkeiten.

Kontogebundene und gerätebezogene Einstellungen müssen verständlich unterscheidbar bleiben.

Erhalte gespeicherte Präferenzen.

## 49. Internationalisierung und Sprach-Dropdown

MINDCLASH soll ausschliesslich die sechs vom Projektinhaber gewünschten Sprachen unterstützen:

- English.
- Deutsch.
- Français.
- Italiano.
- Español.
- Português.

Englisch bleibt die Standardsprache.

Integriere ein hochwertiges, ruhiges Sprach-Dropdown in die neue Navigation.

Anforderungen:

- Globus-Symbol, sofern funktional sinnvoll.
- Anzeige der aktuellen Sprache.
- Sprachnamen in ihrer eigenen Sprache.
- Verständliche Auswahl.
- Markierung der aktiven Sprache.
- Tastaturbedienung.
- Responsive Darstellung.
- Kontogebundene Speicherung.
- Lokale Speicherung für Gäste.

Keine zusätzlichen Sprachen implementieren.

Keine Flaggen als alleinige Sprachkennzeichnung.

Prüfe die tatsächliche vorhandene Internationalisierungsarchitektur.

Alle im Redesign neu hinzugefügten Texte müssen über die zentralen Übersetzungsverträge integriert werden.

Keine bereits vorhandenen Sprachversionen entfernen.

Teste insbesondere lange deutsche, französische und portugiesische Beschriftungen.

Falls einzelne Sprachpakete durch die parallel laufende Content- und Internationalisierungsaufgabe noch nicht fertiggestellt wurden, kennzeichne dies korrekt. Behaupte keine vollständige Sprachabnahme allein aufgrund eines neuen Dropdowns.

Dieses Redesign darf keine unkontrollierte zweite Internationalisierungsarchitektur erzeugen.

## 50. Administrationspanel

Überarbeite das Administrationspanel grundlegend als professionelles Arbeitswerkzeug.

Es soll visuell zur Marke MINDCLASH gehören, aber nicht dieselbe Informationsdichte und Inszenierung wie ein Spieler-Dashboard besitzen.

Priorisiere:

- Tatsächliche Systemzustände.
- Relevante administrative Entscheidungen.
- Benutzerverwaltung.
- Redaktionelle Arbeitsabläufe.
- Sicherheit.
- Content-Qualität.
- Auffindbarkeit.
- Effiziente Bearbeitung.

Vermeide grosse Marketingkarten, Hero-Bereiche und dekorative Gaming-Effekte innerhalb administrativer Werkzeuge.

Nutze sinnvolle Tabellen, kompakte Kennzahlen, klare Filter und kontextbezogene Aktionen.

Erhalte sämtliche Rollen- und Berechtigungsprüfungen.

## 51. Frageneditor und Content Health Center

Die Redaktion benötigt eine besonders effiziente Oberfläche.

Überarbeite:

- Fragenübersicht.
- Filter.
- Suche.
- Status.
- Frage bearbeiten.
- Antwortoptionen.
- Erklärung.
- Quellen.
- Revisionen.
- Qualitätswarnungen.
- Kategorieabdeckung.
- Import.
- Review Queue.
- Solo-Freigabe.
- Sammelfreigabe.
- Veröffentlichung.

Der Frageneditor soll zusammengehörige Informationen sinnvoll gruppieren.

Quellen, Lösung, Antwortoptionen und redaktionelle Aktionen müssen klar auffindbar sein.

Wichtige Qualitäts- und Sicherheitsinformationen dürfen nicht hinter rein dekorativen Bereichen verschwinden.

Die Oberfläche muss mit 2'400 und später deutlich mehr Fragen zuverlässig nutzbar bleiben.

Zeige tatsächliche Herkunft und Lizenzinformationen, soweit die vorhandene Content-Architektur diese bereitstellt.

## 52. Solo-Redaktion

Überarbeite den bestehenden lokalen Solo-Redaktionsworkflow.

Erhalte vollständig:

- Privaten Content-Katalog.
- Importvorschau.
- Basisimport.
- Folgerevisionen.
- Wiederholungsimport.
- Auswahl geeigneter Revisionen.
- Ausschlussgründe.
- Quellenprüfung.
- Begründungsfelder.
- Sammelfreigabe.
- Separate Veröffentlichung.
- Audit.
- Administrator-2FA.
- Lokale Beschränkung.
- Produktionsschutz.

Verbessere die visuelle Hierarchie und Effizienz des Arbeitsablaufs.

Der Benutzer soll jederzeit verstehen:

- Was bereits importiert wurde.
- Was noch geprüft werden muss.
- Was freigegeben wurde.
- Was veröffentlicht wurde.
- Welche Fragen tatsächlich spielbar sind.

Keine Umgehung der persönlichen Freigabeentscheidung.

---

# ABSCHNITT D – IMPLEMENTIERUNG UND QUALITÄTSSICHERUNG

## 53. Verbindliche Reihenfolge

Bearbeite das Redesign in nachvollziehbaren Teilpaketen.

### R1 – Produktanalyse und Vorher-Audit

- Routeninventar.
- Tatsächliche Screenshots.
- Nutzerworkflows.
- Anti-Slop-Probleme.
- Art-Direction-Entscheidung.

### R2 – Markenidentität und Designsystem

- Zentrale Tokens.
- Typografie.
- Farben.
- Formensprache.
- Oberflächen.
- Basiskomponenten.
- Icon-System.
- Motion-System.

### R3 – App-Shell und Spieleroberflächen

- Navigation.
- Dashboard.
- Spielmodusübersicht.
- Wissensuniversum.
- Profile.
- Einstellungen.
- Authentifizierung.

### R4 – Gaming-Erlebnis

- Trainingszentrum.
- Konfiguration.
- Bot-Auswahl.
- Matchvorbereitung.
- Matchoberfläche.
- Antwortfeedback.
- Grundlegender Matchabschluss.

### R5 – Administration und Redaktion

- Admin-Shell.
- Tabellen.
- Benutzerverwaltung.
- Fragenverwaltung.
- Content Health Center.
- Import.
- Solo-Redaktion.
- Sicherheitsoberflächen.

### R6 – Responsive, Internationalisierung und Accessibility

- Mobile Komposition.
- Tablet.
- Desktop.
- Sechs Sprachversionen.
- Tastaturbedienung.
- Fokus.
- Kontraste.
- Reduced Motion.
- Zustandsqualität.

### R7 – Iterative visuelle Prüfung und technische Abnahme

- Tatsächliche Screenshots.
- Vorher-Nachher-Vergleich.
- Designkritik.
- Fehlerbehebung.
- Performance.
- Regressionstests.
- Dokumentation.

Sichere jedes abgeschlossene Teilpaket.

Beginne nicht bei jedem neuen Arbeitskontext erneut mit einer vollständigen Analyse.

Verwende eine dauerhaft aktualisierte Fortsetzungsdatei.

## 54. Bestehende Funktionalität vollständig erhalten

Das Redesign ist kein Auftrag zur grundlegenden Neuentwicklung der Anwendung.

Erhalte insbesondere:

- Registrierung.
- Anmeldung.
- Sitzungen.
- Passwort-Wiederherstellung.
- Kontoänderungen.
- Profile.
- Datenschutz.
- Datenexport.
- Kontolöschung.
- Administratorrechte.
- Administrator-2FA.
- Recovery.
- Kategorien.
- Fragenverwaltung.
- Import.
- Redaktionelle Freigabe.
- Solo-Freigabe.
- Veröffentlichung.
- Game Engine.
- Scoring Engine.
- Sechs Trainingsmodi.
- Zwölf Computergegner.
- Fünf Schwierigkeitsstufen.
- Serverautorisierte Antworten.
- Timer.
- Combos.
- Punkte.
- Match-Recovery.
- Gespeicherte Resultate.
- Trainingsstatistiken.
- Synchronisierte Trainingsvorlagen.

Keine Funktion entfernen, nur weil sie nicht zum neuen Layout passt.

Falls eine Funktion visuell neu organisiert wird, muss ihr vollständiger Arbeitsablauf erhalten bleiben.

Keine Veränderung bestehender Spielregeln ohne ausdrückliche separate Anforderung.

## 55. Komponenten konsolidieren

Analysiere die vorhandene Komponentenarchitektur.

Vermeide zusätzliche parallele UI-Systeme.

Überarbeite beziehungsweise konsolidiere:

- Buttons.
- Inputs.
- Selects.
- Dropdowns.
- Checkboxes.
- Radios.
- Tabs.
- Dialoge.
- Popovers.
- Tooltips.
- Tabellen.
- Filter.
- Karten, wo tatsächlich erforderlich.
- Statusanzeigen.
- Ladezustände.
- Benachrichtigungen.
- Layout-Komponenten.
- Gaming-Komponenten.

Verwende wiederverwendbare Varianten.

Erhalte geeignete bestehende technische Schnittstellen.

Entferne nicht mehr benötigte Styles und Komponenten kontrolliert, nachdem sämtliche Referenzen überprüft wurden.

## 56. Sämtliche Interaktionszustände

Prüfe für alle relevanten Komponenten:

- Default.
- Hover.
- Focus.
- Active.
- Selected.
- Disabled.
- Loading.
- Empty.
- Error.
- Success.
- Offline.
- Fehlende Berechtigung.
- Lange Texte.
- Ungewöhnliche Daten.
- Unterschiedliche Bildschirmgrössen.

Keine ausschliesslich auf Screenshots optimierte Oberfläche.

## 57. Browser- und Viewport-Prüfung

Prüfe repräsentative Bildschirmbreiten.

Mindestens:

- 320 px.
- 360 px.
- 390 px.
- 430 px.
- 768 px.
- 1'024 px.
- 1'280 px.
- 1'440 px.
- 1'920 px.
- 2'560 px.
- 3'440 px.

Berücksichtige auch geringe Bildschirmhöhen und Querformat.

Teste Chromium, Firefox und WebKit entsprechend der vorhandenen Infrastruktur.

Physische Gerätetests und Browseremulation müssen getrennt dokumentiert werden.

## 58. Iterative visuelle Qualitätsprüfung

Beende das Redesign nicht nach dem ersten implementierten Entwurf.

Führe mindestens zwei nachvollziehbare visuelle Überarbeitungsschleifen durch.

Nach jeder Schleife:

- Tatsächliche Anwendung öffnen.
- Relevante Screenshots erstellen.
- Informationshierarchie kritisch prüfen.
- Ausrichtungen prüfen.
- Abstände prüfen.
- Typografie prüfen.
- Farbbalance prüfen.
- Visuelle Dichte prüfen.
- Wiedererkennbarkeit prüfen.
- Mobile Bedienbarkeit prüfen.
- Erkannte Fehler korrigieren.

Verwende realistische Datenmengen.

Prüfe lange Fragen und Texte.

Prüfe leere und fehlerhafte Zustände.

Ein Screenshot der Startseite allein genügt nicht.

## 59. Anti-Slop-Qualitätsbewertung

Verwende das folgende gewichtete Bewertungssystem des Projektinhabers.

Bewerte jede Kategorie von 0 bis 10 Punkten.

Gewichtung:

- Eigenständige Identität: 15 Prozent.
- Layout und Hierarchie: 12 Prozent.
- Typografie: 8 Prozent.
- Farbsystem: 7 Prozent.
- Komponenten und Konsistenz: 10 Prozent.
- Abstände und Datendichte: 7 Prozent.
- Benutzerführung und Workflow: 15 Prozent.
- Interaktionen und Zustände: 10 Prozent.
- Responsive Design und Accessibility: 8 Prozent.
- Texte und Glaubwürdigkeit: 8 Prozent.

Berechne einen gewichteten Gesamtwert von 0 bis 100.

Führe eine Vorher- und Nachher-Bewertung durch.

Empfohlenes Qualitätsziel:

Mindestens 85 von 100 Punkten als begründete Design-Selbsteinschätzung.

Der Wert ist kein wissenschaftlicher Nachweis und kein Ersatz für tatsächliche Funktions-, Accessibility- oder Performance-Prüfungen.

Begründe jede Bewertung anhand konkreter Beobachtungen.

Vermeide künstlich hohe Bewertungen.

Keine automatische 10-von-10-Bewertung nur aufgrund durchgeführter Änderungen.

## 60. Automatisierte Anti-Slop-Werkzeuge

Wenn geeignete Werkzeuge tatsächlich verfügbar sind, können diese ergänzend eingesetzt werden.

Beispielsweise die im Leitfaden genannten:

- Impeccable.
- AntiWebSlop.
- Slop Detect.
- Unslop UI.
- Kontrastprüfungen.
- Lighthouse beziehungsweise PageSpeed.

Überprüfe vor Verwendung tatsächliche Verfügbarkeit, Lizenz, Paketquelle und Kompatibilität.

Führe keine ungeprüften fremden Skripte aus.

Installiere keine unnötigen Abhängigkeiten in die Produktanwendung.

Automatische Mustererkennung ersetzt keine visuelle Designkritik.

Ein automatisiertes Tool darf keine funktional sinnvollen Gestaltungselemente blind entfernen.

## 61. Performance-Abnahme

Vergleiche den Zustand vor und nach dem Redesign.

Insbesondere:

- Initiale Bundle-Grösse.
- Mobile Dashboard-Ladezeit.
- LCP.
- CLS.
- Reaktionszeiten.
- Match-Rendering.
- Timer-Rendering.
- Animationen.
- Font- und Asset-Grössen.
- Navigation.
- Wissensuniversum.

Verwende vergleichbare Testbedingungen.

Untersuche das bisher dokumentierte mobile LCP-Problem.

Angestrebte Werte:

- LCP höchstens ungefähr 2,5 Sekunden.
- CLS höchstens 0,1.
- INP höchstens 200 ms bei entsprechender Messmöglichkeit.

Dokumentiere Labor- und Feldwerte getrennt.

Das neue Design darf nicht durch unnötig grosse Assets oder Effekte erhebliche Performance-Verschlechterungen verursachen.

## 62. Funktionale Regression

Führe sämtliche relevanten vorhandenen Prüfungen aus.

Insbesondere:

- Build.
- Typecheck.
- ESLint.
- Unit-Tests.
- Authentifizierung.
- Spielerprofile.
- Kontoeinstellungen.
- Administrator-2FA.
- Fragenverwaltung.
- Import.
- Solo-Redaktion.
- Game Engine.
- Scoring Engine.
- Matchoberfläche.
- Trainingsmodi.
- Bot Engine.
- Browser-End-to-End-Tests.
- Accessibility.
- Responsive Prüfungen.
- Dependency-Audit.

Prüfe mindestens einen vollständigen Spielerablauf und einen vollständigen administrativen Arbeitsablauf.

Verwende isolierte autorisierte Testkonten.

Persönliche Spielstatistiken und persönliche Administratorzugänge des Projektinhabers dürfen nicht durch automatische Testabläufe verändert werden.

Verwende vorhandene private Content-Pakete nur in geeigneten autorisierten Testumgebungen.

## 63. Screenshots nach dem Redesign

Erstelle tatsächliche Nachher-Screenshots derselben wesentlichen Seiten und Zustände wie beim Vorher-Audit.

Verwende vergleichbare:

- Viewports.
- Datenmengen.
- Benutzerzustände.
- Spielzustände.
- Sprachversionen.

Erstelle einen nachvollziehbaren Vorher-Nachher-Bericht.

Zeige insbesondere:

- Dashboard.
- Wissensuniversum.
- Bot-Auswahl.
- Aktive Matchoberfläche.
- Profile.
- Administration.
- Fragenredaktion.
- Mobile Navigation.

Keine generierten Mockups als Implementierungsnachweis.

Keine sensiblen Inhalte in öffentlichen Screenshots.

## 64. Verbotene Nebenarbeiten

Entwickle in diesem Redesign-Auftrag keine neuen Hauptspielmodi.

Beginne nicht eigenständig mit:

- Task 20.
- Multiplayer-Lobbys.
- Ranked.
- Matchmaking.
- Account-XP.
- Power-ups.
- Knowledge Royale.
- Team Clash.
- Knowledge Conquest.
- Boss Raid.
- Shop.
- Monetarisierung.

Die vorhandene Roadmap bleibt erhalten.

Das Redesign darf spätere Erweiterungen gestalterisch berücksichtigen, aber keine nicht implementierten Funktionen vortäuschen.

---

# ABSCHNITT E – DOKUMENTATION, GITHUB UND VERBINDLICHE ABNAHME

## 65. Zentrale Design-Dokumentation

Erstelle beziehungsweise aktualisiere:

DESIGN.md

docs/design/ART_DIRECTION.md

docs/design/DESIGN_TOKENS.md

docs/design/COMPONENT_GUIDELINES.md

docs/design/ANTI_SLOP_RULES.md

docs/design/ANTI_SLOP_AUDIT.md

docs/design/RESPONSIVE_GUIDELINES.md

docs/design/GAME_UI_GUIDELINES.md

docs/design/ADMIN_UI_GUIDELINES.md

docs/design/LOCALIZATION_GUIDELINES.md

docs/design/VISUAL_REGRESSION.md

docs/design/REDESIGN_PROGRESS.md

docs/design/REDESIGN_RESUME.md

docs/acceptance/GLOBAL_REDESIGN_ACCEPTANCE.md

Dokumentiere die gewählte Art Direction nachvollziehbar.

Definiere konkrete Regeln für neue Komponenten und zukünftige Haupttasks.

Fasse zusammengehörige Dokumentation sinnvoll zusammen, wenn dadurch unnötige Redundanz vermieden wird.

## 66. AGENTS.md dauerhaft ergänzen

Ergänze verbindliche Regeln für zukünftige Codex-Chats.

Jede zukünftige UI-Implementierung muss:

- DESIGN.md lesen.
- Die Anti-Slop-Regeln berücksichtigen.
- Die bestehende Art Direction erhalten.
- Zentrale Design-Tokens verwenden.
- Vorhandene Komponenten wiederverwenden.
- Tatsächliche Nutzerworkflows unterstützen.
- Alle relevanten Interaktionszustände berücksichtigen.
- Die sechs vorgesehenen Sprachen respektieren.
- Responsive und zugänglich sein.
- Im tatsächlichen Browser geprüft werden.

Neue Haupttasks dürfen das Projekt nicht wieder schrittweise in ein generisches AI-Template zurückverwandeln.

## 67. Bestehende Anforderungen aktualisieren

Aktualisiere die rein gestalterischen Anforderungen der bisherigen Tasks, insbesondere:

- Task 06 – Designsystem.
- Task 07 – Navigation.
- Task 08 – Dashboard.
- Task 09 – Wissensuniversum.
- Task 10 – Responsivität und Animationen.
- Task 12 – Spielerprofile.
- Task 13 – Administration.
- Task 14 – Fragenverwaltung.
- Task 18 – Matchoberfläche.
- Task 19 – Trainingsmodus und Bots.

Erhalte die historischen Originalanforderungen.

Dokumentiere die neue ausdrücklich autorisierte Designentscheidung als nachvollziehbare Revision.

Entferne keine funktionalen Abnahmekriterien.

Das Redesign soll als Teil der noch ausstehenden Qualitätsoptimierung vor der endgültigen Gesamtabnahme berücksichtigt werden.

## 68. GitHub-Sicherung und Geräteunabhängigkeit

Sichere regelmässig zusammengehörige Änderungen.

Empfohlene Commit-Struktur:

docs: establish mindclash anti-slop art direction

refactor: rebuild semantic design system

feat: redesign navigation and player dashboard

feat: redesign knowledge universe and training experience

feat: redesign bot selection and match interface

feat: redesign profiles and account screens

feat: redesign administration and editorial workflows

fix: refine responsive layouts and accessibility

test: verify redesigned product workflows

docs: complete global redesign acceptance

Verwende nachvollziehbare tatsächlich passende Commits.

Keine Force Pushes.

Keine unkontrollierte Branch-Löschung.

Keine privaten Content-Dateien im öffentlichen Repository.

Keine persönlichen Zugangsdaten einchecken.

Keine sensiblen Screenshots veröffentlichen.

Pushe sämtliche zum Redesign gehörenden Änderungen tatsächlich auf GitHub.

Erstelle einen geeigneten Pull Request gegen den aktuellen gemeinsamen Entwicklungsstand.

Prüfe vor der Integration mögliche Änderungen aus der laufenden Content- und Internationalisierungsentwicklung.

Keine GitHub Actions, solange die bisherige Vorgabe des Projektinhabers zum Auslassen dieser Läufe weiterhin gilt.

## 69. Fortsetzungsstrategie

Dieser Auftrag betrifft die gesamte Anwendung.

Falls der verfügbare Ausführungskontext nicht für alle Teilpakete ausreicht:

- Sichere den aktuellen konsistenten Stand.
- Committe und pushe die abgeschlossenen Änderungen.
- Aktualisiere REDESIGN_PROGRESS.md.
- Aktualisiere REDESIGN_RESUME.md.
- Dokumentiere alle bereits überarbeiteten Routen.
- Dokumentiere alle noch fehlenden Routen.
- Dokumentiere konkrete Designentscheidungen.
- Dokumentiere ausstehende Tests.
- Nenne den nächsten eindeutigen Arbeitsschritt.

Ein neuer Codex-Chat muss exakt an dieser Stelle weiterarbeiten können.

Markiere das Redesign nicht als vollständig abgeschlossen, solange nur einzelne Seiten überarbeitet wurden.

## 70. Verbindliche Abnahmekriterien

Das globale Redesign gilt erst als abgeschlossen, wenn:

- Eine eigenständige Art Direction entwickelt wurde.
- Die gewählte Art Direction tatsächlich implementiert wurde.
- Die App-Shell vollständig überarbeitet wurde.
- Das Dashboard vollständig überarbeitet wurde.
- Das Wissensuniversum vollständig überarbeitet wurde.
- Das Trainingszentrum vollständig überarbeitet wurde.
- Die Bot-Auswahl vollständig überarbeitet wurde.
- Die Matchoberfläche vollständig überarbeitet wurde.
- Die Spielerprofile vollständig überarbeitet wurden.
- Die Authentifizierungs- und Sicherheitsoberflächen vollständig überarbeitet wurden.
- Die Einstellungen vollständig überarbeitet wurden.
- Das Administrationspanel vollständig überarbeitet wurde.
- Die Fragenredaktion vollständig überarbeitet wurde.
- Sämtliche weiteren vorhandenen relevanten Routen überprüft wurden.
- Ein konsistentes zentrales Designsystem vorhanden ist.
- Die sechs vorgesehenen Sprachen im tatsächlichen Umfang berücksichtigt wurden.
- Die vorhandenen Spielfunktionen erhalten bleiben.
- Sämtliche relevanten Aktionen tatsächlich funktionieren.
- Repräsentative mobile Layouts funktionieren.
- Die relevanten Accessibility-Prüfungen bestehen.
- Tatsächliche Vorher-Nachher-Screenshots vorhanden sind.
- Mindestens zwei visuelle Überarbeitungsschleifen stattgefunden haben.
- Relevante Regressionstests bestanden wurden.
- Eine nachvollziehbare Anti-Slop-Bewertung vorliegt.
- Die dauerhaften Designregeln dokumentiert wurden.
- Sämtliche Änderungen auf GitHub gesichert wurden.

Keine vollständige Abnahme, wenn nur ein neues Theme oder eine einzelne überarbeitete Seite vorhanden ist.

## 71. Abschlussbericht

Erstelle einen vollständigen Abschlussbericht.

### A. Art Direction

- Ursprüngliche Designprobleme.
- Untersuchte gestalterische Richtungen.
- Gewählte Richtung.
- Begründung.
- Eigenständige Signature-Elemente.
- Farbkonzept.
- Typografie.
- Formensprache.

### B. Überarbeitete Seiten

Liste sämtliche vorhandenen relevanten Routen einzeln auf.

Für jede Route:

- Vorherige Probleme.
- Durchgeführte Änderungen.
- Erhaltene Funktionen.
- Responsive Status.
- Tatsächlicher Prüfstatus.

### C. Designsystem

- Überarbeitete Tokens.
- Neue beziehungsweise konsolidierte Komponenten.
- Entfernte redundante Komponenten.
- Geänderte Assets.
- Neue Designregeln.
- Tatsächliche Konsistenzverbesserungen.

### D. Anti-Slop-Bewertung

- Vorher-Bewertung.
- Nachher-Bewertung.
- Gewichtete Teilwerte.
- Begründungen.
- Noch bestehende gestalterische Schwächen.

### E. Funktionalität

- Spielerablauf.
- Trainingsablauf.
- Matchablauf.
- Profilablauf.
- Kontosicherheit.
- Administration.
- Redaktion.
- Erhaltene Funktionen.
- Behobene Fehler.
- Verbleibende Probleme.

### F. Performance und Accessibility

- Tatsächliche Messergebnisse.
- Getestete Bildschirmgrössen.
- Getestete Browser.
- Kontrastprüfung.
- Tastaturbedienung.
- Reduced Motion.
- Noch offene manuelle Prüfungen.

### G. Visuelle Nachweise

- Vorher-Screenshots.
- Nachher-Screenshots.
- Wesentliche Designverbesserungen.
- Durchgeführte visuelle Iterationen.

### H. Repository

- Ausgangscommit.
- Entwicklungsbranch.
- Neue Commits.
- Geänderte Dateien.
- Pull Request.
- Tatsächlicher Push-Status.
- Integrationsstatus.
- CI-Status.
- Fortsetzungsstatus.

## 72. Endgültige kreative Leitlinie

Bewerte jede einzelne Designentscheidung anhand folgender Fragen:

- Hat dieses Element einen klaren Zweck?
- Ist die Gestaltung spezifisch für MINDCLASH?
- Verbessert sie den tatsächlichen Spieler- oder Arbeitsablauf?
- Ist die Information verständlich?
- Ist die visuelle Priorität korrekt?
- Ist die Komponente zugänglich?
- Passt sie zum restlichen Produkt?
- Würde MINDCLASH auch ohne Logo wiedererkannt?
- Ist dies eine bewusst begründete Entscheidung oder lediglich ein Standardwert?
- Würde diese Oberfläche auch nach dem hundertsten Benutzen noch überzeugen?

Das Ziel ist weder maximalistische Kreativität noch minimalistische Leere.

Das Ziel ist ein eigenständiges, langlebiges, präzises und hochwertiges Produkt.

## 73. Abschlussanweisung

Beginne jetzt mit der tatsächlichen Analyse der bestehenden Anwendung.

Entwickle eine eigenständige Art Direction.

Implementiere ein vollständiges neues globales Designsystem.

Überarbeite sämtliche bisherigen Produktseiten.

Bewahre alle funktionierenden Spiel-, Datenbank- und Sicherheitsfunktionen.

Prüfe die tatsächliche Anwendung mehrfach visuell und funktional.

Sichere regelmässig Zwischenstände.

Erstelle nicht lediglich ein theoretisches Designkonzept.

Erstelle nicht lediglich neue Mockups.

Ändere nicht lediglich Farben und Border-Radien.

Das vollständige Redesign muss tatsächlich in der bestehenden Anwendung implementiert sein.

Beginne keine neuen Haupttasks.

MINDCLASH soll sich anschliessend wie ein professionell gestaltetes, eigenständiges internationales Wissens- und Wettbewerbsspiel anfühlen, nicht wie ein austauschbares KI-generiertes Website-Template.