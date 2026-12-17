# HOST-03 · Weiterarbeiten auf einem zweiten Gerät

[Aktueller Prüf- und Freigabestand](QUALITY_RELEASE.md) · [Historischer Spieltest](acceptance/FREE_HOSTING.md) · 16. Dezember 2026

Zum Spielen genügt ein Browser. Die Sprachauswahl steht oben. Eine Gastsitzung ist an dieses Browserprofil gebunden. Der Spieltest enthält ungeprüfte Entwürfe. Ein Git-Klon überträgt weder Sitzungen noch persönliche Konten, Spielstände, E-Mail-Zugang oder Zwei-Faktor-Schlüssel.

## Schnellstart nach QUAL-09

Für einen neuen Rechner Git mit Zugriff auf beide Repositories, Node.js 22 ab 22.14 mit Corepack und Docker Desktop im Linux-Modus installieren. Bei Docker Desktop warten, bis die Engine läuft. Für GitHub als berechtigter Benutzer anmelden. Alle folgenden Befehle in einem **neuen, leeren Arbeitsordner** ausserhalb von OneDrive ausführen. Der Integrationsbranch ist `main`. Die Befehle holen seinen aktuellen Stand. Eine bestimmte Revision reproduzieren lässt sich mit den zusätzlichen Schritten im [Release-Protokoll](QUALITY_RELEASE.md).

```powershell
git clone --branch main https://github.com/Philip222111/crazyquizbro.git
Set-Location crazyquizbro
corepack pnpm laptop
```

In Windows PowerShell bei einer Skriptrichtlinie `corepack.cmd pnpm laptop` verwenden. Der erste Aufruf klont das private Repository neben den App-Ordner auf `feat/world-question-bank`, installiert die festgelegten Pakete, erzeugt frische lokale Schlüssel und startet ein eigenes Docker-Projekt. Danach folgen Migrationen und der Testkatalog mit 149’404 veröffentlichten Sprachfassungen. Der erste Import kann mehrere Minuten dauern. Die Fragen bleiben als Testbestand gekennzeichnet.

