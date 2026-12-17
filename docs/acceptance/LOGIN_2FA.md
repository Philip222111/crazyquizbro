# LOGIN · Konto, Anmeldung und Wiederherstellung

Stand 17. Dezember 2026 · Entwicklungsbranch `feat/quality-overhaul` · [Originalauftrag](../requirements/sources/LOGIN_2FA.txt) · [Vorherige Checkliste](../requirements/TASK_LOGIN_2FA.md)

**Lokale Abnahme mit isolierten Konten.** Eine Freigabe der produktiven Umgebung steht aus. Die Prüfung umfasst React, den gemeinsamen Datenvertrag, NestJS, HTTP und Socket.IO, PostgreSQL mit Prisma, Redis, Mailversand und die Tests. Grundlage sind die OWASP Cheat Sheets zu [Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html), [Multifactor Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html) und [Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html). Die Zuordnung ist eine interne Bewertung.

## Ausgangslage und Prioritäten

Bei `6c615bb` gab es bereits Argon2id, serverseitige Sitzungen, E-Mail-Links, Passwort-Reset, eine Rollenprüfung, Rate Limiting, verschlüsselte Faktoren für privilegierte Rollen und eine Gastfunktion. Vor dem Umbau liefen 122 Unit-Tests und acht Prüfungen aus den Bereichen Konto und Faktor. Die Priorität bewertet Risiken und Lücken gegenüber dem neuen Auftrag.

| Priorität | Befund | Umsetzung |
| --- | --- | --- |
| Hoch | Das Passwort genügte für eine Spielersitzung. Der zweite Faktor sicherte privilegierte Rechte separat. | Eigene kurzlebige Anmeldeanforderung. Nur der erfolgreiche zweite Nachweis eröffnet die Kontositzung. HTTP und Socket.IO verwenden die serverseitige Prüfung. |
| Hoch | Alte reine Passwortsitzungen und parallele Anmeldeversuche mussten beim Übergang berücksichtigt werden. | Prüfung des Faktorzeitpunkts, Bindung an Kontostand und Browser, Zeilensperre und einmaliger Verbrauch in der Transaktion. |
| Hoch | Ohne bestätigten Gerätewechsel oder beim Verbrauch des letzten Ersatzcodes konnte der Besitzer den Zugang verlieren. | Alter Faktor bleibt bis zur Bestätigung aktiv. Bei der Anmeldung mit dem letzten Ersatzcode gibt es einmalig einen frischen Satz. Passwort-Reset erhält den Faktor. |
| Mittel | Die Registrierung hatte einen Link, keinen kurzen Zahlencode mit eigenem Versuchszähler und Korrekturweg. | Adressgebundener Code, begrenzte Laufzeit, Sperre, erneuter Versand, Passwortprüfung zur Korrektur und Wiederaufnahme. |
| Mittel | Die bisherige Passwortprüfung erfasste einige häufige und triviale Passwörter nicht. | Gemeinsame Regeln für neue Passwörter, Beibehaltung vorhandener Hashes. Eine umfassende Liste kompromittierter Passwörter fehlt weiterhin. |
| Mittel | Gerätewechsel und Verwendung von Ersatzcodes benötigten Benachrichtigungen und konsistenten Widerruf. | Zwei weitere Mailtypen, Ereignisse ohne Klartextcodes, Sitzungswiderruf und Bereinigung offener Anmeldungen. |
| Bedienung | Einrichtung per Hand, fehlende Übergänge im Anmeldeformular und ein deutschsprachiger Zwischenzustand in den Einstellungen | Lokaler QR-Code, manueller Schlüssel, Sicherungsansicht, Korrektur und Rückweg, übersetzte Zustände und mobile Abläufe. |

## Geändertes Verhalten

