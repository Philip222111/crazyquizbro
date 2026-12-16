# Verwaltung und Redaktion

## Regeln für neue Änderungen

- Jede Verwaltungsseite erhält einen Arbeitsauftrag als H1. Suche, Status und die Ergebnisliste stehen in dieser Reihenfolge. Seltener benötigte Filter lassen sich mit der Tastatur öffnen. Aktive erweiterte Filter bleiben nach Navigation und beim Teilen eines Links sichtbar.
- Navigation und sichtbare Aktionen folgen der tatsächlich erteilten Berechtigung. Die mobile Verwaltung verwendet eine aufklappbare Zielliste mit `aria-expanded`. Ein Zielwechsel schliesst die Liste und setzt den Fokus auf den Arbeitsbereich.
- Tabellen verwenden Spaltenköpfe, bündige Zahlen und stabile Ziffernbreiten. Lange Tabellen erhalten eine benannte, per Tastatur erreichbare horizontale Scrollregion. Lange Texte brechen im Datenbereich um. Prüfe bei 320 und 390 Pixeln, dass ausschliesslich die Tabelle horizontal scrollt.
- Für Betrieb und Redaktion die zentralen Flächen-, Text-, Rahmen- und Aktionsfarben aus dem Designsystem verwenden. Den aktiven Navigationspunkt durch Markierung und Schriftgewicht kennzeichnen. Im hellen und dunklen Systemschema mit sichtbarem Tastaturfokus prüfen.
- `Heading`, `Table`, `Text`, `Fields`, `Feedback` und `Action` aus `AdminComponents` bilden die gemeinsamen Bausteine. Neue UI-Texte über die sechs vorhandenen Sprachkataloge bereitstellen. Benutzernamen, Fragen und Quellenbezeichnungen im Original anzeigen.
- Den sichtbaren Bearbeitungsstand mit der tatsächlich gespeicherten Version verbinden. Importvorschau, bestätigter Import, persönliche Freigabe und Veröffentlichung haben getrennte Aktionen. Bei einem Wechsel der ausgewählten Revisionen muss der Benutzer seine Bestätigung erneut geben.
- Sitzungsprüfung, serverseitige Berechtigungen, zweiter Faktor und transaktionales Audit bleiben Teil des jeweiligen Schreibablaufs. Ein Arbeitsfehler bleibt mit Eingaben im Dialog sichtbar. Sicherheitsnachweise verwenden isolierte Testkonten. Eine Aufnahme der 2FA-Einrichtung entsteht vor der Eingabe eines Passworts oder dem Erzeugen eines Geheimnisses.

## Gestaltungsprüfung

Auf dem Ausgangsstand belegten vierzehn gleich hervorgehobene Navigationsziele auf dem Smartphone den Platz vor der Aufgabe. Bei 1440 Pixeln brachen Spaltenköpfe der Fragenliste mitten im Wort um. Auf dem Telefon überschritt das Content Health Center die Dokumentbreite. In der ersten Überarbeitung erhielten Tabellen eigene Scrollbereiche, die Fragenliste eine kompakte Filterzeile und die Verwaltung eine mobile Navigation. Auf der gerenderten Oberfläche war die Sicherheitsschaltfläche noch über die gesamte Anwendung vom Kontokontext getrennt. In der zweiten Überarbeitung rückte sie in die Kopfzeile. Das Sprachfeld und abgekürzte Zahlenkolonnen wurden ausgerichtet. Die Formatnamen der Redaktion sind in allen sechs Spracheinträgen definiert.

Die Aufnahmen `admin-*.png` verwenden ausschliesslich lesende Testantworten in einem echten Browser. Die Aufnahmen `editorial-*.png` stammen aus dem deutschen Autor- und Prüferablauf mit isolierter PostgreSQL-Datenbank und echten HTTP-Anfragen. Die Aufnahmen zum Frageneditor zeigen ausschliesslich den leeren Editor. Der private Fragenkatalog ist kein Bestandteil der Prüfdaten. [Vorher](evidence/before/) · [Nachher](evidence/after/)

## Routen und Prüfumfang

