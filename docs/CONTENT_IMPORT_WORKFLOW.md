# Redaktionellen Fragenbestand importieren

Das Hauptprojekt benötigt installierte Abhängigkeiten und einen aktuellen Basis-Build. Auf dem Zielstack müssen Postgres, Redis, die Authentifizierung und die aktuelle Migration laufen. Die Zielinstanz benötigt die aktiven Kategorien des bestehenden Katalogs. Für einen neuen lokalen Entwicklungsstack erzeugt der Entwicklungsseed Kategorien und gekennzeichnete Referenzfragen.

```powershell
corepack.cmd pnpm build:base
corepack.cmd pnpm content:validate content/questions
corepack.cmd pnpm content:report content/questions
corepack.cmd pnpm content:duplicates content/questions
```

Nach absichtlichen Änderungen `corepack.cmd pnpm content:manifest content/questions` ausführen und das Ergebnis erneut validieren.

Für die lokale API-Integration `CONTENT_API_URL` und `CONTENT_WEB_ORIGIN` als explizite HTTP-Origins auf Loopback setzen. `CONTENT_ADMIN_COOKIE` ist der Cookie-Header einer gültigen lokalen Redaktionssitzung mit Importrecht. Den Sitzungscookie nur der aktuellen Shell bereitstellen. Die API prüft Berechtigung, Sitzung und Origin erneut.

```powershell
$env:CONTENT_API_URL = 'http://127.0.0.1:3000'
$env:CONTENT_WEB_ORIGIN = 'http://localhost:5173'
corepack.cmd pnpm content:import:dry-run content/questions geografie
corepack.cmd pnpm content:import content/questions geografie
```

Der Welt-Slug ist optional. Der Dry Run prüft alle ausgewählten Batches und schreibt keine Fragen. Die Vorschau meldet `create`, `skip`, `revise` oder `conflict`. Der bestätigte Import prüft jeden Batch erneut und schreibt Entwürfe mit höchstens 20 Fragen pro Transaktion. Scheitert ein Batch, bleiben zuvor bestätigte Batches erhalten. Beim erneuten Lauf werden unveränderte Fragen übersprungen. Der Import erzeugt Audit-Einträge für bestätigte Batches.

Bei abweichender oder übersprungener Content-Revision, einer neueren manuellen Arbeitsversion, gesperrtem redaktionellen Status oder fehlendem Bearbeitungsrecht meldet die Vorschau einen Konflikt. Gültige Content-Änderungen durchlaufen dieselbe Versionierung wie der Frageneditor. Bereits freigegebene Versionen bleiben geschützt.

Die normale JSON-/CSV-Oberfläche bleibt für den bisherigen Dateiaustausch verfügbar. Die Pakete nutzen dafür dieselben administrativen Vorschau- und Bestätigungsrouten mit erweiterten Importmetadaten. Der CLI-Modus ist auf lokale Ziele beschränkt. [Bestehender Dateiaustausch](QUESTION_IMPORT_EXPORT.md)

## Lokaler Import in der eigenen Adminsitzung

