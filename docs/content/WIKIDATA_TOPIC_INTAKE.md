# Zusätzliche Aufnahme für unterrepräsentierte Wissenswelten

Am 9. Dezember 2026 wurden zu acht Themen strukturierte Wikidata-Aussagen samt Versionsnummer, Aussage-ID, Quellenreferenz und sechs Sprachbezeichnungen gesichert. Die [Datenlizenz und Nutzungsregeln](CONTENT_LICENSE_POLICY.md) gelten für diese Aufnahme. Die Datenpakete und Zuordnungen liegen privat unter `sources/wikidata-topics` und `international/wikidata-topics`.

| Thema                                       | Untersuchte Einträge | Mit geeigneten Quelldaten | Übernommene kanonische Fragen |
| ------------------------------------------- | -------------------: | ------------------------: | ----------------------------: |
| Gründung von Fussballvereinen               |                  380 |                       291 |                           100 |
| Gründung von Unternehmen                    |                  380 |                       188 |                            99 |
| Gründung internationaler Organisationen     |                  370 |                       145 |                           100 |
| Ursprung von Käsesorten                     |                   33 |                        20 |                            20 |
| Geschichte des Medizin-Nobelpreises         |                  235 |                       231 |                           100 |
| Mittelalterliche Schlachten                 |                  380 |                        64 |                            57 |
| Wissenschaftliche Gattungen von Vögeln      |                  380 |                       349 |                             4 |
| Wissenschaftliche Gattungen von Säugetieren |                  202 |                       133 |                            10 |

Die 490 ausgewählten Fragen ergeben 2.940 Sprachfassungen. Alle Varianten liegen vorab gespeichert vor. Die Aufteilung beträgt 470 HARD und 20 MEDIUM. Die HARD-Schätzung betrifft zeitliche Einordnungen und Spezialwissen. Keiner der Entwürfe wurde durch diesen Vorgang freigegeben oder veröffentlicht.

**Auswahl und Abgrenzung.** Die Abfragen beschränken den untersuchten Bestand und berücksichtigen bei den grossen Klassen zunächst in mehreren Sprachprojekten behandelte Einträge. Pro Thema werden höchstens 100 geeignete Fakten ausgewählt. Die Anzahl der betrachteten Einträge ist keine Vollerhebung von Wikidata. Mehrfach verwendbare Gründungsdaten desselben Gegenstands erhalten auch über Kategorien hinweg eine einzige Kennung. Historische Fragen verwenden Jahrzehntintervalle. Die Erklärung nennt jeweils das belegte Jahr. Bei Schlachten mit julianischem Kalender werden Dezembertermine wegen möglicher Unterschiede im Kalenderjahr nicht übernommen.

**Sprachliche Eindeutigkeit.** Alle sechs Fassungen müssen konkrete Bezeichnungen und eindeutige Optionen haben. Ein Datum im Gegenstandsnamen und ein Gattungsname in der entsprechenden Artbezeichnung können die Lösung verraten. Solche Fälle werden über alle sechs Sprachen ausgeschlossen. Das erklärt die kleine Auswahl in der Taxonomie. Das lateinische Binomen in der Erklärung veranschaulicht unmittelbar die Gattung. Die Fragen zum Käseursprung unterscheiden historischen Ursprung und heutige Herstellung.

**Medizingeschichte.** Der Abgleich verknüpft die strukturierten Wikidata-Aussagen über verliehene Preise und das Vergabejahr mit den stabilen Laureaten-IDs des [offiziellen Nobelpreisregisters](https://www.nobelprize.org/prizes/lists/all-nobel-prizes-in-physiology-or-medicine/). Für das Jahr müssen sämtliche dort aufgeführten Preisträger auch im privaten Wikidata-Snapshot belegt sein. Weitere Preisträger desselben Jahres können niemals als falsche Antwort erscheinen. Die Veröffentlichung enthält keine Motivationszitate oder Beschreibungstexte aus dem Nobelpreisregister.

**Prüfstand.** Der Paketvalidator fand keine Fehler und 1.695 Hinweise auf textähnliche Vorlagen. Quellenaussagen können trotz Referenz unvollständig sein. Einzelne Wikidata-Quellen, die didaktische Eignung und die professionelle Sprachprüfung bleiben offen. Die Mengen sind technisch geprüfte Entwürfe.

## Nachbauen

Im gebauten Produktcheckout erzeugt `node scripts/content-importers/wikidata-topics/build.mjs ../mindclash-content/sources/wikidata-topics ../mindclash-content/international/wikidata-topics` aus den gepinnten privaten Snapshots wieder die Pakete. Der Wiederholungslauf muss dieselben Inhalte und Prüfsummen liefern. `node scripts/content.mjs validate ../mindclash-content/international/wikidata-topics` verifiziert die fertigen Pakete offline.

Neue Erhebungen erfolgen in einem neuen privaten Verzeichnis. `snapshot.mjs <verzeichnis> [themen...]` speichert Abfragen und genaue Einzelaussagen. `prize-verification.mjs <neue-datei>` erfasst den separaten Abgleich in `prize-check.json`. Beide Werkzeuge rufen Daten nur beim Erstellen des Snapshots ab. Für den eigentlichen Matchbetrieb ist das Netzwerk zu externen Quellen entbehrlich.