- Registrierung und E-Mail-Bestätigung melden niemanden automatisch an. Der Server erzeugt sechs Ziffern mit kryptografischem Zufall und speichert einen adressgebundenen HMAC-SHA-256 mit eigenem Kontext. Der Code gilt zehn Minuten und für maximal fünf Fehlversuche. Ein neuer Code ersetzt den vorherigen. Bestehende Bestätigungslinks bleiben bis zum Ablauf oder Ersatz verwendbar.
- Die Anmeldung akzeptiert E-Mail oder den bisherigen Benutzernamen. Nach korrektem Passwort kann ein unbestätigtes Konto die Verifizierung fortsetzen. Ein bestätigtes Konto erhält auf `POST /api/v1/auth/login` den nächsten Schritt mit Kennung und separatem HttpOnly-Cookie. Beim ersten Mal erhält es auch einen Einrichtungsschlüssel. Die Anforderung gilt fünf Minuten und lässt fünf Fehlversuche zu. Der Server kontrolliert zusätzlich per Redis die Häufigkeit pro IP und Kennung.
- `POST /api/v1/auth/login/complete` prüft die Anforderung, den Kontostand und den zweiten Nachweis. Die TOTP-App verwendet SHA-1, sechs Stellen und 30 Sekunden mit einem Toleranzfenster von je einem Schritt. Bereits verbrauchte und ältere Zeitschritte werden abgewiesen. AES-256-GCM bindet den verschlüsselten Schlüssel an das Konto. `qrcode.react` 4.2.0 erzeugt die Grafik im Browser ohne externen QR-Dienst.
- Zehn zufällige Ersatzcodes mit je 128 Bit werden einmal angezeigt. Die Datenbank enthält nur SHA-256-Hashes. Nach einer Anmeldung per Ersatzcode enden andere Sitzungen. In den Kontoeinstellungen kann der Besitzer mit Passwort und zweitem Nachweis einen neuen Authenticator einrichten. Nach Bestätigung gelten dessen Schlüssel und neue Codes. Die alten Codes funktionieren dann nicht mehr.
- Bei der regulären Sitzung gelten 30 Minuten Inaktivität und maximal zwölf Stunden. „Angemeldet bleiben“ erlaubt sieben Tage Inaktivität und maximal 30 Tage. Jede neue Anmeldung erfordert den zweiten Faktor. Privilegierte Rechte erfordern nach acht Stunden einen neuen Nachweis. Der absichtlich eingeschränkte Gastmodus bleibt verfügbar.
- Alte und neue Authentifizierungswege verwenden gemeinsame Dienste für Faktoren, Sitzungen und Mailversand. Die Tests nutzen isolierte Konten mit realer Codeprüfung. Es gibt keinen Produktivzugang über die Testhilfen.

## Betrieb und Freigabe

1. Lokal erzeugt `corepack pnpm env:init` die Ersteinrichtung. Vorhandene Konfigurationen prüfen und bestehende Schlüssel schützen. Für isolierte Tests die Dienste mit `corepack pnpm infra:test:up` starten, das Projekt mit `corepack pnpm build` bauen und `corepack pnpm test:auth`, `corepack pnpm test:factor` sowie `corepack pnpm test:profiles` ausführen. Testdatenbank, Redis-Namensraum und Mailpit getrennt vom Betrieb halten.
2. Vor dem Rollout Datenbank und Schlüssel gesichert wiederherstellbar machen. Für alle Instanzen dieselben Dienste und ein synchronisiertes Zeitnormal verwenden. `DATABASE_URL`, `REDIS_URL`, `REDIS_KEY_PREFIX` und für gemeinsam genutzte allgemeine HTTP-Limits `RATE_LIMIT_SHARED=true` prüfen.
3. `AUTH_TOTP_KEY` muss exakt 32 zufällige Bytes in kanonischem Base64 enthalten. Dieser Schlüssel schützt TOTP und authentifiziert die E-Mail-Codes. Dauerhaft im Secret Store sichern und auf allen Instanzen identisch halten. Ein unvorbereiteter Austausch macht vorhandene Faktoren unlesbar. Eine spätere Rotation erfordert eine kontrollierte Umschlüsselung.
4. `NODE_ENV=production`, TLS, `AUTH_SMTP_URL`, `AUTH_MAIL_FROM` und `AUTH_WEB_ORIGIN` konfigurieren. Den Web-Ursprung in `CORS_ORIGINS` bzw. `WEB_ORIGIN` und `WEBSOCKET_ALLOWED_ORIGINS` exakt freigeben. Den vorgesehenen Proxy mit `VITE_API_URL=same-origin` und HTTPS prüfen. Auth-Antworten von Proxy-Caches sowie Request- und Response-Aufzeichnungen ausnehmen.
5. Die Migration `202612170001_login_proof` ergänzt `AuthenticationToken.sentAt`, `attempts` und die Tabelle `LoginChallenge` mit Ablaufindex und Fremdschlüssel. Sie löscht keine Spiel- oder Kontodaten. Vor Umstellung der Anwendungsprozesse `corepack pnpm --filter @mindclash/server exec prisma migrate deploy` ausführen, wie in `render.yaml` vorgesehen. Web und API gemeinsam umstellen, alte Instanzen und alte Client-Bundles aus dem Verkehr nehmen. Die erste Login-Antwort hat sich geändert. Bei Problemen Zugang sperren und vorwärts korrigieren, damit keine alte Instanz reine Passwortsitzungen ausstellt.
6. Vor Produktionsfreigabe Zustellung an reale Postfächer, TLS, SPF/DKIM/DMARC, Zeitabgleich, Proxy- und Cookieverhalten, QR-Scan auf echten Geräten, Wiederanmeldung bestehender Konten und Wiederherstellung aus einem Backup in der Zielumgebung prüfen. Das persönliche Konto und dessen Redaktionsrechte wurden nicht verwendet.

