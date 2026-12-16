# Administrativer Erstzugang

Der Cloud-Testbefehl `pnpm admin:bootstrap:test BENUTZERNAME --confirm-first-test-admin` befördert ein bereits registriertes, bestätigtes Testkonto mit Passwort. Er akzeptiert ausschliesslich die isolierte Loopback-Testdatenbank `mindclash_test` im öffentlichen Schema. Migrationen und ein Testkonto müssen vorhanden sein. Ein Operator kann den Befehl im Codex-Executor ausführen. Der Prozess sperrt die Plattformzeile, prüft bestehende Administratoren und frühere Bootstrap-Audit-Einträge, widerruft vorhandene Sitzungen und protokolliert die Beförderung. Das Testkonto meldet sich danach wieder an. Der Produktionsbetrieb braucht einen gesondert autorisierten Erstzugang.

## Lokale Entwicklung

Die lokale Entwicklung verwendet die Loopback-Datenbank `mindclash_dev`. Für den einmaligen Erstzugang muss ein aktives Konto mit bestätigter E-Mail und Passwort bestehen. Der Operator gleicht die UUID mit dem vom Inhaber benannten Konto ab. Der Aufruf lautet `node --experimental-strip-types --env-file=.env scripts/admin-bootstrap.mjs BENUTZERNAME --confirm-first-local-admin UUID`. Die Transaktion prüft Rolle, Konto-ID, bestehende Administratoren und frühere Bootstrap-Ereignisse. Sie widerruft alte Sitzungen. Der Bootstrap für `mindclashadmin` ist bereits erfolgt.

1. Öffne [Administration](http://localhost:5173/admin) und melde dich an. Falls du ein eigenes Passwort setzen musst, fordere einen Link für dein Konto über [Passwort vergessen](http://localhost:5173/forgot-password) an und öffne die Mail selbst in [Mailpit](http://localhost:8025).
2. Bestätige dein Passwort im Einrichtungsformular. Übertrage den angezeigten Schlüssel in deinen Authenticator und gib den ersten sechsstelligen Code ein.
3. Sichere die zehn einmalig angezeigten Wiederherstellungscodes getrennt vom Gerät. Bei Geräteverlust verwende nach der Passwortanmeldung einen unbenutzten Code. Unter **Zwei-Faktor-Sicherheit verwalten** kannst du den Authenticator ersetzen oder neue Codes erzeugen. Beide Aktionen verlangen Passwort und einen frischen Nachweis. Mit der Bestätigung verfallen frühere Codes und andere Sitzungen. Ein Passwort-Reset erhält den eingerichteten Faktor.
4. Der Nachweis gilt für die bestätigte Rolle und Sitzung maximal acht Stunden. Bei Ablauf die Administration neu öffnen und den zweiten Faktor erneut bestätigen. Bei Verlust sämtlicher Faktoren und Codes gibt es keinen privilegierten Self-Service. Für den Betrieb sind getrennte Sicherungen und ein zweiter, unabhängig eingerichteter Administrator vorzusehen.

## Schlüssel und Migration

`pnpm env:init` erzeugt für neue lokale Umgebungen einen zufälligen AES-Schlüssel. Bestehende Umgebungen benötigen in ihrem Secret Store bzw. der ignorierten `.env` einmalig `AUTH_TOTP_KEY` (32 zufällige Bytes als Base64). Alle Instanzen einer Datenbank verwenden denselben Schlüssel. Den Schlüssel getrennt von der Datenbank sichern und beim Gerätewechsel mit Datenbankübernahme wiederherstellen. Ein Austausch ohne kontrollierte Neuverschlüsselung macht vorhandene TOTP-Geheimnisse unlesbar. Vor einer Beförderung Migration anwenden und ausschliesslich aktualisierte Server an der Datenbank betreiben.
