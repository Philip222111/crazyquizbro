# MINDCLASH – verbindliche Entwicklungsregeln

Der Auftrag 19.2-F beschränkt die Arbeit auf die Fertigstellung der ersten 19 Haupttasks. GitHub Actions bleiben für diesen Auftrag ausgesetzt. Verwende isolierte Testkonten und lasse persönliche Konten, Faktoren und Ergebnisse intakt. Für die Fortsetzung gelten der [Originalauftrag](docs/requirements/sources/FINAL_GREEN_UPDATE_2_WORK_ORDER.txt) und der [Wiederaufnahmestand](docs/acceptance/FINAL_GREEN_RESUME.md).

## Interne Verwaltung

Administrative Änderungen erfordern einen serverseitig abgesicherten Endpunkt, transaktionales Audit und isolierte Testdaten. Produktive Erstzugänge werden gesondert autorisiert.

1. Ausschliesslich das ausdrücklich zugewiesene Arbeitspaket bearbeiten. Niemals selbstständig das nächste beginnen.
2. Zuerst Repository, Architektur, Git-Status und vorhandene Werkzeuge analysieren. Das vorherige Paket vollständig anhand seiner Abnahmekriterien prüfen; bei Task 01 stattdessen den Ausgangszustand.
3. Bestehende Tests vor Änderungen ausführen. Blockierende Altfehler zuerst beheben. Funktionierende Features bewahren; Entfernung nur nach begründeter Genehmigung.
4. Modular und wartbar arbeiten, TypeScript strikt typisieren, Komponenten und Verträge wiederverwenden. Keine unnötigen Abhängigkeiten oder grundlegenden Architekturänderungen ohne Genehmigung.
5. Keine funktionslosen Buttons, vorgetäuschten Backend-Funktionen oder versteckten Platzhalter. Testdaten ausdrücklich kennzeichnen.
6. Spielentscheidende Aktionen serverseitig validieren. Zeitlimits, Punkte und Matchzustände kontrolliert der Server. Richtige Antworten niemals vor Abschluss einer Frage offenlegen. Keine Pay-to-Win-Mechaniken.
7. Responsive, professionell-futuristische UI. Sicherheit, Performance, Fehlerfälle und Seiteneffekte prüfen.
8. Neue Funktionen automatisiert testen und bestehende Funktionen auf Regressionen prüfen. Relevante Builds, Typprüfung, Lint, Unit-, Integrations- und E2E-Tests durchführen. Fehler beheben und betroffene Prüfungen wiederholen.
9. Änderungen, Architekturentscheidungen, tatsächliche Testergebnisse und offene Probleme in den Projektdokumenten pflegen. Nicht durchgeführte Prüfungen mit Grund nennen. Keine erfundenen Ergebnisse.
10. Abschlussbericht: Nummer, Name, Vorgängerprüfung, Funktionen, neue und geänderte Dateien, Tests mit Ergebnissen, Fehlerbehebungen, offene Probleme, Sicherheit, Auswirkungen, lokale Start- und Prüfanleitung. ABGESCHLOSSEN nur nach erfüllten Abnahmekriterien und erfolgreichen relevanten Tests; sonst BLOCKIERT mit konkretem Entscheidungsbedarf.
11. Erst nach erfolgreicher Prüfung der aktuellen und vorherigen Task nach der nächsten fragen. Die vorgegebene Abschlussformulierung verwenden. Bei Task 01 gilt der ursprüngliche Projektzustand anstelle der Vorgänger-Task.

## Verbindliche Anforderungsdokumentation

1. Vor Beginn einer Task die vollständige [Anforderungsdatei](docs/requirements/README.md) mit allen verlinkten Originalen und geltenden Änderungen lesen.
2. Jeden zukünftigen detaillierten Entwicklungsauftrag vor der Implementierung mit Originalquelle, Task-Datei und stabilen Anforderungskennungen im Repository dokumentieren.
3. Ursprüngliche Anforderungen im Repository erhalten, auch wenn ihre Umsetzung offen ist.
4. Änderungen an Anforderungen mit Kennung, Datum, Grund und autorisierender Quelle nachvollziehbar dokumentieren. Vergebene Kennungen beibehalten.
5. Jede Task anhand ihrer individuellen Anforderungen und Abnahmekriterien prüfen. Testnachweise und offenen Status in der [Anforderungsmatrix](docs/requirements/REQUIREMENTS_MATRIX.md) verlinken.
6. Implementierungs- und Prüfberichte getrennt von den ursprünglichen Anforderungen führen.
7. Fehlende ursprüngliche Spezifikationen ausdrücklich kennzeichnen. Rekonstruierte Anforderungen bis zur Bestätigung durch den Projektinhaber als Rekonstruktion ausweisen.
8. Bei jedem Abschluss den Repository-Stand so dokumentieren, dass ein neuer Codex-Chat die Entwicklung aus Anforderungen, Abhängigkeiten, Nachweisen und offenen Punkten vollständig fortsetzen kann.

## Vorübergehende Cloud-Entwicklungsstrategie

Ab Task 12.1 wurde bei der Cloud-Wiederaufnahme in der isolierten Umgebung gearbeitet. Für die laufende Entwicklung hat der Auftraggeber lokale und Cloud-Arbeitsbäume freigegeben. Beide verwenden dieselben versionierten Befehle und isolierte Testdatenbanken. Projektcode und Migrationen bleiben plattformunabhängig. Für die produktive Integration gilt der Pull-Request-Prozess. Für Task 19.1 bleiben GitHub-Actions-Ausführungen auf Wunsch ausgesetzt.

Vor der Wiederaufnahme Branch und Commit auf GitHub verifizieren. Zusammenhängende Änderungen regelmässig committen und auf den Entwicklungsbranch pushen. Keine privaten Umgebungsdateien, Tokens oder Testartefakte einchecken. Keine Force-Pushes. Für main den vereinbarten Pull-Request-Prozess verwenden. Blockierte Prüfungen mit tatsächlicher Ursache und alternativem Prüfort dokumentieren und unabhängige Arbeiten fortsetzen.

## Sprach- und Inhaltsregeln ab Task 19.2-D

Neue Konten und Gäste starten in Englisch. Produkttexte, Fehler und Transaktions-E-Mails werden für en, de, fr, it, es und pt gepflegt. Eine Sprache gilt nach vollständiger Prüfung der erforderlichen Texte als unterstützt. Fragenpakete enthalten gebundene Fassungen, Erläuterungen und stabile Antwort-IDs. Jede Sprachrevision durchläuft ihre eigene Freigabe. Privater Originalcontent und Lösungspakete gehören ins private Repository. [Verbindliche Sprachentscheidung](docs/requirements/sources/TASK_19_2_D_SIX_LANGUAGES.md)

## Verbindliche Gestaltung bei jeder UI-Änderung

Vor dem Entwurf [DESIGN.md](DESIGN.md) lesen. Jede zukünftige Task übernimmt die dort festgelegte Art Direction, semantische Tokens und vorhandene Komponenten. Den tatsächlichen Spieler- oder Redaktionsablauf, sechs Sprachfassungen, relevante Zustände, Fokus, Kontraste, reduzierte Bewegung und responsive Bedienung im echten Browser prüfen. Ergebnisse und Grenzen in der jeweiligen Abnahme dokumentieren. Die gestalterische Revision MC-009-R1 gilt projektweit.