## Grenzen der Abnahme

- Der Versand erfolgt asynchron mit bis zu acht parallelen Sendungen je Prozess. Ein Ausfall nach erfolgreicher Verbindungsprüfung kann die Zustellung verhindern. Es gibt keine dauerhafte Versandwarteschlange. Fehler überwachen und Zustellung mit Wiederholungsstrategie absichern.
- Ohne Authenticator und ohne verbliebene Ersatzcodes gibt es keine automatische Rücksetzung der 2FA per E-Mail. Für diesen Fall fehlt ein geprüfter manueller Identitätsnachweis. Geht die Antwort mit neuen Codes nach erfolgreicher Speicherung verloren, lassen sie sich bei vorhandenem Faktor in den Einstellungen neu erzeugen.
- Die lokale Passwortsperrliste ersetzt keine aktuelle vollständige Prüfung auf kompromittierte Kennwörter. TOTP bietet keinen Phishing-Schutz wie ein an die Website gebundener Passkey. Eine optionale Ausnahme für vertraute Geräte wurde bewusst ausgelassen. Eine gesonderte Risikobewertung laufender Sitzungen ist nicht implementiert.
- Die Prüfung deckt ausgewählte Logausgaben, Serverfunktionen und Chromium ab. Externe Logs, alle Angriffsvarianten, reale Mailprovider, Safari, Firefox, physische Geräte, Lastspitzen und die komplette private Trainingssammlung wurden in dieser Abnahme nicht verifiziert. Die Ergebnisse sind keine externe Sicherheitszertifizierung.

## Ausgeführte Prüfungen

Einzellaufzahlen sind wegen Überschneidungen nicht zu addieren. Die Tests verwendeten Node 24, eigene PostgreSQL-Schemas, getrennte Redis-Schlüssel, Mailpit und Chromium. Die Migrationen wurden im Testsystem angewandt. Persönliche Daten und Produktivsysteme blieben unberührt.

