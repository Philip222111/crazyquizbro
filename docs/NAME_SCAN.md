# Bestehende Spielernamen prüfen

Die Prüfung läuft nur auf ausdrücklichen Aufruf. Installation, Migration und Spielstart lösen keinen Bestandslauf aus. Das Werkzeug ist für den Serverbetrieb mit direktem Datenbankzugriff bestimmt. Nur dafür autorisierte Personen dürfen es benutzen. Es gibt keinen öffentlichen HTTP-Endpunkt für Massenänderungen.

## Vorschau

1. Im Produktverzeichnis die installierten Abhängigkeiten und die Migration `202612180001_player_names` prüfen. Nach Code- oder Listenänderungen `corepack pnpm build:base` ausführen.
2. Die Zielinstanz in `DATABASE_URL` überprüfen. Der Befehl lädt bei Bedarf die lokale `.env`. Für Entwicklung und Tests ausschliesslich isolierte Testkonten verwenden.
3. Einen neuen absoluten Dateipfad in einem privaten Verzeichnis ausserhalb des Repositorys wählen. Die Vorschau enthält Kontokennungen, Namen und Regelhinweise. Sie gehört weder ins Git-Repository noch in öffentliche Logs. Unter Unix wird die Datei mit Modus `0600` erstellt. Unter Windows die Zugriffsrechte des Verzeichnisses beschränken.
4. Zum Beispiel in einer POSIX-Shell die Vorschau für ein neues privates Verzeichnis erstellen.

```sh
plan="$(mktemp -d)/namen.ndjson"
corepack pnpm names:scan --dry-run "$plan"
```

Die Vorschau ändert keine Konten und legt keine Moderationsfälle an. Der erste JSON-Datensatz bindet den Plan an das Datenbankziel, den Regelstand und die Erstellungszeit. Pro Treffer folgen Kontokennung, Namensversion, Anmelde- und Anzeigename, Rolle, geplante Aktion und Regel. Der letzte Datensatz enthält die Statistik. Auf der Konsole erscheinen nur Summen und die SHA-256-Prüfsumme.

| Feld      | Bedeutung                                                                               |
| --------- | --------------------------------------------------------------------------------------- |
| `scanned` | Alle geprüften Konten in der Vorschau bzw. alle eingelesenen Treffer beim Anwenden      |
| `RENAME`  | Eindeutiger Regelverstoss, automatische Umbenennung                                     |
| `REVIEW`  | Zur manuellen Prüfung vormerken, Name bleibt unverändert                                |
| `SKIP`    | Keine Massnahme, etwa bei zulässigen Namen, bereits bearbeiteten oder überholten Fällen |

Der Lauf prüft auch noch unbestätigte, gesperrte und deaktivierte Konten. Gäste und anonymisierte Konten bleiben ausgenommen. Er liest jeweils 50 Konten nach aufsteigender UUID, nutzt eine Datenbankverbindung und pausiert 150 ms zwischen Paketen. Mit `--batch-size 25 --pause-ms 500` lässt sich die Last weiter senken. Zulässig sind 1 bis 250 Konten und 25 bis 5’000 ms. Ein laufender Scan ist keine globale Momentaufnahme. Währenddessen angelegte oder geänderte Konten durchlaufen die reguläre Namensprüfung.

## Kontrolliert anwenden

Die Datei privat prüfen. Bei unerwünschten Treffern die Regeln korrigieren und einen neuen Plan erstellen. Zum Anwenden auf demselben Datenbankziel die ausgegebene Prüfsumme der geprüften Vorschau übernehmen.

```sh
corepack pnpm names:scan --apply "$plan" --confirm "<64-stellige SHA-256-Prüfsumme>"
```

Das Werkzeug kontrolliert die Prüfsumme vor der ersten Änderung. Die Freigabe ist beim Start höchstens 24 Stunden gültig. Eine geänderte Regelliste oder ein anderes Datenbankziel erfordert eine neue Vorschau. Für jeden Treffer prüft der Server die aktuellen Daten nochmals in einer eigenen Transaktion unter Kontosperre. Inzwischen geänderte Namen, Rollen und Versionen werden übersprungen. Neue Treffer ausserhalb der Vorschau werden nicht nachträglich hinzugefügt.

Bei einem Abbruch bleiben bereits bestätigte Einzeltransaktionen erhalten. Derselbe gültige Plan kann von vorn erneut angewendet werden. Die Versionsprüfung und der gespeicherte Fall verhindern doppelte Massnahmen. Nach einem abgebrochenen Vorschau-Lauf einen neuen Pfad wählen. Vorschau- und Teildateien nach Abschluss im privaten Verzeichnis löschen. Die serverseitige Bereinigung der Namenshistorie erfasst diese lokalen Dateien nicht.

## Isolierter Test

Mit eingerichtetem Test-PostgreSQL und `TEST_DATABASE_URL` nach dem Build ausführen.

```sh
node --env-file=.env --test tests/names-scan.integration.mjs
```

Der Test migriert ein eigenes temporäres Schema in `mindclash_test`. Er prüft Kollisionen mit reservierten und sichtbaren Namen, Vorschau ohne Schreibzugriffe auf Konten, Prüfsumme, geänderte Regeln, Rollen- und Namenswechsel, zwei gleichzeitige Anwendungen, erneute Ausführung und Erhalt des Spielfortschritts.
