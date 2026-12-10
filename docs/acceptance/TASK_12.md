# Task 12 · Spielerprofile, Individualisierung und persönliche Einstellungen

## Einzelentscheidung vom 10. Dezember 2026

**Lokale Funktionsabnahme PASS.** 2/2 Profilintegrationen, 5/5 Kontowechselfälle und die vollständige Chromium-Profilreise bestanden. Namenshistorie, Export, Kontotrennung, Abbruch und Bestätigung von Adressänderungen, Anonymisierung sowie der Gerätewechsel sind mit isolierten Konten geprüft. Eigene Medienuploads bleiben optional. Die betriebliche Backup-Frist betrifft die Produktion. [Prüfbezug](../../tests/profiles.integration.mjs)

Die Tabelle gilt für die dokumentierten Einzelabnahmekriterien. Jede Kennung führt direkt zu Implementierung, Prüfsuite und historischem Beleg. Die übergreifenden Anforderungen aus 19.2-F sind im [Gesamtbericht](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) zugeordnet.

| Kennung | Kriterium | Status 19.2-F | Nachweis oder offener Schritt |
| --- | --- | --- | --- |
| [T12-001](../requirements/REQUIREMENTS_MATRIX.md#matrix-t12-001) | Eigenes Spielerprofil öffnen, bearbeiten und vorab ansehen. | PASS | Chromium-Profilreise und die Profilintegration bestanden. Bearbeitung und Vorschau, Privatsphäre, Favoriten, Import und Kontoänderung wurden an isolierten Konten ausgeführt. |
| [T12-002](../requirements/REQUIREMENTS_MATRIX.md#matrix-t12-002) | Öffentliches Spielerprofil unter der vorgesehenen Identität darstellen. | PASS | Profil-Integration auf zwei Servern bestand. Sie prüfte Katalogauswahl, Selbst-/Fremdzugriff, öffentliche Projektion, Export und Löschung. |
| [T12-003](../requirements/REQUIREMENTS_MATRIX.md#matrix-t12-003) | Avatar aus dem eingebauten Katalog auswählen. | PASS | Profil-Integration auf zwei Servern bestand. Sie prüfte Katalogauswahl, Selbst-/Fremdzugriff, öffentliche Projektion, Export und Löschung. |
| [T12-004](../requirements/REQUIREMENTS_MATRIX.md#matrix-t12-004) | Banner aus dem eingebauten Katalog auswählen. | PASS | Profil-Integration auf zwei Servern bestand. Sie prüfte Katalogauswahl, Selbst-/Fremdzugriff, öffentliche Projektion, Export und Löschung. |
| [T12-005](../requirements/REQUIREMENTS_MATRIX.md#matrix-t12-005) | Datenschutz-Einstellungen anwenden und private Projektion als Standard führen. | PASS | Profil-Integration auf zwei Servern bestand. Sie prüfte Katalogauswahl, Selbst-/Fremdzugriff, öffentliche Projektion, Export und Löschung. |
| [T12-006](../requirements/REQUIREMENTS_MATRIX.md#matrix-t12-006) | Akzente, Wissenspass und Profilvollständigkeit verständlich abbilden. | PASS | Chromium-Profilreise und die Profilintegration bestanden. Bearbeitung und Vorschau, Privatsphäre, Favoriten, Import und Kontoänderung wurden an isolierten Konten ausgeführt. |
| [T12-007](../requirements/REQUIREMENTS_MATRIX.md#matrix-t12-007) | Favoriten, sortiertes Loadout und ausdrücklich bestätigte Gastdaten-Übernahme anbieten. | PASS | Chromium-Profilreise und die Profilintegration bestanden. Bearbeitung und Vorschau, Privatsphäre, Favoriten, Import und Kontoänderung wurden an isolierten Konten ausgeführt. |
| [T12-008](../requirements/REQUIREMENTS_MATRIX.md#matrix-t12-008) | Profilaktionen an die geladene Kontoidentität binden. | PASS | Die Profilintegration prüfte getrennte Konten. Der HTTP-Export nach einem echten Trainingsmatch enthielt die eigenen Einzelantworten, gewählten Optionen, Punkte, Ergebnisaufschlüsselung und Statistik. Fremde Partien fehlten. [Trainingsintegration](../../tests/training.integration.mjs) |
| [T12-009](../requirements/REQUIREMENTS_MATRIX.md#matrix-t12-009) | Eigene Anwendungsdaten als JSON exportieren. | PASS | Die Profilintegration prüfte getrennte Konten. Der HTTP-Export nach einem echten Trainingsmatch enthielt die eigenen Einzelantworten, gewählten Optionen, Punkte, Ergebnisaufschlüsselung und Statistik. Fremde Partien fehlten. [Trainingsintegration](../../tests/training.integration.mjs) |
| [T12-010](../requirements/REQUIREMENTS_MATRIX.md#matrix-t12-010) | Konto mit Passwort und Bestätigung anonymisieren und Sitzung widerrufen. | PASS | Nach bestätigter Selbstlöschung lieferte dieselbe Sitzung HTTP 401. Die anonymisierten Teilnahme-, Antwort- und Ergebniszeilen des abgeschlossenen Matches blieben erhalten. [Trainingsintegration](../../tests/training.integration.mjs) |
| [T12-011](../requirements/REQUIREMENTS_MATRIX.md#matrix-t12-011) | Profilidentität in Shell, Dashboard und Wissensuniversum nutzen. | PASS | Chromium-Profilreise und die Profilintegration bestanden. Bearbeitung und Vorschau, Privatsphäre, Favoriten, Import und Kontoänderung wurden an isolierten Konten ausgeführt. |
| [T12-012](../requirements/REQUIREMENTS_MATRIX.md#matrix-t12-012) | Eigene Medien, Änderungen von Loginname/E-Mail und Backup-Löschung gesondert klären. | PARTIAL | Benutzername, Historie und bestätigter Adresswechsel sind geprüft. Individuelle Uploads sind optional zurückgestellt. Für die produktive Backup-Löschung fehlt die betriebliche Regelung. |

## Historischer Abnahmestand vor 19.2-F

**Historischer Zwischenstand vor 19.2-B.** Datenexport um eigene Einzelantworten und Matchteilnahmen ergänzt. Profilintegration prüft Revisionen, Kontotrennung, öffentliche Feldfreigabe und Export. Sicherer E-Mail- und Benutzernamenwechsel und vollständige Export-/Anonymisierungsprüfung bleiben Pflicht.

Verbindliche IDs, Einzelkriterien und Herkunft: [Task-Spezifikation](../requirements/TASK_12.md). Implementierungsdateien und zugeordnete Funktions- und Sicherheitsprüfungen: [Matrix ab Task 12](../requirements/REQUIREMENTS_MATRIX.md#task-12). Der [Vorgängerbericht](../PROJECT_REVIEW_TASK_19.md) führte den Task als «IMPLEMENTIERT – ABNAHME OFFEN». Diese frühere Entscheidung bezieht sich auf den damaligen Umfang.

Für die abschliessende Freigabe gelten zusätzlich die [Anforderungen aus 19.2](../requirements/sources/TASK_19_2_WORK_ORDER.md) sowie die [lokalen Prüf- und GitHub-Nachweise](TASK_19_2_RESUME.md).

**Aktueller Stand.** Die lokale technische Abnahme der unabhängig lösbaren Profil- und Kontofunktionen ist im [Bericht zu 19.2-B](TASK_19_2_B.md) dokumentiert. Produktive Zustellung, Backup-Fristen, reale Geräte und manuelle Barrierefreiheitsabnahme sind offen.
