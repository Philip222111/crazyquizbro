# MC-R10 · Handy-Vorschau und Pyramide

[Auftrag und Kriterien](../requirements/TASK_PYRAMID_CAMERA.md) · 22.12.2026 · [PR 37](https://github.com/Philip222111/crazyquizbro/pull/37) · [Geprüfter Webclient](https://github.com/Philip222111/crazyquizbro/commit/efb681ed214b899ddecd6d80c17998b7e7005a4a)

## Ergebnis auf dem Entwicklungsbranch

Die drei Kriterien sind im Webclient umgesetzt und geprüft. Auf dem Ausgangsstand `8d277f1` bestanden zunächst Spielauswahl und Studio in Chromium. Die Tests mit isolierten Antworten erkannten den Zugriffsschutz der Vorschau nicht. Die Produktion auf `main` blieb unverändert.

### MC-R10-01 · Mobile Ansicht

Auf der geschützten Vercel-Vorschau von `8d277f1` liessen sich beide Fehler aus den Safari-Aufnahmen bei 393 × 700 CSS-Pixeln reproduzieren. Die API-Anfragen für die Modi und den Kategorienbaum erhielten im Browser HTTP 401. Ohne Zugang leitet Vercel direkte Abrufe per 302 zur Anmeldung um. Der öffentliche API-Client hatte bei diesen Abrufen auch das Vercel-Cookie derselben Domain weggelassen.

`api-client.ts` nutzt bei öffentlichen Abrufen nun `same-origin`. Fremde Ursprünge erhalten dabei weiterhin keine Cookies. Für authentifizierte Aufrufe gilt weiterhin `include`. Der Weiterleitungsschutz bleibt aktiv. Der [neue Test](../../tests/mobile-player.browser.mjs) simuliert einen Zugangsschutz mit HttpOnly-Cookie, prüft den Wiederholungsversuch nach einer Umleitung und öffnet einen Weltendetailbereich.

In `apps/web/src/app` teilen sich `CorePlay`, `FlightDeck`, `CoreWorlds` und `ModeGallery` die Lade- und Fehlerdarstellung von `CatalogStatus`. `CoreFeatures` unterscheidet den wiederholten Abruf vom ersten Laden. `Shell` und die zugehörigen Styles halten den Schriftzug auch bei hellem Systemdesign lesbar, verankern die Navigation und passen das Raster an kurze Bildschirme an. Die geprüfte Bildreferenz für die Fehlermeldung der Wissenswelten wurde in `tests/quality-reference.mjs` aktualisiert.

Die [geschützte Vorschau von efb681e](https://crazyquizbro-onrw2v4ls-philip11-5cc6.vercel.app/play) lieferte in **Chromium und WebKit** bei 393 × 700, zweifacher Pixeldichte und hellem Systemdesign HTTP 200 für `/api/v1/play/features` und `/api/v1/categories/tree`. Beide Ansichten zeigten echte öffentliche Daten. Die vier Modi und die fünf Navigationsziele waren sichtbar. Für diese Kontrolle wurde der autorisierte Vercel-Zugang im isolierten Browser verwendet. Die App selbst war im Gastzustand. Es gab keine Schreibzugriffe auf persönliche Konten oder Ergebnisse.

### MC-R10-02 und MC-R10-03 · Kamerafahrt und Bewegung

`ShowLadder` verwendet das vorhandene Spielfeld und den ausgerüsteten Piloten. `pyramidCamera.ts` berechnet die Kamerafahrt aus den tatsächlichen Abmessungen und bewegt die Figur entlang der Stufenkante. `Pilot.tsx` und `pilot-motion.css` synchronisieren Blick, Kopf, Arme, Knie und Schal mit Absprung, Fall und Landung. `ascent.css` und `pyramid-camera.css` reservieren Platz für die obersten Stufen. `ShowArena` fokussiert die Frage nur in der Fragephase.

Die Aufnahme beginnt erst bei einer vom Server bestätigten eigenen Auflösung. Bei Erfolg dauert sie 2,35 Sekunden. Bei einem Fehler dauert sie je nach Höhe 2,12 bis 2,67 Sekunden. Sie liegt innerhalb der viersekündigen Auflösung. Ein Tipp oder Tastendruck beendet die Aufnahme. Hintergrundwechsel, Pausieren und neue Spielphasen räumen laufende Animationen auf. Nach dem Ausscheiden lösen weitere Zuschauerrunden keinen erneuten Sturz aus. Die Systemeinstellung für reduzierte Bewegung und die Optionen der App bleiben wirksam. Fristen, Wertung, Sicherungsstufen, Audio und Serververträge blieben unverändert.

Im Bildvergleich wurden der Abstand zum Jackpot-Titel, die erste Fallkurve und die Scrollposition auf kleinen Geräten korrigiert. Bei einem unterbrochenen Übergang behielt WebKit anfangs zwölf pausierte Bewegungen bei. Der Client beendet nun alle Bewegungen der Szene explizit. Der [Kameratest](../../tests/quality-show.browser.mjs) bestand anschliessend in beiden Engines. Abgedeckt sind unter anderem 320 × 568, 390 × 844, 844 × 390 und 1440 × 900, erste und letzte Stufe, Unterbrechung, Zuschauer, reduzierte Bewegung und das Ende der Animation. Für die Videos lieferte die geschützte Vorschau den Webclient. Die Spielzustände stammten aus einer isolierten Testpartie. Der zusätzliche Mehrspielertest lief lokal mit Testkonten und dem echten Spielserver.

## Prüfnachweise und Grenzen

| Prüfung | Ergebnis |
| --- | --- |
| ESLint, TypeScript, Build und Vercel-Build | Erfolgreich. Vite weist auf vorhandene Pakete über 500 kB hin. |
| Unit-Tests | 168 bestanden, zwei Prüfungen wegen fehlender privater Inhaltsdaten übersprungen. |
| Chromium | 56 Prüfungen inklusive Untertests und zusätzlich der vollständige Spielablauf in `core-game` bestanden. |
| WebKit | Drei mobile und kamerabezogene Tests bestanden. |
| Visuell | Playwright mit Touch-Emulation, sechs Sprachen für die Bedienprüfung und englische Live-Daten. Kein physisches iPhone verfügbar. |

Die Vorschau erfordert weiterhin Vercel-Zugang. Bei der Prüfung der erlaubten Ursprünge gab der Server für die Produktionsdomain die passende Freigabe zurück. Für die Vorschau und den Branch-Alias fehlte sie. Der Server prüft den Ursprung bei geschützten Schreibaktionen zusätzlich in `AuthOriginGuard`. Anmeldung und Spielstart über die Vorschau sind deshalb nicht als funktionsfähig bestätigt. Für einen solchen Test muss der Betreiber den exakten Branch-Alias in den erlaubten Ursprüngen der Testumgebung führen. Es wurden keine Freigaben erweitert, Zugangsdaten eingecheckt oder Änderungen an der produktiven Serverkonfiguration vorgenommen.

Die separate Prettier-Prüfung meldet bereits vorhandene Formatabweichungen in `app/core.css`. Beim Vergleich beider formatierter Fassungen entfielen nur die veralteten Fehlerstile der Wissenswelten. Die übrige Datei wurde nicht umformatiert.

## Lokal prüfen

Die [Projektanleitung](../../README.md) beschreibt die lokalen Dienste und den Start mit `corepack pnpm dev`. Die Integrationsprüfungen benötigen eine isolierte Testdatenbank, Redis, den Test-Maildienst und die Playwright-Browser.

```bash
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm build
node --disable-warning=ExperimentalWarning --experimental-strip-types --test --test-concurrency=2 tests/*.test.mjs
node --test --test-concurrency=1 tests/{mobile-player,play-gallery,quality-show,quality-recovery,quality-scenarios,quality-visual,stable-layout,motion,quizshow-explanations}.browser.mjs
node --test tests/core-game.browser.mjs
TEST_BROWSER=webkit node --test --test-concurrency=1 --test-name-pattern='MC-R10|MC-R9' tests/{quality-show,mobile-player}.browser.mjs
```
