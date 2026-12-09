# Task 19.2-C · Reguläre Spielbarkeit, Content-Import und redaktionelle Freigabe

**Nachtrag 19.2-C.1.** Für die lokale Einzelentwicklung hat der Inhaber inzwischen die versionsgebundene Solo-Redaktion autorisiert. Der unten beschriebene Bedarf an einer zweiten Person gehört zum damaligen Stand der Standardredaktion. Der aktuelle Browserablauf umfasst Import, bewusste lokale Freigabe und gesonderte Veröffentlichung. [Aktueller Prüfbericht und persönliche Schritte](TASK_19_2_C_1.md)

**BLOCKED_EXTERNAL · 9. Dezember 2026.** Die reguläre Datenbank enthält 0 importierte Content-Fragen, 0 freigegebene und 0 veröffentlichte Fragen. Die Game Engine findet in allen 24 Wissenswelten zusammen 0 spielbare Fragen. Trainingsfeature aus, 0/6 reguläre Matchabschlüsse, 0 Ergebniszeilen. Ein reguläres Spiel ist zurzeit nicht möglich. [Verfügbarkeit je Welt und Schwierigkeit](REGULAR_TRAINING_AVAILABILITY.md)

## Repositories und Vorgänger

Produktbasis auf `docs/requirements-01-19` war `c6dc2871ab8820553f5f645d58675c585ba81893`. Das private Repository auf `main` wurde auf diesem Gerät als Nachbarverzeichnis eingebunden. Sein Ausgangsstand war `f1401e9fc118c56331c692d958145a4c98e114cd`, sein verifizierter Remote-Stand ist `711e1ed1aba9b026f23d7b170563491820ccd44e`. Die GitHub-Sichtbarkeit wurde als PRIVATE geprüft. Produktcode für das Content Health Center steht in `f0b2567`. Der Berichtscommit ist per `git log -1 --format=%H -- docs/acceptance/TASK_19_2_C.md` auflösbar.

Der Bericht zu 19.2-B belegt die lokale Abnahme von Konto, Profil, Export und Löschung einschliesslich Faktorbindung und geräteübergreifender Vorlagen. Kontoänderungs-, Profil-, Admin- und Faktorregressionen wurden für C erneut ausgeführt. Das bestehende lokale Administratorkonto ist aktiv und bestätigt. Ein persönlicher Faktor und eine gültige privilegierte Sitzung waren vorhanden. Der Zugriff des Inhabers ist eingerichtet. [Vorgängerabnahme](TASK_19_2_B.md) · [Arbeitsauftrag](../requirements/sources/TASK_19_2_C_WORK_ORDER.md)

## Privater Bestand und fachliche Prüfung

352 unterschiedliche Entwürfe in 24 Basispaketen, davon 295 Single Choice. Manifest, Schema, Identitäten, Zuordnungen, Optionen, Erklärungen, Zeitmetadaten und Duplikate bestanden ohne Validatorfehler oder -warnungen. Im Basisstand sind 92 Fragen mit formalem Lösungsnachweis gekennzeichnet, 260 haben Quellen zur Prüfung, 0 haben redaktionell bestätigte Quellen. Eine Frage ist datumsgebunden. Bei der Prüfung war keine Frist abgelaufen. Bis 2'400 fehlen 2'048 unterschiedliche Fragen.

