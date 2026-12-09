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
