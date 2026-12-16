# Globales Produktredesign · technische Abnahme R1–R7

Stand 16. Dezember 2026. Ausgangspunkt war der gemeinsame Entwicklungsbranch `docs/requirements-01-19` auf `07df4f4`. Der private Content-Stand wurde auf `main` bei `e86a4b9` verifiziert. Änderungen am Produkt liegen auf `feat/mindclash-global-anti-slop-redesign`. Die Integration in den Entwicklungsbranch ist offen. [Pull Request 19](https://github.com/Philip222111/crazyquizbro/pull/19)

## Ergebnis und Vorgängerprüfung

Die bisherige Navigation gewichtete geplante Bereiche ähnlich wie das vorhandene Training. Der Begrüssungsblock dominierte den mobilen Einstieg. Auf kleinen Bildschirmen überlagerte in der Verwaltung die Navigation den Arbeitsauftrag. Die neue Gestaltung priorisiert die direkt spielbaren und redaktionell ausführbaren Handlungen. [Konkrete Vergleiche und Bewertung](../design/ANTI_SLOP_AUDIT.md)

Der Ausgangsstand besteht die 56 vorhandenen Unit-Tests. Die vorhandenen Berichte zu Task 19.2-D und zur regulären Trainingsverfügbarkeit unterscheiden Sprachwahl, übersetzte Fragenrevision, persönliche Freigabe und tatsächlichen Bestand. Das Redesign behält diese Unterscheidung bei. Die sechs Sprachen wurden erneut über die vorhandene Sprachwahl und Testkonten geprüft. Private Inhaltsdaten wurden ausserhalb des Produktrepositorys gehalten. Es gab keine persönliche Inhaltsfreigabe, produktive Migration oder Änderung am persönlichen Spielkonto. [Vorgängerbericht](TASK_19_2_D_UI.md)

## Was sich im Produkt geändert hat

| Bereich | Implementierung und Nachweis |
| --- | --- |
| System und Zukunftsregeln | Kühle Arbeitsflächen, tiefes Petrol, abgestufte dunkle Oberflächen, lokale Schriften, gemeinsame Button- und Fokusvarianten. Neue Bildmarke, Wortmarke und Favicon. Der ungenutzte Dashboard-Hintergrund entfällt. [Verbindliche Regeln](../../DESIGN.md) |
| App-Shell und Dashboard | Verfügbare Aufgaben stehen in der Hauptnavigation. Das Dashboard öffnet direkt das Training. Kontogebundene Statistiken verwenden die bestehende API. Ihr Code lädt für Gäste separat. |
| Entdeckung | 24 Wissenswelten erhalten stabile Registerpositionen. Karte, Katalog, Liste, Suche, Filter, Favoriten und Direktlinks bleiben bedienbar. |
| Training und Match | Gegnerwahl und -vergleich, gezielte Konfiguration und bestätigte Trainingswerte. Der Rundenstreifen, feste Antwortpositionen, die klare Auflösung und die bestätigte Antwortzeit leiten durch den Spielablauf. Timer, Annahme, Auswahl der Frage und Punkte bleiben serverautorisiert. |
| Identität, Konto und Einstellungen | Eigene und öffentliche Profilsicht, Zugangsformulare, Datenschutz, Kontozugang und Sprachwahl nutzen die gemeinsamen Bedienelemente. Eine doppelte React-Identität konnte die Editieroberfläche in die eigene öffentliche Vorschau übernehmen. Getrennte Schlüssel und der erneut geprüfte Profilablauf beheben dies. |
| Administration und Redaktion | Aufgabenbezogene Navigation, lesbare Tabellen, Filter, Überprüfung, Import und getrennte Veröffentlichung. Alle bisherigen Rechteprüfungen, persönlicher Faktor und transaktionales Audit laufen auf denselben Serverpfaden. [Fachbericht](../design/ADMIN_UI_GUIDELINES.md) |

[Routen und lokale Prüftiefe](../design/ROUTES.md) · [Geänderte Dateien und Commits](https://github.com/Philip222111/crazyquizbro/pull/19/files)

## Tatsächlich ausgeführte Prüfungen

| Prüfung | Ergebnis |
| --- | --- |
| Build, Typprüfung, ESLint, Abhängigkeiten | Projektbuild, strikte Typprüfung und Lint bestanden. Der Dependency-Audit meldete keine bekannten Schwachstellen. Keine neue Produktabhängigkeit. |
| Sauberer Checkout | Auf dem produktcodegleichen Commit 2428bbb wurden die Abhängigkeiten aus dem Lockfile installiert. Projektbuild, Typecheck, Lint und separater Vercel-Webbuild (1/1) bestanden. |
| Unit-Tests | Vorher 56/56. Nachher 56/56 im seriellen Lauf. Zwei anfängliche API-Starttimeouts unter paralleler Last waren im seriellen Lauf nicht reproduzierbar. |
| Datenbank, Redis, Realtime, Auth, Profil, 2FA, Fragen, Import, Solo-Redaktion, Game Engine, Scoring und Training | 37/40 im gebündelten ersten Lauf. Alle drei betroffenen Fälle bestanden im Einzel- bzw. gezielten Wiederholungslauf. Ein unterbrochener Hostlauf wurde separat wiederholt. Geschützte Mutationen verwendeten isolierte Testschemata. |
| Spielerkonto und Entdeckung | Dashboard 2/2, Navigation 1/1, Wissensuniversum 1/1, Profile 1/1, Registrierung/Recovery 1/1, Phase 2 einschliesslich Web Audio und Tastatur 3/3. Im Profiltest erfolgten Export und Löschung ausschliesslich am generierten Testkonto. |
| Training, Match, Verwaltung und Redaktion | Echte Trainings- und Matchabläufe einschliesslich Antwortannahme, Wiederholung und Unterbrechung bestanden. Servergestützte Admin- und Fragensuiten bestanden in Chromium. Sechs visuelle Verwaltungsansichten, drei Breiten und sieben weitere dunkle Ansichten wurden in Chromium, Firefox und WebKit geprüft. |
| Sprache und Komponentenzustände | Sechssprachiger Umschalt-/Persistenztest in Chromium, Firefox und WebKit bestanden. In WebKit musste die Prüfung auf das gerenderte Sprachfeld warten. Designsystem 3/3 mit Feldern, Dialogfokus, Kategorien, Rängen und axe. |
| Responsivität und Accessibility | 47 Gastziele mit je elf Breiten zwischen 320 und 3440 px, einschliesslich 768 × 390 quer. Kein gemeldeter Dokumentüberlauf und keine unbehandelte JS-Ausnahme. Separater axe-Test für sechs Gastabläufe in heller und dunkler Darstellung bestanden. Matchtest mit 14 Breiten. Die Ergebnisse beziehen sich auf Browseremulation. |

## Sechs Sprachfassungen im echten Match

In Chromium bestanden alle sechs Prüfungen für en, de, fr, it, es und pt mit genehmigten Fragenrevisionen im eigenen Testsicherheitskontext. Je Sprache wurden ein Solo-Training und ein Bot-Duell abgeschlossen und gespeichert: 12 Matches und 60 Runden insgesamt. Die französische Kontosprache blieb in einem zweiten Browserkontext erhalten. [Ablauf und Reproduktion](../design/VISUAL_REGRESSION.md)

## Inhaltsnachweis

Alle 13 internationalen Manifeste auf dem geprüften privaten Commit wurden lokal validiert: 15 528 Sprachrevisionen und null Validierungsfehler. Ein repräsentatives Paket mit sechs kanonischen Fragen und 36 Sprachrevisionen durchlief den auditierten HTTP-Import mit Wiederholung ohne zusätzliche Schreibvorgänge. Die separate Solo-Redaktionsprüfung des privaten Stammpakets bestand ebenfalls. Der technische Echtzeit-Browserlauf bestand mit zwei Browserkontexten. Die lokale Wiederholung des **kompletten** HTTP-Imports aller 13 internationalen Pakete ist eine zusätzliche Mengenprüfung. Ihr Ergebnis ist offen; der Server hat das vorgesehene Schreiblimit mit HTTP 429 und Wiederholungsfrist angewandt. Diese Prüfung trägt keinen Erfolgsstatus im Bericht.

## Designbewertung und Leistung

Die begründete Selbsteinschätzung steigt von **55,4 auf 81,9 von 100**. Das empfohlene Ziel von 85 bleibt offen. Der gedrosselte mobile Dashboard-LCP lag im finalen paarweisen Vergleich bei **6,50 s vorher und 5,00 s nachher**, der CLS bei **0,0199 und 0,0420**. Der Dashboard-Gaststart benötigte 14 statt 18 Assetanfragen. Die LCP-Werte streuen. Im isolierten Matchlauf lagen 112 ms zwischen Tastendruck und Serverbestätigung. Diese Messung ist kein INP-Feldwert. [Messungen](../design/PERFORMANCE.md)

Physische Geräte, ein vollständiger manueller Screenreader-Durchgang und reale INP-Felddaten stehen aus. Der mobile LCP-Zielwert von ungefähr 2,5 s bleibt offen. Der Entwurfs-PR ist noch nicht integriert. Die redaktionelle Freigabe echter Inhalte und die Produktivbereitstellung haben eigene Verantwortliche und Freigabeschritte.

## Visuelle Nachweise und Reproduktion

Die Aufnahmeordner enthalten 70 vergleichbare Vorher-Nachher-Paare, eine zusätzliche dunkle Verwaltungsansicht und drei Zwischenstände. Browser-Fixtures und servergestützte Tests sind in den Fachberichten gekennzeichnet. [Vorher](../design/evidence/before) · [Nachher](../design/evidence/after) · [Iterationen](../design/evidence/iteration-1)

Auf dem Redesign-Branch mit der Node-Version aus package.json und Corepack arbeiten. Die folgenden Befehle verwenden die versionierten Werkzeuge:

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm env:init
corepack pnpm infra:test:up
corepack pnpm build
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm test:unit
node --test tests/redesign.browser.mjs tests/i18n.browser.mjs
node --env-file=.env --test --test-concurrency=1 tests/admin.browser.mjs tests/questions.browser.mjs tests/match-ui.browser.mjs tests/training.browser.mjs
```

Für die interaktive Umgebung eine lokale Entwicklungsdatenbank gemäss [Startanleitung](../LOCAL_DEVELOPMENT.md) vorbereiten und `corepack pnpm dev` ausführen. Schreibende Prüfungen ausschliesslich mit synthetischen Konten in der Testinfrastruktur ausführen. Die komplette Liste der Änderungen ist im PR einsehbar; Commits mit `[skip ci]` respektieren die ausgesetzten GitHub Actions. [Fortsetzungsstand](../design/REDESIGN_RESUME.md)
