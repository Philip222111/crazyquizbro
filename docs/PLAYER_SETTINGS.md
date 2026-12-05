# Spielereinstellungen

| Einstellung                                                    | Standard und Datentyp                     | Speicherort und Wirkung                                                                                   |
| -------------------------------------------------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Kontosprache                                                   | `de`, validierter Sprachwert              | PostgreSQL. Deutsch ist die verfügbare Übersetzung.                                                       |
| Interessen im Dashboard                                        | aktiviert, Boolean                        | PostgreSQL. Steuert den Wissenspass im eigenen Dashboard.                                                 |
| Profil, Sichtbarkeit und Wissenslisten                         | Standardmotive, privat und leere Listen   | PostgreSQL. Der Server validiert und speichert Änderungen transaktional.                                  |
| Grafik, Animation, Hintergrund, Partikel, Leuchten und Sidebar | bestehende Task-10-Standards              | Lokaler Browser. Die Präferenzen des Betriebssystems zur Bewegungsreduktion werden weiter berücksichtigt. |
| Audio, Lautstärke und Stummschaltung                           | bestehende Task-10-Standards              | Lokaler Browser. Audio benötigt die bestehende Aktivierung.                                               |
| Galaxie-, Karten- oder Listenansicht                           | lokal adaptiver Standard                  | Lokaler Browser.                                                                                          |
| Offene Tabs, Kamera und Bearbeitungsentwurf                    | jeweils initialer Ansichtsstand           | Arbeitsspeicher.                                                                                          |
| Konto-E-Mail und Sitzungen                                     | bestätigte Adresse und laufende Sitzungen | Authentifizierungsdaten. Passwortänderung und Sitzungswiderruf nutzen Task 11.                            |

Beim Anmelden und erneuten Fokussieren liest die Oberfläche den Serverstand. Jede Änderung trägt die zuletzt gelesene Revision. Veraltete Änderungen ergeben einen Konflikt mit erneutem Laden. Ein Entwurf kann danach verworfen oder mit dem aktuellen Stand neu angesetzt werden. E-Mail-Änderung und Benachrichtigungs-Einwilligungen folgen mit ihrer vollständigen Infrastruktur.
