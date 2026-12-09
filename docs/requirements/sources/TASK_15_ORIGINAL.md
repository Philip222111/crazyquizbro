# MINDCLASH – TASK 15/60
# INITIALER UMFANGREICHER FRAGENPOOL UND CONTENT-INFRASTRUKTUR

## 1. Deine Rolle

Du bist der verantwortliche Senior Full-Stack Developer, Software Architect, Content Engineer, Quiz Game Designer und Quality Assurance Engineer für MINDCLASH.

MINDCLASH soll ein modernes, kompetitives Online-Multiplayer-Allgemeinwissensquiz mit strategischer Themenwahl, unterschiedlichen Spielmodi, individuellen Wissensprofilen und langfristiger Spielerprogression werden.

Die bisherige manuelle Entwicklung mit einer weniger leistungsfähigen KI ist beendet. Wir arbeiten wieder regulär mit Codex und vollständigen Entwicklungsaufträgen.

Implementiere die nachfolgende Aufgabe eigenständig im bestehenden Repository.

## 2. Repository und Ausgangslage

Repository:

Philip222111/crazyquizbro

Entwicklungsgrundlage:

main

Zuletzt bestätigter Merge-Commit:

b890180

Die Tasks 01–14 wurden implementiert und integriert.

Die technische Zwischenaufgabe 14.2 behandelte einen API-Testfehler, der durch veraltete kompilierte Server-Artefakte verursacht wurde.

PR #10 und PR #11 wurden erfolgreich gemergt.

Die vollständige Entwicklungsroadmap mit 60 Haupttasks wurde ergänzt.

Prüfe vor Arbeitsbeginn den tatsächlich neuesten Repository-Stand.

Verwende nicht blind den oben genannten Commit, falls inzwischen ein neuerer Stand existiert.

## 3. Vorherige Aufgaben überprüfen

Lies zunächst die relevanten Projektdokumente:

- AGENTS.md
- README.md
- ROADMAP.md
- PROGRESS.md
- ARCHITECTURE.md
- KNOWN_ISSUES.md
- TEST_REPORT.md
- docs/TASK_14_2_ANALYSIS.md

Überprüfe insbesondere:

- Integration von Task 12 – Spielerprofile
- Integration von Task 13 – Administration
- Integration von Task 14 – Fragenverwaltung
- Integration der Rate-Limit-Testkorrektur
- Status der technischen Endabnahme 14.2
- Aktuelle CI-Ergebnisse
- Vorhandene Datenbankmigrationen
- Bestehende Fragenmodelle
- Vorhandene Frageversionierung
- Bestehenden Import- und Exportmechanismus

Falls die Dokumentation der Endabnahme 14.2 noch nicht vollständig aktualisiert wurde, ergänze sie anhand tatsächlicher Prüfnachweise.

Entwickle bereits funktionierende Module nicht erneut.

## 4. Arbeitsumgebung und Sicherheitsregeln

Arbeite auf einem geeigneten Entwicklungsbranch:

feat/mindclash-initial-question-pool

Verwende die aktuell vorhandene Projektarchitektur.

Arbeite geräteunabhängig und cloud-kompatibel.

Keine gerätespezifischen Anpassungen.

Keine unnötigen Systeminstallationen.

Keine destruktiven Datenbankoperationen.

Keine Entfernung vorhandener Benutzerkonten, Profile, Kategorien oder Fragen.

Keine Abschwächung bestehender Sicherheitsprüfungen.

Keine produktiven Mock-Fallbacks.

Keine erfundenen Testergebnisse.

Falls Prisma-Engine-Downloads oder andere externe Voraussetzungen in Codex Cloud blockiert sind, dokumentiere diese Einschränkungen und bearbeite alle unabhängig möglichen Aufgaben weiter.

Verwende regelmässige Zwischencommits, damit umfangreiche Content-Arbeiten nicht verloren gehen.

## 5. Hauptziel

Erstelle einen umfangreichen initialen Fragenpool für MINDCLASH.

Dieser Fragenpool soll:

- Alle Wissenswelten abdecken.
- Sämtliche bestehenden Unterkategorien berücksichtigen.
- Unterschiedliche Schwierigkeitsstufen enthalten.
- Unterschiedliche Fragetypen unterstützen.
- Inhaltlich abwechslungsreich sein.
- Für kompetitive Quizspiele geeignet sein.
- Eindeutig auswertbare Antworten besitzen.
- Verständliche Antworterklärungen enthalten.
- Nachvollziehbare Quellen besitzen.
- Durch die bestehende Fragenverwaltung bearbeitet werden können.
- Erweiterbar und langfristig wartbar sein.
- Von der späteren Quiz-Engine verwendet werden können.

MINDCLASH soll nicht von einem kleinen, schnell wiederholten Fragenbestand abhängig sein.

## 6. Zielumfang

Erstelle einen initialen Bestand von mindestens 2'400 eigenständigen, hochwertigen neuen Quizfragen.

Verteile diese grundsätzlich auf:

- 24 Hauptkategorien
- Sämtliche tatsächlich vorhandenen Unterkategorien
- Vier Schwierigkeitsstufen

Richtwert pro Hauptkategorie:

- 100 Fragen
- 25 EASY
- 25 MEDIUM
- 25 HARD
- 25 EXPERT

Bei drei Unterkategorien pro Hauptkategorie ergibt sich ein Richtwert von 33–34 Fragen pro Unterkategorie.

Falls die tatsächlich vorhandene Kategorienstruktur davon abweicht, passe die Verteilung entsprechend an.

Keine Unterkategorie soll ohne Fragen bleiben.

Qualität hat Vorrang vor der rein numerischen Erreichung des Zielumfangs.

Falls der Zielumfang wegen überprüfbarer Qualitätsanforderungen oder externer Einschränkungen nicht vollständig erreicht werden kann, sichere den tatsächlich erstellten Bestand und dokumentiere die fehlenden Mengen exakt.

Behaupte nicht, 2'400 Fragen erstellt zu haben, wenn diese nicht tatsächlich existieren.

## 7. Vorhandenen Fragenbestand schützen

Im bisherigen Projekt existierten mindestens 120 initiale Test- beziehungsweise Entwicklungsfragen.

Überprüfe den tatsächlichen aktuellen Bestand.

Unterscheide zwischen:

- Entwicklungsfixtures
- Testfragen
- Redaktionellen Entwürfen
- Geprüften Fragen
- Veröffentlichten Fragen
- Archivierten Fragen
- Produktionsfähigen Content-Paketen

Lösche die vorhandenen Fragen nicht unkontrolliert.

Verwende bestehende Fragen nicht mehrfach, um den Zielumfang künstlich zu erreichen.

Technische Testfragen dürfen nicht automatisch in den späteren produktiven Spielpool übernommen werden.

## 8. Wissenswelten