| Route | Aufgabe und geprüfter Umfang |
| --- | --- |
| `/admin` | Betriebszustände stehen vor den Mengenangaben. Servergestützte Anmeldung, 2FA-Einrichtung, Recovery, negativer Spielerzugriff und Chromium-axe-Prüfung. |
| `/admin/users` | Such- und Statusfilter, Liste und Detailaufruf mit isolierten Konten bedient. |
| `/admin/users/:id` | Sperre mit Begründung und Passwort gesetzt und aufgehoben. |
| `/admin/roles` | Rollenmatrix mit gemeinsamen Tabellenstilen. Lesender Browser-Prüffall. |
| `/admin/categories` | Hierarchie durchsucht bzw. angezeigt, Kategorie über Dialog erzeugt. |
| `/admin/categories/:id` | Abhängigkeiten und kontextbezogene Aktionen. Lesender Browser-Prüffall mit synthetischer Kategorie. |
| `/admin/content-health` | Spielbare Fragen je Sprache neben redaktionellem Status. Echter Backendaufruf und responsive Darstellung mit visueller Fixture. |
| `/admin/moderation` | Meldungsliste über berechtigte Navigation mit Backend geöffnet. |
| `/admin/moderation/:id` | Prüfdetails und Aktionsdialog eines synthetischen Falls. Lesender Browser-Prüffall. |
| `/admin/security` | Liste der Sicherheitsereignisse mit berechtigter Sitzung geladen. |
| `/admin/audit-log` | Auditliste und Filter mit berechtigter Sitzung geladen. |
| `/admin/system` | Dienstestatus aus dem isolierten Backend geladen. |
| `/admin/settings` | Plattformkonfiguration mit berechtigter Sitzung geöffnet. |
| `/admin/features` | Featureliste mit berechtigter Sitzung geöffnet. |
| `/admin/announcements` | Testankündigung angelegt und im Spielerclient geprüft. |
| `/admin/maintenance` | Wartung aktiviert, öffentliche Wirkung geprüft und Wartung aufgehoben. Tablet- und Mobilansicht ausgeführt. |
| `/admin/questions` | Suchfeld, Kategorie und Status unmittelbar vor der Tabelle. Erweiterte Filter per Tastatur geöffnet und über URL angewendet. |
| `/admin/questions/new` | Freitext, Zahl, Reihenfolge, Zuordnung und Multiple Choice geöffnet. Testfrage mit Erklärung und geprüfter Quelle gespeichert. |
| `/admin/questions/:id` | Vorschau, unabhängige Redaktion, Änderungsanforderung, Freigabe, Veröffentlichung und Archivierung mit Backend bedient. |
| `/admin/questions/:id/edit` | Änderungen an der Frage gespeichert und separate Arbeitsversion geprüft. |
| `/admin/questions/:id/versions` | Veröffentlichte und aktuelle Fassung verglichen. |
| `/admin/questions/review` | Unabhängiger Prüfer öffnete die eingereichte Version aus der Warteschlange. |
| `/admin/questions/archive` | Listenfilter und Darstellung mit Lesefixture geöffnet. |
| `/admin/questions/quality` | Qualitätskennzahlen und Formatverteilung mit Lesefixture geöffnet. |
| `/admin/questions/coverage` | Kategorienmatrix am Desktop und auf dem Telefon mit Backend und Chromium-axe geprüft. |
| `/admin/questions/import` | Synthetisches JSON hochgeladen, Vorschau geöffnet, Entwürfe nach Bestätigung importiert. |
| `/admin/questions/export` | Exportvorbereitung im Lesefall geöffnet. Der Download wurde in dieser visuellen Prüfung nicht ausgelöst. |
| `/admin/questions/local` | Paketimport und persönliche Entscheidung in eigenen Arbeitsbereichen. Die Browseraufnahme nutzt eine synthetische Revision. Keine private Freigabe oder Veröffentlichung ausgelöst. |

## Wiederholung

Der visuelle Regressionstest bestand in Chromium, Firefox und WebKit. Alle drei Engines zeigten die sieben zusätzlichen Verwaltungsrouten im dunklen Farbschema bei 1280 × 800 ohne Dokumentüberlauf. Für die dunkle Fragenübersicht ermittelte Chromium mit axe und den Tags WCAG 2 A, AA und WCAG 2.1 AA keine Verstösse. Das Backend-Szenario für Administration sowie das Szenario für die Fragenredaktion bestanden vor und nach der Änderung in Chromium. Ein Durchlauf der abschliessenden Adminprüfung scheiterte beim Start des Testbackends. Der einzeln wiederholte Lauf bestand. [Dunkle Fragenübersicht](evidence/after/admin-questions-dark-1280.png)

`node --test tests/admin-design.browser.mjs` öffnet die reale Oberfläche mit synthetischen, ausschliesslich lesenden API-Antworten. `ADMIN_VISUAL_DIR` aktiviert PNG-Ausgaben. Mit `ADMIN_VISUAL_WEB_ROOT` kann derselbe Lauf einen zweiten Checkout verwenden. Die sechs Kernoberflächen werden bei 1440 × 960, 390 × 844 und 320 × 640 geprüft. Das Browserprofil verwendet reduzierte Bewegung. `TEST_BROWSER=firefox` beziehungsweise `webkit` wechselt die Engine. Das ist Browseremulation auf dem Entwicklungsrechner.

`node --env-file=.env --test --test-concurrency=1 tests/admin.browser.mjs tests/questions.browser.mjs` prüft die schreibenden Arbeitsabläufe mit PostgreSQL, Redis und Mailpit der isolierten Testumgebung. Die Variablen `ADMIN_SCREENSHOT_DIR` und `QUESTION_SCREENSHOT_DIR` aktivieren lokale vollständige Bildserien. Für öffentliches Beweismaterial nur einzeln geprüfte Aufnahmen übernehmen.
