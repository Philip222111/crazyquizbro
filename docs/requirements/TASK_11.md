# Task 11 · Registrierung und sichere Authentifizierung

**Quellenstatus: teilweise dokumentiert.** Der vollständige ursprüngliche Hauptauftrag ist in den verfügbaren Quellen nicht enthalten. Die mit Kennung versehenen Punkte sind Rekonstruktionen aus Projektunterlagen. Ziel, Umfang und rekonstruierte Abnahmekriterien bleiben durch den Projektinhaber zu bestätigen. Der technische Nachweis in der Matrix gilt ausschliesslich für den bezeichneten Stand.

## Ursprüngliches Ziel · rekonstruiert

Reale Konten, E-Mail-Bestätigung und kontrollierte Sitzungen für die bestehende Gaming-Oberfläche schaffen.

## Herkunft und offene Angaben

[AUTHENTICATION.md](../AUTHENTICATION.md), [AUTH_API.md](../AUTH_API.md), [AUTH_SECURITY.md](../AUTH_SECURITY.md), [SESSION_MANAGEMENT.md](../SESSION_MANAGEMENT.md), [AUTH_TESTING.md](../AUTH_TESTING.md). Die Roadmap benennt den Task, die Fachseiten und Berichte belegen Teilumfang und Verwendung. Informationen aus Code und Tests dienen dem Ist-Nachweis.

**Durch den Projektinhaber zu ergänzen:** Originaler Auth-Umfang, exakte Tokenabläufe und Sitzungsgrenzen, Pflicht zum Widerruf pro Gerät, Zusagen zu Kontoänderungen sowie exakte produktive Abnahmevorgaben.

## Funktionsanforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t11-001"></a>T11-001 | Neue Konten registrieren und E-Mail-Adresse bestätigen. |
| <a id="t11-003"></a>T11-003 | Anmelden, abmelden, Sitzungen anzeigen und widerrufen. |
| <a id="t11-004"></a>T11-004 | Passwort ändern und Wiederherstellung per E-Mail anbieten. |

## Optionale Anforderungen und Richtwerte

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Technische Anforderungen

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Designanforderungen

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Sicherheitsanforderungen und Datenschutz

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t11-002"></a>T11-002 | Passwörter sicher hashen und Eingaben kontrollieren. |
| <a id="t11-005"></a>T11-005 | Cookies, Origin/CSRF, Drosselung und Rollen an vertrauenswürdige Serverdaten binden. |
| <a id="t11-006"></a>T11-006 | Authentifizierte Echtzeitverbindungen an widerrufbare Sitzungen binden. |

## Abnahmekriterien und Prüfpflichten

Die folgenden beobachtbaren Kriterien sind Vorschläge zur Bestätigung. Ausführung und aktueller Status stehen in der [Anforderungsmatrix](REQUIREMENTS_MATRIX.md#task-11).

| Kennung | Rekonstruiertes Abnahmekriterium |
| --- | --- |
| [T11-001](#t11-001) | Isolierter Ablauf speichert ein Konto und bestätigt den Link über Mailpit. |
| [T11-002](#t11-002) | Argon2id, protokollierte Startregeln und serverseitige Passwortprüfung sind belegt. |
| [T11-003](#t11-003) | Kontomenü und API reagieren auf gültige, abgelaufene und widerrufene Sitzungen. |
| [T11-004](#t11-004) | Token und neue Zugangsdaten funktionieren innerhalb des geprüften Ablaufs, verworfene Tokens werden abgelehnt. |
| [T11-005](#t11-005) | Testfälle prüfen sichere Cookies, Origin, begrenzte Versuche und unberechtigte Zugriffe. |
| [T11-006](#t11-006) | Authentifizierter Socket wird beim Widerruf kontrolliert, unberechtigte Verbindung ist gesperrt. |
| <a id="t11-007"></a>T11-007 | Zielumgebung, echte E-Mail-Zustellung und Cookie-Domain prüfen. Mailpit belegt den Laborpfad. |

## Abgrenzung und Übergaben

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Abhängigkeiten

Tasks 01–10, PostgreSQL/Redis und versioniertes Frontend.

## Abgrenzung zu späteren Aufgaben

Profile und Administration folgen in Tasks 12–13. Externe Mail- und Hosting-Freigaben sind separate betriebliche Nachweise.

## Fortschreibung

Die Kennungen bleiben bei Bestätigung oder Korrektur erhalten. Fehlende Originale und Änderungen werden nach den [Dokumentationsregeln](README.md) nachgetragen.
