# MC-009-R2 · Gaming-Gestaltung vom 11. Dezember 2026

Die Ausgangsbasis `7e1fc1a` enthält die vorherige Gestaltung MC-009-R1. Vor der Änderung bestanden 65 Unit- und Browsertests mit dem vorhandenen Entwicklungsstand. [Bisherige Abnahme](GLOBAL_REDESIGN_ACCEPTANCE.md) · [Neue Anforderungen](../requirements/TASK_MC_009_R2.md)

## Umsetzung

- Das Dashboard führt mit einem eigenen Arenabild zum Trainingszentrum. Die Moduskarten rücken vor den Wissenskatalog. Die verfügbaren Spielwege und geplanten Modi zeigen ihren tatsächlichen Status.
- Navigation, Modusübersicht, Wissensatlas und Trainingsauswahl verwenden die neue Indigo-Palette. Die Matchansicht verbindet gut sichtbare Zeit- und Ergebnisangaben mit den bestehenden serverseitig bestätigten Zuständen.
- Konto, Profile und Redaktion übernehmen Farben, Typografie und Steuerelemente. Das Farbschema lässt sich auf dunkel, hell oder Systemeinstellung setzen. Die Auswahl wird lokal gespeichert und ist in allen sechs Produktsprachen beschriftet.
- Bilder und Typografie werden mit dem Frontend ausgeliefert. Low-Quality und ausgeschaltete Hintergründe reduzieren die Dekoration. Die beiden JPEG-Dateien belegen zusammen rund 205 KiB. [Designregeln](../../DESIGN.md)

## Prüfungen

| Prüfung | Ergebnis |
| --- | --- |
| Web-Build, lokaler Vercel-Buildtest, Workspace-Typprüfung, ESLint | Bestanden. |
| Unit-Tests | 61 bestanden, einschliesslich Schlüssel- und Platzhalterprüfung aller sechs Sprachen. |
| Dashboard, Wissensuniversum, Designsystem, Sprache und Redaktion | Die gezielten Edge-Läufe bestanden. Die 2FA-gestützte Browserprüfung deckte je 20 Routen in en, de, fr, it, es und pt ab. |
| Navigation und Einstellung | 4 Tests mit dem finalen Web-Build bestanden. Der Browsertest prüft Farbschema, Reload, mobile Navigation und Tastaturfokus. |
| Training | Der echte Bot-Duell-Ablauf mit Statistik und Wiederholung bestand in einer isolierten Testdatenbank. Node 22.14 benötigt für diesen Test `--experimental-strip-types`. |
| Match | Ein echtes gewertetes Match bestand inklusive Wiederverbindung, Auflösung und Schutz der Antworten. Der Test prüfte 13 Layoutbreiten und meldete keine axe-Befunde. |
| Visuelle Prüfung | Dashboard, Wissensuniversum, Spielmodi, Trainingseinstieg und Anmeldung bei 1440, 390 und 320 Pixel ohne horizontales Überlaufen. Die fünf Gastansichten hatten bei 1440 Pixel keine axe-Befunde innerhalb WCAG A/AA. |

Die Abnahme deckt die geänderte Oberfläche in Edge auf Windows ab. Firefox, WebKit, physische Mobilgeräte und die komplette private Fragenmatrix wurden für diesen visuellen Auftrag nicht erneut ausgeführt. Die Online-Vorschau benötigt die öffentliche HTTPS-Adresse eines Backends.

Start aus dem Repository-Stamm mit `corepack pnpm infra:up` und `corepack pnpm dev`. [Lokale Anwendung](http://localhost:5173/) · [Prüf- und Startbefehle](../LOCAL_DEVELOPMENT.md)

## Bild- und Schriftquellen

Die zwei eigenen Motive entstanden mit dem integrierten ImageGen-Werkzeug. Die Ausgaben wurden für die lokale Auslieferung als JPEG verkleinert. Barlow Condensed wird als WOFF2 mit der [OFL-Lizenz](../../apps/web/public/fonts/OFL-Barlow.txt) ausgeliefert.

**[Orbital-Arena](../../apps/web/public/art/orbital-arena.jpg)**

> An original AAA quiz game banner illustration for MINDCLASH, wide 2.4:1 crop. A monumental blue-violet orbital arena, seen from a low cinematic angle, with a luminous fractured ring forming a portal above a dark raised platform on the RIGHT side. A crescent blue planet and restrained coral light trace on metal, hard-surface architecture and readable silhouettes, high-production realistic 3D game key art. The LEFT 45 percent is predominantly quiet near-black navy atmosphere to keep white webpage text legible. Palette midnight indigo, electric periwinkle and a small warm coral accent. No letters, numbers, watermarks, interface, real brands or game logos.

**[Orbital-Atlas](../../apps/web/public/art/orbital-atlas.jpg)**

> Original cinematic environment key art for MINDCLASH's interactive knowledge atlas banner. Wide 2.4:1 horizontal image. On the right, a partially illuminated blue-violet terrestrial planet with distinct cloud layers, a thin amber horizon and a delicate orbital ring of small light points. On the left, sparse midnight-indigo space with almost no stars or detail, designed for white headline and body copy. Grounded, detailed realistic 3D render, atmospheric but clean, no people, no text, no labels, no watermark, no game brand or interface.
