# FRIENDS-01 · Freundesmenü

16. Dezember 2026 · [Auftrag](../requirements/TASK_FRIENDS_LOUNGE.md) · Ausgangsstand `9697723` aus PR #21.

## Umsetzung

Die Route `/friends` lädt [Friends.tsx](../../apps/web/src/app/Friends.tsx), [FriendControls.tsx](../../apps/web/src/app/FriendControls.tsx) und [friends.css](../../apps/web/src/app/friends.css). Sie verwendet die vorhandene Lounge, die gemeinsamen Reiter mit gleitender Linie, Dialoge und Sprachwahl. Die Reiter zeigen die Gesamtzahlen. Die Suche filtert Namen im gewählten Bereich. Eingabetaste, Lupe und „Freund hinzufügen“ öffnen die Spielersuche. Das Menü mit drei Punkten enthält Melden, Entfernen und Blockieren. Die Einladung zu einem privaten Duell erfordert eine ausdrückliche Bestätigung. Der bisherige Weg zur Spielauswahl oder zurück in die laufende Partie bleibt erhalten.

## Daten und Sicherheit

- [Status und Level](../../apps/server/src/game/friend-details.ts) werden für bestätigte Freunde mit öffentlichem Profil in einer gemeinsamen Abfrage ergänzt. Die Berechnung nutzt abgeschlossene Spiele und Quizshows sowie dieselbe XP-Regel wie die Fortschrittsanzeige. Private Profile erhalten keine zusätzlichen Daten. Die Spielersuche liefert keine Aktivitätsdaten.
- Online bedeutet eine gültige Sitzung mit Aktivität innerhalb der letzten zwei Minuten. Der Wert wird in der Liste alle acht Sekunden aktualisiert und kann verzögert wechseln. Eine aktive Online-Partie hat Vorrang. Es werden keine Sitzungszeiten übertragen.
- [Lobby und Einladung](../../apps/server/src/game/core-online.ts) werden innerhalb einer Transaktion erzeugt. Der Server prüft Freundschaft, Sperre, Zielkonto, aktives Spiel und das ungewertete Zweierformat. Die Ziel-ID gehört zum Wiederholungsschutz. Kein neues Schema, keine Migration und keine neue Abhängigkeit.

## Prüfung

Vor der Änderung bestanden die zwei vorhandenen Kernprüfungen für Multiplayer und Browser. Auf dem Integrationsstand bestanden die folgenden lokalen Prüfungen mit isolierten Daten.

| Prüfung | Ergebnis |
| --- | --- |
| Build, Typprüfung und ESLint | Bestanden |
| Unit-Tests | 76 bestanden, ein Test für den privaten Fragenentwurf übersprungen |
| [Kernintegration](../../tests/core-game.integration.mjs) | Bestanden, einschliesslich Online-/Offline-Wechsel, privater Profile, laufendem Spiel, abgelehnter Einladung und doppeltem Aufruf |
| [Zwei Konten in Chromium](../../tests/core-game.browser.mjs) | Bestanden, einschliesslich Anfrage, Annahme, bisheriger Lobby und neuer direkter Herausforderung mit Beitritt |
| [Menü mit Beispieldaten](../../tests/friends.browser.mjs) | Bestanden für en, de, fr, it, es und pt bei 1672, 390 und 320 Pixeln. Tastatur, Fokusrückgabe, reduzierte Bewegung, Leerzustand bei 200 % Schriftgrösse und Fehler beim Einladen geprüft. Axe meldete im geprüften englischen Listenbereich keine Verstösse. |
| Navigation, i18n, Bewegung und Designsystem | 10 Prüfungen bestanden |

Beim visuellen Vergleich wurden die geerbten Rahmen der Reiter und die doppelten Abstände über der Liste entfernt. Der Browser-Test verwendet dieselbe lokale Origin für seine simulierten Antworten. Vollständige manuelle Screenreader-Prüfung, weitere Browser und Produktion waren ausserhalb des lokalen Testumfangs. GitHub Actions bleiben ausgesetzt.

## Lokal prüfen

Mit Node 22 und den isolierten Diensten aus dem [README](../../README.md) zunächst `corepack pnpm build`, dann `corepack pnpm test:friends` ausführen. Für die interaktive Prüfung mit aktiviertem Multiplayer `corepack pnpm dev` starten und nach der Anmeldung `/friends` öffnen. Die optionale Variable `FRIENDS_VISUAL_DIR` speichert Ansichten mit Beispieldaten ausserhalb des Repositorys.
