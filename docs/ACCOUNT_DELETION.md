# Kontolöschung

Der Nutzer bestätigt die Aktion im Datenschutzbereich mit seinem aktuellen Passwort und der Zeichenfolge `KONTO LÖSCHEN`. Der Server begrenzt Wiederholungen und prüft Sitzung und Passwort vor der Änderung.

Eine Transaktion anonymisiert den Kontonamen und die E-Mail-Adresse, entfernt Anmelde- und Verifizierungsdaten, macht das Profil unzugänglich und löscht Beschreibung, kosmetische Auswahl, Einstellungen, Wissenslisten, Tokens und Sitzungen. Sicherheitsereignisse werden vom Benutzerbezug getrennt. Die anonymisierte Datenbank-ID und die unpersönliche Profilreferenz bleiben für historische Match- oder Redaktionsbeziehungen erhalten. Die App meldet das Konto anschliessend auch im aktuellen Browser ab.

Die aktuelle Version speichert keine benutzerdefinierten Bilder. Löschung aus Backups und gesetzliche Aufbewahrung werden vor der öffentlichen Bereitstellung abgestimmt.

Der bestätigte Löschvorgang entfernt auch ausstehende Adresswechsel, Trainingsvorlagen mit der Einstellungszeile, Faktor und Wiederherstellungshashes. Eigene technische Spielbefehle entfallen, eigene Meldungsdetails werden geleert und Moderationszuweisungen gelöst. Matchteilnahmen, Resultate, redaktionelle Referenzen und notwendige Auditbeziehungen behalten die anonymisierte UUID. Für die früheren Loginnamen bleiben nur die SHA-256-Sperrwerte bestehen. Klartext und Besitzerzuordnung werden entfernt. Das verhindert die Übernahme einer alten Profil-URL. Sperrwerte sind wegen des begrenzten Namensraums pseudonym und gehören nicht in öffentliche Antworten.

Für privilegierte Rollen prüft die Transaktion den sitzungsgebundenen Faktor. Die bestehende Regel sperrt die Selbstlöschung für alle Administratoren. Ein weiterer Administrator kann gemäss Verwaltungsregeln eine zulässige Rollenänderung durchführen. Der Schutz des letzten Administrators gilt auch dort.

## Q3-118 · Spielbezogene Löschung

In derselben Transaktion entfallen Coin-Buchungen und Ausstattung, Rangwert, Warteschlange, Beziehungen, Blockierungen, eingehende und ausgehende Einladungen und der persönliche Quizshow-Fragenverlauf. Show-Sitze verlieren Nutzerbezug, Namen und Avatar. Aktive Räume des Gastgebers werden abgebrochen. Historische Show-Ergebnisse behalten die Sitz-ID. Bei Meldungen zu Fragen bleibt das redaktionelle Ticket mit abgetrennter Nutzer-ID erhalten. Diese Sperren und Löschungen gelten für die laufende Datenbank. Aufbewahrungsfristen und Umgang mit Sicherungskopien bleiben offen. [Regressionstest](../tests/profiles.integration.mjs)

Die Bereinigung eigener Meldungsdetails erfasst auch soziale Meldungen und Einsprüche. Die Fallhistorie bleibt mit der anonymisierten Kennung für die interne Nachprüfung erhalten. Andere Konten erhalten keine Auskunft über diese Vorgänge. [Isolierter Test](../tests/quality-abuse.integration.mjs)
