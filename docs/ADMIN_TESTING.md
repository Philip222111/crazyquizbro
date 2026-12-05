# Administrationsprüfungen

`pnpm test:admin` verwendet isolierte PostgreSQL-Schemas, Redis-Namespaces, Mailpit und Testprofile. Der REST-Test umfasst Rechte, Kontomassnahmen, Kategorien, Meldungen, konkurrierende Entscheidungen, Ankündigungen und Wartung. Der Browserlauf deckt den Verwaltungszugang, die Kontobearbeitung, Kategorieanlage und öffentliche Ankündigung ab. Axe prüft das Control Center in Chromium. Der CI-Job lädt bei vorhandenen Screenshots ein Artefakt hoch. [Tatsächlicher Prüfstand](../TEST_REPORT.md)