Auf dem eingerichteten Gerät in der lokalen Solo-Redaktion **Importvorschau öffnen** und nach Prüfung **Basis und Folgerevisionen importieren** wählen. Die Oberfläche verarbeitet die Basis vor den Folgerevisionen, prüft nach beiden Stufen auf eine leere Änderungsmenge und meldet Konflikte mit den betroffenen Kennungen. Ein bereits vollständig importierter Stand lässt sich erneut prüfen. [Lokale Solo-Redaktion](http://localhost:5173/admin/questions/local)

Für einen neuen lokalen Checkout die Entwicklungsdienste mit den vorgesehenen Migrationen und Kategorien starten. Aus dem Produktcheckout `node scripts/prepare-solo-editorial.mjs ../mindclash-content http://localhost:3000` ausführen. Das Werkzeug prüft die privaten, versionierten Paket- und Nachweisdateien und schreibt eine prüfsummengebundene Datei unter `~/.mindclash/private/`. Nur für die vorgesehene Loopback-Entwicklung in der privaten `.env` ausdrücklich `NODE_ENV=development`, `LOCAL_SOLO_EDITORIAL=true` und `LOCAL_SOLO_CATALOG=<ausgegebener SHA-256>` setzen. Backend mit der Konfiguration neu starten. Für eine abweichende Ablage das private Verzeichnis ausserhalb des Produktrepositorys anlegen und seinen absoluten Pfad als `MINDCLASH_PRIVATE_CATALOG_DIR` für das Vorbereitungsskript und den Backend-Prozess setzen. Beide Prozesse müssen denselben Katalog lesen können. Die persönliche Adminsitzung autorisiert anschliessend alle Import- und Redaktionsvorgänge. [Freigabe, Veröffentlichung und Trainingsaktivierung](acceptance/TASK_19_2_C_1.md)

## Internationale Pakete

Pro Quellenaufnahme liegt ein eigener Paketordner im privaten Content-Repository. Unterhalb dieses Ordners befinden sich das Manifest sowie en, de, fr, it, es und pt. Die bisherigen de-ch-Pakete und Folgerevisionen behalten ihre Schlüssel. Der Adapter legt die neue Sprachfassung als Entwurf an. Ein identischer Wiederholungsimport prüft den vorhandenen Digest. Der lokale CLI-Importer wartet bei HTTP 429 auf das nächste zulässige Zeitfenster. Bei einem späteren Abbruch prüft ein neuer Lauf bereits bestätigte Batches anhand ihrer Identitäten.

`node scripts/content.mjs validate <Paketordner>` prüft das Manifest. `dry-run` und `import` verwenden dieselben Eingabedateien sowie die vorhandene autorisierte lokale Redaktionssitzung. Für den isolierten Gesamttest bezeichnet `CONTENT_TEST_ROOT` den ersten Paketordner. Weitere Paketpfade stehen durch `|` getrennt in `CONTENT_TEST_EXTRA_ROOTS`. `node --env-file=.env --test --test-name-pattern="local editorial packages" tests/question-content.integration.mjs` prüft Vorschau, Import, sauberen Wiederholungslauf, Sprachabdeckung und den Erhalt der Entwicklungsfixtures. [Quellenregister](content/CONTENT_SOURCES.md) · [Sprachrevisionen](QUESTION_TRANSLATION_WORKFLOW.md)

## Eine Datei pro Wissenswelt

Die private Sammlung `world-bank` enthält `worlds/<welt>.json` für jede Wissenswelt. Eine Datei enthält alle sechs Fassungen pro kanonischer Frage. Jede Fassung behält ihre eigene Herkunft, Kategorie, Kennung und Versionsnummer. `manifest.json` bindet jede Datei über SHA-256. Mehrsprachige Folgerevisionen liegen in den bereits versionierten Revisionspaketen.

```powershell
node --experimental-strip-types scripts/build-world-bank.mjs ../mindclash-content/international ../mindclash-content/world-bank
node --experimental-strip-types scripts/content.mjs validate ../mindclash-content/world-bank
node --experimental-strip-types scripts/content.mjs dry-run ../mindclash-content/world-bank handwerk
```

Der erste Befehl bündelt die Basispakete in eine vollständige Kategorieausgabe. Ein identischer Durchlauf bestätigt den vorhandenen Bestand. Für eine abweichende Ausgabe einen neuen privaten Zielordner angeben. Der Importer akzeptiert die Sammlung als Alternative zu den entsprechenden Basispaketen und löst die Unterkategorien gegen das Zielsystem auf. Der Dry Run und der anschliessende Import benötigen eine gültige lokale Redaktionssitzung. Der Spielserver lädt die freigegebenen Revisionen aus PostgreSQL. [Abnahme der Weltdateien](acceptance/WORLD_QUESTION_BANK.md)

### Sprachgebundener Solo-Katalog mit Folgefassungen

Für ein internationales Basispaket kann die lokale Redaktion zusätzlich einen zugehörigen, versionierten Revisionsordner angeben. Beide Pfade sind relativ zum privaten Checkout. Der erste Ordner liefert die Basis, der optionale zweite die unmittelbar folgenden Versionen. Die Vorbereitung prüft die Manifeste und die revisionsgebundenen Einzelbelege beider Ordner. Bei korrigierten Fragen ist der Beleg für die neue Sprachfassung massgeblich. Eine Folgefassung ohne eigenen Beleg bleibt als Entwurf importierbar. Die persönliche Quellenbestätigung und die getrennte Publikationsentscheidung finden in der lokalen Solo-Redaktion statt.

```sh
node scripts/prepare-solo-editorial.mjs ../mindclash-content http://localhost:3000 --international international/open-quiz-bank revisions/final-green-training-capital
```
