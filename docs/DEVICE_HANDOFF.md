# HOST-03 · Weiterarbeiten auf einem zweiten Gerät

[Öffentlicher Spieltest](https://crazyquizbro-beryl.vercel.app) · [Prüfstand](acceptance/FREE_HOSTING.md) · 15. Dezember 2026

Zum Spielen genügt ein Browser. Die Sprachauswahl steht oben. Eine Gastsitzung ist an dieses Browserprofil gebunden. Der Spieltest enthält ungeprüfte Entwürfe. Ein Git-Klon überträgt weder Sitzungen noch persönliche Konten, Spielstände, E-Mail-Zugang oder Zwei-Faktor-Schlüssel.

## Entwicklung

Auf dem zweiten Gerät Git mit Zugriff auf das private Content-Repository, Node 22.14 oder eine neuere Version der 22er-Reihe mit Corepack und Docker Compose verwenden. In einem neuen Ordner die beiden **Entwicklungsbranches** nebeneinander auschecken. Die Codebasis verwendet pnpm 10.28.2. Die Fragen mit Lösungen bleiben im privaten Nachbarordner.

```powershell
git clone --branch feat/final-green-19-2-f https://github.com/Philip222111/crazyquizbro.git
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

## Bereitstellung

Frontend auf Vercel Hobby im Projekt crazyquizbro mit VITE_API_URL=same-origin, VITE_API_TIMEOUT_MS=60000, VITE_PUBLIC_TRIAL=true und MINDCLASH_RENDER_ORIGIN=https://mindclash-quiz-api.onrender.com. Preview-Builds sind geschützt. API auf Render Free in Frankfurt mit WEB_ORIGIN=https://crazyquizbro-beryl.vercel.app, Neon und Upstash. Auto-Deploy ist auf Render aus. Änderungen zuerst auf dem Entwicklungsbranch prüfen und über den vorgesehenen PR-Prozess integrieren. Die laufende Test-URL ist kein Nachweis einer Integration in main.
