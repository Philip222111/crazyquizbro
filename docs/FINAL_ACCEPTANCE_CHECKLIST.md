# Vollständige Abnahme

Der aktualisierte Gesamtstatus einschliesslich lokaler Migrationen und offener Betriebsfreigaben steht im [Stabilisierungsbericht nach Task 19.1](PROJECT_STABILIZATION_TASK_19_1.md). Die folgenden Einzelprüfungen dokumentieren ihren damaligen Stand.

## Task 14

- [x] GitHub-Ausgangsstand und Checks von Task 12 und 13 verifizieren.
- [x] Additive SQL-Migrationen und Erhalt der 120 Referenzentwürfe in isoliertem PostgreSQL prüfen.
- [ ] Assistive Technologien und physische Geräte prüfen.

## Task 13

- [x] Task-12-Ausgangscommit und dessen zwei CI-Checks prüfen.
- [x] Additive SQL-Migrationen in isolierter PostgreSQL-Datenbank anwenden.
- [ ] Manuelle Barrierefreiheit, reale Mobilgeräte und Produktionskonfiguration abnehmen.

## Task 12

- [x] Gesicherten Zwischenstand, fünfte Migration und erfolgreiche CI-Abnahme auf GitHub verifizieren.
- [x] Authentifizierte Profiloperationen an das im Tab dargestellte Konto binden und Regressionstest für einen Sitzungswechsel hinzufügen.
- [ ] Screenreader, physische Smartphones und Safari auf macOS manuell abnehmen.
- [ ] HTTPS, externe E-Mail-Zustellung und rechtliche Freigaben im Zielhosting abschliessen.

- [x] Regulären Prisma Client generieren. Danach die Standardbefehle für Build und Typecheck ausführen.
- [x] `pnpm test:db` mit echter isolierter PostgreSQL-Instanz, allen Migrationen, Seed und Integritätstests ausführen.
- [x] Kategorie-API, Swagger und die Startseite im Browser mit laufender Datenbank erneut prüfen.
- [x] Redis-Integration, PostgreSQL-/Redis-Readiness, Gateway und Produktionssperren gemeinsam abnehmen.
- [x] Echtzeit-Browsertest, Mehrinstanzkommunikation, Wiederverbindung und Lastprüfung mit 50 Testclients im vollständigen Stack wiederholen.
- [x] Zentrale Testarchitektur gemäss Task 07.1 prüfen.
- [ ] Task 05 gegen die vollständige ursprüngliche Spezifikation abgleichen, sobald diese vorliegt.
- [x] Task 06 unabhängig vom Backend bauen, typprüfen und im Browser testen.
- [x] Task-06-Showcase mit Entwicklungshinweis und produktionsseitigem Ausschluss prüfen.
- [x] Vier angefragte Screenshot-Grössen und Beispielkontrast prüfen.
- [x] Die Galaxie per Tastatur, Zeiger, Zoomtasten und emuliertem Zweifinger-Zoom bedienen.
- [x] Responsive Shell und Navigation in der Phase-2-Viewportmatrix prüfen.
- [x] Lokale Bewegung, Darstellung und Audio inklusive Persistenz und fehlender Browserunterstützung prüfen.
- [x] Produktionsausschluss des Audio- und Animationslabors prüfen.
- [x] Lighthouse-Labormessungen und Browsergrenzen erfassen.
- [ ] Physische Mobilgeräte und reale Bildschirmtastaturen prüfen.
- [ ] Vollständige WCAG-2.2-AA-Abnahme am späteren Gesamtprodukt durchführen.
- [ ] Produktionsbetrieb, Telemetrie, Last und Mehrgerätebetrieb in den vorgesehenen Arbeitspaketen abnehmen.

- [ ] Medien-Upload und Löschung aus Backups vor öffentlicher Freischaltung dieser Funktionen abnehmen.