Auf die Meldung **MINDCLASH bereit** warten. Die erste Vite-Adresse kann während des Starts bereits erscheinen. Dann [Spiel öffnen](http://localhost:5173/play), Training auswählen und als Gast starten. Bei einer lokalen Registrierung kommt die Bestätigung im [lokalen Testpostfach](http://localhost:8025) an. [Serverstatus](http://localhost:3000/api/health/ready). Für die reine Einrichtung ohne Entwicklungsserver `corepack pnpm laptop --setup` verwenden.

**Weiterarbeiten** · In Codex den Ordner `crazyquizbro` öffnen. In einem neuen Chat kannst du diesen Auftrag einfügen.

> Lies AGENTS.md, docs/DEVICE_HANDOFF.md und docs/acceptance/QUALITY_ROLLOUT.md. Vergleiche zuerst beide Arbeitsbäume mit GitHub und erhalte lokale Änderungen. Prüfe den Start mit corepack pnpm laptop. Der laufende Qualitätsumbau liegt auf feat/quality-overhaul und ist bis zur Integration separat zu prüfen. Die unabhängige Prüfung von 5’681 möglichen Varianten im privaten Vorschlag, BANK-04 und die öffentliche Abnahme bleiben offen. Keine automatischen Inhaltsfreigaben, Live-Deployments oder Änderungen an persönlichen Konten.

**Späterer Start** · Im App-Ordner reicht `corepack pnpm laptop`. Das Kommando wechselt keinen bestehenden Branch und führt kein automatisches Pull aus. Für einen Gerätewechsel vorher eigene Änderungen committen und auf den jeweiligen Entwicklungsbranch pushen. Änderungen an main über einen Pull Request integrieren. Auf dem Zielrechner bei sauberen Arbeitsbäumen mit `git pull --ff-only` und `git -C ../mindclash-content pull --ff-only` aktualisieren. Vor dem Beenden mit Strg+C den Server stoppen. Mit `corepack pnpm infra:down` die lokalen Dienste beenden. Das Datenvolume und die dazugehörige `.env` behalten.

**Wenn der Start anhält** · Eine alte `.env` oder ein anderer privater Branch wird absichtlich nicht überschrieben. In diesem Fall einen neuen gemeinsamen Arbeitsordner wählen. Unter Windows verwendet der Schnellstart einen lokalen Paketordner `.pnpm-store`. Bei einer Dateisperre den Vorgang nach Freigabe der Datei wiederholen. Die Ports 3000, 5173, 5432, 6379, 1025 und 8025 müssen lokal verfügbar sein. Für diesen Startweg ist kein Cloud-Schlüssel erforderlich. Keinen Seed vorab starten.

[Prüfnachweis für den Gerätewechsel](acceptance/DEVICE_HANDOFF.md) · [Technische Abnahme der Spieländerungen](acceptance/QUALITY_ROLLOUT.md)

## Alternative manuelle Ersteinrichtung in einem anderen frischen Klon

Auf dem zweiten Gerät Git mit Zugriff auf das private Content-Repository, Node 22.14 oder eine neuere Version der 22er-Reihe mit Corepack und Docker Compose verwenden. In einem neuen Ordner beide **Repositories** nebeneinander auschecken. Die Codebasis verwendet pnpm 10.28.2. Die Fragen mit Lösungen bleiben im privaten Nachbarordner.

```powershell
git clone --branch main https://github.com/Philip222111/crazyquizbro.git
git clone --branch feat/world-question-bank https://github.com/Philip222111/mindclash-content.git
Set-Location crazyquizbro
corepack pnpm install --frozen-lockfile
corepack pnpm env:init
corepack pnpm infra:up
corepack pnpm build:base
corepack pnpm db:migrate
node --experimental-strip-types --env-file=.env scripts/local-playtest.mjs
```

Die Ersteinrichtung erzeugt eigene lokale Schlüssel und benutzt ausschliesslich die neue lokale Entwicklungsdatenbank. Kein Entwicklungs-Seed vor dem Katalogimport. Der Import prüft den freigegebenen Bestand und legt keine Benutzer an. Für den Start in PowerShell diese Variablen in derselben Shell setzen. Vite liest sie beim Start.

```powershell
$env:TRAINING_ENABLED="true"
$env:CORE_MULTIPLAYER_ENABLED="true"
$env:VITE_PUBLIC_TRIAL="true"
$env:VITE_API_TIMEOUT_MS="60000"
corepack pnpm dev
```

[Lokales Spiel](http://localhost:5173) und [lokaler Posteingang für Testmails](http://localhost:8025). Bei einem späteren Start genügen Docker, `corepack pnpm infra:up` und der Startblock. Für isolierte Tests zusätzlich `corepack pnpm infra:test:up` ausführen. Die Cloud-Zugangsdaten gehören nicht in den lokalen Checkout.

## E-Mail beim öffentlichen Test

Das Backend verwendet bereits SMTP mit verpflichtendem STARTTLS bei Produktion über smtp. Der kostenlose [Brevo-Tarif](https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan) benötigt einen bestätigten Absender. [Brevo SMTP](https://help.brevo.com/hc/en-us/articles/7924908994450-Send-transactional-emails-using-Brevo-SMTP) und [Port 2525](https://help.brevo.com/hc/en-us/articles/10905415650322-Which-SMTP-port-should-I-use-Port-587-465-or-2525) sind für die Einrichtung vorgesehen. [Render Free](https://render.com/articles/can-i-send-email-over-smtp-from-render) sperrt die üblichen Ports 25, 465 und 587.

Im Render-Dienst mindclash-quiz-api unter Environment die folgenden Werte ausschliesslich auf dem Server setzen. Keine Zugangsdaten in Chat, Git oder Frontend übertragen.

- `AUTH_MAIL_FROM` enthält die bestätigte Absenderadresse.
- `BREVO_SMTP_LOGIN` enthält die vollständige Anmeldeadresse inklusive @ und Domain aus den [SMTP-Einstellungen](https://app.brevo.com/settings/keys/smtp). Sie kann vom Absender abweichen.
- `BREVO_SMTP_KEY` enthält den SMTP-Schlüssel. Beide SMTP-Werte unverändert und ohne URL-Kodierung eintragen. Bei Offenlegung des Schlüssels diesen [bei Brevo deaktivieren und ersetzen](https://help.brevo.com/hc/de/articles/7959631848850-SMTP-Schl%C3%BCssel-erstellen-und-verwalten).

Die beiden Brevo-Werte haben Vorrang und sind fest an smtp-relay.brevo.com auf Port 2525 mit STARTTLS in Produktion gebunden. Die alte `AUTH_SMTP_URL` entfernen. Sie bleibt als Alternative für eine einzelne gültige SMTP-URL verfügbar, wenn beide Brevo-Felder leer sind. Ein unvollständiges Paar oder eine ungültige Transportadresse deaktiviert in Produktion den Mailversand und sperrt neue Registrierungen. Der Server protokolliert dazu nur den Feldnamen.

Nach dem Speichern den geprüften Testbranch auf Render neu bereitstellen. `GET /api/v1/auth/mail-status` prüft die Verbindung ohne Versand. Bei Erfolg im autorisierten Testpostfach Zustellung, Registrierung, Verifizierung, Passwort-Reset und anschliessend mit zwei isolierten Konten ein sprachübergreifendes Duell testen.

### Brevo meldet SMTP-Code 525

Bei [Fehler 525](https://help.brevo.com/hc/de/articles/115000188150-Fehlerbehebung-Probleme-mit-Brevo-SMTP) hat Brevo die ausgehende IP gesperrt. In [Brevo](https://app.brevo.com/security/authorised_ips) die Zeit des eigenen SMTP-Versuchs mit dem Serverprotokoll abgleichen. In Render beim Dienst unter **Connect → Outbound** prüfen, ob die Adresse zum Dienst passt. Nur die eindeutig zugeordnete einzelne Adresse freigeben. Die [ausgehenden Adressbereiche bei Render](https://render.com/docs/outbound-ip-addresses) sind innerhalb der Region geteilt und die verwendete Adresse kann wechseln. Die IP-Sperre aktiviert lassen. Nach mindestens zehn Sekunden den Status erneut prüfen. Eine reine IP-Freigabe erfordert kein weiteres Deployment.

## Historische Testkonfiguration vom 15. Dezember 2026

Den Live-Stand vor jeder freigegebenen Änderung getrennt feststellen. [Revisionsprüfung und Schalter](QUALITY_RELEASE.md)

Frontend auf Vercel Hobby im Projekt crazyquizbro mit VITE_API_URL=same-origin, VITE_API_TIMEOUT_MS=60000, VITE_PUBLIC_TRIAL=true und MINDCLASH_RENDER_ORIGIN=https://mindclash-quiz-api.onrender.com. Preview-Builds sind geschützt. API auf Render Free in Frankfurt mit WEB_ORIGIN=https://crazyquizbro-beryl.vercel.app, Neon und Upstash. Auto-Deploy ist auf Render aus. Änderungen zuerst auf dem Entwicklungsbranch prüfen und über den vorgesehenen PR-Prozess integrieren. Die laufende Test-URL ist kein Nachweis einer Integration in main.
