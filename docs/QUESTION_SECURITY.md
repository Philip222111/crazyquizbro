# Sicherheit und Lösungsdaten

Die API verwendet verifizierte Sitzungen, Admin-Einzelberechtigungen, CSRF-Origin-Prüfung, feste DTOs und Redis-Quoten. Die Servertransaktion prüft den handelnden Benutzer und die erwartete Version. Audit-Ereignisse enthalten IDs, Versionen und Änderungsgründe. Lösungsdaten bleiben in den geschützten Redaktionsverträgen und internen Serverdiensten. Öffentliche Kategorien und Profile erhalten keine Fragepayloads. Quellen und Medien werden serverseitig nicht abgerufen. Dateien sind UTF-8-Klartext und durch Größen- und Datensatzgrenzen begrenzt.
