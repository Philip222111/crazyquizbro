# Profil-API

## Kontobindung bei offenen Tabs

Der Webclient sendet bei allen eigenen Profilrouten `X-Mindclash-Account` mit der ID aus dem aktuellen Anwendungszustand. Bei Abweichung von der authentifizierten Sitzung folgt HTTP 409 mit `PROFILE_CHANGED`. Der Header ist eine Vorbedingung; er gewährt keinen Zugriff und wählt kein Zielkonto aus. Bestehende API-Clients ohne Header arbeiten wie bisher auf der authentifizierten Sitzung.

Alle Routen liegen unter `/api/v1/profiles` und verwenden die bestehende JSON-Hülle. Eigene Endpunkte benötigen eine gültige Sitzung. Für Änderungen sind zusätzlich die exakte Web-Origin und `X-Mindclash-Auth: 1` erforderlich. Antworten werden mit `Cache-Control: no-store` ausgeliefert.

| Methode und Route       | Zweck                                                                                                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| GET /me                 | Eigenes Profil, E-Mail-Status, Datenschutz, Einstellungen, geordnete Auswahl und Revision.                                                                                                       |
| PATCH /me               | Revision und mindestens eine validierte Gruppe aus `edit`, `settings`, `privacy` und `knowledge`. Innerhalb von `knowledge` sind einzelne Listen austauschbar. Veraltete Revisionen liefern 409. |
| GET /me/public-preview  | Dieselbe öffentliche Projektion wie der öffentliche Profilaufruf. Ein privates Profil ergibt `null`.                                                                                             |
| GET /me/export          | Eigener JSON-Export.                                                                                                                                                                             |
| POST /me/delete-account | Aktuelles Passwort und Bestätigung `KONTO LÖSCHEN`. Anonymisiert und widerruft Sitzungen.                                                                                                        |
| GET /:username          | Öffentlich freigegebener Profilstand. Fehlende, private und gesperrte Profile liefern 404.                                                                                                       |

Swagger gruppiert die Routen unter «Spielerprofile». Identität und Rollen werden serverseitig aus der Sitzung bestimmt. Eingaben mit unbekannten Feldern werden abgelehnt.

## Kontoidentität

`GET /api/v1/profiles/me` liefert die noch gültige Zieladresse in `pendingEmail` oder `null`. Die öffentliche Projektion enthält dieses Feld nicht.

| Methode und Route | Eingabe und Wirkung |
| --- | --- |
| POST /api/v1/auth/change-identity | Aktive Sitzung, CSRF-Schutz und aktuelles Passwort. Genau eine Aktion über `username`, `email` oder `resend` angeben. `resend: true` ersetzt den Bestätigungslink, `resend: false` bricht den Vorgang ab. Der Webclient sendet die erwartete Konto-ID. |
| POST /api/v1/auth/confirm-email-change | Einmalcode aus dem Bestätigungsformular. Der Server prüft die auslösende Sitzung, den Faktorstatus und die Ablauffrist erneut. Erfolgreiche Bestätigung widerruft alle Sitzungen. |

Kontoänderungen sind auf acht Versuche je Konto und 35 je IP innerhalb von 15 Minuten begrenzt. Reservierte oder belegte Namen und Adressen können nicht übernommen werden. Besteht eine laufende Adressänderung, kann der Inhaber sie abbrechen oder den Versand wiederholen.
