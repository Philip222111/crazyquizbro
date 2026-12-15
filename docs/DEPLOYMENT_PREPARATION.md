# Vorbereitung für Web- und Backend-Hosting

## Vercel

Wähle im Vercel-Projekt den Repository-Stamm als Root Directory und Node 22. `vercel.ts` gibt das Vite-Preset, `pnpm install --frozen-lockfile`, den Web-Workspace-Build und das Ausgabeverzeichnis `apps/web/dist` vor. Der Web-Build kompiliert `@mindclash/shared` vor dem TypeScript-Check und Vite. Direkte Browserpfade wie `/training`, `/profile/name` und `/universe/geografie` fallen über die Rewrite-Regel auf die SPA zurück. [Vercel mit Vite](https://vercel.com/docs/frameworks/frontend/vite)

Für [HOST-01](acceptance/FREE_HOSTING.md) ist `VITE_API_URL=same-origin` eingestellt. Erst wenn der eigene kostenlose Render-Dienst erreichbar ist, dessen exakten HTTPS-Origin ohne Pfad als `MINDCLASH_RENDER_ORIGIN` in Vercel setzen und die Anwendung neu bauen. Ohne diesen Wert ist nur das Tagesrätsel unter `/api/v1/play/daily` auf Vercel verfügbar. Bei eigenen Domains ist auch der HTTPS-Origin eines getrennt bereitgestellten Backends als `VITE_API_URL` möglich, beispielsweise `https://api.example.org`. Die Variable gelangt ins Browserbundle. Bei einem Vercel-Build führt ein fehlender Origin, unverschlüsseltes HTTP, Loopback, Zugangsdaten oder ein URL-Pfad zum Buildabbruch. Für die Prüfung ohne Veröffentlichung verwende `corepack pnpm test:web-build`. Der Test baut mit einer synthetischen HTTPS-URL, prüft den Bundleinhalt und ruft Direktlinks und Assets über einen lokalen statischen Preview-Server ab. Das Dashboard-Setting des früheren fehlerhaften Deployments war `apps/web`. Das Projekt `crazyquizbro` verwendet seit dem 15. Dezember 2026 den Repository-Stamm.

## Backend und Betrieb

| Bereich | Konfiguration und Abnahme |
| --- | --- |
| Prozess | Root-Workspace bauen und den kompilierten Nest-Prozess starten. `NODE_ENV=production` setzen. `BIND_HOST` bleibt standardmässig auf Loopback. Für einen isolierten Container hinter einem autorisierten Ingress bei Bedarf auf `0.0.0.0` setzen. |
| PostgreSQL | Getrennte Produktionsverbindung über die Geheimnisverwaltung. SQL-Migrationen mit Backup, Zielprüfung und eigenem Migration-Account ausrollen. Die lokalen `db:*`-Befehle sind auf Loopback-Entwicklung begrenzt. |
| Redis | Authentifizierte TLS-Verbindung per `REDIS_URL` mit eigenem Präfix pro Umgebung. Für mehrere API-Instanzen `RATE_LIMIT_SHARED=true` auf allen Instanzen gleich konfigurieren. Liveness bleibt bei Redis-Ausfall erreichbar. Die Anwendung beantwortet rate-limit-geschützte Anfragen dann mit 503. |
| TLS, Sitzungen und Proxy | UI und API unter demselben registrierbaren Domainnamen über HTTPS betreiben, etwa `app.example.org` und `api.example.org`. `CORS_ORIGINS`, `AUTH_WEB_ORIGIN` und `WEBSOCKET_ALLOWED_ORIGINS` auf die erlaubten HTTPS-Frontend-Origins einstellen. Die sichere HttpOnly-Sitzung gehört zum API-Host. `trust proxy` bleibt ausgeschaltet. Eine Instanz hinter einem gemeinsamen Proxy sieht dessen unmittelbare Adresse. Pro-Client-Limits im Ingress erfordern dort eine geprüfte vertrauenswürdige Adresskette. |
| SMTP | `AUTH_SMTP_URL` und verifizierten `AUTH_MAIL_FROM` im Zielsystem setzen. Registrierung, Bestätigung, Wiederherstellung und Widerruf über echte externe Zustellung prüfen. |
| Health und WebSockets | `/api/health/live` und `/api/health/ready` getrennt abfragen. Upgrade und Wiederverbindung im Ziel-Ingress testen. Die Match-Arena nutzt zusätzlich REST-Abgleich mit dem autoritativen Serverzustand. |
| Startpool und Training | Die private Redaktion importiert die autorisierten Pakete und bearbeitet Quellen, Freigabe und Publikation. `TRAINING_ENABLED=true` erst in einer dafür eingerichteten Umgebung setzen. Der Entwicklungsseed bleibt als Entwurf markiert. |
| Privilegierte Konten | Freigabeblocker für privilegierten Produktionsbetrieb sind der autorisierte Erstzugang, verpflichtende 2FA mit sicherem Wiederherstellungspfad und die Rollenprüfung in der Zielumgebung. |
| Datenaufbewahrung | Für die Betriebsfreigabe Speicherfristen, Backups, Wiederanlauf, Datenexport und Lösch-/Aufbewahrungsprozesse prüfen. Persönliche Trainingsvorlagen auf dem Gerät gehören zum lokalen Browserspeicher. |

Keine privaten Quellenpakete oder Umgebungsdateien in den Hosting-Upload aufnehmen. Der Baupfad ist lokal abgenommen. Die Vercel-Vorschau ist eingerichtet. Für den Produktionsbetrieb fehlen die Abnahmen im [Hostingbericht](acceptance/FREE_HOSTING.md).
