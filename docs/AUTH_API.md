# Authentifizierungs-API

Alle Endpunkte liegen unter `/api/v1/auth` und liefern die bestehende API-Hülle mit Request-ID. JSON-Objekte verwenden strikte DTOs. Zustandsänderungen benötigen die exakte Web-Origin und den Header `X-Mindclash-Auth: 1`. Für Browseranfragen sind Cookie-Credentials erforderlich.

| Methode und Pfad                            | Eingabe und Ergebnis                                                                                                                |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| POST /register | `username`, `email`, `password`, `confirmPassword`, optional `language`. Neutrale Annahme mit 202 auch bei Namens- und Adresskonflikten. |
| POST /login | `identity`, `password`, optional `remember`. Nach Passwortprüfung folgen `challenge`, `username`, `step` und ein separates HttpOnly-Cookie für fünf Minuten. Nur bei `setup` kommt `secret` hinzu. Bei `verify` ist ein Faktor vorhanden. Unbestätigte Konten erhalten nach korrektem Passwort nur `step=email` und `email`. |
| POST /login/complete | `challenge`, `code` und das zugehörige Cookie. Bei Erfolg folgen Sitzungscookie und `user`, bei Einrichtung oder Verbrauch des letzten Ersatzcodes zusätzlich `recoveryCodes`. |
| GET /factor | Eigener Faktorstatus mit gültiger Spielersitzung. |
| POST /factor | `action` mit `verify` oder `confirm` und `code`. Für `setup` zum Gerätewechsel und für `renew` zusätzlich `password`. |
| GET /me                                     | Aktueller Kontodatensatz oder 401.                                                                                                  |
| POST /logout                                | Leeres JSON-Objekt. Endet idempotent und löscht den Cookie.                                                                         |
| POST /logout-all, /logout-others            | Leeres JSON-Objekt. Beendet alle beziehungsweise alle anderen Sitzungen.                                                            |
| GET /sessions                               | Eigene aktive Sitzungen mit Erstellungs-, Aktivitäts- und Ablaufzeit.                                                               |
| DELETE /sessions/:sessionId                 | Beendet eine eigene Sitzung. Fremde oder fehlende IDs liefern 404.                                                                  |
| POST /verify-email | `email` und sechsstelliger `code` oder ein noch gültiger alter Link mit `token`. Nach Erfolg erneut anmelden. |
| POST /correct-email | `email`, `password`, `newEmail`. Nur für unbestätigte Registrierungen. |
| POST /resend-verification, /forgot-password | `email`. 202 mit neutraler Bestätigung.                                                                                             |
| POST /reset-password                        | `token`, `password`, `confirmPassword`. Widerruft alle bestehenden Sitzungen.                                                       |
| POST /change-password                       | Gültige Sitzung, `currentPassword`, `password`, `confirmPassword`. Widerruft alle bestehenden Sitzungen.                            |

Sitzungstokens werden als HttpOnly-Cookie übertragen. Reset-Links und E-Mail-Codes gehen an das Postfach. Einrichtungsschlüssel und Ersatzcodes in Antworten sind vertraulich und dürfen weder protokolliert noch zwischengespeichert werden.

## HOST-04 · Verfügbarkeit des Mailversands

`GET /api/v1/auth/mail-status` antwortet ohne Authentifizierung und mit `Cache-Control: no-store`. `data.available` ist ein boolescher Wert. Die Antwort enthält keine Kontoinformationen, keine Anbieterdaten und keine Fehlermeldungen des Mailservers. Die Anwendung prüft vor der Eingabe bei Registrierung, Passwortwiederherstellung und erneuter Bestätigung die Verbindung und, soweit konfiguriert, die SMTP-Anmeldung. Die Bestätigung über einen bereits erhaltenen Link und die normale Anmeldung sind vom Versand unabhängig.

Parallele Anfragen verwenden dieselbe Prüfung. Der Server speichert erfolgreiche Ergebnisse 60 Sekunden, fehlgeschlagene zehn Sekunden. Ein Zustellfehler verwirft den zwischengespeicherten Erfolg. Die Registrierung kontrolliert die Verfügbarkeit auch serverseitig vor dem Anlegen eines Kontos. Eine erfolgreiche Verbindungsprüfung bestätigt weder den Absender beim Anbieter noch eine tatsächliche Zustellung. Zur Kontoaktivierung wird der E-Mail-Code oder ein noch gültiger früherer Link benötigt.
