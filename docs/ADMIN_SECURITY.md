# Sicherheitsgrenzen

Authentifizierte Verwaltungszugriffe verwenden aktive, verifizierte Sitzungen. Für Schreibvorgänge serialisiert ein PostgreSQL-Row-Lock die privilegierten Aktionen. Die Transaktion prüft Rolle, Sitzung und bei Passwortpflicht auch die unveränderte Passwortreferenz. Bestehende Origin-Regeln und Redis-Quoten gelten für administrative Änderungen. HTML, ausführbare Styles, Tokens und Passworthashes liegen ausserhalb der Verwaltungsverträge.

Audit und Moderation speichern datensparsame Klartextbegründungen. Personenbezogene Aufbewahrung und amtlicher Datenschutzprozess sind vor Produktivbetrieb freizugeben. Privilegierte Rechte erfordern einen rollengebundenen Sitzungsnachweis durch TOTP oder einen Einmalcode. Anleitung und Gültigkeitsdauer stehen im [Betriebshandbuch](ADMIN_BOOTSTRAP.md).
