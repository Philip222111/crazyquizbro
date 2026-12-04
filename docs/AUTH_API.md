# Authentifizierungs-API

Alle Endpunkte liegen unter `/api/v1/auth` und liefern die bestehende API-Hülle mit Request-ID. JSON-Objekte verwenden strikte DTOs. Zustandsänderungen benötigen die exakte Web-Origin und den Header `X-Mindclash-Auth: 1`. Für Browseranfragen sind Cookie-Credentials erforderlich.

| Methode und Pfad                            | Eingabe und Ergebnis                                                                                                                |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| POST /register                              | `username`, `email`, `password`, `confirmPassword`. 202 mit neutraler Annahmebestätigung oder 409 für einen belegten Benutzernamen. |
| POST /login                                 | `identity`, `password`, optional `remember`. 200 mit öffentlichem Kontodatensatz und HttpOnly-Cookie.                               |
| GET /me                                     | Aktueller Kontodatensatz oder 401.                                                                                                  |
| POST /logout                                | Leeres JSON-Objekt. Endet idempotent und löscht den Cookie.                                                                         |
| POST /logout-all, /logout-others            | Leeres JSON-Objekt. Beendet alle beziehungsweise alle anderen Sitzungen.                                                            |
| GET /sessions                               | Eigene aktive Sitzungen mit Erstellungs-, Aktivitäts- und Ablaufzeit.                                                               |
| DELETE /sessions/:sessionId                 | Beendet eine eigene Sitzung. Fremde oder fehlende IDs liefern 404.                                                                  |
| POST /verify-email                          | `token`. 200 nach einmalig verbrauchter Bestätigung.                                                                                |
| POST /resend-verification, /forgot-password | `email`. 202 mit neutraler Bestätigung.                                                                                             |
| POST /reset-password                        | `token`, `password`, `confirmPassword`. Widerruft alle bestehenden Sitzungen.                                                       |
| POST /change-password                       | Gültige Sitzung, `currentPassword`, `password`, `confirmPassword`. Widerruft alle bestehenden Sitzungen.                            |

Antworten enthalten Status oder öffentliche Kontodaten. Das Sitzungstoken wird im Cookie übertragen. Wiederherstellungs- und Verifizierungstokens werden ausschliesslich über E-Mail zugestellt.
