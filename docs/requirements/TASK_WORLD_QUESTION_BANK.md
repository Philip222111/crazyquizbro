# Fragenbestand für alle Wissenswelten

Der Projektinhaber hat am 14. Dezember 2026 im Chat beauftragt, die 24 im Screenshot gezeigten Wissenswelten spielbar zu machen, ungefähr 1’000 Fragen je Kategorie zu erstellen und jeder Welt eine eigene vom Quiz verwendete Datei zu geben. Die 24 Hauptkategorien sind die Bezugsgrösse. Ihre Unterkategorien sind Teil der jeweiligen Weltdatei.

| Kennung | Anforderung und Abnahme |
| --- | --- |
| POOL-01 | Pro Wissenswelt eine private, serverseitig importierbare Datei. Sie enthält die gebundenen Sprachfassungen, stabilen Antwort-IDs und Herkunft jeder Frage. Der Spielserver verwendet nach der Freigabe die importierten Revisionen aus PostgreSQL. |
| POOL-02 | Rund 1’000 eigenständige kanonische Fragen je Wissenswelt. Übersetzungen, Folgerevisionen und reine Varianten zählen jeweils einmal pro zugrunde liegender Frage. Lösungen, Ablenkantworten, Erklärungen, Quellen und die Zuordnung zu den Unterkategorien sind nachweisbar. |
| POOL-03 | Alle 24 Wissenswelten lassen sich über den regulären Spieleinstieg starten. Freigaben bleiben sprach- und versionsgebunden. Spielprüfungen schreiben ausschliesslich in isolierte Testdaten. Die reguläre Veröffentlichung erfolgt über die autorisierte Redaktion. |

Der Zielwert aus POOL-02 ersetzt den bisherigen Richtwert von etwa 100 Fragen je Wissenswelt aus 19.2-F §28 durch etwa 1’000. Die fachlichen Kriterien aus §29, die bewährten Redaktionsentscheidungen und die [sechs Sprachfassungen](sources/TASK_19_2_D_SIX_LANGUAGES.md) gelten weiter. [Final-Green-Original](sources/FINAL_GREEN_UPDATE_2_WORK_ORDER.txt)
