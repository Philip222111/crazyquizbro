# E-Mail-Service

Nodemailer versendet Bestätigungslinks, Wiederherstellungslinks und die Bestätigung einer Passwortänderung über SMTP. Die API protokolliert Versandfehler mit Ereignistyp. Sendefehler können über erneutes Anfordern behoben werden. Der Arbeitsspeicher unterstützt maximal acht laufende SMTP-Sendungen pro Backend. Bei einem Neustart gibt es keine persistente Versandwarteschlange.

`pnpm infra:up` startet Mailpit lokal. Das Postfach ist ausschliesslich auf Loopback unter `http://127.0.0.1:8025` erreichbar. SMTP verwendet Port 1025. Tests verwenden separate Ports 18025 und 11025. E-Mail-Links tragen das Geheimnis im URL-Fragment. Der Browser entfernt es aus der Adresszeile, verwendet es im Speicher und sendet es zur Bestätigung im Request-Body.

Für eine öffentliche Bereitstellung müssen `AUTH_SMTP_URL`, `AUTH_MAIL_FROM` und ein gültiger `AUTH_WEB_ORIGIN` gesetzt werden. Die Produktion verwendet SMTPS oder erzwungenes STARTTLS. Zustellbarkeit, rechtliche Freigaben und ein externer SMTP-Anbieter werden für die Bereitstellung separat geprüft.

[Nodemailer SMTP](https://nodemailer.com/smtp) · [Mailpit API](https://mailpit.axllent.org/docs/api-v1/)
