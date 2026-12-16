# Sicherheitskonzept

## Gemeinsame HTTP-Limits und Produktionsfreigabe

Mehrere Instanzen können mit `RATE_LIMIT_SHARED=true` das Anwendungslimit gemeinsam in Redis lagern. Liveness behält ein getrenntes lokales Budget. Express wertet vom Client gelieferte Proxy-Header weiterhin nicht als Vertrauensquelle aus. Die Produktionsfreigabe für privilegierte Konten bleibt bis zur Umsetzung und Abnahme verpflichtender Zwei-Faktor-Authentifizierung und sicherer Wiederherstellung offen. [Betriebsvoraussetzungen](docs/DEPLOYMENT_PREPARATION.md)

## Redaktionelle Inhalte

Redaktionsrouten trennen Spielerdaten von Lösungen und protokollieren Änderungen ohne Lösungspayload. [Sicherheitsregeln](docs/QUESTION_SECURITY.md)

## Administrative Aktionen

Zugriff, Schreibvorgang und Audit folgen der serverseitigen [Admin-Berechtigungsmatrix](docs/ADMIN_PERMISSIONS.md). [Sicherheitsgrenzen](docs/ADMIN_SECURITY.md)

## Kontowechsel bei offenen Profilseiten

Cookies gelten für mehrere Tabs derselben Website. Zwei Konten können dieselbe Profilrevision haben. Die Profil-UI übermittelt deshalb bei jeder eigenen Operation die erwartete Konto-ID. Der AuthGuard vergleicht sie nach der Sitzungsprüfung mit dem ermittelten Konto und weist eine Abweichung vor dem Handler mit HTTP 409 zurück. Besitz, Rolle und Auswahl des Datensatzes stammen weiterhin aus der serverseitigen Sitzung. Die Integration prüft Lesen, Vorschau, Schreiben, Export und Anonymisierung nach Austausch des Cookies.

## Task 12

Die Profil-API bindet jede private Operation an die serverseitig aufgelöste Sitzung. Öffentliche Projektionen verwenden die gespeicherten Sichtbarkeitsschalter. Die Kontolöschung erfordert das aktuelle Passwort und eine ausdrückliche Bestätigung, anonymisiert in einer Transaktion und widerruft alle Sitzungen. [Privatsphäre](docs/PRIVACY_SETTINGS.md) · [Kontolöschung](docs/ACCOUNT_DELETION.md)

## Task 11

Argon2id, Hashspeicherung zufälliger Tokens, exakte Origin-Prüfung und sichere Cookies gehören zur Kontoinfrastruktur. Gestohlene gültige Sitzungscookies bleiben bis zum Widerruf oder Ablauf nutzbar. Das Bedrohungsmodell erfasst TLS, Ausfallverhalten und die Grenzen eines Reverse Proxys. [Sicherheitsregeln](docs/AUTH_SECURITY.md) · [Bedrohungsmodell](docs/AUTH_THREAT_MODEL.md)

## Task 10

Anzeige-, Auswahl- und Lautstärkeeinstellungen sind lokale Browserpräferenzen. Eingelesene Werte werden validiert und erhalten bei Fehlern Standardwerte. Die Präferenzen beeinflussen keine serverseitigen Spielentscheidungen. Der Produktionsbuild schliesst das Labor für Animationen und Audio samt Beispieldaten aus. Die Soundeffekte entstehen lokal im Browser. Optionale Musiklader bleiben in der vertrauenswürdigen Anwendung konfiguriert.

## Prüfnachweis 07.1

Das vollständige Dependency-Audit ist lokal ohne Befund. Laufzeittests prüfen öffentliche API-Antworten, Produktionssperren, CORS, Rate Limits, Raumisolation und Redis-Ausfälle. Entwicklungs- und Testzugänge werden exklusiv in einer ignorierten Datei erzeugt. Die CI veröffentlicht ausschliesslich Coverage-Berichte. [Abnahme und Grenzen](docs/ACCEPTANCE_07_1.md)


Der API-Prozess bindet nur an Loopback. CORS erlaubt nur exakt konfigurierte Origins (in Produktion HTTPS), ohne Credentials. CORS ist keine Authentifizierung. Öffentlich sind nur Systemdaten und die explizite Projektion aktiver Kategorien. Unbekannte Routen werden zentral als 404 beantwortet. Es gibt keinen Login, keine Fragenliste und keine öffentlichen Schreib-Endpunkte.

Helmet setzt Sicherheitsheader. Rate Limiting verwendet die Socket-IP; `trust proxy` bleibt deaktiviert und Forwarded-Header werden nicht berücksichtigt. Die Grenzen gelten pro Prozess. Der JSON-Parser lehnt übergrosse oder komprimierte Eingaben ab; globale strikte DTOs weisen unbekannte Eigenschaften zurück. Abfragen verwenden Prisma-Filter, parametergebundene Queries und erlaubte Sortierfelder. Produktionsfehler und Logs enthalten keine ungefilterten Exceptions, Request-Bodies, Header oder beliebige URL-Pfade. Swagger ist nur in Entwicklung registriert.

Lokale Zugangsdaten gehören nicht ins Repository. Die Beispielkonfiguration enthält keine Passwörter. Compose verlangt ein lokales Passwort und veröffentlicht PostgreSQL nur an Loopback. `DATABASE_URL` wird validiert; Health und Startup-Warnungen geben keine Verbindungsdetails heraus. VITE_-Werte sind im Browser sichtbar und dürfen nie Geheimnisse enthalten. Die DB-Werkzeuge beschränken lokale Änderungen auf die benannten Loopback-Datenbanken, Seed und Tests sind im Produktionsmodus gesperrt. Lockfile für reproduzierbare Installationen verwenden.

Fragen-Snapshots, korrekte Optionen, Lösungen und Antworten dürfen nicht direkt serialisiert werden. Die öffentliche Projektion erlaubt nur Spieltext und Optionslabels. Das Datenmodell erzwingt referentielle Integrität auch für dieselbe Matchzuordnung sowie den Schutz historischer Verweise. Für spätere Kontolöschung siehe [Anonymisierung](./docs/DATA_MODEL.md#löschregeln-und-zukünftige-anonymisierung).

Vor öffentlichem Betrieb sind unter anderem TLS zur API und Datenbank, getrennte Rollen für App und Migrationen, Backups, Zugriffskontrollen, Missbrauchsschutz und Betriebsüberwachung einzurichten. Die lokale Compose-Rolle ist nicht für Produktion vorgesehen. Passwort-Hash-Erzeugung, Authentifizierung und Zugriff auf redaktionelle Dienste sind nicht Teil dieses Pakets.
