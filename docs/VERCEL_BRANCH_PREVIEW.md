# Vercel-Vorschau für den Branch `claude/sleepy-cray-vhgzre`

> Archiv für den alten Branch bei `5ad071b`. Für den integrierten Stand auf `main` gilt [HOST-01](DEPLOYMENT_PREPARATION.md) mit `same-origin`.

Stand 16. Dezember 2026. Diese Anleitung richtet sich an die Person mit Zugriff auf das Vercel-Team `philip11-5cc6` und das Projekt `crazyquizbro`. Sie ändert nichts an Production, Render oder den Domains.

## Warum die Vorschau scheitert

Laut `docs/acceptance/FREE_HOSTING.md` auf `feat/final-green-19-2-f` ist `VITE_API_URL` im Vercel-Projekt für Preview und Production auf `same-origin` gesetzt. Dieser Branch baut auf dem Redesign-Stand auf. Dessen `apps/web/vite.config.ts` verlangt auf Vercel eine echte HTTPS-Adresse und bricht bei `same-origin` mit dieser Meldung ab:

> Set VITE_API_URL to the public HTTPS origin of the MINDCLASH API.

Mit `https://mindclash-quiz-api.onrender.com` läuft der gleiche Build lokal durch. Diese Render-Adresse steht in `docs/DEVICE_HANDOFF.md` auf `feat/final-green-19-2-f`.

## Schritte in Vercel

1. Auf vercel.com mit dem Konto anmelden, das Zugriff auf das Team `philip11-5cc6` hat. Das Projekt **crazyquizbro** öffnen.
2. **Settings** → **Environment Variables** öffnen und eine neue Variable anlegen:
   - **Key:** `VITE_API_URL`
   - **Value:** `https://mindclash-quiz-api.onrender.com`. Genau so eintragen, ohne Schrägstrich am Ende und ohne Pfad.
   - **Environments:** nur **Preview** anhaken, nicht Production und nicht Development.
   - **Git-Branch:** bei Preview den Branch `claude/sleepy-cray-vhgzre` auswählen oder eintragen.
3. Mit **Save** speichern. Die bestehende Variable `VITE_API_URL=same-origin` bleibt unverändert, denn `feat/final-green-19-2-f` braucht sie. Die neue Variable gilt nur für diesen einen Branch und hat dort Vorrang.
4. Neu bauen, denn Variablen wirken erst beim nächsten Build:
   - **Deployments** öffnen und das neueste Deployment des Branches `claude/sleepy-cray-vhgzre` wählen. Es hat den Status **Error**.
   - Im Menü **⋯** auf **Redeploy** klicken.
   - Alternativ baut auch der nächste Push auf den Branch neu.
5. Warten, bis der Status **Ready** zeigt. Steht wieder **Error** im Build-Log mit der Meldung oben, gibt es zwei Ursachen:
   - Der Wert ist falsch geschrieben, zum Beispiel mit Schrägstrich am Ende oder mit `http` statt `https`.
   - Der Branch-Name ist falsch geschrieben.

## Vorschau ansehen und teilen

- Auf der Deployment-Seite **Visit** öffnen. Unter **Domains** steht zusätzlich die Branch-Adresse. Sie zeigt nach jedem weiteren Push automatisch den neuesten Stand.
- Vorschauen sind im Projekt geschützt. Wer nicht im Vercel-Team ist, braucht einen Freigabelink. Dafür auf der Deployment-Seite **Share** wählen und den Link weitergeben.
- Auf GitHub erscheint der Link ausserdem beim Commit des Branches unter dem Status **Vercel**.

## Was die Vorschau zeigt

Alle Seiten und Animationen sind sichtbar. Oben steht „Backend nicht erreichbar“. Der Render-Dienst lässt laut Unterlagen nur die Hauptadresse `crazyquizbro-beryl.vercel.app` zu. Der Browser blockiert deshalb Anfragen von der Vorschauadresse. Anmeldung, Profile und Matches funktionieren in dieser Vorschau daher nicht.

Den vollen Funktionsumfang bringt erst die Same-Origin-Konfiguration aus `feat/final-green-19-2-f` mit `vercel.ts` und `MINDCLASH_RENDER_ORIGIN`. Kommt diese Konfiguration in den Branch, wird die Branch-Variable aus Schritt 2 überflüssig und sollte wieder gelöscht werden.

[Bekannte Probleme](../KNOWN_ISSUES.md#mc-009-m1--vercel-vorschau-des-redesign-stands) · [Abnahme MC-009-M1](acceptance/MOTION_REFINEMENT.md) · [Hosting-Vorbereitung](DEPLOYMENT_PREPARATION.md)
