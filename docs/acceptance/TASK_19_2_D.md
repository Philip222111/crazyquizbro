# Task 19.2-D · International Question Database & Multilingual Foundation

**Historischer Stand vom 9. Dezember 2026.** Die aktive Entwicklung und die späteren Prüfnachweise stehen in der [Wiederaufnahme von Final Green](FINAL_GREEN_RESUME.md).

**Stand der technischen Abnahme am 9. Dezember 2026.** Der private Bestand erreicht mehr als 2’400 kanonische Fragen mit sechs gespeicherten Versionen je Frage. Alle 72 Unterkategorien in den 24 Wissenswelten sind besetzt. Die endgültige Abnahme ist offen. Ausschlaggebend sind der echte vollständige Import samt Wiederholung, die abschliessende Funktionsprüfung und die noch ungleich verteilten Schwierigkeitsstufen. [Gezählte Ergebnisse je Kategorie und Sprache](../content/INTERNATIONAL_COVERAGE.md)

## Ausgangsstand und Erhalt der Daten

Der Ausgangspunkt im Produkt war `08d522ff0e57d667542b986db627f5321a6dcde8`, im privaten Content `711e1ed1aba9b026f23d7b170563491820ccd44e`. Der Vorgänger enthielt 352 deutsche Originalfragen, 105 Folgerevisionen und eine technische Browserabnahme der sechs Trainingsmodi. Der Betreiber hat seinen lokalen Spielbetrieb bestätigt. Auf dem Entwicklungsgerät wurden 247 deutsche Inhaltsentwürfe, 105 veröffentlichte deutsche Inhaltsfragen und 120 separate Entwicklungsfixtures gemessen. Das Konto mindclashadmin ist aktiv, e-mailbestätigt und hat die Administratorrolle.

## Umsetzung

- Sechs typisierte Sprachcodes und englischer Default in Registrierung, Profil und Datenbank. Gäste speichern im Browser. Konten verwenden die bestehende Profilrevision. Die zentralen Webkataloge enthalten Oberflächenbeschriftungen, Meldungen, Bottexte, 24 Welten und 72 Unterkategorien. Sie stehen in `apps/web/src/i18n`. [Webabnahme](TASK_19_2_D_UI.md)
- Die sieben bestehenden Transaktionsmails greifen auf sechs getrennte Serverkataloge zu. Ein Mailpit-Test prüft alle 42 Kombinationen aus Sprache und Nachrichtentyp, einschliesslich Linkziel, Tokenfragment und Sicherheitshinweis. [Architektur](../LOCALIZATION_ARCHITECTURE.md)
- Die kanonische ID identifiziert einen Fakt. Für jede Übersetzung bleiben Antworten, Quellenstand und Prüfstatus auflösbar. Der Server wählt veröffentlichte Versionen der angefragten Sprache. Er fixiert Revision und Optionen im Match. Altdaten und historische Antworten werden durch additive Migrationen weiter lesbar gehalten. [Redaktionsworkflow](../QUESTION_TRANSLATION_WORKFLOW.md)
- Mehrsprachige Importadapter und Prüfungen stehen in `scripts/content-importers`. Versionierte Pakete, Lösungsschlüssel, Sprachfassungen, Quelldatensätze und Abgleichsprotokolle liegen im privaten Repository. Die Quellenaufnahme von Open Quiz Bank 1.0.1 verwendet Commit `39cebcf62f5685ee4baf7a92698e6d14f0e52d73`. Wikidata-Fakten tragen Einzelrevisionen und belegte Eigenschaften. Eigenaufgaben haben eigene Quellen- und Revisionsangaben. [Quellenregister](../content/CONTENT_SOURCES.md) · [Lizenzentscheidung](../content/CONTENT_LICENSE_POLICY.md)
- Der Validator zählt Sprachfassungen und kanonische Fragen getrennt. Der echte Import nutzt Vorschau, autorisierte Bestätigung und Audit. Er berücksichtigt `Retry-After` und stellt nach einer Unterbrechung den bereits verarbeiteten Stand anhand der Digests fest. [Importablauf](../CONTENT_IMPORT_WORKFLOW.md)

## Technische Spielabnahme mit dem deutschen Originalbestand

Die Prüfungen liefen in Chromium auf einem isolierten Testschema. Gezählt wurden sieben abgeschlossene Matches sowie ein abgebrochener weiterer Lauf. Korrekte Antworten, Fehler, Zeitablauf, Scoring, Combo, Botantworten, Ergebnis, Statistik und Wiederholung wurden über Browser und serverseitigen Zustand abgeglichen.

| Modus | Beobachtung |
| --- | --- |
| Schwierigkeitstraining | 4 richtig, 1 falsch, 1’176 Punkte. Die Wiederholung ergab 1’199 Punkte. |
| Kategorietraining | 3 richtig, 1 falsch, 1 Zeitablauf, 596 Punkte. |
| Bot-Duell | 4 richtig, 1 falsch, 5 Botantworten, 725 Punkte. |
| Bot-Arena | 4 richtig, 1 falsch, 10 Botantworten, 725 Punkte. |
| Entspanntes Solotraining | 4 richtig, 1 falsch, 550 Punkte. |
| Schnelles Solotraining | 9 richtig, 1 falsch, maximale Combo 6, 1’794 Punkte. |

Die isolierte Sprachintegration spielte sechs Runden mit realen Serverentscheidungen, je eine pro Sprache. Sie prüfte umsortierte Optionen und die Wertung derselben kanonischen Antwort. Tests für auslaufende, zurückgezogene und jüngere unveröffentlichte Fassungen bestätigten die unabhängige Spielbarkeit je Sprache. Die private Browserprüfung spielt zusätzlich Solotraining und ein Bot-Duell mit Originalfragen pro Sprache. Ergebnisse dieser Wiederholungen und des Gesamtimports werden nach Abschluss eingetragen.

## Lokale Prüfung und redaktioneller Status

Frontend, Anmeldung und Wiederherstellung wurden im realen Browser gerendert. Die Administration zeigte einem Gast die Zugriffssperre. Die geschützte Fragen-API antwortete anonym mit HTTP 401, der Health-Endpunkt mit HTTP 200 und verfügbarer Datenbank. Persönliche 2FA und Freigabeentscheidungen liegen beim Kontoinhaber.

- [Dashboard](http://localhost:5173/) · [Administration](http://localhost:5173/admin) · [Anmeldung](http://localhost:5173/login) · [Passwort-Wiederherstellung](http://localhost:5173/forgot-password) · [Training](http://localhost:5173/training)
- [API-Health](http://localhost:3000/api/health) · [Mailpit](http://localhost:8025/)
- Start mit der bestehenden lokalen `.env`, Docker Compose und `corepack pnpm dev` gemäss Projekt-README. Die Befehle für das isolierte Testszenario und die offenen Abnahmepunkte stehen im Fortsetzungsbericht. [Wiederaufnahme](TASK_19_2_D_RESUME.md)
