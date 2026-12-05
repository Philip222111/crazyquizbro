# Kontodatenexport

Die eigene Datei wird über die authentifizierte Profil-API angefordert. Sie enthält die persönlichen Konto- und Profildaten, Sichtbarkeit, kontobezogene Einstellungen und Wissenslisten sowie Erstellungs-, Änderungs- und Exportzeitpunkt. Der Browser lädt sie als JSON herunter. Gerätespezifische Browserwerte bleiben auf dem jeweiligen Gerät.

Gültige Sitzungen werden serverseitig dem anfragenden Konto zugeordnet. Fremde Konto-IDs sind kein Parameter. Passwörter, Hashes, Sitzungs- und E-Mail-Tokens sowie interne Sicherheitsdaten fehlen in der Ausgabe. Der technische Export bildet eine Grundlage für die spätere rechtliche Datenschutzabnahme.
