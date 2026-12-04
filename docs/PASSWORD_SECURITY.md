# Passwortsicherheit

Neue Passwörter akzeptieren 15 bis 128 Zeichen. Passwortmanager und Einfügen sind erlaubt. Die Stärkeanzeige gibt eine Einschätzung anhand der Länge. Der Server erzwingt Mindestlänge, Obergrenze und Bestätigung unabhängig vom Formular.

Argon2id verwendet 19 MiB Speicher, zwei Iterationen, Parallelität eins und einen individuellen zufälligen Salt. Pro Backend dürfen höchstens vier Hash- oder Verifikationsoperationen gleichzeitig laufen. Zusätzliche Anfragen erhalten 429. Fehlende Benutzer durchlaufen einen Dummy-Hash. Gesperrte Konten und falsche Zugangsdaten erhalten dieselbe Anmeldefehlermeldung.

Reset-Tokens gelten 30 Minuten, Verifizierungstokens 24 Stunden. PostgreSQL speichert ihre SHA-256-Hashes. Erneutes Anfordern ersetzt den vorherigen Token desselben Zwecks. Jede Verwendung löscht den Token mit einer bedingten atomaren Operation im selben Commit wie die Kontoänderung.

[OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
