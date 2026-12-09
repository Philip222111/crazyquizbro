# Sicherheitsgrenzen der Referenz-Engine

- Die Referenz-REST-API ist in Produktion deaktiviert. Die lokale Nutzung erfordert den expliziten Feature-Schalter, eine gültige Sitzung und eine erlaubte Origin.
- Die Teilnehmerdaten einer Antwort werden aus der Sitzung geladen. Fremde Match-IDs liefern 404. Die Datenbank prüft Kontosperren, E-Mail-Verifizierung und Wartungsstatus vor Matchzugriffen.
- Der Host startet erst, wenn alle berechtigt und bereit sind. Der Host kann vor dem Start abbrechen und einen begonnenen Solomatch beenden. Ein gestarteter Mehrteilnehmer-Match erfordert dafür eine administrative Aktion. Ein administrativer Eingriff wird transaktional protokolliert.
- Optionen werden anhand ihrer stabilen ID ausgewertet. Der Server akzeptiert keine Client-Zeit oder fremden Teilnehmerkennungen. Status, Runden-ID, Antwortfenster und die Zugehörigkeit der Option werden geprüft.
- APIs verwenden rollen- und zustandsabhängige Projektionen und `Cache-Control: no-store`. Zukünftige Fragen, Lösungen vor Auflösung, Quellen, redaktionelle Notizen und fremde Antworten sind ausgenommen.
- Vorhandene HTTP-Body- und Ratenlimits greifen. Match-Erstellung verwendet zusätzlich das Redis-Limit für IP und Konto. Die Engine begrenzt die Zahl aktiver Matches, Fragen, Teilnehmer und geplanten Abrufe.
