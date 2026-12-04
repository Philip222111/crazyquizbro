# Authentifizierung und Missbrauchsschutz

Sicherheitskritische Aktionen verwenden atomare Redis-Zähler pro IP und, sofern sinnvoll, pro normalisierter Identität. Die Fenster laufen nach 15 Minuten von selbst ab. Die Backend-Instanzen teilen sich die Zähler. Bei Redis-Ausfall brechen die betroffenen Aktionen mit 503 ab und der geschützte Socket-Namespace wird geschlossen. Lesende Sitzungsprüfungen bleiben an PostgreSQL gebunden.

Die API prüft bei Schreibaktionen die exakte Origin und einen eigenen Browserheader. CORS erlaubt Cookie-Credentials auf den Authentifizierungsrouten für konfigurierte Origins. Öffentliche Routen verwenden die bisherige, engere CORS-Konfiguration. Tokens, Passwörter und E-Mail-Adressen werden im Sicherheitslog ausgelassen. Login- und Passwortaktionen liefern konsistente Fehlercodes. Weiterleitungen akzeptieren nur den vorgesehenen internen Kontopfad und das Dashboard.

Der vorhandene HTTP-Server bindet an Loopback. Die IP-Limits verwenden die direkt beobachtete Gegenstelle. Bei einem späteren Reverse Proxy muss die Ermittlung der Client-IP für die konkrete Vertrauenskette eingerichtet und getestet werden. Beliebige Forwarded-Header gelten nicht als Vertrauensgrundlage.

[OWASP CSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
