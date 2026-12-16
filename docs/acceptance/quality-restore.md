# Q3-115 · Lokale Wiederherstellungsprobe

**16. Dezember 2026 · Zweimal bestanden.** Die [Integrationsprüfung](../../tests/quality-restore.integration.mjs) verwendet zwei eigene Zufallsschemata in der isolierten lokalen Datenbank `mindclash_test`. Nach [Einrichtung der Testdienste](../LOCAL_DEVELOPMENT.md) und `corepack pnpm build:base` im Projektverzeichnis ausführen.

```sh
node --env-file=.env --test tests/quality-restore.integration.mjs
```

Die Probe erzeugt zwei synthetische Konten mit Profilen, eine abgeschlossene Rangpartie, Teilnahmen, Ergebnisse, Rangwerte, Coin-Buchungen und Ausrüstung. Nach Schreibstopp werden acht Tabellen in einer gemeinsamen PostgreSQL-Transaktion mit `RepeatableRead` gelesen und als komprimierte logische Sicherung im Arbeitsspeicher gehalten. Die Übung akzeptiert **null verlorene bestätigte Zeilen**.

Nach Entfernen des Quellschemas richtet der Test ein neues, leeres Schema mit 36 Migrationen ein. Eine beschädigte Kopie wird abgewiesen. Die gültige Sicherung wird transaktional eingelesen. Es folgen die Vorwärtsmigration `202612160004_question_reports` und die Prisma-Statusprüfung. Die SHA-256-Prüfsumme aller gesicherten Zeilen stimmt vor und nach der Migration mit dem Ausgangsstand überein. Beide Konten haben genau ein Ergebnis mit +12 bzw. −12 Punkten, Rangwert 1’012 bzw. 988, je 30 Coins und den ausgerüsteten Anzug Ion.

| Lauf | Sicherung | Vom Ausfall bis zum abgeschlossenen Datenabgleich | Verlorene Zeilen |
| --- | ---: | ---: | ---: |
| 1 | 17 ms | 3’925 ms | 0 |
| 2 | 23 ms | 5’837 ms | 0 |

Der erste Versuch stoppte beim Anlegen der Testpartie wegen inkonsistenter Zeitstempel. Seit der Korrektur verwendet das Testkonto fest geordnete Zeitpunkte. ESLint und Prettier bestanden. Die Testschemata und temporären Migrationskopien werden nach dem Test entfernt.

Die Messung erfasst die Wiederherstellung der ausgewählten Daten in derselben lokalen PostgreSQL-Instanz. Ein dauerhafter externer Sicherungspfad, Komplettwiederherstellung nach Instanzverlust, fortlaufende Schreibvorgänge, Anmeldung und Wiederanlauf der Anwendung bleiben gesondert zu prüfen. Betriebliche Zeit- und Verlustgrenzen sind weiterhin offen.
