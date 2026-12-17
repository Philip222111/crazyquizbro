# LOGIN · Verbindliche Anmeldung in zwei Schritten

[Originalauftrag](sources/LOGIN_2FA.txt) vom 17. Dezember 2026 · [Abnahme mit abschliessender Checkliste](../acceptance/LOGIN_2FA.md)

Ausgangsbasis `6c615bb`. Die Nummern folgen den Abschnitten des Originalauftrags. Er ersetzt die frühere Beschränkung der Zwei-Faktor-Anmeldung auf privilegierte Rollen. Die Gastfunktion bleibt auf ihre bisherigen Rechte begrenzt. Gültige, bereits mit einem zweiten Faktor bestätigte Sitzungen bleiben erhalten. Für die freiwillige Geräteausnahme wird die strengere Variante gewählt. Jede neue Anmeldung benötigt einen zweiten Nachweis.

## Checkliste vor dem Umbau

✅ vorhanden · ⚠️ teilweise vorhanden · ❌ fehlt

| ID | Anforderung | Stand vor Umsetzung |
| --- | --- | --- |
| LOGIN-01 | Einstieg, Sitzungsprüfung, Hauptmenü | ⚠️ Getrennte Links im Kontomenü, automatische Erkennung vorhanden |
| LOGIN-02 | Registrierung, Validierung, sichere Speicherung, Bestätigung | ⚠️ Argon2id und unbestätigte Konten vorhanden, Link statt Code |
| LOGIN-03 | Einmalcode, Ablauf, Fehlversuche, Versandpause, Korrektur, Vorbelegung | ❌ |
| LOGIN-04 | Anmeldedaten, neutrale Fehler, unbestätigte Konten, Zugriffssperre | ⚠️ Passwortprüfung vor Fehlermeldung, direkte Sitzung |
| LOGIN-05 | Ersteinrichtung für alle, QR, Schlüssel, Nachweis, Ersatzcodes | ❌ Nur privilegierte Rollen mit manueller Einrichtung |
| LOGIN-06 | Folgeanmeldung mit TOTP oder Einmalersatz | ❌ Kein verpflichtender Schritt |
| LOGIN-07 | Passwort, verlorener Faktor, Meldungen und Widerruf | ⚠️ Reset und Widerruf vorhanden, Ersatz bisher für privilegierte Rollen |
| LOGIN-08 | Sitzungen, Schutzschichten, serverseitige Rechte | ⚠️ Sitzungsgrenzen, Redis, Herkunftsprüfung, Prisma und Browserrichtlinien vorhanden |
| LOGIN-09 | Gestaltung, Bedienung, Fokus, Übersetzungen | ⚠️ Fehlende Zwischenzustände |
| LOGIN-10 | Drei vollständige Benutzerwege | ❌ |
| LOGIN-11 | Analyse, sichere Migration, isolierte Prüfungen | ⚠️ Testbasis vorhanden |
| LOGIN-12 | Abschlussbericht und Nachweise | ❌ |

Priorität hoch haben die Trennung von Passwort und Spielzugriff, die Einmalverwendung der Nachweise und der Bestandsschutz. Danach folgen E-Mail-Korrektur, Wiederherstellung, Benachrichtigungen und Bedienung. Grundlage sind die OWASP Cheat Sheets zu Authentication, Multifactor Authentication und Session Management.
