# Sprachversionen von Quizfragen

Eine kanonische UUID steht für eine einzelne Wissensfrage. Jede verfügbare Sprachversion besitzt einen eigenen Fragen-Datensatz, eine eigene Versionshistorie, einen lokalisierten Fragetext, Optionen und eine Erklärung. Die sechs Quizsprachen sind Englisch, Deutsch, Französisch, Italienisch, Spanisch und Portugiesisch.

## Private Pakete

Jede Sprachversion erhält einen Paket-Schlüssel mit Sprachpräfix, Wissenswelt und stabilem Slug. Der validierte Entwurf enthält `international.canonicalId`, geordnete `answerIds`, `languageSpecific` und `provenance`. Die Herkunft erfasst Anbieter, Einzelnachweis, Datenstand und Lizenz. Fremde CC0-Daten und eigene Inhalte tragen getrennte Lizenzkennungen. Eine sprachabhängige Frage, etwa ein Wortspiel, erhält `languageSpecific: true`. Bei allgemeinen Fragen verlangt die Paketvalidierung denselben Fakt und dieselbe Lösung in sechs Sprachversionen.

Beim Übersetzen bezeichnet jede Antwort-UUID dieselbe logische Antwort. Eine Redaktion darf Optionen umsortieren, wenn sie die zugehörigen IDs mitführt. PostgreSQL prüft die vollständige ID-Menge und die korrekte Antwort über alle Sprachversionen und Revisionen hinweg. Der erste Import legt den kanonischen Antwortschlüssel fest. Ein falscher kanonischer Schlüssel erfordert das Zurückziehen der betroffenen Versionen und einen korrigierten Fakt mit neuer kanonischer Identität. Bestehende Matchergebnisse bleiben nachvollziehbar.

## Redaktion

1. Die private Paketauswahl validieren, Quellen und Datenstand prüfen, eine Importvorschau erstellen und Entwürfe über den bestehenden administrativen Import anlegen.
2. Für jede Sprachversion Fragestellung, alle Distraktoren, Erklärung und Bedeutung mit den konkreten Belegen vergleichen. Besonders auf regionale Mehrdeutigkeit, zeitliche Einschränkungen und sprachspezifische Wortspiele achten.
3. Im Fragendetail die Übersicht **Sprachversionen** prüfen. Sie zeigt alle sechs Sprachen, fehlende Versionen, Quellenstatus der Arbeitsfassung, Arbeitsversion, Veröffentlichungsrevision und aktuelle Spielbarkeit. Vorhandene Versionen lassen sich direkt öffnen. Herkunft und Lizenz stehen beim kanonischen Datensatz.
4. Jede geprüfte Arbeitsversion über den vorhandenen Redaktionsweg einreichen, entscheiden und veröffentlichen. Das Content Health Center zählt spielbare kanonische Fragen insgesamt und je Sprache. Ein älterer veröffentlichter Stand kann weiterhin spielbar sein, während eine neuere Arbeitsfassung geprüft wird.

## Lokaler Solo-Modus

Nach dem Server- und Shared-Build bereitet dieser Befehl ein bereits versioniertes internationales Paket für die lokale, autorisierte Redaktionsansicht vor. Er liest die lokalen Kategorie-IDs und gibt die Prüfsumme des privaten Katalogs aus.

```powershell
node scripts/prepare-solo-editorial.mjs ../mindclash-content http://localhost:3000 --international international/open-quiz-bank
```

Der bestehende Aufruf ohne internationale Auswahl bereitet weiterhin die deutschen Originale und ihre belegten Folgerevisionen vor. Die bisherige Einrichtung von `LOCAL_SOLO_CATALOG`, `LOCAL_SOLO_EDITORIAL`, Kontoberechtigung und zweitem Faktor gilt für beide Aufrufe. [Lokaler Import und Veröffentlichung](CONTENT_IMPORT_WORKFLOW.md)

Ein internationales Paket ohne Einzelnachweise lässt sich ausschliesslich als Entwurfsbestand importieren. Für eine belegte Sprachversion kann die Redaktion im privaten Paket eine versionierte Datei `solo-evidence.json` mit einem Array von Nachweisen hinterlegen. Jeder Nachweis nennt den exakten Paketschlüssel `key`, die Content-`revision`, `digest`, die richtige kanonische `answerId`, das ISO-Datum `checked`, alle geprüften Quellen-URLs in `references` und die fachliche Begründung in `note`. Der Digest ist der hexadezimale SHA-256 über den UTF-8-Text von `JSON.stringify({identity, draft})`. Beide Objekte stammen in der Reihenfolge ihrer Schemafelder aus `contentIdentitySchema.parse` bzw. `questionContentDraftSchema.parse`. Der Entwurf verwendet den portablen Inhalt ohne Datenbank-Kategorie-ID.

Eine persönliche Quellenbestätigung, eine versionsgebundene lokale Freigabe und eine anschliessende Veröffentlichung erfordern weiterhin eigene Entscheidungen in der lokalen Administration. Produktionsbetrieb erfordert die unabhängige Redaktion. Die automatisierten Prüfläufe erzeugen ihre simulierten Entscheidungen in eigens angelegten Schemas der Testdatenbank.