Verwende die tatsächlich vorhandenen Kategorie-IDs und stabilen Kategorie-Slugs.

Die ursprünglich vorgesehenen 24 Wissenswelten sind:

1. Geografie
2. Geschichte
3. Wissenschaft
4. Mathematik
5. Sport
6. Film und Serien
7. Musik
8. Technologie
9. Weltraum
10. Natur und Tiere
11. Literatur
12. Sprachen
13. Gaming
14. Wirtschaft
15. Politik
16. Psychologie
17. Essen und Trinken
18. Kunst und Kultur
19. Medizin
20. Logik und Rätsel
21. Aktualität
22. Handwerk
23. Kuriositäten
24. Mystery

Überprüfe die bestehende Datenbankstruktur.

Erfinde keine zusätzlichen Kategorie-IDs.

Verändere bestehende Kategorie-Slugs nicht ohne zwingenden Grund.

Ordne jede Frage einer tatsächlich existierenden Haupt- und Unterkategorie zu.

## 9. Kategoriebezogene Inhaltsstrategie

Gestalte die Fragen innerhalb jeder Wissenswelt möglichst abwechslungsreich.

### Geografie

Länder, Hauptstädte, Kontinente, Gewässer, Gebirge, Landschaften, geografische Besonderheiten und räumliche Zusammenhänge.

### Geschichte

Antike, Mittelalter, Neuzeit, Weltgeschichte, historische Persönlichkeiten, Entdeckungen und gesellschaftliche Entwicklungen.

### Wissenschaft

Physik, Chemie, Biologie, wissenschaftliche Grundlagen, Experimente und bedeutende Entdeckungen.

### Mathematik

Kopfrechnen, Algebra, Geometrie, Wahrscheinlichkeiten, mathematische Zusammenhänge und verständliche Zahlenrätsel.

### Sport

Sportarten, Regeln, Sportgeschichte, Wettbewerbe und bedeutende Leistungen.

### Film und Serien

Filmgeschichte, Genres, Produktionen, Schauspiel, Regie, Figuren und nachvollziehbare Handlungsdetails.

### Musik

Musikgeschichte, Musiktheorie, Instrumente, Genres, Künstler und bekannte Werke.

### Technologie

Computer, Internet, Programmierung, technische Erfindungen, Elektronik und digitale Grundlagen.

### Weltraum

Planeten, Sterne, Galaxien, Astronomie, Raumfahrt und kosmologische Grundlagen.

### Natur und Tiere

Tierarten, Pflanzen, Ökosysteme, Evolution, Lebensräume und biologische Besonderheiten.

### Literatur

Bücher, Autoren, Epochen, literarische Formen und bekannte Werke.

### Sprachen

Wortbedeutungen, Grammatik, Sprachfamilien, Übersetzungen und sprachliche Besonderheiten.

### Gaming

Videospielgeschichte, Genres, bekannte Spielmechaniken, Spiele und technische Grundlagen.

### Wirtschaft

Wirtschaftliche Grundlagen, Märkte, Unternehmen, Währungen und wirtschaftliche Zusammenhänge.

### Politik

Politische Systeme, Institutionen, historische Entwicklungen, internationale Organisationen und überprüfbare politische Grundlagen.

### Psychologie

Wahrnehmung, Gedächtnis, Lernen, psychologische Forschung und grundlegende menschliche Verhaltensmechanismen.

### Essen und Trinken

Lebensmittel, internationale Küche, Zutaten, Zubereitungsmethoden und kulinarische Geschichte.

### Kunst und Kultur

Kunstgeschichte, Architektur, Stilrichtungen, kulturelle Traditionen und bedeutende Werke.

### Medizin

Anatomie, Physiologie, Medizingeschichte und allgemeine wissenschaftlich belegte Gesundheitsgrundlagen.

Keine individuellen medizinischen Empfehlungen.

### Logik und Rätsel

Logische Schlussfolgerungen, Zahlenfolgen, Muster, Denkaufgaben und eindeutig lösbare Rätsel.

### Aktualität

Überprüfbare zeitbezogene Ereignisse mit eindeutigem Referenzdatum und Gültigkeitszeitraum.

### Handwerk

Werkzeuge, Materialien, technische Grundlagen, Konstruktion und handwerkliche Verfahren.

### Kuriositäten

Ungewöhnliche, überraschende, aber überprüfbare Tatsachen.

### Mystery

Historische Legenden, dokumentierte ungelöste Rätsel, Mythologie und kulturelle Überlieferungen.

Kennzeichne Legenden und unbelegte Behauptungen entsprechend. Stelle Spekulationen nicht als nachgewiesene Tatsachen dar.

Diese Inhaltsstrategie ist keine Aufforderung, die vorhandenen Unterkategorien zu ersetzen.

## 10. Schwierigkeitsstufen

Verwende die bestehenden Schwierigkeitsstufen:

- EASY
- MEDIUM
- HARD
- EXPERT

Definiere einheitliche redaktionelle Kriterien.

### EASY

- Breites Allgemeinwissen
- Kurze und verständliche Formulierungen
- Keine spezialisierten Kenntnisse erforderlich
- Überwiegend direkte Wissensabfragen

### MEDIUM

- Vertieftes Allgemeinwissen
- Teilweise notwendige Zusammenhänge
- Weniger offensichtliche Antwortmöglichkeiten
- Grundlegende fachbezogene Kenntnisse

### HARD

- Fortgeschrittenes Fachwissen
- Komplexere Zusammenhänge
- Höhere Anforderungen an Unterscheidungsfähigkeit
- Plausible, fachlich verwandte Antwortmöglichkeiten

### EXPERT

- Anspruchsvolles Spezialwissen
- Präzise wissenschaftliche, historische oder technische Kenntnisse
- Gegebenenfalls mehrstufige logische Zusammenhänge
- Keine künstliche Erschwerung durch missverständliche Sprache

Schwierigkeit darf nicht ausschliesslich durch seltene Jahreszahlen oder absichtlich unverständliche Formulierungen erzeugt werden.

Kennzeichne die erste Schwierigkeitseinstufung als redaktionelle Einschätzung.

Die spätere spielerbasierte statistische Kalibrierung erfolgt in einer späteren Entwicklungsphase.

## 11. Fragetypen

Task 14 hat eine erweiterbare Architektur für 14 Fragetypen vorgesehen.

Überprüfe die tatsächlich implementierten Fragetypen und ihre Validierungsverträge.

Berücksichtige insbesondere:

- Single Choice
- Multiple Choice
- True/False
- Freitext
- Numerische Antworten
- Schätzfragen
- Sortieraufgaben
- Zuordnungsaufgaben
- Lückentexte
- Bildfragen
- Audiofragen
- Kartenfragen
- Zeitstrahlfragen
- Hotspot-Fragen