| Bereich | Ergebnis und Umfang |
| --- | --- |
| Lint, Typprüfung und Build | `corepack pnpm lint`, `typecheck` und `build` erfolgreich. Rollup meldete Hinweise zu Kommentaren in Zod. |
| Unit-Tests | `node scripts/quality-release.mjs full` mit lokalem privatem Fragenbestand, 123 von 123 erfolgreich. |
| Abhängigkeiten | Der Audit-Lauf meldete unter 501 berücksichtigten Abhängigkeiten keine bekannten Schwachstellen. |
| Anmeldung | `corepack pnpm test:auth` mit 12 von 12 erfolgreich. Zwei API-Prozesse, paralleler Codeverbrauch, Neuanmeldung, Cookiegrenzen, alte Sitzung, Kontowechsel, SMTP-Ausfall, Reset, Abbruch vor Zustellung der Anfrage, Neustarts, Logout und letzter Ersatzcode. |
| Mobil und QR | Der Anmeldelauf umfasst 320 Pixel mit reduzierter Bewegung, Einfügen, Enter, Rückweg und axe bei der Einrichtung. Bei 360 Pixeln liefen alle sechs Sprachen von Registrierung bis Menü. Zusätzlich wurde in einem temporären Prüflauf der gerenderte QR-Code lokal mit ZXing-C++ ausgelesen und mit dem manuellen Schlüssel, Kontonamen und allen TOTP-Parametern abgeglichen. |
| Konto und Berechtigungen | 15 von 15 im gemeinsamen Integrationslauf für Anmeldeanforderungen, Faktoren, Kontowechsel, Profile und Administration. Drei Faktortests mit dem ergänzten Wiederherstellungsweg erneut erfolgreich. Zwei weitere Migrationsfälle und der Test der sozialen Schutzfunktionen erfolgreich. |
| Browser und Übersetzungen | Drei Browserprüfungen zu Administration, Authentifizierung und Profil erfolgreich. Fünf Sprachen und die Profilansicht im ersten Seitenlauf erfolgreich. Englisch nach Übersetzung des zwischenzeitlichen Ladehinweises erneut erfolgreich, inklusive zwölf direkter Seitenaufrufe und Kontosicherheit. |
| Mail | Zwei Sprachtests erfolgreich. Neun Vorlagen in sechs Sprachen in Mailpit überprüft. Der erste Versuch verschickte neun Mails gleichzeitig und überschritt die Transportgrenze. Die Wiederholung nutzt zwei Gruppen. |
| Hosting und Bedienung | Vier lokale Web-Build-Tests und sechs Browserprüfungen zu Browserrichtlinien, Navigation, Sprache, Dialogen, Einstellungen und Audio erfolgreich. |
| Training nach der Anmeldung | Ein vollständiger Bot-Duell-Test mit lokalem privatem Paket über fünf Runden, Wertung, Wiederholung und vier Breiten von 320 bis 1440 Pixeln erfolgreich. Die Favoritenschaltfläche wartet jetzt auf Konto und Profil, auch bei gezielt verzögerter Antwort. |

Mehrere Trainingsläufe hatten zuvor wechselnde Zeitüberschreitungen. Ein Diagnoseversuch protokollierte beim Matchstart HTTP 429 mit 35 Sekunden Restwartezeit. Drei automatisierte Browserkontexte und die API-Hilfen teilen eine lokale IP-Adresse. Im abschliessenden Lauf galt deshalb für diesen Test wie im Mehrseitentest ein allgemeines Limit von 350 Anfragen pro Minute. Das Produktionslimit von standardmässig 120 und alle gesonderten Authentifizierungslimits blieben unangetastet. Vor der Freigabe die Client-IP-Ermittlung am realen Proxy und eine gemeinsam genutzte IP unter Last prüfen.

## Abschliessende Checkliste

✅ im Projekt umgesetzt · ⚠️ teilweise oder bewusst eingeschränkt · ❌ fehlend oder fehlerhaft. Der Status bewertet den Code. Die tatsächlich ausgeführten Prüfungen stehen in der Testtabelle.

