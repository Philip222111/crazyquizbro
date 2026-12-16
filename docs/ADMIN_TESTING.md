# Administrationsprüfungen

`pnpm test:admin` verwendet isolierte PostgreSQL-Schemas, Redis-Namespaces, Mailpit und Testprofile. Die API-Tests decken Rechte, Kontomassnahmen, Kategorien, Meldungen, konkurrierende Entscheidungen, Ankündigungen, Wartung und die redaktionellen Abläufe ab. Der Chromium-Test führt die Zwei-Faktor-Verwaltung in den Kontoeinstellungen aus, prüft die alten Admin-Routen und misst die Barrierefreiheit mit axe. [Aktueller Prüfstand](acceptance/LOCAL_ADMIN_REMOVAL.md)
