# Task 04 · Redis und WebSocket-Grundlage

**Quellenstatus: teilweise dokumentiert.** Der vollständige ursprüngliche Hauptauftrag ist in den verfügbaren Quellen nicht enthalten. Die mit Kennung versehenen Punkte sind Rekonstruktionen aus Projektunterlagen. Ziel, Umfang und rekonstruierte Abnahmekriterien bleiben durch den Projektinhaber zu bestätigen. Der technische Nachweis in der Matrix gilt ausschliesslich für den bezeichneten Stand.

## Ursprüngliches Ziel · rekonstruiert

Zwei Backend-Instanzen können isolierte technische Echtzeit-Räume mit Wiederaufnahme und sicheren Dienstgrenzen betreiben.

## Herkunft und offene Angaben

[REDIS.md](../REDIS.md), [REALTIME.md](../REALTIME.md), [WEBSOCKET_PROTOCOL.md](../WEBSOCKET_PROTOCOL.md), [ACCEPTANCE_07_1.md](../ACCEPTANCE_07_1.md), [FINAL_ACCEPTANCE_CHECKLIST.md](../FINAL_ACCEPTANCE_CHECKLIST.md). Die Roadmap benennt den Task, die Fachseiten und Berichte belegen Teilumfang und Verwendung. Informationen aus Code und Tests dienen dem Ist-Nachweis.

**Durch den Projektinhaber zu ergänzen:** Originale Event-Namen und Grenzwerte, Freigabeumfang für Produktions-Echtzeit, verbindliche Lastziele und Browser-Matrix.

## Funktionsanforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t04-002"></a>T04-002 | Redis in gemeinsame Dienstbereitschaft einbeziehen. |
| <a id="t04-003"></a>T04-003 | Socket.IO mit Redis über zwei Prozesse betreiben. |
| <a id="t04-004"></a>T04-004 | Technische Sitzung bei Transportverlust wieder aufnehmen. |
| <a id="t04-006"></a>T04-006 | Kontrollierten Redis-Ausfall und Rückkehr behandeln. |

## Optionale Anforderungen und Richtwerte

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Technische Anforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t04-001"></a>T04-001 | Passwortgeschützten Redis-Dienst in Entwicklung und isolierten Tests betreiben. |

## Designanforderungen

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Sicherheitsanforderungen und Datenschutz

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t04-005"></a>T04-005 | Realtime-Protokoll, Origin, Payload und technische Limits durchsetzen. |

## Abnahmekriterien und Prüfpflichten

Die folgenden beobachtbaren Kriterien sind Vorschläge zur Bestätigung. Ausführung und aktueller Status stehen in der [Anforderungsmatrix](REQUIREMENTS_MATRIX.md#task-04).

| Kennung | Rekonstruiertes Abnahmekriterium |
| --- | --- |
| [T04-001](#t04-001) | Lokale, getrennte Instanzen verwenden Prefixe, TTL und verwaltete Verbindungen. |
| [T04-002](#t04-002) | Liveness bleibt verfügbar, gemeinsame Readiness meldet Ausfall in den betroffenen Pfaden. |
| [T04-003](#t04-003) | Ein Raumereignis erreicht nur berechtigte Teilnehmende und funktioniert backendübergreifend. |
| [T04-004](#t04-004) | Ein separater Client kann die zulässige Sitzung fortsetzen. |
| [T04-005](#t04-005) | Ungültige Daten und fremde Räume werden abgelehnt. Labormodus bleibt produktionsseitig gesperrt. |
| [T04-006](#t04-006) | Unsafe Verbindungen werden kontrolliert beendet und nach Rückkehr ist zwischen Prozessen Verkehr möglich. |
| <a id="t04-007"></a>T04-007 | Die dokumentierte Laborprobe mit 50 Clients und getrennten Räumen besteht. |

## Abgrenzung und Übergaben

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Abhängigkeiten

REST/Health aus Task 03 und gemeinsame PostgreSQL-/Redis-Umgebung.

## Abgrenzung zu späteren Aufgaben

Öffentliche Multiplayer-Sessions, Match-Events mit vollständiger Wiederverbindungsarchitektur und Lobbys bleiben spätere Aufgaben. Der damalige Labormodus ist technisch.

## Fortschreibung

Die Kennungen bleiben bei Bestätigung oder Korrektur erhalten. Fehlende Originale und Änderungen werden nach den [Dokumentationsregeln](README.md) nachgetragen.