| ID | Anforderung | Status | Nachweis oder Grenze |
| --- | --- | --- | --- |
| 01.01 | Sign In und Create Account als getrennte Optionen | ✅ | Getrennte Links auf der Startseite |
| 01.02 | Bestehende gültige Sitzungen automatisch erkennen | ✅ | AuthProvider liest die Sitzung beim Laden |
| 01.03 | Bereits angemeldete Spieler direkt ins Hauptmenü weiterleiten | ✅ | Automatisch zum Menü oder zum zulässigen internen Ziel |
| 02.01 | Username, E-Mail, Passwort und Passwortbestätigung | ✅ | Registrierungsformular und DTO |
| 02.02 | Eingaben clientseitig und serverseitig validieren | ✅ | Gemeinsame Regeln, Formular und striktes Zod-Schema |
| 02.03 | Doppelte Accounts verhindern | ✅ | Normalisierung und Datenbankindizes, neutrale Antwort |
| 02.04 | Sichere Passwortanforderungen implementieren | ⚠️ | 8 bis 128 mit MFA, lokale Sperrliste, kein umfassender Datenleckabgleich |
| 02.05 | Passwörter sicher mit einem geeigneten Hashverfahren speichern | ✅ | Argon2id mit 19 MiB, zwei Durchläufen und Parallelität 1 |
| 02.06 | Account zunächst als unbestätigt erstellen | ✅ | PENDING_VERIFICATION |
| 02.07 | Bestätigungscode per E-Mail versenden | ✅ | Code in der gewählten Sprache |
| 02.08 | Keine automatische vollständige Anmeldung nach der Registrierung | ✅ | Keine Sitzung nach Registrierung oder E-Mail-Code |
| 03.01 | Sechsstelligen Bestätigungscode verwenden | ✅ | Zufällig, führende Nullen erlaubt |
| 03.02 | Begrenzte Gültigkeitsdauer und einmalige Verwendung | ✅ | Zehn Minuten, transaktionaler Verbrauch |
| 03.03 | Erneutes Versenden mit Cooldown ermöglichen | ✅ | 60 Sekunden für erneuten Versand an dieselbe Adresse |
| 03.04 | Fehlversuche begrenzen | ✅ | Fünf Versuche und zusätzliche Redis-Limits |
| 03.05 | Änderung der E-Mail-Adresse ermöglichen | ✅ | Korrektur mit Passwort vor Aktivierung, später gesonderter Bestätigungslink |
| 03.06 | Nach erfolgreicher Verifizierung eine Bestätigung anzeigen | ✅ | Status im Anmeldeformular |
| 03.07 | Anschliessend zum Sign-In-Bildschirm weiterleiten | ✅ | Direkt nach Erfolg |
| 03.08 | E-Mail-Adresse automatisch vorausfüllen | ✅ | Adresse einmalig aus dem Speicher des AuthProviders |
| 04.01 | Anmeldung über E-Mail und Passwort | ✅ | E-Mail oder bisheriger Benutzername |
| 04.02 | Zugangsdaten serverseitig überprüfen | ✅ | Argon2id im Backend |
| 04.03 | Einheitliche Fehlermeldungen verwenden | ✅ | Gleiche Meldung für ungültige Zugangsdaten |
| 04.04 | Unbestätigte Accounts zur E-Mail-Verifizierung führen, nachdem das Passwort geprüft wurde | ✅ | Schritt email erst nach Passwortprüfung |
| 04.05 | Forgot Password und Stay signed in anbieten | ✅ | Passwort vergessen und längere Sitzung |
| 04.06 | Vor abgeschlossener 2FA keinen vollständigen Spielzugriff gewähren | ✅ | Eigene Tabelle und separates Cookie bis zum zweiten Nachweis |
| 05.01 | Beim ersten erfolgreichen Login verpflichtend einrichten | ✅ | Alle regulären Konten ohne bestehenden Faktor |
| 05.02 | Standardisierte TOTP-Authenticator-Apps unterstützen | ✅ | TOTP per otpauth, physischer App-Test offen |
| 05.03 | QR-Code und manuellen Einrichtungsschlüssel anzeigen | ✅ | Lokale QR-Grafik zusätzlich decodiert und verglichen |
| 05.04 | Sechsstelligen Authenticator-Code bestätigen lassen | ✅ | Sechs Stellen, serverseitige Zeitprüfung |
| 05.05 | 2FA erst nach erfolgreicher Bestätigung aktivieren | ✅ | Abbruch vor Bestätigung lässt den Faktor inaktiv |
| 05.06 | Wiederherstellungscodes generieren und einmalig anzeigen | ✅ | Zehn Einmalcodes, keine erneute Klartextabfrage |
| 05.07 | Sichere Speicherung der 2FA-Geheimnisse gewährleisten | ✅ | AES-256-GCM mit Kontobindung und externem Schlüssel |
| 05.08 | Anschliessend direkt ins Hauptmenü weiterleiten | ✅ | Nach Bestätigung der Codesicherung |
| 06.01 | E-Mail und Passwort überprüfen | ✅ | Auch bei Folgeanmeldung |
| 06.02 | Anschliessend 2FA-Code abfragen | ✅ | Zweiter Schritt nach Passwortprüfung |
| 06.03 | Ungültige, abgelaufene und bereits verwendete Codes ablehnen | ✅ | Zeitfenster, monotoner Zeitschritt und Sperre pro Nutzer |
| 06.04 | Wiederherstellungscodes als Alternative anbieten | ✅ | Transaktional verbrauchter Ersatzcode |
| 06.05 | Optional vertrauenswürdige Geräte für 30 Tage unterstützen | ⚠️ | Bewusste Entscheidung gegen eine Geräteausnahme |
| 06.06 | Bei neuen Geräten oder verdächtigen Anmeldungen erneut 2FA verlangen | ⚠️ | Jede Neuanmeldung benötigt einen zweiten Faktor. Keine gesonderte Anomalieerkennung |
| 07.01 | Sichere Passwort-zurücksetzen-Funktion überprüfen | ✅ | Generische Antwort, Link mit Zufallstoken im URL-Fragment |
| 07.02 | Zeitlich begrenzte, einmalig verwendbare Reset-Tokens | ✅ | 30 Minuten und transaktionaler Einmalverbrauch |
| 07.03 | Bestehende 2FA nach Passwortänderung beibehalten | ✅ | Faktor bleibt beim Passwortwechsel und Reset erhalten |
| 07.04 | Sichere Wiederherstellung bei verlorenem Authenticator | ⚠️ | Mit Ersatzcode und bestätigtem Wechsel. Vollständiger Verlust bleibt offen |
| 07.05 | Sicherheitsrelevante Änderungen per E-Mail melden | ✅ | Neun Mailvorlagen lokal geprüft, externe Zustellung offen |
| 07.06 | Alte Sitzungen bei sicherheitsrelevanten Änderungen widerrufen | ✅ | Reset und Passwortwechsel beenden alle Sitzungen, Faktorwechsel die anderen |
| 08.01 | Sichere Session- und Token-Verwaltung | ✅ | Zufällige Tokens, Hashes in PostgreSQL, HttpOnly und Secure im Betrieb |
| 08.02 | Ablauf und Erneuerung von Sitzungen überprüfen | ✅ | Inaktivitätsgrenze, absolute Frist und Aktualisierung der letzten Aktivität |
| 08.03 | Logout muss die Sitzung zuverlässig ungültig machen | ✅ | Serverwiderruf und Löschen der Cookies |
| 08.04 | Rate Limiting gegen zu viele Anmeldeversuche | ✅ | Redis-Zähler, Versuchszähler und begrenzte Passwortberechnungen |
| 08.05 | Schutz vor Account Enumeration | ✅ | Neutrale Antworten und Dummy-Hash, keine Garantie gleicher Antwortzeiten |
| 08.06 | Schutz vor CSRF, XSS und SQL-Injection entsprechend der Architektur | ✅ | Origin, eigener Header, SameSite, CSP, React und parametrisierte Abfragen. Kein externer Sicherheitstest |
| 08.07 | Keine Passwörter, Tokens oder Geheimnisse in Logs speichern | ⚠️ | Stichproben der Backend-Logs, externe Protokolle offen |
| 08.08 | Keine sensiblen Daten im Client hinterlegen | ✅ | Sitzungsgeheimnis nur im HttpOnly-Cookie. Eingaben und Einrichtungscodes vorübergehend im Speicher |
| 08.09 | Sämtliche Zugriffsberechtigungen serverseitig prüfen | ✅ | AuthGuard, Kontobindung, Rollen und Socket-Prüfung |
| 08.10 | Geschützte Spielinhalte erst nach vollständig abgeschlossener Authentifizierung freigeben | ✅ | Vollständiger Nachweis für Kontoinhalte, bestehende Gastrechte separat |
| 09.01 | Bestehenden visuellen Stil des Spiels beibehalten | ✅ | Bestehende Karten, Farben und Schaltflächen |
| 09.02 | Einheitliche Buttons, Eingabefelder und Fehlermeldungen | ✅ | Gemeinsame Formular-, Passwort- und Codefelder |
| 09.03 | Ladeanimationen während Serveranfragen | ✅ | Ladestatus mit Bewegung gemäss Systemeinstellung |
| 09.04 | Mehrfaches Absenden verhindern | ✅ | Sofortige Sperre im Hook und deaktivierte Buttons |
| 09.05 | Passwort anzeigen und ausblenden ermöglichen | ✅ | Passwortfeld mit Sichtbarkeitsschalter |
| 09.06 | Enter-Taste zum Bestätigen unterstützen | ✅ | Natives Absenden und Browsertest |
| 09.07 | Automatischen Fokus und Tab-Navigation unterstützen | ⚠️ | Autofokus, native Reihenfolge und Fokus auf den Sicherungscodes. Keine vollständige manuelle Tastaturprüfung |
| 09.08 | Einfügen eines vollständigen sechsstelligen Codes ermöglichen | ✅ | Ein Feld mit Einfügebehandlung, mobil geprüft |
| 09.09 | Zurück-Navigation sinnvoll gestalten | ✅ | Rückweg aus der Einrichtung geprüft |
| 09.10 | Keine Endlosschleifen oder unnötigen Zwischenschritte | ✅ | Geprüfte Standardwege mit interner Zielauswahl |
| 09.11 | Verständliche Fehler- und Erfolgsmeldungen | ✅ | Fehler, Bestätigungen und Ablaufhinweis |
| 09.12 | Bestehendes Übersetzungssystem berücksichtigen | ✅ | en, de, fr, it, es und pt für UI und Mail |
| 10.01 | Neuer Spieler | ✅ | Mobile Registrierung, E-Mail, Anmelden, Einrichtung, Codesicherung und Menü |
| 10.02 | Bestehender Spieler | ✅ | Folgeanmeldung mit zweitem Nachweis |
| 10.03 | Spieler mit gültiger Sitzung | ✅ | Sitzungserkennung und Weiterleitung im Browser |
| 11.01 | Analysiere zuerst das bestehende System vollständig | ✅ | Bestandsaufnahme ab 6c615bb |
| 11.02 | Erstelle eine Checkliste mit allen Anforderungen | ✅ | Originalpunkte nach Abschnitt nummeriert |
| 11.03 | Kennzeichne jeden Punkt mit | ✅ | Diese Tabelle und die Ausgangsbewertung |
| 11.04 | Priorisiere Sicherheitsprobleme nach Schweregrad | ✅ | Befundtabelle mit Prioritäten |
| 11.05 | Behebe gefundene Probleme im bestehenden Code | ✅ | Änderungen und Grenzen oben aufgeführt |
| 11.06 | Ergänze fehlende Funktionen | ✅ | Registrierung, Nachweise und Kontoeinstellungen |
| 11.07 | Entferne redundante oder widersprüchliche Logik | ✅ | Gemeinsame Dienste und Formulare, alte Linkkompatibilität erhalten |
| 11.08 | Beschädige keine bestehenden Accounts, Spielstände oder Inventare | ✅ | Additive Änderungen und Migrationstests mit isolierten Beständen. Keine produktive Inventur |
| 11.09 | Führe erforderliche Datenbankänderungen über sichere Migrationen durch | ✅ | Prisma-Migration 202612170001_login_proof |
| 11.10 | Verwende keine Mock-Daten oder vorgetäuschten Authentifizierungen im Produktivsystem | ✅ | Echte Faktoren im isolierten System, keine produktiven Hilfszugänge |
| 11.11 | Ergänze automatisierte Tests und überprüfe alle beschriebenen Abläufe in einer isolierten Testumgebung | ✅ | Browser- und Integrationsprüfungen laut Testtabelle |
| 11.12 | Überprüfe auch Fehlerfälle, abgebrochene Registrierungen, Verbindungsabbrüche und Neustarts | ✅ | Abgebrochene Einrichtung, Netzfehler, Datenpersistenz und API-Neustart |
| 12.01 | Eine Übersicht über den ursprünglichen Zustand | ✅ | Ausgangslage |
| 12.02 | Alle gefundenen Probleme und deren Priorität | ✅ | Prioritätentabelle |
| 12.03 | Alle vorgenommenen Änderungen | ✅ | Geändertes Verhalten und Fachunterlagen |
| 12.04 | Eine Liste der bearbeiteten Dateien | ✅ | Dateiverzeichnis am Ende |
| 12.05 | Die Ergebnisse der ausgeführten Tests | ✅ | Prüftabelle mit Wiederholungen |
| 12.06 | Noch erforderliche Konfigurationen und Umgebungsvariablen | ✅ | Betrieb und Freigabe |
| 12.07 | Verbleibende Risiken und offene Punkte | ✅ | Grenzen der Abnahme |
| 12.08 | Eine abschliessende Checkliste aller Anforderungen | ✅ | Diese Tabelle |

