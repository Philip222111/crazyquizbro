# HOST-01 · Gratisbetrieb

15. Dezember 2026 · [Auftrag](../requirements/TASK_FREE_HOSTING.md) · [Matrix](../requirements/REQUIREMENTS_MATRIX.md)

**BLOCKIERT für den vollständigen externen Betrieb.** Ausgangspunkt 5ff2875 auf feat/final-green-19-2-f. Die vier Tests des Vorgängers für Lobby und Sprachkataloge sowie der bisherige Web-Build bestanden vor den Änderungen. Keine GitHub Actions.

Im bestehenden Vercel-Hobby-Projekt crazyquizbro wurde der Projektstamm von apps/web auf den Repository-Stamm gesetzt, die alte Buildüberschreibung entfernt und Node 22 gewählt. VITE_API_URL ist in Preview und Production auf same-origin gesetzt. vercel.ts steuert den Build und leitet bei gesetztem MINDCLASH_RENDER_ORIGIN die API über die Frontend-Domain an das eigene Render-Ziel weiter. Der Browser bleibt damit bei einem Ursprung für Sitzungscookies. Die separate Funktion für das Tagesrätsel nutzt dieselbe Aufgabenberechnung wie der Spielserver. Kein Login oder Match ist dafür erforderlich.

render.yaml sieht genau einen kostenlosen Dienst in Frankfurt vor. Nur mit einem eigenen leeren Neon-Projekt und separat gesetzten Geheimnissen starten. Der Dienst migriert das Schema beim Start und prüft /api/health/ready. Keine lokale Datenbank übertragen. Training und Online-Matches erst nach bestätigter Verfügbarkeit eines freigegebenen Fragenbestands aktivieren. Für den E-Mail-Versand sind ein verifizierter Absender und ein SMTP-Dienst mit TLS über einen zulässigen Port nötig. [Render Free](https://render.com/docs/free) sperrt 25, 465 und 587.

Lokale Prüfung mit corepack pnpm test:web-build, corepack pnpm lint und VERCEL=1 sowie VITE_API_URL=same-origin beim Web-Build bestanden. Ein erster Testlauf konnte vercel.ts nicht einlesen, der Testbefehl nutzt nun die Typentfernung von Node 22. Die separate Typprüfung der Funktion und der Konfiguration sowie der lokale GET und sechs POST-Anfragen einschliesslich ungültiger Optionen bestanden. Die Produktionsdomain wurde nicht umgeschaltet.

## Bereitstellung und offene Zugänge

- Der [Vercel-Build für 9c6e6d1](https://vercel.com/philip11-5cc6/crazyquizbro/AuM8YD5Rfyp89pRyRLtxmpGojdbS) ist erfolgreich. Die [Vorschau](https://crazyquizbro-90bcevmc1-philip11-5cc6.vercel.app) erfordert eine Vercel-Anmeldung. Ohne Anmeldung gab es HTTP 302. Mit der vorhandenen Vercel-CLI-Berechtigung lieferten Startseite, Einstiegsskript und /profile die Web-App. Die echte Tagesaufgabe kam ohne Lösung an und die beiden POST-Prüfungen lieferten für eine falsche und eine richtige Auswahl die passende Auswertung. Kein Zugriffsschutz wurde ausgeschaltet. Der Vercel-Build meldete aufgrund der offenen engines-Angabe Node 26 trotz Projekteinstellung 22. Der lokale Test lief mit Node 22.14.
- Die [bisherige öffentliche Hauptadresse](https://crazyquizbro-beryl.vercel.app) antwortet mit HTTP 200 und verwendet noch den bisherigen Stand auf main. Keine Freigabe über den PR-Prozess vorgenommen.
- Vercel fordert für beide Marketplace-Integrationen die Annahme der jeweiligen Bedingungen, bevor Datenbanken angelegt werden können. [Neon](https://vercel.com/philip11-5cc6/~/integrations/accept-terms/neon?source=cli) und [Upstash](https://vercel.com/philip11-5cc6/~/integrations/accept-terms/upstash?source=cli) sind ausstehend. Es wurden nur free_v3 und free in fra1 ohne kostenpflichtige Extras angefordert. Nach der Bestätigung zuerst bestehende Ressourcen prüfen. Die Verbindungen gehören ausschliesslich in die Geheimnisverwaltung des Render-Dienstes.
- Die offizielle Render-CLI wurde temporär mit geprüftem SHA-256 verwendet. Die Anmeldung wurde angestossen, die Autorisierung über das Dashboard steht aus. Der Blueprint bestand die lokale [Render-Schemaprüfung](https://render.com/schema/render.yaml.json) mit Ajv 8. Keine Anwendung des Blueprints auf ein Konto. Nach der Anmeldung das Workspace-Ziel prüfen und für die frische Datenbank DATABASE_URL, REDIS_URL mit TLS und einen eigenen, dauerhaft gespeicherten AUTH_TOTP_KEY aus 32 zufälligen Bytes in Base64 setzen. Keine lokalen Schlüssel kopieren. Nach Readiness die konkrete Render-Adresse konfigurieren und die autorisierte Web-Origin für den Test abgleichen. Direkte und über die Web-Domain vermittelte Anfragen, Cold Start, Sitzungen, Mails und Matchverlauf mit zwei Testkonten erneut prüfen.
- Im aktiven Windows-Arbeitsbaum sperrte ein laufender Prozess die Prisma-DLL. In einem frischen Export ohne Umgebungsdatei bestanden nach einer vorübergehenden EBUSY-Sperre Installation mit dem eingefrorenen Lockfile und Kopiermodus, Prisma-Generierung und Server-Build. Mit isolierten lokalen Prüfdaten bestanden 2/2 Tests. Die 30 Migrationen, Produktionsstart, leere Datenbank ohne Konten oder Fragen, Readiness, fehlende Sitzung und Tagesaufgabe wurden geprüft. Redis wurde separat gegen die lokale Testinstanz geprüft. Keine Aussage über Neon oder Upstash unter Last.
- Der [Fragenbestand der lokalen Vorschau](BALANCED_BANK.md) enthält nicht zur allgemeinen Veröffentlichung freigegebene Entwürfe. Keine Übertragung. Ein regulär freigegebenes Paket, Platzbedarf innerhalb der Gratisquoten und E-Mail-Zustellung müssen vor dem Spielbetrieb geprüft werden. Keine externen Konto-, Gastspiel-, Mail- oder Multiplayer-Tests ohne erreichbaren Server. Keine neue browserbasierte Gestaltungsabnahme, da das Hosting die Darstellung nicht ändert. Keine kostenpflichtige Ressource aktiviert.

## Lokal prüfen

Mit laufender lokaler Testdatenbank und isoliertem Redis in einer Entwicklungsumgebung nacheinander ausführen. Der reguläre Start erfolgt mit `corepack pnpm dev`.

```powershell
corepack pnpm build:base
corepack pnpm test:web-build
corepack pnpm lint
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/free-hosting.integration.mjs tests/redis.integration.mjs
```
