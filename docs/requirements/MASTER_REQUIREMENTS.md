# MINDCLASH · Übergreifende Anforderungen

MINDCLASH ist als professionelles, kompetitives Online-Multiplayer-Wissensquiz ausgerichtet. Massgeblich für einzelne Haupttasks sind ihre individuellen Spezifikationen, belegte Folgeentscheidungen und der nachweisbare Projektumfang. Eine eigenständige vollständige Ursprungsprojektspezifikation liegt in den geprüften Quellen nicht vor. [Projekt-Kurzbeschreibung](../../README.md) · [Roadmap](../../ROADMAP.md)

## Projektumfang

Die Roadmap umfasst 60 Haupttasks in zwölf Phasen. Aktuell erfasst dieser Anforderungskatalog 01–19 und die projektweiten Vorgaben. Ergänzende Arbeitspakete 07.1, 12.1, 14.2 und 19.1 liefern Folgestände und Nachweise für ihre belegten Bereiche. Sie ersetzen fehlende Originalaufträge nicht. Funktions- und Integrationsarbeit an späteren Tasks beginnt erst mit einem eigenen Auftrag. [Quelleninventar](README.md#quellenbestand)

Der Final-Green-Auftrag 19.2-F setzt für diese Abnahme sechs Sprachen (EN, DE, FR, IT, ES, PT), die neuere Anti-AI-Slop-Designrichtlinie und einen Zielbestand von mindestens 2 400 eigenständigen kanonischen Fragen. Isolierte Nachweise, persönliche Redaktionsentscheidungen und die spätere öffentliche Betriebsfreigabe werden separat ausgewiesen. Die nummerierten Ergänzungen und die Entscheidungsregeln stehen im [Originalauftrag](sources/FINAL_GREEN_UPDATE_2_WORK_ORDER.txt). Die [Abnahme der Tasks 01–19](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) verknüpft die Einzelentscheidungen mit aktuellen Nachweisen.

## Verbindliche projektweite Anforderungen

| Kennung | Bereich | Anforderung | Herkunft |
| --- | --- | --- | --- |
| <a id="mc-001"></a>MC-001 | Produktziel | Professionelle, futuristische, kompetitive Online-Multiplayer-Plattform für Wissensspiele. Inhalte und Spielentscheidungen bleiben fair und nachvollziehbar. | [README.md](../../README.md), [ROADMAP.md](../../ROADMAP.md) |
| <a id="mc-002"></a>MC-002 | Auftragsgrenze | Nur ausdrücklich zugewiesene Tasks bearbeiten. Offene Folgeaufgaben bleiben in der Roadmap. | [AGENTS.md](../../AGENTS.md), [ROADMAP.md](../../ROADMAP.md) |
| <a id="mc-003"></a>MC-003 | Wiederaufnahme | Vor Änderungen Repo, Architektur, Git-Stand und Werkzeuge prüfen und den Vorgänger anhand seiner Kriterien abnehmen. | [AGENTS.md](../../AGENTS.md) |
| <a id="mc-004"></a>MC-004 | Architektur | Bestehende Module und Verträge wiederverwenden, TypeScript strikt halten und grundlegende Architekturänderungen begründen. | [AGENTS.md](../../AGENTS.md), [ARCHITECTURE.md](../../ARCHITECTURE.md) |
| <a id="mc-005"></a>MC-005 | Echte Funktionen | Schaltflächen müssen reale Funktionen oder klar gekennzeichnete spätere Angebote bedienen. Testdaten werden ausdrücklich gekennzeichnet. | [AGENTS.md](../../AGENTS.md) |
| <a id="mc-006"></a>MC-006 | Spielautorität | Server entscheidet über Zeitlimits, Zustände, Annahme von Antworten und verbindliche Punkte. | [AGENTS.md](../../AGENTS.md), [GAME_ENGINE_SECURITY.md](../GAME_ENGINE_SECURITY.md) |
| <a id="mc-007"></a>MC-007 | Lösungsschutz | Richtige Antworten bleiben bis zur autorisierten Auflösung geschützt. Öffentliche Repository- und Client-Artefakte enthalten keine privaten Fragenpakete. | [AGENTS.md](../../AGENTS.md), [QUESTION_SECURITY.md](../QUESTION_SECURITY.md) |
| <a id="mc-008"></a>MC-008 | Kein Pay-to-Win | Kaufentscheidungen dürfen keinen Spielvorteil erzeugen. Das Verbot gilt auch für spätere Spielökonomie. | [AGENTS.md](../../AGENTS.md), [README.md](../../README.md) |
| <a id="mc-009"></a>MC-009 | Darstellung | Responsive, professionell-futuristische Darstellung. Bedienung, Fokus, Zustand, Kontrast und reduzierte Bewegung bei Änderungen prüfen. | [AGENTS.md](../../AGENTS.md), [DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md), [ACCESSIBILITY.md](../ACCESSIBILITY.md) |
| <a id="mc-010"></a>MC-010 | Sichere Administration | Verwaltungsaktionen benötigen serverseitige Einzelberechtigungen, transaktionales Audit und isolierte Prüfdaten. Produktive Erstzugänge werden gesondert autorisiert. | [AGENTS.md](../../AGENTS.md), [ADMIN_SECURITY.md](../ADMIN_SECURITY.md) |
| <a id="mc-011"></a>MC-011 | Regressionen | Vor Änderungen vorhandene Prüfungen ausführen. Je Task relevante Builds, Typprüfung, Lint sowie Unit-, Integrations- und Browserprüfungen durchführen und Fehler kontrolliert nachprüfen. | [AGENTS.md](../../AGENTS.md) |
| <a id="mc-012"></a>MC-012 | Abnahmeprotokoll | Tatsächliche Ergebnisse, bekannte Grenzen, Blockaden, Startanleitung und betroffene Dateien dokumentieren. Abnahme erst nach nachgewiesenen verbindlichen Kriterien ausweisen. | [AGENTS.md](../../AGENTS.md) |
| <a id="mc-013"></a>MC-013 | Git-Sicherung | Entwicklungsstand und Remotes verifizieren, kohärente Änderungen sichern und für main den Pull-Request-Prozess verwenden. Private Konfiguration, Inhaltspakete und Geheimnisse getrennt halten. | [AGENTS.md](../../AGENTS.md) |
| <a id="mc-014"></a>MC-014 | Task-Datei lesen | Vor Beginn einer Task die vollständige verfügbare Anforderungsdatei einschliesslich verlinkter Originale und Änderungen lesen. | [AGENTS.md](../../AGENTS.md), [REQUIREMENTS_DOCUMENTATION_WORK_ORDER.md](../requirements/sources/REQUIREMENTS_DOCUMENTATION_WORK_ORDER.md) |
| <a id="mc-015"></a>MC-015 | Auftrag vor Umsetzung sichern | Zukünftige detaillierte Entwicklungsaufträge vor der Implementierung als versionierte Anforderung dokumentieren. | [AGENTS.md](../../AGENTS.md), [REQUIREMENTS_DOCUMENTATION_WORK_ORDER.md](../requirements/sources/REQUIREMENTS_DOCUMENTATION_WORK_ORDER.md) |
| <a id="mc-016"></a>MC-016 | Ursprung erhalten | Offene ursprüngliche Anforderungen im Repository erhalten und mit ihrem tatsächlichen Status fortschreiben. | [AGENTS.md](../../AGENTS.md), [REQUIREMENTS_DOCUMENTATION_WORK_ORDER.md](../requirements/sources/REQUIREMENTS_DOCUMENTATION_WORK_ORDER.md) |
| <a id="mc-017"></a>MC-017 | Änderungshistorie | Anforderungsänderungen mit Quelle, Zeitpunkt, Grund und gegebenenfalls bestätigender Entscheidung nachvollziehbar dokumentieren. Kennungen stabil halten. | [AGENTS.md](../../AGENTS.md), [REQUIREMENTS_DOCUMENTATION_WORK_ORDER.md](../requirements/sources/REQUIREMENTS_DOCUMENTATION_WORK_ORDER.md) |
| <a id="mc-018"></a>MC-018 | Individuelle Abnahme | Jede Task anhand ihrer individuellen Kriterien und Kennungen prüfen, Nachweise verlinken und offene Kriterien behalten. | [AGENTS.md](../../AGENTS.md), [REQUIREMENTS_DOCUMENTATION_WORK_ORDER.md](../requirements/sources/REQUIREMENTS_DOCUMENTATION_WORK_ORDER.md) |
| <a id="mc-019"></a>MC-019 | Ursprung und Umsetzung | Verbindliche Anforderungsquellen und Implementierungs-/Prüfberichte separat führen. | [AGENTS.md](../../AGENTS.md), [REQUIREMENTS_DOCUMENTATION_WORK_ORDER.md](../requirements/sources/REQUIREMENTS_DOCUMENTATION_WORK_ORDER.md) |
| <a id="mc-020"></a>MC-020 | Fehlende Quellen | Fehlende Originale ausdrücklich markieren und rekonstruierte Anforderungen bis zur Bestätigung als solche führen. | [AGENTS.md](../../AGENTS.md), [REQUIREMENTS_DOCUMENTATION_WORK_ORDER.md](../requirements/sources/REQUIREMENTS_DOCUMENTATION_WORK_ORDER.md) |
| <a id="mc-021"></a>MC-021 | Chatübergreifende Fortsetzung | Task-Index, Quellen, Anforderungen, Abhängigkeiten, Abnahme und aktueller Stand müssen aus dem Repository nutzbar sein. | [AGENTS.md](../../AGENTS.md), [REQUIREMENTS_DOCUMENTATION_WORK_ORDER.md](../requirements/sources/REQUIREMENTS_DOCUMENTATION_WORK_ORDER.md) |

## Entscheide mit Auswirkung auf die Abnahme

| Entscheidung | Geltung und Nachweis |
| --- | --- |
| Lokale und Cloud-Entwicklung | Die explizite Freigabe steht in den Projektregeln. Testdatenbanken sind isoliert. |
| GitHub Actions vorübergehend ausgelassen | Die spätere Entscheidung des Projektinhabers betrifft konkrete Ausführungen. Die ursprünglichen CI-Anforderungen bleiben in den betreffenden Task-Dateien erhalten. Bericht und Matrix unterscheiden lokale Prüfung und tatsächliche GitHub-Ausführung. |
| Fragenpakete und Antworten | Task 15 verlangt GitHub-Sicherung und Schutz der Lösungen. Der spätere Sicherungsentscheid legt ein ausdrücklich autorisiertes privates Ziel für die Lösungspakete fest. Die vorhandene private Kopie und Bundles liegen ausserhalb dieses öffentlichen Repositorys. |
| Produktfreigabe | Der konsolidierte Stand ist im Draft #18. Technische Fixture-Abnahmen zählen getrennt von regulärer Spielbarkeit und Produktionsbetrieb. |

[Entwicklungsregeln](../../AGENTS.md) · [Ursprünglicher Stabilisierungsauftrag](sources/TASK_19_1_WORK_ORDER.md) · [Stabilisierungsbericht](../PROJECT_STABILIZATION_TASK_19_1.md)

## Internationale Ausgabe · Entscheidung vom 9. Dezember 2026

Englisch ist Standard. Die sechs Zielsprachen sind en, de, fr, it, es und pt. Der Auftrag umfasst sämtliche vorhandenen Oberflächen, E-Mails, Systemmeldungen, Fragen und Erklärungen. Mindestens 2’400 kanonische Fakten benötigen je sechs geprüfte Fassungen mit identischen Antwortidentitäten. Eine technische Prüfung und die persönliche Freigabe werden getrennt nachgewiesen. [Hauptauftrag](sources/TASK_19_2_D_WORK_ORDER.md) · [Massgebende Ergänzung](sources/TASK_19_2_D_SIX_LANGUAGES.md)

## MC-009-R1 · Projektweite visuelle Revision

Der Projektinhaber autorisiert am 10. Dezember 2026 die neue Art Direction für Tasks 06–10, 12–14, 18 und 19 sowie zukünftige Oberflächen. [Verbindliche Definition](../../DESIGN.md) · [Originalauftrag](sources/GLOBAL_ANTI_SLOP_REDESIGN_WORK_ORDER.md) · [Abnahmestand](../acceptance/GLOBAL_REDESIGN_ACCEPTANCE.md)

Am 11. Dezember 2026 beauftragt der Projektinhaber eine neue Gaming-Gestaltung für die gesamte Anwendung. MC-009-R2 aktualisiert Palette, Bildsprache und visuelle Hierarchie. Bedienbarkeit, fachliche Anforderungen und frühere Nachweise behalten ihren jeweiligen Geltungsstand. [Anforderungen](TASK_MC_009_R2.md)
