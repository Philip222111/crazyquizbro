# LAY-01 bis LAY-03 · Stabile Bedienung

18. Dezember 2026 · [Auftrag](../requirements/TASK_STABLE_LAYOUT.md) · Entwicklung auf `fix/stable-layout` ab `687b3c8`, geprüfter Code bis `5be6912`.

## Ausgangspunkt und Umsetzung

Der Vorgänger [NAME-01 bis NAME-12](NAME_MODERATION.md) bestand vor Beginn alle 18 Prüfungen aus `corepack pnpm test:names`. Der erste Durchlauf für Sprache, Navigation und Bewegung ergab 6 von 7 bestandenen Prüfungen. Der Navigationstest erwartete die alte Reihenfolge der drei Offline-Links. Er prüft jetzt die seit `bfa2b8a` beabsichtigte Reihenfolge Start, Wissenswelten, Spielen.

- **LAY-01** In Chrome sprang der Duellknopf beim Übersetzen zuvor um bis zu 66 px auf dem Desktop und 60 px bei 390 px Fensterbreite. Der Kontoknopf wanderte horizontal um bis zu 31 px. Navigation, Karten, Formularfelder, Filter und Tabs nutzen jetzt grössenabhängige Spalten und Platz für mehrzeilige Beschriftungen. Die Seite behält auch beim Wechsel zwischen kurzen und langen Inhalten die Breite ihrer Scrollleiste.
- **LAY-02** Bei voller Bewegung blendet der Inhalt über 155 ms dezent ein. Das gestaffelte Verschieben der Seitenblöcke entfällt. Reduzierte Bewegung unterdrückt die Überblendung. Die Spielanleitung öffnet über den Karten und schliesst per Escape, Fokuswechsel oder Klick ausserhalb. Das Tagesrätsel hält Platz für die Auflösung frei. Die Wissenswelten übersetzen den vorhandenen Themenbaum im selben Renderdurchlauf. Dadurch bleiben Suchfeld und Eingabe erhalten. Die Daten werden beim erneuten Öffnen gemäss bestehender Cache-Regel aktualisiert.
- **LAY-03** Der neue [Browsertest](../../tests/stable-layout.browser.mjs) vergleicht Position und Grösse ausgewählter Bedienelemente nach dem Laden der Schriftarten. Er prüft auch horizontales Überlaufen, die Eingabe in der Themensuche und die Fokusrückgabe nach Escape.

## Ergebnisse

Windows, Chrome über Playwright, Node 22.14, pnpm 10.28.2. Die Browserläufe mit insgesamt 45 unterschiedlichen Prüfungen einschliesslich Untertests verwendeten isolierte Testdatenbanken oder simulierte API-Antworten.

| Prüfung | Ergebnis |
| --- | --- |
| Layout bei 320, 390, 820, 1024 und 1440 px in en, de, fr, it, es, pt | 9 Ansichten einschliesslich zwei Zuständen der Wissenswelten, 270 Kombinationen. Position und Grösse der gemessenen Elemente wichen um höchstens 1 CSS-Pixel vom englischen Ausgangswert ab. |
| Interaktionen | Tagesrätsel, Tippwechsel, Spielanleitung, Themensuche und Filter, erneutes Laden, Einstellungen, Passwortanzeige, Rangliste und Shop bestanden. |
| Zusätzliche Messung mit normaler Bewegung | Bei 390 px Breite und 360 px Scrollposition blieb der Duellknopf während des Wechsels von en auf fr bei 307,77 px im sichtbaren Bereich. Mit reduzierter Bewegung lief keine Seitenanimation. |
| Regression | Sprachwechsel, Navigation, Bewegung, Tipps, Spielauswahl, Kaltstart, Spielablauf, Konten, mobile Anmeldung mit zweitem Faktor, Shop, Kontraste und Bildvergleiche bestanden. Geprüft wurden auch Tastatur, erzwungene Farben und 200 Prozent Schriftgrösse. |
| Technisch | Lint, Typprüfung und Web-Build erfolgreich. Rollup entfernte zwei nicht auswertbare Kommentar-Markierungen aus Zod. |

Die isolierten Spielszenen benötigten unter Windows einen normalisierten Vite-Pfad und im Einladungsdialog den bestehenden AuthProvider. Vorübergehende Dateisperren in `node_modules` unter Windows blockierten einzelne Teststarts. Die betroffenen Tests wurden separat wiederholt. Die Bildreferenzen und Grenzwerte blieben unverändert.

## Dateien und Auswirkungen

