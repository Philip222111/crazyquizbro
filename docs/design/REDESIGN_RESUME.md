# Redesign fortsetzen

**Stand 16. Dezember 2026.** Der Arbeitsbranch ist `feat/mindclash-global-anti-slop-redesign`, das Integrationsziel `docs/requirements-01-19`. [PR 19](https://github.com/Philip222111/crazyquizbro/pull/19) enthält Commits und geänderte Dateien. Der letzte vor dem Redesign verifizierte gemeinsame Stand ist `07df4f4`. Der verifizierte private Content-Stand ist `e86a4b9`. Ein anderer Arbeitsbaum kann weiterhin auf einer älteren Task stehen.

Vor Wiederaufnahme Branchspitzen auf GitHub vergleichen und die lokalen Änderungen mit `git status -sb` prüfen. Die [Paketübersicht](REDESIGN_PROGRESS.md) und das [Routeninventar](ROUTES.md) zeigen die erledigten Oberflächen. Die [Abnahme](../acceptance/GLOBAL_REDESIGN_ACCEPTANCE.md) enthält Befunde und Grenzen der Tests. Die gespeicherten [Bildpaare](evidence) als Referenz für weitere Korrekturen verwenden.

**Nächster Entscheidungspunkt:** Produktreview von Dashboard, Register, Match und Redaktion anhand des PR. Die implementierten Routen sind dort einzeln bzw. in den Fachinventaren aufgeführt. Die ambitionierten Ziele für mobilen LCP und Designbewertung bleiben Gegenstand der Qualitätsoptimierung. Für die Performanceprüfung denselben gedrosselten Produktionsvergleich mit drei kalten Läufen je Stand verwenden und Streuung mitberichten. Auf physischen Mobilgeräten und mit Screenreader stehen zusätzliche manuelle Prüfungen aus.

Eine Integration oder produktive Veröffentlichung ist noch offen. Für jede folgende UI-Änderung gelten die [verbindlichen Gestaltungsregeln](../../DESIGN.md).

## Laufende Zusatzprüfung des privaten Inhaltsbestands

Der internationale HTTP-Vollimport läuft in einem separaten lokalen Testschema. Der Importer beachtet den vom Server gemeldeten Retry-After. Das lokale Protokoll liegt neben dem Arbeitsbaum unter `../artifacts/redesign-private-integration.log`. Vor einer Wiederholung zuerst den dort protokollierten Endstatus prüfen. Nur aggregierte Ergebnisse in das Produktrepository übernehmen. Der alternative Einzelpaketlauf und die Validierung aller 13 Manifeste sind im Abnahmebericht dokumentiert.