Der initiale Fragenpool soll überwiegend aus vollständig text- beziehungsweise datenbasierten Fragetypen bestehen.

Empfohlene Zielverteilung:

- 65 % Single Choice
- 8 % Multiple Choice
- 5 % True/False
- 5 % Freitext
- 5 % numerische Antworten
- 3 % Schätzfragen
- 3 % Sortieraufgaben
- 3 % Zuordnungsaufgaben
- 2 % Lückentexte
- 1 % Zeitstrahlfragen

Diese Verteilung ist eine redaktionelle Orientierung und muss mit den bestehenden Verträgen kompatibel sein.

Medienbasierte Fragetypen benötigen tatsächliche geeignete Medien und geklärte Nutzungsrechte.

Erzeuge keine kaputten Medienreferenzen und keine leeren Bild-, Audio- oder Kartenfragen, nur um einen Fragetyp abzudecken.

Die vollständige spielmechanische Unterstützung der erweiterten Fragetypen erfolgt in Task 36 und 37.

Kennzeichne klar, welche Fragetypen bereits für spätere Standardmatches geeignet sind und welche noch eine Engine-Erweiterung benötigen.

## 12. Single-Choice-Qualitätsstandard

Single-Choice-Fragen sollen grundsätzlich vier Antwortmöglichkeiten besitzen, soweit die bestehenden Datenverträge dies vorsehen.

Anforderungen:

- Genau eine eindeutig korrekte Antwort.
- Drei plausible falsche Antworten.
- Keine doppelten Antworten.
- Keine nahezu identischen Schreibweisen als unterschiedliche Optionen.
- Keine versteckten Hinweise durch auffällige Antwortlängen.
- Keine systematische Platzierung der richtigen Antwort.
- Keine missverständlichen Alternativantworten.
- Keine unsinnigen Antwortoptionen zur künstlichen Vereinfachung.
- Möglichst einheitlicher grammatikalischer Aufbau.

Beispielsweise sollen bei Fragen nach Hauptstädten alle Antwortmöglichkeiten plausible Städte sein und nicht beliebige Gegenstände.

Vermeide routinemässig Antwortmöglichkeiten wie:

- Alle Antworten sind richtig.
- Keine Antwort ist richtig.
- Sowohl A als auch B.

## 13. Multiple-Choice-Qualitätsstandard

Multiple-Choice-Fragen müssen eine eindeutig definierte Menge korrekter Antworten besitzen.

Anforderungen:

- Mindestens zwei korrekte Antworten.
- Mindestens eine falsche Antwort.
- Keine mehrdeutigen Auswahlmöglichkeiten.
- Eindeutige Fragestellung.
- Vollständige Lösungsdefinition.
- Verständliche Erklärung.

Verwende nur Kombinationen, die vom tatsächlich vorhandenen Fragemodell unterstützt werden.

Implementiere noch kein neues Punktesystem für teilweise richtige Antworten.

## 14. Freitextfragen

Freitextfragen benötigen:

- Eine kanonische korrekte Antwort.
- Sinnvolle akzeptierte Antwortvarianten.
- Berücksichtigung zulässiger Schreibweisen.
- Gegebenenfalls deutsche und international übliche Eigennamen.
- Eindeutige sprachliche Normalisierung.

Beispielsweise:

- Gross- und Kleinschreibung
- Zulässige Sonderzeichenvarianten
- Übliche Transliterationen
- Tatsächlich gleichbedeutende Schreibweisen

Akzeptiere keine fachlich falschen Antworten durch zu grosszügige Ähnlichkeitsregeln.

Implementiere die endgültige Auswertungslogik noch nicht. Diese gehört zur Quiz-Engine.

## 15. Numerische Fragen und Schätzfragen

Numerische Fragen benötigen:

- Eindeutigen Zahlenwert.
- Eindeutige Einheit, sofern erforderlich.
- Zulässigen Wertebereich oder Toleranz entsprechend dem vorhandenen Datenvertrag.
- Nachvollziehbare Antworterklärung.
- Konsistente Darstellung von Dezimalzahlen.
- Sinnvolle Rundungsregeln.

Schätzfragen müssen einen fachlich begründeten Referenzwert besitzen.

Verwende keine willkürlichen Toleranzen.

Zeitabhängige Schätzwerte benötigen einen eindeutigen Datenstand.

Bei mathematischen Rechenaufgaben sollen Lösungen nach Möglichkeit zusätzlich programmatisch überprüft werden.

## 16. Sortier- und Zuordnungsfragen

Sortierfragen müssen eine eindeutige Reihenfolge besitzen.

Geeignete Beispiele:

- Chronologische Ereignisse
- Zahlenwerte
- Grössenordnungen
- Geografische Entfernungen mit eindeutigem Bezug
- Wissenschaftliche Abläufe

Zuordnungsfragen müssen eindeutige Paare besitzen.

Geeignete Beispiele:

- Länder und Hauptstädte
- Erfindungen und Erfinder, soweit historisch eindeutig
- Begriffe und Definitionen
- Werke und Autoren
- Chemische Elemente und Symbole

Vermeide Zuordnungen mit mehreren gleichwertigen Lösungen, sofern das vorhandene Datenmodell diese nicht ausdrücklich unterstützt.

## 17. Frageformulierungen

Sämtliche initialen Fragen sollen in verständlichem Deutsch geschrieben werden.

Verwende eine konsistente redaktionelle Sprache.

Anforderungen:

- Verständliche Grammatik.
- Korrekte Rechtschreibung.
- Keine unnötigen Schachtelsätze.
- Keine mehrdeutigen Pronomen.
- Keine widersprüchlichen Zeitangaben.
- Keine versteckten Lösungshinweise.
- Keine unnötigen Fachbegriffe.
- Keine absichtlich verwirrenden Formulierungen.

Eine Frage muss auch ausserhalb ihres thematischen Kontextes verständlich sein, soweit dies sinnvoll ist.

Vermeide Fragen, die ausschliesslich aufgrund sprachlicher Tricks schwierig sind.

Die vorhandene Internationalisierungsarchitektur muss erweiterbar bleiben.

Erstelle noch keine vollständigen Übersetzungen in weitere Sprachen.

## 18. Antworterklärungen

Jede neu erstellte Frage benötigt eine nachvollziehbare Antworterklärung.

Die Erklärung soll:

- Die richtige Antwort begründen.
- Relevantes Hintergrundwissen vermitteln.
- Fachlich korrekt sein.
- Kurz und verständlich bleiben.
- Bei Bedarf verbreitete Missverständnisse erklären.
- Keine widersprüchlichen Zusatzinformationen enthalten.

Richtwert: ein bis drei informative Sätze.

Verwende keine Erklärungen, die lediglich die Antwort wiederholen.

Bei Logik- und Mathematikfragen soll der Lösungsweg nachvollziehbar sein.

