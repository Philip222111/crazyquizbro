# Rollen und Berechtigungen

| Rolle | Berechtigungen |
| --- | --- |
| PLAYER | Spielerfunktionen einschliesslich Meldung öffentlicher Profile. |
| EDITOR | Verwaltungseinstieg, Kategoriepflege, Fragen- und Inhaltsübersicht. |
| MODERATOR | Verwaltungseinstieg, minimierte Kontoliste, Notizen, Sperren und Widerruf für Spielerkonten sowie Fallbearbeitung. |
| ADMIN | Alle Verwaltungsbereiche. Rollenwechsel, Deaktivierung, Plattformsteuerung, globales Audit und Sicherheitsereignisse. |

Die Matrix liegt in `packages/shared/src/admin.ts`. Die bestehende Rolle PLAYER entspricht dem gewöhnlichen Benutzer. Jeder Handler benennt eine Einzelberechtigung. Für Mehrzweckaktionen prüft die Transaktion zusätzlich die tatsächlich gewählte Operation und den aktuellen Kontostand.
