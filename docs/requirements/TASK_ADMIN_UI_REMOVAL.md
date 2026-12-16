# Lokale Anwendung ohne Admin-Panel

Der Projektinhaber hat am 14. Dezember 2026 im Chat die vollständige Entfernung des Admin-Panels für den aktuellen lokalen Betrieb beauftragt. Die Nutzerrolle, die Kontosicherheit und die geschützten Datenzugriffe gelten weiterhin gemäss den bestehenden Aufträgen.

| Kennung | Anforderung und Abnahme |
| --- | --- |
| LOCAL-ADMIN-01 | Die App liefert keine Administrationsoberfläche aus. Das Kontomenü zeigt keinen Verwaltungseinstieg. Frühere `/admin`-Adressen verwenden die allgemeine Seite für unbekannte Routen. |
| LOCAL-ADMIN-02 | Privilegierte Konten verwalten den zweiten Faktor in den Kontoeinstellungen. Einrichtung, Anmeldung, Ersatz und Wiederherstellung verwenden die vorhandenen Authentifizierungsendpunkte. |
| LOCAL-ADMIN-03 | Redaktionelle Änderungen laufen über die weiterhin geschützte Server-API und den dokumentierten Importweg. Der Server erzwingt Rollen, Sitzungsbindung, 2FA bei geschützten Aktionen und Audit. |

LOCAL-ADMIN-01 setzt den sichtbaren Verwaltungsbereich aus [Task 13](TASK_13.md) sowie die redaktionellen Ansichten aus [Task 14](TASK_14.md) für den aktuellen lokalen Stand zurück. Die Originalanforderungen und historischen Prüfnachweise bleiben versioniert.
