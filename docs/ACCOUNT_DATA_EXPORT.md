# Kontodatenexport

Die eigene Datei wird über die authentifizierte Profil-API angefordert. Sie enthält die persönlichen Konto- und Profildaten, Sichtbarkeit, kontobezogene Einstellungen und Wissenslisten sowie Erstellungs-, Änderungs- und Exportzeitpunkt. Der Browser lädt sie als JSON herunter. Gerätespezifische Browserwerte bleiben auf dem jeweiligen Gerät.

Gültige Sitzungen werden serverseitig dem anfragenden Konto zugeordnet. Fremde Konto-IDs sind kein Parameter. Passwörter, Hashes, Sitzungs- und E-Mail-Tokens sowie interne Sicherheitsdaten fehlen in der Ausgabe. Der technische Export bildet eine Grundlage für die spätere rechtliche Datenschutzabnahme.

Für jedes eigene Match enthält der Export die Teilnahme, die eigenen Einzelantworten, die eigenen Resultate und die Punkteaufschlüsselung. Dazu kommen die Trainingsstatistik, kontogebundene Trainingsvorlagen und die Historie der eigenen Benutzernamen. Der Lauf über die Profil-API prüft diese Felder mit tatsächlich gespielten Runden. Nach der bestätigten Kontolöschung erlischt der Exportzugriff. Teilnahme, Antworten und Resultat bleiben mit der anonymisierten Kontokennung verknüpft. [Trainingsintegration](../tests/training.integration.mjs)

## Q3-118 · Weitere Kontodaten

Der Export liest einen konsistenten Stand. `shop` enthält Buchungen und Ausrüstung. `multiplayer` enthält Rating und Matchanzahl, den eigenen Warteschlangeneintrag mit Zeitfenster, Freundschaftsanfragen und bestätigte Beziehungen, eigene Blockierungen und versandte oder empfangene Match- und Showeinladungen. Bei Beziehungen und Einladungen sind beteiligte IDs enthalten. Zugangscodes und fremde Profildaten bleiben ausgeschlossen.

`quizshowHistory` enthält die zuletzt gesehenen Fragenkennungen mit Zeitpunkt. `quizshow` enthält die eigene Sitzidentität und ausschliesslich die eigenen Ergebniszeilen. `questionReports` enthält eigene Ticket-ID, Sprache, Versionsnummer, Grund, Status und Zeit. Interne Raumzustände, Fragen und Lösungen werden dabei ausgelassen. [Regressionstest](../tests/profiles.integration.mjs)

Für eigene Profil- und Spielermeldungen sowie Einsprüche enthält `activity.submittedReports` den Grund, den Status und die Zeitpunkte der Erstellung und letzten Änderung. Der Export enthält weder fremde Meldungen über das Konto noch die Texte, interne Entscheidungsnotizen oder die Kennung des gemeldeten Kontos in diesen Einträgen. Eine selbst eingerichtete Blockierung wird unabhängig davon unter `multiplayer.blocks` ausgewiesen. [Isolierter Test](../tests/quality-abuse.integration.mjs)
