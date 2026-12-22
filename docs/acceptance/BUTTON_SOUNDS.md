# MC-R12 · Töne für Schaltflächen

[Originalauftrag](../requirements/TASK_BUTTON_SOUNDS.md) · 22.12.2026 · Branch `feat/button-sounds`

## Ausgangspunkt und Umsetzung

Vor der Änderung bestanden auf `fac28b1` alle zehn Chromium-Prüfungen aus `category-reel` und `quality-prefs`. Die separate Veröffentlichung der Serverphase von MC-R11 auf Render bleibt davon unabhängig.

- **MC-R12-01** · `audio/controlSounds.ts` ersetzt die bisherige Klickbehandlung in `design-system/usePageFeedback.ts`. `app/Shell.tsx`, `match/MatchPage.tsx` und `quizshow/QuizshowPage.tsx` nutzen denselben Ablauf. Die besonderen Zuordnungen sitzen bei den jeweiligen Bedienelementen in Spielmodi, Welten, Lobby, Shop, Freunden, Training, Quizshow und den gemeinsamen Dialogen.
- **MC-R12-02** · `audio/cues.ts` und `audio/AudioService.ts` erzeugen die Töne lokal. Die Einstellungen in `SettingsOptions.tsx` erlauben die getrennte Lautstärke für die Bedienung auch ausserhalb des Spiels. Die Antwortfelder in `QuestionScreen.tsx` und `ShowArena.tsx` verwenden weiterhin die Spielsignale. Inaktive Aktionen und Testtöne erhalten keinen zusätzlichen Klick. Keine Änderungen an Backend, Spielregeln oder Zugriffsrechten, keine externen Samples. [Audiosystem](../AUDIO_SYSTEM.md)
- **MC-R12-03** · `tests/button-sounds.browser.mjs` prüft Menü, Tastatur, Touch, Welt, Favoriten, inaktive Antworten und Stummschaltung. `tests/category-reel.browser.mjs` verwendet die bestehenden Spielzustände für Joker, Tonschalter, Match-Einstellungen und Antworten. `tests/quality-prefs.browser.mjs` prüft, dass ein Klick das anschliessende Spielsignal nicht blockiert.

## Prüfung

| Umfang | Ergebnis |
| --- | --- |
| ESLint, TypeScript, Produktionsbuild | Erfolgreich. Vite meldet die bestehende Paketgrösse über 500 kB. |
| Unit-Tests | 169 bestanden. Zwei benötigen private Inhalte und wurden übersprungen. |
| Chromium und WebKit | Je zwölf Prüfungen einschliesslich Untertests in den drei oben genannten Dateien bestanden, bei WebKit nach Korrektur des Einladungsdialogs. |
| Weitere Chromium-Prüfungen | Zwei erfolgreich für echten Web-Audio-Kontext, Einstellungen, fehlende Audiounterstützung und Ausschluss der Entwicklungsvorschau im Produktionsbuild. |
| Mobil und Klang | Alle sechs Sprachen mit vier Reglern bei 320 CSS-Pixeln ohne horizontales Überlaufen geprüft. Zwölf Signale aus dem Web-Audio-Ausgang in Chromium aufgenommen. Kein physisches Mobilgerät verfügbar. |

Bei Q3-099 zeigte WebKit in einer 280 Pixel breiten Liste mit langen Spielernamen 313 Pixel Inhalt. Der Fehler war auf dem Ausgangsstand reproduzierbar. `lobby/invite-friends.css` lässt Namen umbrechen und ordnet den in `InviteFriends.tsx` vertonten Einladen-Button bei wenig Platz unter dem Namen an. Danach betrugen sichtbare Breite und Inhaltsbreite jeweils 280 Pixel. Fokus, Escape und Scrollen wurden in beiden Browsern erneut geprüft.

## Lokal prüfen

Nach [Projektstart](../../README.md) unter `/settings?bereich=Audio` Audio aktivieren und die UI-Lautstärke einstellen. Im Spielmenü mit Tastatur und Touch zwischen den Modi wechseln und die Töne bei Stummschaltung erneut prüfen. Die Browserprüfungen verwenden isolierte API-Antworten.

```bash
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm build
node --disable-warning=ExperimentalWarning --experimental-strip-types --test --test-concurrency=2 tests/*.test.mjs
node --test --test-concurrency=1 tests/{button-sounds,category-reel,quality-prefs}.browser.mjs
TEST_BROWSER=webkit node --test --test-concurrency=1 tests/{button-sounds,category-reel,quality-prefs}.browser.mjs
node --test --test-name-pattern="real Web Audio|motion and audio development" tests/phase2.browser.mjs
```