Für diese Abnahme wurden 106 Single-Choice-Fragen mit ihrer Lösung, Erklärung und ihren Alternativen einzeln geprüft. Darunter sind 83 reproduzierbar nachgerechnete Mathematik- und Logikaufgaben und 23 Abgleiche mit technischen Primärquellen bzw. NASA. 246 weitere Basisfragen haben hier keinen neuen fachlichen Einzelnachweis. Eine fachlich richtige Raumfahrtfrage wurde wegen Überschneidung mit einer anderen zurückgestellt. [RFC 3596](https://www.rfc-editor.org/rfc/rfc3596.html) · [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html) · [NASA-Missionsarchiv](https://www.nasa.gov/mission/apollo-11/)

Das private Folgepaket enthält 105 bearbeitete Revisionen bereits bestehender Kennungen. Es konkretisiert zwei Fragestellungen, passt 51 Schwierigkeiten an und hinterlegt für jede formale Aufgabe einen auf einen Git-Commit fixierten Einzelnachweis. Die 105 Vorschläge umfassen 23 EASY, 51 MEDIUM, 28 HARD und 3 EXPERT. Schwierigkeitsstufen sind redaktionelle Einschätzungen. Welche Fragen im Betrieb zu leicht oder zu schwer sind, lässt sich erst mit Spieldaten beurteilen. Für alle Quellen ist das redaktionelle Prüfurteil offen. Die private Datei `reviews/TASK_19_2_C.md` identifiziert alle 106 Fragen. Die vier Dateien unter `revisions/19.2-c/de/` enthalten genau die 105 Kandidaten.

## Zielinstanz und Import

PostgreSQL, Redis und Mailpit laufen. Die Bereitschaftsroute meldete Datenbank und Redis verfügbar. Datenbankname `mindclash_dev`, 17 Migrationen, 24 aktive Haupt- und 72 aktive Unterkategorien. Die 120 technischen Fragen stehen als Entwürfe in der Datenbank. Registrierung und öffentliche Profile sind aktiv, Wartung und Realtime aus. Die lokale Konfiguration aktiviert weder internes Referenzspiel noch Training. Im administrativen Featurebereich steuert der vorhandene Schalter öffentliche Profile. Die Trainingsfreischaltung liest `TRAINING_ENABLED`.

Der reguläre Dry Run wurde mit dem validierten privaten Pfad, API und Web-Origin auf Loopback gestartet. Er endete vor der ersten API-Vorschau mit `CONTENT_ADMIN_COOKIE fehlt.` Ohne Anmeldung antwortete die Import-API mit HTTP 401. Eine persönliche Browsersitzung stellt der CLI keine Sitzung bereit. Daher sind für den regulären Lauf **create, skip, revise, conflict und invalid unermittelt**. Es wurden 0 Änderungen in der regulären Datenbank durchgeführt. Es gibt dort nur ein Konto mit der Rolle ADMIN und kein separates Redaktionskonto. Ein eigener Import durch den vorgesehenen unabhängigen Prüfer würde dessen nachfolgende Freigabe als Autor verhindern.

| Isolierter Test mit Originalpaketen | create | skip | revise | Konflikte | Ungültig | Geschrieben |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Erstvorschau | 352 | 0 | 0 | 0 | 0 | 0 |
| Basisimport, 18 Batches | 352 | 0 | 0 | 0 | 0 | 352 |
| Basis wiederholt | 0 | 352 | 0 | 0 | 0 | 0 |
| Vorschau Folgepaket | 0 | 0 | 105 | 0 | 0 | 0 |
| Folgerevisionen, 6 Batches | 0 | 0 | 105 | 0 | 0 | 105 |
| Folgepaket wiederholt | 0 | 105 | 0 | 0 | 0 | 0 |

Im isolierten Stack blieben 352 verschiedene Content-Fragen plus 120 technische Fragen erhalten. Das Produkt verlangt vollständige Vorschauen, prüft die Version beim Schreiben erneut und protokolliert bestätigte Importe. Die lokale Entwicklungsdatenbank und persönliche Spielstatistiken wurden bei diesen Tests nicht verwendet.

## Schritte für die reguläre Freigabe

1. Eine zweite reale Person übernimmt die Redaktion und den Import. Sie registriert und bestätigt ihr eigenes lokales Konto. Der Inhaber weist ihr in der Benutzerverwaltung nach bewusster Auswahl die Rolle EDITOR zu. Die Person meldet sich erneut an und schliesst die persönliche 2FA ab. Der Inhaber bleibt für die unabhängige Freigabe zuständig. [Benutzerverwaltung](http://localhost:5173/admin/users)
2. Die Redaktion verwendet lokal ihre eigene privilegierte Sitzung mit Importrecht gemäss Importanleitung. Sitzungsmaterial bleibt ausschliesslich im lokalen Prozess. Die folgenden Befehle sind für die aktuell bestätigte leere Content-Datenbank bestimmt. Jeder Schritt muss vor dem nächsten erfolgreich sein. [Importanleitung](../CONTENT_IMPORT_WORKFLOW.md)

```powershell
$env:CONTENT_API_URL = 'http://localhost:3000'
$env:CONTENT_WEB_ORIGIN = 'http://localhost:5173'
$basis = '../mindclash-content'
$revisionen = Join-Path $basis 'revisions/19.2-c'
foreach ($ordner in $basis, $revisionen) {
  foreach ($schritt in 'validate','dry-run','import','import') {
    node scripts/content.mjs $schritt $ordner
    if ($LASTEXITCODE -ne 0) { throw "Import bei $schritt angehalten" }
  }
}
```

3. Die Redaktion prüft die hinterlegten Belege der 105 Kandidaten im Frageneditor, kennzeichnet tatsächlich geprüfte Quellen samt Abrufdatum und speichert. Sie reicht die fertigen Arbeitsversionen in Gruppen bis 20 mit der vorhandenen Aktion „Entwürfe einreichen“ ein. [Fragenverwaltung](http://localhost:5173/admin/questions)
4. Der Inhaber prüft die eingereichten Versionen als unabhängiger ADMIN. Bei Zustimmung „Frage freigeben“ und dann „Version veröffentlichen“ ausführen. Änderungsbedarf lässt sich zurückgeben. Freigabe und Veröffentlichung sind versionsgebundene Einzelentscheidungen. Es gibt keine implementierte Sammelfreigabe. [Review Queue](http://localhost:5173/admin/questions/review)
5. Den spielbaren Bestand im Content Health Center und die gewählte Konfiguration erneut messen. Sobald die nötigen Fragen verfügbar sind, lokal `TRAINING_ENABLED=true` in der privaten `.env` setzen und das Backend mit dieser Konfiguration neu starten. Für die sechs Matchabnahmen ein zum Spielen autorisiertes separates Konto verwenden. Erst danach Ergebnisse, Statistiken und Screenshots erfassen. [Content Health Center](http://localhost:5173/admin/content-health) · [Trainingszentrum](http://localhost:5173/training)

**Gerätewechsel.** Für einen neuen lokalen Stack Produkt und privaten Content jeweils vom verifizierten Branch beziehen, private Konfiguration einrichten, Infrastruktur starten, Migrationen anwenden und aktive Basiskategorien sicherstellen. Beide versionierten Pakete in der angegebenen Reihenfolge autorisiert importieren. Auf einem schon aktualisierten Stack nur die aktuelle Revision wiederholen. Bei Konflikten Versionshistorie prüfen. Personenbezogene Entscheidungen und Publikationsstände liegen in der Datenbank. Für deren Erhalt ist ein separat geschütztes, autorisiert wiederhergestelltes Datenbank-Backup erforderlich. Aus Git allein entstehen wieder Entwürfe. [Gerätewechsel](../CROSS_DEVICE_DEVELOPMENT.md)

## Technische Änderungen und Prüfungen

- Das Content Health Center führte Status- und Kategoriezahlen, aber keine Anzahl tatsächlich geeigneter Trainingsfragen. Es zeigt jetzt den Poolwert aus derselben Filterfunktion wie die Game Engine über alle Schwierigkeiten, die Gesamtsumme und auch Status mit null Fragen. Regression prüft eine veröffentlichte, ungeeignete Wurzelfrage sowie eine spielbare EXPERT-Frage in einer Unterkategorie. [Server](../../apps/server/src/admin/content-admin.ts) · [Panel](../../apps/web/src/admin/AdminOverview.tsx) · [Regression](../../tests/questions.integration.mjs)
- Der optionale Paket-Integrationstest prüft Folgerevisionen, deren Wiederholung und die unveränderte Anzahl unterschiedlicher Fragen. [Importtest](../../tests/question-content.integration.mjs)
- Build, TypeScript und ESLint bestanden im separaten lokalen Arbeitsbaum. 22/22 gezielte Unit-Tests für Import, Redaktion, Engine, Scoring und Training bestanden. Der erste Integrationstestlauf bestand 19/20. Eine Windows-Dateisperre beim Backendstart verhinderte den Engine-Routentest, der im Einzelwiederholungslauf 1/1 bestand. Weitere vorübergehende Dateisperren betrafen den Start des Trainings-Browsertests und des Pakettests. Beide bestanden in ihren Wiederholungsläufen einschliesslich des vollständigen privaten Folgepakets. Kontofunktionen, geschützte Administration, Profil und unabhängige Publikation bestanden im aktualisierten Stand.
- Reguläre Oberfläche in Chromium, Firefox und WebKit bei 1366 × 768 und 390 × 844 geprüft. Das Trainingszentrum fordert zur Anmeldung auf, die Adminseiten schützen persönliche Inhalte. Anmeldung und Passwort-Wiederherstellung laden. Die inhaltliche Adminanzeige wurde im autorisierten Integrationstest geprüft. Der Chromium-Bottest schloss ein isoliertes Duell inklusive Ergebnis und Wiederholung ab.
- Für alle sechs regulären Matches fehlen die veröffentlichten Fragen. Entsprechend stehen Countdown, Antworten, Timeouts, Punkte, Combos, Abschluss, Ergebnisvergleich, Statistikfortschreibung und Matchscreenshots aus. Vorhandene Fixture-Ergebnisse gehen nicht in die reguläre Abnahme ein.

Die Entwicklungsdienste laufen weiter. [Administration](http://localhost:5173/admin) · [Anmeldung](http://localhost:5173/login) · [Passwort-Wiederherstellung](http://localhost:5173/forgot-password) · [API-Bereitschaft](http://localhost:3000/api/health/ready) · [Mailpit](http://localhost:8025/)