Die Antworterklärung darf später während eines aktiven Matches nicht vor der Antwortfreigabe an den Spieler übertragen werden.

## 19. Quellen und Faktenprüfung

Jede faktische Frage benötigt nachvollziehbare Quelleninformationen entsprechend dem vorhandenen Fragenmodell.

Bevorzuge:

- Offizielle Institutionen
- Wissenschaftliche Einrichtungen
- Universitäten
- Museen
- Anerkannte Fachorganisationen
- Offizielle Regelwerke
- Offizielle Dokumentationen
- Vertrauenswürdige Nachschlagewerke
- Primärquellen

Für eine geprüfte Frage muss die konkrete Quelle die tatsächliche Aussage unterstützen.

Eine allgemein passende Internetadresse reicht nicht als Beleg.

Erfinde keine Quellenlinks.

Erfinde keine Veröffentlichungsdaten.

Erfinde keine angeblichen Quellenprüfungen.

Unterscheide eindeutig zwischen:

- Quelle vorgeschlagen
- Quelle technisch erreichbar
- Quelleninhalt tatsächlich gelesen
- Antwort durch Quelleninhalt bestätigt
- Redaktionelle Prüfung noch ausstehend

Falls der externe Internetzugriff in Codex Cloud eingeschränkt ist, darfst du weiterhin Fragen als Entwürfe erstellen.

Kennzeichne diese jedoch korrekt als noch nicht vollständig inhaltlich geprüft.

Mathematische und formallogische Fragen können zusätzlich durch reproduzierbare Berechnungen beziehungsweise formale Lösungsnachweise geprüft werden.

## 20. Zeitabhängige Fragen

Zeitabhängige Informationen müssen gesondert behandelt werden.

Beispiele:

- Aktuelle politische Amtsträger
- Bevölkerungszahlen
- Sportrekorde
- Wirtschaftsindikatoren
- Aktuelle Unternehmensleitungen
- Technologische Versionsstände
- Laufende wissenschaftliche Entwicklungen

Verwende eindeutige zeitliche Bezugspunkte.

Speichere, soweit durch das vorhandene Modell unterstützt:

- Referenzdatum
- Quellenstand
- Prüfdatum
- Gültigkeitszeitraum
- Wiedervorlagetermin

Vermeide unpräzise Formulierungen wie:

- Wer ist momentan ...?
- Welches Unternehmen ist aktuell das grösste ...?

Formuliere zeitabhängige Fragen mit einem konkreten Datenstand.

Abgelaufene oder nicht erneut geprüfte Fragen dürfen später nicht automatisch in kompetitiven Matches verwendet werden.

Verwende das vorhandene Freigabe- und Gültigkeitssystem aus Task 14.

## 21. Inhaltliche Integrität

Vermeide:

- Falsche Tatsachenbehauptungen
- Veraltete Informationen ohne Referenzdatum
- Mehrdeutige Antwortoptionen
- Wissenschaftlich widerlegte Behauptungen
- Irreführende medizinische Aussagen
- Unbelegte historische Zuschreibungen
- Politisch verzerrte Fragestellungen
- Diskriminierende oder beleidigende Formulierungen
- Unnötig explizite Inhalte
- Gefährliche praktische Handlungsanleitungen

Bei umstrittenen historischen, politischen oder wissenschaftlichen Fragen muss die Formulierung den tatsächlichen Wissensstand respektieren.

Erstelle vorzugsweise eindeutig überprüfbare Fragen.

## 22. Urheberrecht

Formuliere sämtliche Fragen und Antworterklärungen eigenständig.

Kopiere keine vollständigen kommerziellen Fragenkataloge.

Übernimm keine geschützten Songtexte, umfangreichen Buchpassagen oder Filmtranskripte.

Verwende keine nicht lizenzierten Bild- oder Audiodateien.

Dokumentiere gegebenenfalls die Lizenz beziehungsweise Herkunft verwendeter Medien.

Die alleinige Existenz einer Mediendatei im Internet bedeutet nicht, dass sie frei genutzt werden darf.

## 23. Content-Paket-Architektur

Erstelle eine nachvollziehbare, versionierte und erweiterbare Ablagestruktur für den initialen Fragenpool.

Bevorzugt eine Aufteilung nach Wissenswelten.

Beispielhafte Struktur:

content/
  questions/
    de/
      geography/
      history/
      science/
      mathematics/
      ...
    manifest.json

Passe die konkrete Ablagestruktur an die bestehende Repository-Architektur an.

Verwende stabile, nachvollziehbare Dateinamen.

Vermeide eine einzige unübersichtliche Datei mit sämtlichen 2'400 Fragen.

Jedes Content-Paket soll möglichst unabhängig validiert und importiert werden können.

Verwende ein einheitliches, maschinenlesbares Format, das mit dem vorhandenen JSON-Import aus Task 14 kompatibel ist.

Erstelle kein zweites widersprüchliches Datenmodell.

## 24. Content-Manifeste

Erstelle für den Fragenbestand ein maschinenlesbares Manifest.

Es soll mindestens enthalten:

- Content-Paket-Version
- Schema-Version
- Sprache
- Paketkennung
- Enthaltene Kategorien
- Enthaltene Fragenanzahl
- Verteilung nach Schwierigkeiten
- Verteilung nach Fragetypen
- Herkunft
- Tatsächlicher Prüfstatus
- Dateireferenzen
- Optional Prüfsummen für reproduzierbare Validierung

Das Manifest soll aus dem tatsächlichen Bestand erzeugt oder gegen diesen überprüft werden.

Keine manuell erfundenen Mengenangaben.

## 25. Stabile Fragenkennungen

Jede neue Frage benötigt eine stabile und eindeutige Content-Kennung.

Diese Kennung soll:

- Unabhängig von einer konkreten Datenbankinstanz sein.
- Wiederholte Importe ermöglichen.
- Änderungen nachvollziehbar machen.
- Fragenversionierung unterstützen.
- Duplikate verhindern.
- Bei späteren Content-Erweiterungen stabil bleiben.

Verwende vorhandene externe IDs oder Importkennungen, falls diese bereits implementiert sind.

Erfinde keine parallele Identitätsarchitektur.

Bei inhaltlichen Korrekturen sollen bestehende Fragenidentitäten erhalten bleiben, soweit die bestehende Versionierungsarchitektur dies vorsieht.

## 26. Content-Validierung

Erstelle beziehungsweise erweitere einen automatisierten Content-Validator.

Dieser muss insbesondere überprüfen:

- Gültiges Dateiformat
- Unterstützte Schema-Version
- Pflichtfelder
- Eindeutige Fragenkennungen
- Existierende Hauptkategorien
- Existierende Unterkategorien
- Korrekte Eltern-Kind-Zuordnungen
- Unterstützte Fragetypen
- Gültige Schwierigkeitsstufen
- Nicht leere Fragen
- Gültige Antwortdefinitionen
- Erforderliche Antwortanzahl
- Doppelte Antwortoptionen
- Antworterklärungen
- Gültige Zeitangaben
- Quellenmetadaten
- Gültigkeitsinformationen
- Zulässige Feldlängen
- Konsistente Sprache
- Verteilung der Content-Pakete

