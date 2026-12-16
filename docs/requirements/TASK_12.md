# Task 12 · Spielerprofile, Individualisierung und persönliche Einstellungen

**Quellenstatus: teilweise dokumentiert.** Der vollständige ursprüngliche Hauptauftrag ist in den verfügbaren Quellen nicht enthalten. Die mit Kennung versehenen Punkte sind Rekonstruktionen aus Projektunterlagen. Ziel, Umfang und rekonstruierte Abnahmekriterien bleiben durch den Projektinhaber zu bestätigen. Der technische Nachweis in der Matrix gilt ausschliesslich für den bezeichneten Stand.

## Ursprüngliches Ziel · rekonstruiert

Spielende können ihre Identität, Wissensauswahl, Einstellungen und Sichtbarkeit selbst verwalten.

## Herkunft und offene Angaben

[PLAYER_PROFILES.md](../PLAYER_PROFILES.md), [PROFILE_API.md](../PROFILE_API.md), [PROFILE_CUSTOMIZATION.md](../PROFILE_CUSTOMIZATION.md), [PRIVACY_SETTINGS.md](../PRIVACY_SETTINGS.md), [ACCOUNT_DELETION.md](../ACCOUNT_DELETION.md). Die Roadmap benennt den Task, die Fachseiten und Berichte belegen Teilumfang und Verwendung. Informationen aus Code und Tests dienen dem Ist-Nachweis.

**Durch den Projektinhaber zu ergänzen:** Vollständiger Originalauftrag inklusive Prioritäten, Fristen, Medienanforderungen, Umfang von Loginname-/E-Mail-Wechsel und verbindliche Geräteabnahme. Der Anforderungsstand aus der Wiederaufnahme ist eine sekundäre Quelle.

## Funktionsanforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t12-001"></a>T12-001 | Eigenes Spielerprofil öffnen, bearbeiten und vorab ansehen. |
| <a id="t12-002"></a>T12-002 | Öffentliches Spielerprofil unter der vorgesehenen Identität darstellen. |
| <a id="t12-003"></a>T12-003 | Avatar aus dem eingebauten Katalog auswählen. |
| <a id="t12-004"></a>T12-004 | Banner aus dem eingebauten Katalog auswählen. |
| <a id="t12-007"></a>T12-007 | Favoriten, sortiertes Loadout und ausdrücklich bestätigte Gastdaten-Übernahme anbieten. |
| <a id="t12-009"></a>T12-009 | Eigene Anwendungsdaten als JSON exportieren. |

## Optionale Anforderungen und Richtwerte

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Technische Anforderungen

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Designanforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t12-006"></a>T12-006 | Akzente, Wissenspass und Profilvollständigkeit verständlich abbilden. |
| <a id="t12-011"></a>T12-011 | Profilidentität in Shell, Dashboard und Wissensuniversum nutzen. |

## Sicherheitsanforderungen und Datenschutz

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t12-005"></a>T12-005 | Datenschutz-Einstellungen anwenden und private Projektion als Standard führen. |
| <a id="t12-008"></a>T12-008 | Profilaktionen an die geladene Kontoidentität binden. |
| <a id="t12-010"></a>T12-010 | Konto mit Passwort und Bestätigung anonymisieren und Sitzung widerrufen. |

## Abnahmekriterien und Prüfpflichten

Die folgenden beobachtbaren Kriterien sind Vorschläge zur Bestätigung. Ausführung und aktueller Status stehen in der [Anforderungsmatrix](REQUIREMENTS_MATRIX.md#task-12).

| Kennung | Rekonstruiertes Abnahmekriterium |
| --- | --- |
| [T12-001](#t12-001) | Eigene Identität, Anzeigename und Beschreibung werden gespeichert und nach Reload angezeigt. |
| [T12-002](#t12-002) | Andere Sitzungen erhalten nur das freigegebene Profil und die freigegebenen Felder. |
| [T12-003](#t12-003) | Auswahl, Vorschau, valide Katalog-ID und Reload funktionieren. 24 Motive sind als Stand der Wiederaufnahme dokumentiert. |
| [T12-004](#t12-004) | Auswahl, Vorschau und Wiederanzeige funktionieren. 24 Motive sind dokumentiert. |
| [T12-005](#t12-005) | Öffentliche Sicht und Felder reagieren auf serverseitig gespeicherte Freigaben. |
| [T12-006](#t12-006) | Darstellung beruht auf vorhandenen Feldern und Interessen. Sie löst keine XP aus. |
| [T12-007](#t12-007) | Auswahlgrenzen, Reihenfolge und Konfliktprüfung bleiben auch bei zwei Sitzungen konsistent. |
| [T12-008](#t12-008) | Ein Sitzungswechsel im anderen Tab mit gleicher Revision kann das falsche Profil nicht verändern. |
| [T12-009](#t12-009) | Export ist autorisiert, datensparsam und umfasst den dokumentierten Umfang. |
| [T12-010](#t12-010) | Aktion entfernt private Identitätsfelder und widerruft Zugriff für das betroffene Konto. |
| [T12-011](#t12-011) | Aktuelle Sitzungsdaten und Präferenzen werden sichtbar. Manuelle Geräteabnahme bleibt offen. |
| [T12-012](#t12-012) | Verbindliche Prioritäten, sichere Verifikation, Rechte und mediale Speicher-/Löschwege fehlen. |

## Abgrenzung und Übergaben

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t12-012"></a>T12-012 | Eigene Medien, Änderungen von Loginname/E-Mail und Backup-Löschung gesondert klären. |

## Abhängigkeiten

Task 11, vorhandene User-/Profilmodelle, Kategoriebaum und Designsystem. Task 12.1 dokumentiert den gesicherten Wiederaufnahmestand.

## Abgrenzung zu späteren Aufgaben

Individuelle Profiluploads sind optional zurückgestellt. Die lokale technische Abnahme für Loginname- und E-Mail-Änderungen ist im [Bericht zu Task 19.2-B](../acceptance/TASK_19_2_B.md) dokumentiert. Wissensprogression und Belohnungen gehören zu späteren Tasks.

## Fortschreibung

Die Kennungen bleiben bei Bestätigung oder Korrektur erhalten. Fehlende Originale und Änderungen werden nach den [Dokumentationsregeln](README.md) nachgetragen.

Am 9. Dezember 2026 hat der Projektinhaber den sicheren Namens- und Adresswechsel, historische Identitäten, Exportumfang und Anonymisierung für T12-009, T12-010, T12-012 und T19.2-17 verbindlich konkretisiert. [Originalauftrag 19.2-B](sources/TASK_19_2_B_WORK_ORDER.md) · [Technischer Nachweis](../acceptance/TASK_19_2_B.md)

## Gestalterische Revision MC-009-R1 · 10. Dezember 2026

Bei Änderungen dieser Task gelten [DESIGN.md](../../DESIGN.md) und der [autorisierte Redesign-Auftrag](sources/GLOBAL_ANTI_SLOP_REDESIGN_WORK_ORDER.md). Sie ersetzen frühere Stilvorgaben für Farbwelt, Effekte, Typografie und Komposition. Die dokumentierten funktionalen Abnahmekriterien und Sicherheitsverträge gelten weiterhin.
