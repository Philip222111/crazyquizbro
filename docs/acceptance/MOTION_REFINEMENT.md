# Weiche Bewegungen · Abnahme MC-009-M1

Stand 16. Dezember 2026. Basis ist `feat/mindclash-global-anti-slop-redesign` bei `39b37c9`. Das ist der zuletzt geänderte Branch. Er enthält `main` bei `b890180` vollständig. Der Arbeitsbranch `claude/sleepy-cray-vhgzre` wurde ohne Force-Push vorgespult. [Auftrag](../requirements/sources/MOTION_REFINEMENT_WORK_ORDER.md) · [Anforderungen](../requirements/REQUIREMENTS_MATRIX.md#mc-009-m1--weiche-bewegungen)

## Vorgängerprüfung

Vor jeder Änderung bestanden auf `39b37c9` der Web-Build, die Typprüfung, ESLint und 56/56 Unit-Tests. Diese Browserprüfungen bestanden ebenfalls:

- Navigation, Designsystem 3/3, Redesign, Sprachwahl und Phase 2 3/3
- Dashboard 2/2, Wissensuniversum, Training, Match-Oberfläche, Profile, Registrierung und Admin-Gestaltung

Damit ist der Stand der Abnahme R1–R7 für diese Prüfungen bestätigt. [Vorgängerbericht](GLOBAL_REDESIGN_ACCEPTANCE.md)

## Auslegung

Der Auftrag nennt Menübuttons im Header. Auf dieser Basis liegt die Hauptnavigation in der Sidebar und auf dem Smartphone in der unteren Leiste. Eine Navigation im Header gibt es nur auf `feat/final-green-19-2-f`. Die gleitende Markierung sitzt deshalb in Sidebar und mobiler Leiste. Die Auslegung wartet auf die Bestätigung des Projektinhabers. Die Komponente funktioniert für jede Gruppe mit `aria-current`, `aria-pressed` oder `aria-selected`. Eine spätere Header-Navigation bindet sie mit einer Zeile ein.

## Umsetzung

| Bereich             | Verhalten                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SlidingIndicator`  | Misst den aktiven Eintrag und gleitet mit `--motion-indicator` (280 ms) und `--ease-glide` dorthin. Die Position wird in Prozent des Containers gespeichert. So bleibt die Markierung bei Breitenänderungen ohne Überlauf. Beim ersten Erscheinen und nach Grössenänderungen springt sie ohne Animation. Eine laufende Bewegung wird weich nachgeführt. Ohne sichtbaren aktiven Eintrag blendet sie aus. Nur dekorativ, `aria-hidden`. |
| Einsatzorte         | Sidebar, mobile Leiste mit Kante oben, Einstellungsnavigation, Ansichtswahl im Wissensuniversum und `Tabs`. Die bisherigen Hintergründe aktiver Einträge entfallen nur, wenn die Markierung aktiv ist. Ohne JavaScript-Messung bleibt der frühere Zustand erhalten.                                                                                                                                                                    |
| Seiteneintritt      | `usePageMotion` setzt `data-entering`. Kopf und Abschnitte erscheinen gestaffelt mit 45 ms Abstand und 10 px Weg. Die vorhandene Routenanimation bleibt.                                                                                                                                                                                                                                                                               |
| Overlays            | Drawer gleitet von rechts. Dialoghintergrund blendet ein. Dropdown, Gastmenü und Akkordeon öffnen mit kurzer Skalierung oder Einblendung. Schalter, Felder und Buttons gehen weich in ihre Zustände über.                                                                                                                                                                                                                              |
| Sidebar             | Breite ändert sich weich. Während des Ausklappens bleiben die Beschriftungen verborgen. So brechen lange Sprachfassungen nicht um.                                                                                                                                                                                                                                                                                                     |
| Reduzierte Bewegung | Die Stufe „Deaktiviert“ und die Systemeinstellung schalten alle Übergänge ab. Markierungen sitzen sofort am Ziel. „Reduziert“ verkürzt die Markierung auf 100 ms und lässt den Seiteneintritt weg.                                                                                                                                                                                                                                     |

Es gibt keine neue Abhängigkeit, keine Serveränderung und keine neuen Texte. Zeitablauf, richtig/falsch und Auswahl im Match sind unverändert.

### Neue und geänderte Dateien

- Neu: `apps/web/src/design-system/SlidingIndicator.tsx`, `tests/motion.browser.mjs`
- Geändert: `tokens.css`, `components.css`, `motion.css` und `usePageFeedback.ts` im Designsystem
- Geändert: `app/Shell.tsx`, `app/Page.tsx`, `components/ui.tsx`, `universe/UniverseControls.tsx` und `universe/universe.css`
- Geändert: `package.json` (`test:motion`) und der Browser-Schritt in `.github/workflows/acceptance.yml`

## Tatsächlich ausgeführte Prüfungen

| Prüfung                          | Ergebnis                                                                                                                                                                                                                                                                                                        |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Typprüfung, ESLint, Projektbuild | Bestanden. Prettier für alle neuen und geänderten Dateien bestanden. Ausnahme: `components.css` war schon vorher nicht Prettier-konform und wurde nicht umformatiert.                                                                                                                                           |
| Unit-Tests                       | 56/56                                                                                                                                                                                                                                                                                                           |
| Vercel-Webbuild `test:web-build` | 1/1 mit gesetztem `VITE_API_URL`                                                                                                                                                                                                                                                                                |
| Neuer Bewegungstest              | 4/4 Teilprüfungen in Chromium, mehr als fünf Wiederholungen stabil. Er prüft die Sidebar, die Einstellungen, den Seiteneintritt, die mobile Leiste mit Drawer, das Wissensuniversum und die Stufen „Deaktiviert“ und Systemeinstellung. Die API ist simuliert, die Weltdaten sind als Testdaten gekennzeichnet. |
| Regression im Browser            | Navigation, Redesign, Sprachwahl, Wissensuniversum, Training, Match-Oberfläche, Profile, Registrierung und Admin-Gestaltung je 1/1. Designsystem 3/3, Phase 2 3/3, Dashboard 2/2.                                                                                                                               |
| Sechs Sprachen                   | en, de, fr, it, es und pt bei 1440 × 900 und 360 × 780 ausgewertet. Sidebar 6, Einstellungen 9 und mobile Leiste 4 Einträge. Höchstens 0,02 px Abweichung zum aktiven Eintrag, kein horizontaler Überlauf. Lokales Prüfskript, kein Repositorytest.                                                             |
| Sichtprüfung                     | Aufzeichnung je Frame: gleichmässiges Gleiten ohne Sprung. Sidebar, Einstellungen, mobile Leiste, Drawer und Ein- und Ausklappen geprüft. `Tabs` per Pfeiltasten. Hell und dunkel.                                                                                                                              |

### Behobene Fehler während der Umsetzung

- Eine allgemeine Übergangsregel der mobilen Leiste überschrieb die Markierung. Sie gilt jetzt nur für Links und Buttons.
- Ein beim Seitenwechsel auftauchender Scrollbalken brach das Gleiten ab. Grössenänderungen während einer Bewegung werden jetzt weich nachgeführt.
- Feste Pixelwerte erzeugten im Wissensuniversum bei 320 px einen Überlauf von 26 px. Prozentwerte beheben ihn. Der Universumtest bestand danach.
- Beim Ausklappen der Sidebar brachen Beschriftungen um. Sie bleiben jetzt bis zum Ende der Breitenänderung verborgen.

## Grenzen und offene Punkte

- Nur Chromium. Firefox, WebKit, physische Geräte und ein Screenreader-Durchgang wurden nicht ausgeführt.
- Die Suiten `admin.browser`, `questions.browser` sowie die Datenbank-, Redis- und Realtime-Integration wurden nicht ausgeführt. Die Änderung betrifft nur Darstellung und Webcode.
- Docker Hub lehnte das Image mit HTTP 429 ab. PostgreSQL 16, Redis und Mailpit liefen deshalb nativ mit den Ports aus `.env`.
- Dialoge, Drawer und Menüs schliessen weiterhin ohne Animation.
- Die Vercel-Vorschau dieses Stands scheitert am Wert `VITE_API_URL=same-origin` im Vercel-Projekt. [Anleitung für Vercel](../VERCEL_BRANCH_PREVIEW.md) · [Bekannte Probleme](../../KNOWN_ISSUES.md#mc-009-m1--vercel-vorschau-des-redesign-stands)

## Sicherheit und Auswirkungen

Keine Server-, Daten- oder Rechteänderung. Die Markierung ist für Hilfsmittel verborgen. Fokus, `aria-current` und Tastaturbedienung bleiben unverändert. Die Messung läuft nur bei Routenwechsel und Grössenänderung über einen `ResizeObserver`. Es gibt keine dauerhafte Animationsschleife.

## Lokale Vorschau und Prüfung

Nur die Oberfläche, ohne Backend. Die Kopfzeile meldet dann „Backend nicht erreichbar“. Die Bewegungen sind trotzdem vollständig sichtbar:

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm --filter @mindclash/shared build
corepack pnpm --filter @mindclash/web dev:watch
```

Danach `http://localhost:5173` öffnen. Die vollständige Anwendung mit Backend startet wie im [Vorgängerbericht](GLOBAL_REDESIGN_ACCEPTANCE.md#visuelle-nachweise-und-reproduktion) beschrieben.

Bewegungstest:

```sh
corepack pnpm test:motion
```

Das Skript baut Shared und Web vorher selbst. In der Cloud-Umgebung zusätzlich `BROWSER_EXECUTABLE=/opt/pw-browsers/chromium` setzen.