Verwende bestehende Zod-, DTO- oder Shared-Validierungen, sofern vorhanden.

Vermeide redundante Validierungslogik.

Der Validator muss unabhängig von einer produktiven Datenbank ausführbar sein, soweit dies technisch möglich ist.

## 27. Validierungsberichte

Der Content-Validator soll einen verständlichen Bericht erzeugen.

Unterscheide zwischen:

### Errors

Fehler, die einen Import beziehungsweise eine Freigabe verhindern.

### Warnings

Auffälligkeiten, die redaktionell geprüft werden sollten.

### Information

Statistische Informationen und Hinweise.

Berichte sollen enthalten:

- Betroffenes Content-Paket
- Datei
- Fragenkennung
- Fehlercode
- Beschreibung
- Gegebenenfalls Korrekturhinweis

Erzeuge zusätzlich einen maschinenlesbaren Bericht.

Keine ungeprüfte Einstufung als faktisch korrekt allein aufgrund erfolgreicher Strukturvalidierung.

## 28. Duplikaterkennung

Implementiere beziehungsweise verwende vorhandene Duplikaterkennung.

Erkenne mindestens:

- Identische Fragenkennungen
- Identische normalisierte Fragetexte
- Identische Fragen mit veränderten Antwortreihenfolgen
- Sehr ähnliche Fragenformulierungen
- Offensichtliche Kopien zwischen Kategorien
- Künstlich mehrfach formulierte Fragen mit demselben Wissensinhalt

Berücksichtige bestehende Datenbankfragen.

Verwende deterministische Textnormalisierung.

Ähnlichkeitswerte sollen als Prüfhinweise dienen.

Lösche mögliche Duplikate nicht automatisch, wenn die Entscheidung fachliche Prüfung erfordert.

Ziel ist ein vielfältiger Fragenbestand und nicht eine Sammlung oberflächlich umformulierter Wiederholungen.

## 29. Qualitätsbewertung

Verwende die bestehende Qualitätsbewertung aus Task 14.

Erweitere diese nur, wenn dies für den initialen Content-Workflow tatsächlich erforderlich ist.

Bewertbare Merkmale:

- Vollständigkeit
- Verständlichkeit
- Antwortstruktur
- Quellenmetadaten
- Erklärungsqualität
- Zeitliche Gültigkeit
- Schwierigkeitszuordnung
- Duplikatverdacht
- Kategoriezuordnung

Unterscheide strukturelle Qualität von sachlicher Richtigkeit.

Eine automatisch ermittelte Qualitätsbewertung darf keine fachliche Quellenprüfung ersetzen.

Veröffentliche keine Fragen allein aufgrund einer hohen automatischen Qualitätsbewertung.

## 30. Content Coverage Matrix

Integriere den initialen Fragenbestand in die vorhandene Content Coverage Matrix der Fragenverwaltung.

Die Matrix soll tatsächlich gespeicherte beziehungsweise validierte Mengen darstellen.

Berücksichtige:

- Hauptkategorie
- Unterkategorie
- Schwierigkeit
- Fragetyp
- Redaktioneller Status
- Veröffentlichung
- Zeitliche Gültigkeit
- Quellenprüfstatus

Zeige Abdeckungslücken verständlich an.

Beispielsweise:

- Zu wenige EXPERT-Fragen
- Fehlende Fragen einer Unterkategorie
- Übermässiger Anteil von True/False-Fragen
- Noch ungeprüfte Quellen
- Abgelaufene Fragen
- Hoher Duplikatverdacht

Verwende keine künstlichen Demo-Statistiken.

## 31. Content-Import

Verwende den bestehenden Fragenimport aus Task 14.

Erweitere diesen nur dort, wo dies für reproduzierbare Content-Paket-Importe erforderlich ist.

Der Import muss:

- Vorab validierbar sein.
- Einen Dry Run unterstützen.
- Ungültige Pakete nachvollziehbar ablehnen.
- Wiederholbar sein.
- Doppelte Importe verhindern.
- Bestehende Fragenidentitäten respektieren.
- Bestehende Fragenversionen respektieren.
- Fehler verständlich dokumentieren.
- Unabhängige Content-Pakete unterstützen.
- Bei grösseren Mengen kontrolliert arbeiten.

Führe keine unkontrollierten direkten Datenbankeinfügungen durch, die vorhandene redaktionelle Regeln umgehen.

## 32. Import-Idempotenz

Ein unverändertes Content-Paket muss mehrfach importiert werden können, ohne dass zusätzliche identische Fragen entstehen.

Überprüfe mindestens:

1. Erster Import erstellt die erwarteten Fragen.
2. Zweiter identischer Import erzeugt keine Duplikate.
3. Geänderte Fragen werden entsprechend der bestehenden Versionierungsregeln behandelt.
4. Ungültige Änderungen überschreiben keine funktionierenden Fragen.
5. Bereits veröffentlichte Revisionen werden nicht unkontrolliert verändert.

Dokumentiere die tatsächliche Konfliktstrategie.

Bei Versionskonflikten dürfen manuell redaktionell bearbeitete Fragen nicht stillschweigend überschrieben werden.

## 33. Redaktioneller Workflow

Verwende das bestehende Statusmodell aus Task 14.

Beispielsweise:

- DRAFT
- IN_REVIEW
- CHANGES_REQUESTED
- APPROVED
- PUBLISHED
- REJECTED
- ARCHIVED

Prüfe die tatsächlichen vorhandenen Statuswerte.

Neue Fragen sollen grundsätzlich als redaktionelle Entwürfe importiert werden.

Fragen mit fehlenden oder nicht überprüften Quellen müssen als entsprechend prüfbedürftig gekennzeichnet bleiben.

Automatische Strukturanalyse und KI-generierte Inhalte dürfen nicht fälschlicherweise als menschlich geprüft gekennzeichnet werden.

Eine Veröffentlichung darf nur entsprechend den vorhandenen Freigaberegeln erfolgen.

Umgehe nicht die Trennung zwischen Erstellung, Review, Freigabe und Veröffentlichung.

## 34. Herkunft der Fragen

Kennzeichne die tatsächliche Herkunft der Content-Pakete.

Unterscheide, soweit unterstützt:

- Manuell erstellt
- Importiert
- KI-generiert
- Redaktionell bearbeitet

Dokumentiere, dass der initiale Fragenbestand teilweise beziehungsweise vollständig mithilfe von Codex erstellt wurde.

Verwechsle diese Content-Erstellung nicht mit der späteren produktiven KI-Fragengenerierungsfunktion.

