# Registrierung und Authentifizierung

Die bestehenden Kontorouten verwenden die versionierte NestJS-API. Der Browser liest seinen Status über einen zentralen AuthProvider. PostgreSQL bleibt für Konto, Rolle, Verifizierungsstatus und Sitzungen massgeblich. Die Application Shell und das Dashboard verwenden den bestätigten Benutzernamen und das Basisprofil. Favoriten und Loadout bleiben lokal und werden pro Benutzer-ID getrennt gespeichert.

Die Registrierung legt `User`, `PlayerProfile`, Standardpräferenzen und den ersten Verifizierungstoken in einer verschachtelten Prisma-Transaktion an. Der Benutzername wird per NFKC normalisiert, kleingeschrieben und auf 3–24 ASCII-Buchstaben, Zahlen, Bindestrich oder Unterstrich begrenzt. Reservierte Namen sind gesperrt. Die API normalisiert E-Mail-Adressen mit Kleinschreibung und Leerzeichenbereinigung. PostgreSQL erzwingt Eindeutigkeit unabhängig von Gross-/Kleinschreibung. Die Migration legt die Indizes an und meldet mögliche existierende Kollisionen zur expliziten Bereinigung.

Öffentliche Registrierung vergibt `PLAYER` als bestehendes Äquivalent zu `USER`. `EDITOR`, `MODERATOR` und `ADMIN` verbleiben im Datenmodell. Guards beziehen die Rolle aus der serverseitigen Sitzung. Nur aktive Konten mit bestätigter E-Mail können sich anmelden. Bei gesperrten, deaktivierten oder anonymisierten Konten verweigert der Server den Zugriff. Persona und Passkey-Anbieter können später dieselbe serverseitige Sitzung verwenden.

[API](AUTH_API.md) · [Sitzungen](SESSION_MANAGEMENT.md) · [Bedrohungsmodell](AUTH_THREAT_MODEL.md)
