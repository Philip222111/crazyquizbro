# HOST-03-R1 · Gerätewechsel vom 15. Dezember 2026

[Auftrag](../requirements/TASK_FREE_HOSTING.md) · [Startanleitung und Übergabetext](../DEVICE_HANDOFF.md) · [Vorgänger](QUALITY_ROLLOUT.md)

## Vorbereitung

Der Ausgangsstand der App 1e5cf55 auf feat/final-green-19-2-f und der private Fragenstand baf55e7 auf feat/world-question-bank stimmten mit GitHub überein. Beide Arbeitsbäume waren sauber. Die sieben Prüfungen aus discovery-cache.test, shop.test und ui-locales.test bestanden vor der Änderung.

## Umsetzung

package.json führt über `corepack pnpm laptop` das Skript scripts/laptop.mjs aus. Der Starter holt den privaten Nachbarordner bei Bedarf und prüft Branch und Paketdateien. scripts/local-env.mjs legt mit dem Schalter --laptop eine eigene lokale Umgebung an. Der bestehende Standard für env:init bleibt erhalten. Docker Compose erhält einen einmalig generierten Projektnamen, damit bestehende Volumes anderer Projekte unberührt bleiben. scripts/local-playtest.mjs erlaubt die erneute Prüfung eines vollständigen Katalogs mit lokalen Spielern und verweigert einen neuen Import bei vorhandenen Konten. Die Testschlüssel, die private Datenbank und die Inhalte werden nicht ins App-Repository übernommen. Für die Anwendung gelten dieselben serverseitigen Regeln wie zuvor.

## Prüfaufbau

Zwei neue Klone von GitHub in einem temporären Verzeichnis ausserhalb des synchronisierten Arbeitsbaums. Die neuen Startdateien wurden in den frischen App-Klon übernommen. Windows, Node 22.14.0, pnpm 10.28.2, Docker Desktop, Linux-Container. Bei den ersten beiden Installationsversuchen sperrte Windows dieselbe Datei im globalen pnpm-Speicher. Mit einem projektspezifischen Store wurden alle 413 Pakete aus der Sperrdatei installiert. Der private Klon wurde zunächst separat mit Git angelegt. Nach dem Wegstellen dieses temporären Klons holte der Starter das private Repository automatisch auf baf55e7 und prüfte den vollständigen Bestand erneut.

`corepack pnpm laptop --setup` startete PostgreSQL, Redis und Mailpit im neuen Projekt, baute Server und gemeinsame Pakete und spielte 33 Migrationen ein. Vor dem ersten Gastspiel gab es keine Benutzer. SQL-Abgleich der veröffentlichten Fassungen ergab 24’105 auf Deutsch, 29’299 auf Englisch und je 24’000 auf Spanisch, Französisch, Italienisch und Portugiesisch. Das sind insgesamt 149’404 Sprachfassungen. Der private Prüfentwurf mit neun Ersatzaufgaben bleibt getrennt vom bisherigen Testkatalog.

## Bedienung und Grenzen

Chromium prüfte Testhinweis, Gastduell, Beantwortung, Auflösung, Blitz-Auswahl, sechs Fragensprachen und Quartalssaison. Die Gesundheitsprüfung von Server und Mailpit war erfolgreich. Ein früher Versuch vor dem Abschluss des Watch-Builds traf auf eine kurzzeitig unerreichbare API. Das Startskript wartet deshalb für seine Bereitschaftsmeldung auf mehrere erfolgreiche Antworten beider lokalen Dienste. Der Katalog liess sich nach einem Gastspiel ohne neuen Import überprüfen.

Die Prüfung simuliert einen Gerätewechsel auf dem aktuellen Rechner. Der zweite physische Laptop, dessen GitHub-Anmeldung, der Versand an externe Adressen und die öffentliche Bereitstellung wurden nicht geprüft. GitHub Actions und die Freigabe des privaten Prüfbestands bleiben ausgesetzt. Keine Änderung an main oder am laufenden Hosting beauftragt.

**HOST-03-R1 · Technische Prüfung am frischen Klon ABGESCHLOSSEN.** Der erneute Start und der vollständige Browserdurchgang nach der Meldung „MINDCLASH bereit“ bestanden. Die beiden automatisierten Prüfungen aus `node --test tests/laptop.test.mjs` für die isolierte Konfiguration, Geheimnisschutz und den Abbruch bei vorhandener Konfiguration sowie `corepack pnpm lint` bestanden. Der öffentliche Freigabestand bleibt unverändert.