Task 51 bleibt weiterhin ausstehend.

## 35. Spielbereitschaft des Fragenpools

Bereite die spätere Verwendung durch die Game Engine vor.

Eine Frage soll nur dann als grundsätzlich für ein reguläres Match verfügbar gelten, wenn die vorhandenen Anforderungen erfüllt sind:

- Aktive Kategorie
- Aktive Unterkategorie
- Gültige Fragenrevision
- Erforderliche redaktionelle Freigabe
- Veröffentlichung
- Zeitliche Gültigkeit
- Unterstützter Fragetyp
- Vollständige Antwortdefinition
- Keine Sperre oder Archivierung

Verwende den vorhandenen internen Questions Service beziehungsweise die bereits implementierte Eligibility-Logik.

Implementiere noch keine vollständige Match-Engine.

Implementiere noch keine produktive Zufallsauswahl für Multiplayer-Matches.

Implementiere noch keine Punkteberechnung.

Diese Funktionen folgen in Task 16 und 17.

## 36. Vorbereitung für kompetitive Matches

Dokumentiere die späteren Anforderungen an die Fragenauswahl:

- Faire Schwierigkeitsverteilung
- Vermeidung kürzlich gespielter Fragen
- Ausgewogene Kategorien
- Keine mehrfachen Fragen innerhalb eines Matches
- Reproduzierbare Match-Fragensequenzen
- Einheitliche Frageversionen für alle Teilnehmer
- Serverseitige Verwaltung der korrekten Antworten
- Ausschluss gesperrter und ungültiger Fragen

Bereite vorhandene Datenstrukturen nur dann gezielt vor, wenn eine tatsächliche notwendige Erweiterung identifiziert wird.

Entwickle keine vorgezogenen Multiplayer-Mechanismen.

## 37. Schutz korrekter Antworten

Der Fragenpool darf keine korrekten Antworten an unberechtigte Clients übertragen.

Überprüfe insbesondere:

- Öffentliche REST-Endpunkte
- Öffentliche Shared-Verträge
- Frontend-Bundles
- WebSocket-Nachrichten
- Exportfunktionen
- Entwicklungsfixtures
- Debug-Ausgaben
- Öffentliche statische Dateien

Vollständige Content-Pakete mit Lösungen dürfen nicht versehentlich in öffentliche Frontend-Artefakte aufgenommen werden.

Administrativer Zugriff auf vollständige Fragen muss weiterhin durch die bestehenden Berechtigungen geschützt sein.

Verwende keine Client-seitige Verschlüsselung als Ersatz für serverseitige Zugriffskontrolle.

## 38. Entwicklungs- und Produktionsdaten trennen

Unterscheide klar zwischen:

- Automatisierten Testfixtures
- Lokalen Entwicklungsdaten
- Redaktionellen Content-Paketen
- Produktiven Fragen

Der initiale Fragenpool soll nicht dazu führen, dass jeder einzelne Unit-Test unnötig Tausende Fragen importiert.

Verwende für automatisierte Tests kleine, kontrollierte Fixtures.

Erstelle einen separaten, bewusst ausführbaren Importprozess für den umfangreichen Fragenbestand.

Der Produktionsstart darf nicht automatisch unkontrollierte Fragenimporte auslösen.

## 39. Performance

Der Content-Workflow muss auch mit deutlich grösseren zukünftigen Beständen funktionieren.

Berücksichtige:

- Kontrollierte Batch-Grössen
- Begrenzten Speicherbedarf
- Vermeidung unnötiger Einzelabfragen
- Geeignete Datenbanktransaktionen
- Bestehende Datenbankindizes
- Effiziente Duplikatprüfung
- Reproduzierbare Fehlerberichte

Miss den tatsächlichen Aufwand für:

- Laden der Content-Pakete
- Strukturvalidierung
- Duplikatprüfung
- Import
- Erneuten unveränderten Import
- Abdeckungsberechnung

Dokumentiere die verwendete Ausführungsumgebung.

Erfinde keine Performancewerte.

Die vollständige Skalierungsoptimierung erfolgt später in Task 58.

## 40. Administrationsoberfläche

Verwende das bestehende Administrationspanel und die vorhandene Fragenverwaltung.

Ergänze bei Bedarf kleine, gezielte Verbesserungen zur Darstellung des initialen Content-Bestands.

Mögliche sinnvolle Ergänzungen:

- Content-Paket-Kennung
- Content-Version
- Importstatus
- Quellenprüfstatus
- Fragenanzahl pro Paket
- Filter für ungeprüfte Fragen
- Hinweise auf zeitabhängige Fragen
- Coverage-Übersicht

Entwickle kein vollständig neues Administrationspanel.

Behalte das bestehende MINDCLASH-Designsystem bei.

Verwende vorhandene Tabellen, Badges, Filter, Dialoge und Formularkomponenten.

## 41. Wissensuniversum

Prüfe, ob der neue Fragenbestand sinnvoll mit dem vorhandenen Wissensuniversum verbunden werden kann.

Zeige ausschliesslich tatsächlich verfügbare und für den jeweiligen Benutzer zulässige Informationen.

Mögliche Informationen:

- Anzahl freigegebener Fragen einer Wissenswelt
- Verfügbare Schwierigkeiten
- Verfügbare Fragetypen

Zeige keine internen redaktionellen Entwürfe als spielbereiten Fragenbestand an.

Zeige keine vermeintlichen persönlichen Wissenswerte ohne echte Matchdaten.

Die Wissens-DNA aus Task 32 bleibt weiterhin ausstehend.

## 42. CLI-Befehle

Erstelle oder erweitere geeignete Repository-Befehle für den Content-Workflow.

Beispielhafte Befehle:

pnpm content:validate

pnpm content:report

pnpm content:duplicates

pnpm content:import:dry-run

pnpm content:import

pnpm content:test

Passe die Befehle an die bestehende package.json-Struktur an.

Jeder Befehl muss eine tatsächliche Funktion besitzen.

Dokumentiere die erforderlichen Umgebungsvariablen.

Importbefehle sollen einen eindeutigen Zielkontext besitzen und keine unbeabsichtigten Produktionsimporte ermöglichen.

## 43. Reihenfolge der Content-Erstellung

Bearbeite die Erstellung in nachvollziehbaren internen Arbeitspaketen.

### Abschnitt A – Analyse

- Bestehende Fragenverträge prüfen.
- Kategorienstruktur prüfen.
- Importworkflow prüfen.
- Content-Dateiformat festlegen.

### Abschnitt B – Infrastruktur

- Paketstruktur erstellen.
- Manifest vorbereiten.
- Validator erstellen beziehungsweise erweitern.
- Duplikaterkennung integrieren.
- Berichtsfunktionen vorbereiten.

### Abschnitt C – Referenzpaket

