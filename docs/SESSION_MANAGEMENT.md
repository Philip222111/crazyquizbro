# Sitzungsverwaltung

Der Server erzeugt für jede Anmeldung 32 zufällige Bytes und speichert nur den SHA-256-Hash in PostgreSQL. Das HttpOnly-Cookie hat Pfad `/`, kein Domain-Attribut und `SameSite=Lax`. HTTPS-Produktion verwendet `Secure` mit dem Präfix `__Host-`. Frontend und API müssen beim Deployment zur selben Site gehören. Lokal müssen Browser und API denselben Hostnamen nutzen, auch wenn die Ports unterschiedlich sind.

Die erste Passwortprüfung stellt nur eine fünf Minuten gültige Anforderung aus. Für eine Kontositzung ist ein bestätigter Faktor erforderlich. Frühere reine Passwortsitzungen erfordern eine erneute Anmeldung. Der eingeschränkte Gastzugang ist getrennt.

Eine gewöhnliche Browsersitzung verwendet einen Sitzungscookie mit 12 Stunden maximaler Dauer und 30 Minuten Inaktivität. «Angemeldet bleiben» setzt maximal 30 Tage und sieben Tage Inaktivität. Last Seen wird höchstens einmal pro Minute aktualisiert. Passwortänderung und Reset löschen sämtliche Sitzungen. Anmelden ersetzt einen mitgesendeten Sitzungscookie. Missbrauchsschutz und Kontoberechtigung sind serverseitig. Abgelaufene Sitzungen und Tokens werden stündlich aufgeräumt. Sicherheitsereignisse werden nach 30 Tagen entfernt.

Der Socket.IO-Namespace `/authenticated` verwendet dieselbe Cookie- und Datenbankprüfung. Der Server prüft den Status zusätzlich periodisch und bei einer expliziten Sitzungsabfrage. Änderungen werden damit auch über mehrere Instanzen sichtbar. Der Zugang benötigt Redis und eine zulässige Origin. Die technische Entwicklungsidentität aus dem Echtzeitlabor ist davon getrennt.

[OWASP Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
