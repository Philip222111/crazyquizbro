# HOST-01 · Gratisbetrieb

15. Dezember 2026 · [Auftrag](../requirements/TASK_FREE_HOSTING.md) · [Matrix](../requirements/REQUIREMENTS_MATRIX.md)

**In Arbeit.** Ausgangspunkt 5ff2875 auf feat/final-green-19-2-f. Die vier Tests des Vorgängers für Lobby und Sprachkataloge sowie der bisherige Web-Build bestanden vor den Änderungen. Keine GitHub Actions.

Im bestehenden Vercel-Hobby-Projekt crazyquizbro wurde der Projektstamm von apps/web auf den Repository-Stamm gesetzt, die alte Buildüberschreibung entfernt und Node 22 gewählt. VITE_API_URL ist in Preview und Production auf same-origin gesetzt. vercel.ts steuert den Build und leitet bei gesetztem MINDCLASH_RENDER_ORIGIN die API über die Frontend-Domain an das eigene Render-Ziel weiter. Der Browser bleibt damit bei einem Ursprung für Sitzungscookies. Die separate Funktion für das Tagesrätsel nutzt dieselbe Aufgabenberechnung wie der Spielserver. Kein Login oder Match ist dafür erforderlich.

render.yaml sieht genau einen kostenlosen Dienst in Frankfurt vor. Nur mit einem eigenen leeren Neon-Projekt und separat gesetzten Geheimnissen starten. Der Dienst migriert das Schema beim Start und prüft /api/health/ready. Keine lokale Datenbank übertragen. Training und Online-Matches erst nach bestätigter Verfügbarkeit eines freigegebenen Fragenbestands aktivieren. Für den E-Mail-Versand sind ein verifizierter Absender und ein SMTP-Dienst mit TLS über einen zulässigen Port nötig. [Render Free](https://render.com/docs/free) sperrt 25, 465 und 587.

Lokale Prüfung mit corepack pnpm test:web-build, corepack pnpm lint und VERCEL=1 sowie VITE_API_URL=same-origin beim Web-Build bestanden. Ein erster Testlauf konnte vercel.ts nicht einlesen, der Testbefehl nutzt nun die Typentfernung von Node 22. Die separate Typprüfung der Funktion und der Konfiguration sowie der lokale GET und sechs POST-Anfragen einschliesslich ungültiger Optionen bestanden. Noch kein Nachweis für den Betrieb der externen Dienste.