Erstelle zunächst ein vollständiges Referenzpaket für eine Wissenswelt.

Validiere dieses vollständig.

Überprüfe, dass sämtliche verwendeten Fragetypen mit dem vorhandenen Datenmodell kompatibel sind.

Korrigiere strukturelle Probleme, bevor Tausende weitere Fragen erstellt werden.

### Abschnitt D – Content-Produktion

Erstelle die Fragenpakete der übrigen Wissenswelten.

Verwende regelmässige Zwischencommits.

### Abschnitt E – Qualitätssicherung

- Strukturvalidierung
- Abdeckung
- Duplikaterkennung
- Antwortprüfung
- Quellenstatus
- Zeitliche Gültigkeit

### Abschnitt F – Integration

- Dry Run
- Testimport
- Idempotenzprüfung
- Administrationsprüfung
- Regressionsprüfungen

### Abschnitt G – Abschluss

- Dokumentation
- GitHub-Sicherung
- CI-Prüfung
- Abschlussbericht

Alle Abschnitte gehören zu Task 15 und können eigenständig innerhalb dieses Entwicklungsauftrags bearbeitet werden.

## 44. Automatisierte Tests

Ergänze gezielte Tests für die neue Content-Infrastruktur.

Mindestens folgende Bereiche:

- Gültiges Content-Paket
- Ungültiges Dateiformat
- Fehlende Pflichtfelder
- Unbekannte Kategorie
- Falsche Unterkategorie
- Ungültige Schwierigkeit
- Unbekannter Fragetyp
- Doppelte Fragenkennung
- Doppelte Antwortoptionen
- Fehlende korrekte Antwort
- Mehrere korrekte Single-Choice-Antworten
- Ungültige numerische Antworten
- Fehlerhafte Zuordnungsfragen
- Fehlerhafte Sortierfragen
- Ungültige Gültigkeitsdaten
- Doppelte Importe
- Versionskonflikte
- Schutz veröffentlichter Revisionen
- Schutz korrekter Antworten
- Coverage-Berechnung
- Manifest-Konsistenz
- Dry-Run-Verhalten

Verwende vorhandene Testbibliotheken.

Füge keine unnötigen zusätzlichen Frameworks hinzu.

## 45. Datenbanktests

Verwende eine isolierte Testdatenbank.

Teste:

- Import eines kleinen gültigen Pakets
- Ablehnung eines fehlerhaften Pakets
- Wiederholung eines unveränderten Imports
- Aktualisierung einer bestehenden Frage
- Schutz veröffentlichter Revisionen
- Erhalt vorhandener manueller Fragen
- Kategoriezuordnung
- Audit-Protokoll
- Berechtigungen
- Transaktionsverhalten

Falls die vollständige Datenbankprüfung in Codex Cloud nicht möglich ist, bereite sämtliche Tests vor und integriere sie in den vorhandenen CI-Workflow.

Dokumentiere externe Blockaden.

## 46. Browser- und Administrationstests

Überprüfe die vorhandene Fragenverwaltung anhand des neuen Content-Workflows.

Mindestens:

- Administrativer Zugriff
- Fragenübersicht
- Kategorie-Filter
- Schwierigkeitsfilter
- Fragetyp-Filter
- Statusfilter
- Frageneditor
- Importvorschau
- Fehleranzeige
- Content Coverage Matrix
- Review-Workflow

Überprüfe, dass gewöhnliche Benutzer keine administrativen Frageninhalte oder vollständigen Lösungsdaten abrufen können.

## 47. Regressionstests

Führe die tatsächlich vorhandenen Projektprüfungen aus.

Berücksichtige:

- Shared-Build
- Backend-Build
- Frontend-Build
- Typecheck
- ESLint
- Unit-Tests
- API-Tests
- Datenbankintegration
- Redis-Integration
- WebSocket-Integration
- Authentifizierung
- Spielerprofile
- Administration
- Fragenverwaltung
- Browserprüfungen
- Dependency-Audit
- Neue Content-Validierung

Beachte den korrigierten Ablauf aus Task 14.2-B:

Vor den Basistests müssen die erforderlichen Build-Artefakte aktuell sein.

Verwende die vorhandenen Build- und Testbefehle.

Keine Tests löschen oder abschwächen, um einen erfolgreichen Abschluss vorzutäuschen.

## 48. Continuous Integration

Integriere die Content-Validierung sinnvoll in den vorhandenen GitHub-Actions-Workflow.

Die CI soll mindestens erkennen:

- Ungültige Content-Dateien
- Doppelte Fragenkennungen
- Fehlerhafte Antwortstrukturen
- Ungültige Kategoriezuordnungen
- Inkonsistente Manifeste
- Fehlerhafte Importverträge

Die CI soll nicht behaupten, sämtliche Fragen sachlich geprüft zu haben, wenn lediglich eine Strukturvalidierung stattgefunden hat.

Vermeide unnötige externe Netzwerkabhängigkeiten innerhalb der regulären CI.

Externe Quellenprüfungen können separat durchgeführt und dokumentiert werden.

## 49. Dokumentation

Erstelle beziehungsweise aktualisiere folgende Dokumentation entsprechend der vorhandenen Projektstruktur:

docs/INITIAL_QUESTION_POOL.md

docs/QUESTION_CONTENT_FORMAT.md

docs/CONTENT_QUALITY_STANDARD.md

docs/CONTENT_IMPORT_WORKFLOW.md

docs/CONTENT_SOURCE_POLICY.md

docs/CONTENT_COVERAGE_REPORT.md

docs/QUESTION_DIFFICULTY_GUIDE.md

docs/ACCEPTANCE_TASK_15.md

Dokumentiere insbesondere:

- Umfang des Fragenbestands
- Ablagestruktur
- Fragenschema
- Kategorienverteilung
- Schwierigkeitsverteilung
- Fragetypverteilung
- Erstellung neuer Content-Pakete
- Quellenanforderungen
- Redaktionellen Workflow
- Importprozess
- Validierungsbefehle
- Bekannte Einschränkungen
- Spätere Erweiterungsmöglichkeiten

Aktualisiere zusätzlich:

- README.md
- ROADMAP.md
- PROGRESS.md
- ARCHITECTURE.md
- TEST_REPORT.md
- KNOWN_ISSUES.md
- CHANGELOG.md

Verändere nur tatsächlich relevante Inhalte.

## 50. GitHub-Sicherung

Dieser Abschnitt ist verbindlich.

Sichere während der Bearbeitung regelmässig sinnvolle Zwischenstände.

Empfohlene Commit-Struktur:

feat: add initial question content infrastructure

feat: add validated geography reference package

feat: expand initial question content packages

feat: integrate question content import and coverage

test: add question content validation regression tests

docs: complete task 15 acceptance documentation

Passe die Commits an den tatsächlichen Arbeitsverlauf an.

