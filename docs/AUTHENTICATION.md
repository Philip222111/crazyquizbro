# Registrierung und Authentifizierung

Die bestehenden Kontorouten verwenden die versionierte NestJS-API. Der Browser liest seinen Status über einen zentralen AuthProvider. PostgreSQL bleibt für Konto, Rolle, Verifizierungsstatus und Sitzungen massgeblich. Die Application Shell und das Dashboard verwenden den bestätigten Benutzernamen und das Basisprofil. Für Gäste bleiben Favoriten und Loadout lokal. Angemeldete Spieler speichern die Auswahl im Profil.

Die Registrierung legt `User`, `PlayerProfile`, Standardpräferenzen und den ersten Verifizierungstoken in einer verschachtelten Prisma-Transaktion an. Der Benutzername wird per NFKC normalisiert, kleingeschrieben und auf 3–24 ASCII-Buchstaben, Zahlen, Bindestrich oder Unterstrich begrenzt. Reservierte Namen sind gesperrt. Die API normalisiert E-Mail-Adressen mit Kleinschreibung und Leerzeichenbereinigung. PostgreSQL erzwingt Eindeutigkeit unabhängig von Gross-/Kleinschreibung. Die Migration legt die Indizes an und meldet mögliche existierende Kollisionen zur expliziten Bereinigung.

Öffentliche Registrierung vergibt `PLAYER` als bestehendes Äquivalent zu `USER`. `EDITOR`, `MODERATOR` und `ADMIN` verbleiben im Datenmodell. Guards beziehen die Rolle aus der serverseitigen Sitzung. Nur aktive Konten mit bestätigter E-Mail können sich anmelden. Bei gesperrten, deaktivierten oder anonymisierten Konten verweigert der Server den Zugriff. Persona und Passkey-Anbieter können später dieselbe serverseitige Sitzung verwenden.

Nach dem sechsstelligen E-Mail-Code führt die Anmeldung zur Einrichtung des Authenticators oder zum Nachweis des bereits eingerichteten Faktors. Der Browser erzeugt den QR-Code lokal. Der Server aktiviert den Schlüssel nach Bestätigung und liefert zehn Einmalcodes zur sicheren Aufbewahrung. Beim Verlust des Geräts einen Ersatzcode verwenden und das Gerät in den Kontoeinstellungen ersetzen. Auch mit „Angemeldet bleiben“ braucht jede neue Anmeldung den zweiten Nachweis.

[Abnahme und Konfiguration](acceptance/LOGIN_2FA.md) · [API](AUTH_API.md) · [Sitzungen](SESSION_MANAGEMENT.md) · [Bedrohungsmodell](AUTH_THREAT_MODEL.md)