## Bearbeitete Dateien

81 Dateien im Vergleich zu `6c615bb`.

- `README.md`
- `apps/server/prisma/migrations/202612170001_login_proof/migration.sql`
- `apps/server/prisma/schema.prisma`
- `apps/server/src/auth/account-changes.ts`
- `apps/server/src/auth/accounts.ts`
- `apps/server/src/auth/auth.controller.ts`
- `apps/server/src/auth/auth.dto.ts`
- `apps/server/src/auth/auth.module.ts`
- `apps/server/src/auth/email-proof.ts`
- `apps/server/src/auth/factor-crypto.ts`
- `apps/server/src/auth/factor.service.ts`
- `apps/server/src/auth/login-proof.ts`
- `apps/server/src/auth/mail.service.ts`
- `apps/server/src/auth/mail/de.ts`
- `apps/server/src/auth/mail/en.ts`
- `apps/server/src/auth/mail/es.ts`
- `apps/server/src/auth/mail/fr.ts`
- `apps/server/src/auth/mail/it.ts`
- `apps/server/src/auth/mail/pt.ts`
- `apps/server/src/auth/security.ts`
- `apps/server/src/auth/sessions.ts`
- `apps/server/src/profiles/profiles.service.ts`
- `apps/web/package.json`
- `apps/web/src/app/CoreOnlinePages.tsx`
- `apps/web/src/app/CoreWorlds.tsx`
- `apps/web/src/app/FlightDeck.tsx`
- `apps/web/src/auth/AuthFields.tsx`
- `apps/web/src/auth/AuthPage.tsx`
- `apps/web/src/auth/AuthProvider.tsx`
- `apps/web/src/auth/EmailVerification.tsx`
- `apps/web/src/auth/FactorSettings.tsx`
- `apps/web/src/auth/IdentitySettings.tsx`
- `apps/web/src/auth/LoginFactor.tsx`
- `apps/web/src/auth/ProofFields.tsx`
- `apps/web/src/auth/auth-api.ts`
- `apps/web/src/auth/auth.css`
- `apps/web/src/i18n/locales/de.ts`
- `apps/web/src/i18n/locales/en.ts`
- `apps/web/src/i18n/locales/es.ts`
- `apps/web/src/i18n/locales/fr.ts`
- `apps/web/src/i18n/locales/it.ts`
- `apps/web/src/i18n/locales/pt.ts`
- `apps/web/src/profiles/ProfileSettings.tsx`
- `apps/web/src/universe/preferences.ts`
- `docs/AUTHENTICATION.md`
- `docs/AUTH_API.md`
- `docs/AUTH_SECURITY.md`
- `docs/AUTH_TESTING.md`
- `docs/AUTH_THREAT_MODEL.md`
- `docs/SESSION_MANAGEMENT.md`
- `docs/acceptance/LOGIN_2FA.md`
- `docs/requirements/README.md`
- `docs/requirements/REQUIREMENTS_MATRIX.md`
- `docs/requirements/TASK_LOGIN_2FA.md`
- `docs/requirements/sources/LOGIN_2FA.txt`
- `package.json`
- `packages/shared/src/auth.ts`
- `pnpm-lock.yaml`
- `tests/account-changes.integration.mjs`
- `tests/account-names.test.mjs`
- `tests/admin.browser.mjs`
- `tests/admin.integration.mjs`
- `tests/auth-fixture.mjs`
- `tests/auth.browser.mjs`
- `tests/auth.integration.mjs`
- `tests/factor-fixture.mjs`
- `tests/factor.integration.mjs`
- `tests/locales.integration.mjs`
- `tests/localized-routes.browser.mjs`
- `tests/login-browser-fixture.mjs`
- `tests/login.browser.mjs`
- `tests/login.integration.mjs`
- `tests/player-showcase.browser.mjs`
- `tests/private-english-training.browser.mjs`
- `tests/private-training.browser.mjs`
- `tests/profile-fixture.mjs`
- `tests/profiles.browser.mjs`
- `tests/profiles.integration.mjs`
- `tests/quality-abuse.integration.mjs`
- `tests/question-fixture.mjs`
- `tests/training.browser.mjs`