Vor jedem Commit:

- Git-Status prüfen.
- Betroffene Dateien überprüfen.
- Zugangsdaten ausschliessen.
- Private Umgebungsdateien ausschliessen.
- Fremde lokale Änderungen nicht übernehmen.
- Generierte Artefakte nur einchecken, wenn dies tatsächlich vorgesehen ist.

Ein lokaler oder cloudinterner Commit allein reicht nicht aus.

Pushe die Änderungen auf GitHub.

Falls ein direkter Push in Codex Cloud nicht möglich ist, verwende die vorgesehene Pull-Request-Funktion.

Erstelle einen Pull Request für main.

Überprüfe, ob die tatsächlichen Commits und Dateien auf GitHub vorhanden sind.

Überprüfe den CI-Status.

Kein Force Push.

Keine unkontrollierte Branch-Löschung.

Kein Umgehen erforderlicher Freigaben.

Behaupte nicht, dass Änderungen gepusht oder gemergt wurden, wenn dies nicht tatsächlich erfolgt ist.

## 51. Abnahmekriterien

Task 15 gilt erst als vollständig umgesetzt, wenn:

- Vorhandener Repository-Stand überprüft wurde.
- Bestehende Fragenarchitektur verwendet wird.
- Alle 24 Wissenswelten berücksichtigt werden.
- Sämtliche vorhandenen Unterkategorien abgedeckt werden.
- Vier Schwierigkeitsstufen vertreten sind.
- Der angestrebte Bestand von mindestens 2'400 eigenständigen neuen Fragen tatsächlich vorhanden ist.
- Content-Pakete einheitlich strukturiert sind.
- Jede Frage eine stabile Kennung besitzt.
- Antwortdefinitionen vollständig sind.
- Antworterklärungen vorhanden sind.
- Quelleninformationen beziehungsweise nachvollziehbare Lösungsnachweise vorhanden sind.
- Ungeprüfte Fakten korrekt gekennzeichnet sind.
- Keine bekannten blockierenden Strukturfehler vorhanden sind.
- Keine identischen Fragenkennungen vorhanden sind.
- Keine bekannten exakten Inhaltsduplikate vorhanden sind.
- Der Content-Validator funktioniert.
- Die Importvorschau funktioniert.
- Der Import reproduzierbar funktioniert.
- Wiederholte Importe keine Duplikate erzeugen.
- Bestehende Fragenrevisionen geschützt bleiben.
- Die Abdeckungsmatrix tatsächliche Daten verwendet.
- Redaktionelle Freigaberegeln eingehalten werden.
- Korrekte Antworten nicht öffentlich verfügbar sind.
- Bestehende Funktionen weiterhin funktionieren.
- Relevante Tests erfolgreich sind.
- Blockierte Prüfungen korrekt dokumentiert sind.
- Der vollständige tatsächlich erstellte Bestand auf GitHub gesichert wurde.

Die vollständige redaktionelle Veröffentlichung aller 2'400 Fragen ist nicht automatisch Voraussetzung für die technische Umsetzung des initialen Content-Bestands.

Der tatsächlich geprüfte und veröffentlichte Anteil muss separat dokumentiert werden.

Wenn einzelne Abnahmekriterien nicht erfüllt sind, markiere Task 15 als teilweise umgesetzt und dokumentiere exakt, welche Arbeiten noch fehlen.

## 52. Nicht Bestandteil dieser Aufgabe

Implementiere noch nicht:

- Vollständige Game Engine
- Matchzustandsmaschine
- Punkteberechnung
- Antwortauswertung in aktiven Matches
- Matchmaking
- Ranked-System
- Lobbys
- Multiplayer-Duelle
- Power-ups
- Spieler-XP
- Wissens-DNA
- Knowledge Conquest
- Dynamische KI-Fragengenerierung
- Vollständige internationale Übersetzungen
- Produktionsseitige externe KI-Anbindung

Diese Aufgaben folgen entsprechend der Roadmap.

## 53. Abschlussbericht

Erstelle nach Beendigung einen vollständigen technischen Abschlussbericht.

### Repository

- Ausgangscommit
- Entwicklungsbranch
- Neue Commits
- Geänderte Dateien
- Hinzugefügte Dateien
- Pull-Request-Link
- Tatsächlicher Push-Status
- Merge-Status
- CI-Status

### Content-Statistik

- Vorherige Fragenanzahl
- Anzahl neu erstellter Fragen
- Anzahl eindeutiger Fragen
- Anzahl Fragen pro Wissenswelt
- Anzahl Fragen pro Unterkategorie
- EASY-Anzahl
- MEDIUM-Anzahl
- HARD-Anzahl
- EXPERT-Anzahl
- Verteilung nach Fragetypen

### Redaktioneller Status

- Anzahl DRAFT
- Anzahl IN_REVIEW
- Anzahl APPROVED
- Anzahl PUBLISHED
- Anzahl tatsächlich quellengeprüfter Fragen
- Anzahl noch ungeprüfter Fragen
- Anzahl zeitabhängiger Fragen
- Anzahl blockierter Fragen

### Qualität

- Strukturfehler
- Warnungen
- Exakte Duplikate
- Mögliche ähnliche Fragen
- Abdeckungslücken
- Fehlende Quellenprüfungen

### Technische Prüfungen

- Build
- Typecheck
- Lint
- Unit-Tests
- Integrationstests
- Browserprüfungen
- Content-Validierung
- Dry Run
- Testimport
- Wiederholungsimport
- CI

### Verbleibende Arbeiten

- Extern blockierte Prüfungen
- Redaktionelle Restarbeiten
- Bekannte technische Einschränkungen
- Spätere Erweiterungen

### Projektfortschritt

Aktualisiere den Fortschritt anhand der tatsächlich erfüllten Abnahmekriterien.

Bei vollständiger Umsetzung:

15 von 60 Haupttasks.

Phase 3 abgeschlossen.

25 % der Haupttasks umgesetzt.

Die Prozentangabe bezieht sich auf die Anzahl der Haupttasks, nicht auf den tatsächlichen Gesamtaufwand.

## 54. Abschlussanweisung

Beginne jetzt mit der vollständigen Analyse des bestehenden Repositorys und den tatsächlichen Implementierungsarbeiten.

Arbeite eigenständig, sorgfältig und strukturiert.

Erstelle den initialen Fragenpool tatsächlich und nicht lediglich eine Beschreibung, wie dieser später erstellt werden könnte.

Sichere regelmässig Zwischenstände auf GitHub.

Priorisiere nachvollziehbare Qualität gegenüber künstlich aufgeblähten Fragenmengen.

Beginne nach Abschluss nicht automatisch mit Task 16.

Der nächste Entwicklungsauftrag lautet:

TASK 16/60 – Serverseitige Game Engine und autoritative Quiz-Match-Zustandsmaschine.