## Auswahl im Match

Die Engine führt die ausdrücklich gewählte Quizsprache oder die Kontopräferenz im Match mit. Für neue Konten ohne gespeicherte Präferenz gilt Englisch. Bereits veröffentlichte regionale Deutsch-Kennzeichnungen wie `de-ch` gehören zum deutschen Pool. Spielbar sind passende, gültige, geprüfte Single-Choice-Veröffentlichungen in aktiven Unterkategorien. Ein zu kleiner Sprachpool meldet `GAME_POOL_INSUFFICIENT`.

Eine gespeicherte Runde enthält die tatsächlich verwendete Sprachversion, Revisionsnummer, Texte und die kanonischen Antwort-UUIDs in der ausgelosten Reihenfolge. Bestehende Runden bewahren ihre ursprünglichen Options-IDs. Bot- und Spielerantworten werden gegen denselben serverseitigen Snapshot bewertet. Die öffentliche Frageprojektion gibt vor Auflösung nur die angezeigten Optionen und deren IDs aus. Die Texte werden vollständig aus der eigenen Datenbank geladen.

## Inhaltlich gleiche Bestandsrevisionen

Für eine nachweislich gleichwertige Bestandsfrage kann ein berechtigtes Redaktionskonto eine konkrete Revision mit einer kanonischen Frage verknüpfen. Die Redaktion hält die Begründung und beide privaten Content-Schlüssel im Überschneidungsbericht fest. Über `POST /api/v1/admin/questions/canonical-alias` sendet sie `legacy`, `equivalent`, die beiden positiven Fragenversionen `legacyVersion` und `equivalentVersion` sowie `reason`. Mit `action: "unlink"` kann sie eine fehlerhafte Zuordnung anhand derselben Versionen zurücknehmen.

Der Endpunkt verlangt eine authentifizierte, für die Redaktion freigeschaltete Sitzung mit `questions.editAny`, die bestehenden Origin- und CSRF-Prüfungen und eine Begründung. Er prüft beide gespeicherten Revisionen, ihre Sprache, Kategorie, Single-Choice-Lösung und den richtigen Antworttext. Die Änderung und das Audit erfolgen gemeinsam in einer Transaktion. Ein identisch wiederholter Aufruf führt zu keiner zusätzlichen Änderung.

Ein privater Überschneidungsbefund kann einen Fakt auch in umgekehrter Fragerichtung feststellen, etwa eine Beschreibung zur Bezeichnung und die Bezeichnung zur Beschreibung. Dafür enthält der Auftrag zusätzlich `inverseEvidence: {legacy, equivalent}`. Jeder Wert ist der hexadezimale SHA-256 von UTF-8-`JSON.stringify({text,correct})` mit dem exakten Fragetext und richtigen Antworttext der jeweiligen Revision. Der Server vergleicht beide Werte mit den gespeicherten Inhalten und erfasst die abweichende Fragerichtung samt Prüfsummen im Audit. Die inhaltliche Begründung stammt aus dem privaten Befund.

Im Spielpool und in der Verfügbarkeitszählung zählt die verknüpfte Revision einmal pro Wissensfrage. Innerhalb der gewählten Filter hat eine spielbare internationale Ausgabe Vorrang. Eine allein spielbare Bestandsausgabe verwendet ihre eigenen lokal freigegebenen Antwortoptionen. Eine neu veröffentlichte Bestandsrevision braucht eine eigene Zuordnung. Bereits gespielte Runden behalten ihre ursprünglich ausgelieferte Revision und Antwortreihenfolge.

## Isolierte Nachweise

```powershell
node --test tests/translation-review.test.mjs
node --env-file=.env --test tests/question-locales.integration.mjs tests/question-locales-upgrade.integration.mjs
$env:CONTENT_TEST_ROOT = (Resolve-Path ../mindclash-content).Path
node --env-file=.env --test tests/private-english-training.browser.mjs tests/private-training.browser.mjs
```

## Persönliche Prüfung der vorbereiteten Trainingsfassungen

Die zehn überprüften kanonischen Trainingsfragen besitzen private Einzelbelege für alle sechs Sprachen, einschliesslich sechs korrigierter Folgefassungen. Die Vorbereitung bindet Sprache, Revision, Quellverweise, Antwortidentität und Inhalts-Hash. Ein überholter Erstbeleg genügt für die Folgefassung nicht. Die bestätigte Testfreigabe erzeugte vor dem separaten Veröffentlichungsschritt null Veröffentlichungen. Nach beiden Entscheidungen meldete die Trainings-API zehn verfügbare Fragen je Sprache. Die reguläre Cloud-Datenbank enthält weiterhin Entwürfe. [Katalogvorbereitung](CONTENT_IMPORT_WORKFLOW.md#sprachgebundener-solo-katalog-mit-folgefassungen) · [Prüfentscheidungen](acceptance/FINAL_GREEN_UPDATE_2.md)
