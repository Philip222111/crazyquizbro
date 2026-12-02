# Datenmodell

15 Fachtabellen und die von Prisma verwaltete Migrationstabelle. IDs sind UUIDs. Spielzustände mit kurzen Lebensdauern werden später separat gehalten; Redis ist noch nicht integriert.

```mermaid
erDiagram
    User ||--o| PlayerProfile : has
    User ||--o| UserSettings : has
    User o|--o{ QuestionReview : reviews
    Category o|--o{ Category : parent_of
    Category ||--o{ Question : classifies
    Category ||--o{ MatchRound : classifies
    Question ||--o{ QuestionOption : contains
    Question ||--o{ QuestionSource : cites
    Question ||--o{ QuestionReview : receives
    Question ||--o{ QuestionRevision : preserves
    Question ||--o{ MatchQuestion : captured_as
    PlayerProfile ||--o{ MatchParticipant : participates_as
    Match ||--o{ MatchParticipant : includes
    Match ||--o{ MatchRound : contains
    MatchRound ||--o{ MatchQuestion : contains
    MatchParticipant ||--o{ PlayerAnswer : submits
    MatchQuestion ||--o{ PlayerAnswer : receives
    MatchParticipant ||--o| MatchResult : receives
```

| Tabelle          | Verantwortung und Integrität                                                                                                                                                                              |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| User             | Normalisierte, einzeln eindeutige E-Mail-Adresse und Benutzername. Optionale Passwort-Hash-Spalte bis Task 11; Rolle, Status, E-Mail-Verifikation, Zeitpunkte.                                            |
| PlayerProfile    | Primärschlüssel ist die User-ID. Anzeigename, Avatar-Referenz, Bio, freiwillige Region, Level, Erfahrung und Rangpunkte.                                                                                  |
| UserSettings     | Genau höchstens ein Datensatz pro User. Sprache, IANA-Zeitzone, Ton, Musik, Animationen, Profilsichtbarkeit und Benachrichtigungen. Voreinstellung: privates Profil, Benachrichtigungen aus.              |
| Category         | Eindeutiger Slug. Metadaten, Sortierung, Aktivierung und Selbstbezug mit Fremdschlüssel. Zyklusprüfung serialisiert Elternkantenzugriffe pro Schema; Änderungen der Kante unter READ COMMITTED vornehmen. |
| Question         | Kategorie, Text, Sprache, Typ, Schwierigkeit, Erklärung, Status, aktuelle Version, Review-Zeit und Entwicklungsschlüssel. Kombinierter Index für Kategorie/Locale/Status/Schwierigkeit.                   |
| QuestionOption   | Text, Position und interner Korrektheitsmarker. Pro Frage eindeutige Position und normalisierter Text, maximal ein korrekter Eintrag.                                                                     |
| QuestionSource   | Quellenname, nachverfolgbare Referenz und optionales Prüfdatum. Nicht automatisch verifiziert.                                                                                                            |
| QuestionReview   | Kommentierte Entscheidung für eine konkrete Version, optionaler Reviewer und Zeitpunkt. Revisionen löschen keine bisherigen Freigaben.                                                                    |
| QuestionRevision | Unveränderlicher Snapshot einer verlassenen Version mit Inhalten, Optionen, Quellen und Review-Metadaten; zusammengesetzter Schlüssel aus Fragen-ID und Version.                                          |
| Match            | Moduskennung und Regelversion als erweiterbare Bezeichner, Status, Ranked-Kennzeichen, Start/Ende.                                                                                                        |
| MatchParticipant | Profilreferenz, optionaler Teamschlüssel, Punkte, Antwortstatistik, Platzierung und Ergebnisstatus. Pro Match und Spieler einmalig.                                                                       |
| MatchRound       | Kategorie, Status, Zeitpunkte und eindeutige Rundennummer im Match.                                                                                                                                       |
| MatchQuestion    | Zugehörige Runde, Fragen-ID und -version, Reihenfolge, Schwierigkeitsgrad, Zeitlimit und unveränderlicher JSON-Snapshot aus der Frage.                                                                    |
| PlayerAnswer     | Teilnehmer und Matchfrage gehören per zusammengesetztem Fremdschlüssel zum gleichen Match. Eindeutige Versuchsnummer pro Teilnehmer und Frage; Antwort, Serverzeitpunkt, Dauer, Korrektheit und Punkte.   |
| MatchResult      | Eindeutiges Endergebnis pro Teilnehmer und Match, Platzierung, Erfahrung und Rangpunktdifferenz. Kein Ergebnis eines fremden Matches möglich.                                                             |

## Redaktion und Auditing

Ein Draft benötigt aktive Kategorie, Text, Sprache, Erklärung und gültige Optionen. Multiple Choice verwendet zwei bis sechs unterschiedliche Optionen und genau eine korrekte. Wahr/Falsch verwendet zwei unterschiedliche Optionen und genau eine korrekte (derzeit Wahr/Falsch oder True/False). Der Serviceschicht-Workflow lautet `DRAFT → IN_REVIEW → APPROVED/REJECTED`; archivieren ist separat möglich. Freigabe verlangt eine Quelle und eine passende Review-Zeile. Das erneute Bearbeiten erzeugt atomar eine höhere Draft-Version. Die redaktionellen Methoden haben noch keine öffentlichen Controller; die spätere Zugriffsautorisierung muss vor deren Veröffentlichung implementiert werden.

PostgreSQL verweigert Ranked-Zuordnungen ohne Freigabe und erzeugt direkt beim Einfügen den internen Snapshot; eine spätere Änderung der Frage ist für den alten Spielstand irrelevant. Inhalte, die die Antwort verraten würden, gehören nie in den öffentlichen Vertrag: Die explizite öffentliche Projektion gibt nur Frage-ID, Typ, Text, Schwierigkeit sowie Options-ID und Text weiter. Quelldaten, interne Schnappschüsse und PlayerAnswer bleiben serverseitig.

Geplante Fragetypen Bilderrätsel, Audioquiz, Geo Guess, Chronologie, Schätzfragen, Freitext, Higher or Lower, Logikrätsel, Memory Flash, Connections, Pixel Reveal und Videoquiz folgen über versionierte Typ-Erweiterungen und typspezifische Validierung. Keine Platzhalterlogik oder vorzeitig ausgewerteten Typen. Snapshot-JSON erlaubt zusätzliche interne, typisierte Inhalte, ohne historische Datensätze umschreiben zu müssen.

## Löschregeln und zukünftige Anonymisierung

Nicht referenzierte User dürfen Profil und Einstellungen mitlöschen; historische Teilnehmer referenzieren Profile restriktiv und verhindern ein solches Löschen. Reviewer-Zuordnung kann auf NULL fallen, Auditinhalt bleibt. Ein Entwurf ohne Historie kann abhängige Optionen und Quellen mitlöschen. Kategorien, Review-Historie, Match-Beziehungen, verwendete Fragen und Snapshots sind vor Kaskadenlöschung geschützt. Es existiert kein öffentlicher Löschendpunkt.

Bei späterer Kontolöschung den UUID-Schlüssel erhalten und in einer Transaktion E-Mail/Benutzername durch eindeutige, nicht rückführbare Platzhalter ersetzen, Hash und Verifikationsstatus entfernen, Profilname neutralisieren, Avatar/Bio/Region löschen, Einstellungen entfernen und Status auf ANONYMIZED setzen. Match- und Review-Verweise behalten die Integrität, ohne ursprüngliche personenbezogene Identifikatoren zu erhalten. Backup-Aufbewahrung und personenbezogene Moderationskommentare sind gesondert zu behandeln.