- Unter `apps/web/src/app` wurden CoreWorlds.tsx, Daily.tsx, ModeGallery.tsx, QuickPlay.tsx, Shell.tsx sowie core.css, flight.css, mode-gallery.css, navigation.css, play-art.css, rankings.css und shop.css geändert.
- Unter `apps/web/src` betreffen weitere Änderungen system-data.ts, auth/auth.css, settings/overview.css, design-system/motion.css und design-system/usePageFeedback.ts.
- Unter `tests` kamen stable-layout.browser.mjs und Korrekturen in navigation.browser.mjs, quality-scenarios.browser.mjs und quality-scenes.jsx hinzu. Quelle, Auftrag, Anforderungsverzeichnis, Matrix und dieser Bericht dokumentieren den Stand.
- Keine neuen Abhängigkeiten, API-Änderungen, Migrationen oder Änderungen an Konten, Faktoren, Spielregeln und Ergebnissen. GitHub Actions blieben ausgesetzt.

## Lokal prüfen

Mit eingerichteter lokaler Testumgebung und Chrome aus dem Repository-Stamm ausführen. Für die manuelle Ansicht dient `corepack pnpm dev`.

```powershell
corepack pnpm infra:test:up
corepack pnpm test:names
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm --filter @mindclash/web build
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/stable-layout.browser.mjs tests/i18n.browser.mjs tests/navigation.browser.mjs tests/motion.browser.mjs tests/lobby-tips.browser.mjs tests/play-gallery.browser.mjs tests/quality.browser.mjs tests/quality-visual.browser.mjs tests/quality-scenarios.browser.mjs tests/quality-shop.browser.mjs tests/shop.browser.mjs tests/core-game.browser.mjs tests/auth.browser.mjs tests/login.browser.mjs
```

**ABGESCHLOSSEN für den geprüften Umfang.** Bei einem Wechsel der Fenstergrösse, starker Textvergrösserung und zusätzlichen Inhalten dürfen Zeilen und Bereiche wachsen. Der Positionsvergleich gilt für die angegebenen Bedienelemente. Andere Browser und physische Geräte waren nicht Teil dieses lokalen Chrome-Laufs. Die Integration in main und die Veröffentlichung erfolgen separat über den Pull Request.

## LAY-04 und LAY-05 · Einblendungen und produktive Veröffentlichung

18. Dezember 2026 · [Ergänzung des Auftrags](../requirements/TASK_STABLE_LAYOUT.md) · Code `87771f1` · [Pull Request 33](https://github.com/Philip222111/crazyquizbro/pull/33)

Die in LAY-02 beschriebene Einblendung wurde auf Wunsch des Projektinhabers ersetzt. Neue Seiten blenden über 300 ms ein. Ein Sprachwechsel oder Reiterwechsel dauert 240 ms. Die Navigation bleibt stehen. Im Shop, in den Einstellungen, bei Freunden, in der Rangliste und bei der Moduswahl blendet der neue Bereich separat ein. Laufende Matches und Quizshows sowie reduzierte und deaktivierte Bewegung sind ausgenommen. Die Animation verändert ausschliesslich die Deckkraft. Sie verzögert keine Eingaben.

Der neue Browsercheck fand im minimierten Build eine tatsächliche Dauer von 0,3 ms. Der CSS-Optimierer hatte die Angabe in Sekunden umgerechnet. Die Web-Animations-Schnittstelle erhält jetzt beide Schreibweisen in Millisekunden. Der Test prüft im gebauten Webclient die Dauer, sichtbare Zwischenwerte, Endzustand, die Position der Reiter und das Ausbleiben des Effekts bei reduzierter Bewegung.

Die Vorgängerprüfung vor der Ergänzung bestand 17 von 17 Tests. Nach der Korrektur bestanden 39 von 39 Prüfungen einschliesslich Untertests in Chrome. Lint, Typprüfung und Web-Build bestanden. Zur Wiederholung nach dem Build im Repository-Stamm ausführen.

```powershell
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/motion.browser.mjs tests/stable-layout.browser.mjs tests/navigation.browser.mjs tests/play-gallery.browser.mjs tests/quality-shop.browser.mjs tests/quality-visual.browser.mjs tests/quality-scenarios.browser.mjs tests/quality.browser.mjs
```

Geändert wurden `design-system/tokens.css`, `design-system/usePageFeedback.ts`, `components/ui.tsx` und die Ansichten CorePlay, CoreOnlinePages, Page, Shop und Friends in `apps/web/src`, dazu `tests/motion.browser.mjs`, die [Bewegungsdokumentation](../MOTION_SYSTEM.md) und die LAY-Anforderungsdokumentation. Keine Backend-, Schema- oder Kontenänderungen.

Die Freigabe erfolgt über den Merge von PR 33 in main. In Vercel muss die Produktionsrevision dem Merge-Commit entsprechen. Ziel ist [crazyquizbro-beryl.vercel.app](https://crazyquizbro-beryl.vercel.app). Der Vercel-Produktionsstatus am Merge-Commit und die anschliessende Browserprüfung der öffentlichen Domain sind vom lokalen Testergebnis getrennt.
