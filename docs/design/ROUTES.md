# Routen und Prüfstand

Der Vergleich besuchte dieselben Direktlinks auf den beiden Produktionsbuilds. Bei den Gastprüfungen zeigen geschützte Seiten ihre Zugriffsschranke. Eine bestandene Layoutmessung allein bestätigt keinen vollständigen Spiel- oder Redaktionsablauf. Zustände mit angemeldeten Konten, aktivem Match, Editor und 2FA werden separat geprüft.

| Route | Zweck und betroffener Ablauf | Chromium-Gastprüfung |
| --- | --- | --- |
| `/` | Schnellstart. Training öffnen, Wissenswelten finden und bei angemeldetem Konto echte Trainingswerte lesen. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/play` | Modus wählen. Spielbares Training vor den geplanten Angeboten. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/universe` | Wissen entdecken. Kategorie im Atlas auswählen, sortieren und zum Training wechseln. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/register` | Kontozugang. Aufgabenbezogenes Formular oder Tokenzustand, konsistente Sprachwahl und Rückmeldung. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/login` | Kontozugang. Aufgabenbezogenes Formular oder Tokenzustand, konsistente Sprachwahl und Rückmeldung. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/forgot-password` | Kontozugang. Aufgabenbezogenes Formular oder Tokenzustand, konsistente Sprachwahl und Rückmeldung. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/reset-password` | Kontozugang. Aufgabenbezogenes Formular oder Tokenzustand, konsistente Sprachwahl und Rückmeldung. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/verify-email` | Kontozugang. Aufgabenbezogenes Formular oder Tokenzustand, konsistente Sprachwahl und Rückmeldung. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/settings` | Einstellungen. Gewählten Abschnitt direkt öffnen; Gruppierung, Eingabeflächen und Sprachwahl. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/profile` | Spieleridentität. Anmeldung bzw. öffentliche Sichtbarkeit prüfen; private Inhalte kontogebunden. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/training` | Spielvorbereitung. Modus, Gegner und Bedingungen vor dem Start prüfen. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/play/bots` | Gegner wählen. Stärken, Schwächen und Schwierigkeit vergleichen; Training serverseitig starten. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/admin` | Gastsicht der Zugriffskontrolle. Berechtigte Fachansichten sind im Verwaltungsinventar belegt. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/offline` | Betriebszustand. Kontext lesen und über einen verfügbaren Weg zurückkehren. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/system` | Betriebszustand. Kontext lesen und über einen verfügbaren Weg zurückkehren. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/maintenance` | Betriebszustand. Kontext lesen und über einen verfügbaren Weg zurückkehren. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/error` | Betriebszustand. Kontext lesen und über einen verfügbaren Weg zurückkehren. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/leaderboards` | Informationsseite für geplante Funktionen. Erreichbarer Direktlink und Rückweg; reduzierte Hauptnavigation. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/statistics` | Informationsseite für geplante Funktionen. Erreichbarer Direktlink und Rückweg; reduzierte Hauptnavigation. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/achievements` | Informationsseite für geplante Funktionen. Erreichbarer Direktlink und Rückweg; reduzierte Hauptnavigation. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/friends` | Informationsseite für geplante Funktionen. Erreichbarer Direktlink und Rückweg; reduzierte Hauptnavigation. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/clans` | Informationsseite für geplante Funktionen. Erreichbarer Direktlink und Rückweg; reduzierte Hauptnavigation. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/messages` | Informationsseite für geplante Funktionen. Erreichbarer Direktlink und Rückweg; reduzierte Hauptnavigation. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/events` | Informationsseite für geplante Funktionen. Erreichbarer Direktlink und Rückweg; reduzierte Hauptnavigation. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/laboratory` | Informationsseite für geplante Funktionen. Erreichbarer Direktlink und Rückweg; reduzierte Hauptnavigation. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/shop` | Informationsseite für geplante Funktionen. Erreichbarer Direktlink und Rückweg; reduzierte Hauptnavigation. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/inventory` | Informationsseite für geplante Funktionen. Erreichbarer Direktlink und Rückweg; reduzierte Hauptnavigation. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/play/duel` | Modusinformation. Bestehenden Modusnamen und Verfügbarkeitsstatus lesen; Rückweg zur Übersicht. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/play/casual` | Modusinformation. Bestehenden Modusnamen und Verfügbarkeitsstatus lesen; Rückweg zur Übersicht. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/play/conquest` | Modusinformation. Bestehenden Modusnamen und Verfügbarkeitsstatus lesen; Rückweg zur Übersicht. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/play/royale` | Modusinformation. Bestehenden Modusnamen und Verfügbarkeitsstatus lesen; Rückweg zur Übersicht. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/play/team` | Modusinformation. Bestehenden Modusnamen und Verfügbarkeitsstatus lesen; Rückweg zur Übersicht. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/play/speedrun` | Modusinformation. Bestehenden Modusnamen und Verfügbarkeitsstatus lesen; Rückweg zur Übersicht. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/play/boss-raid` | Modusinformation. Bestehenden Modusnamen und Verfügbarkeitsstatus lesen; Rückweg zur Übersicht. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/play/private` | Modusinformation. Bestehenden Modusnamen und Verfügbarkeitsstatus lesen; Rückweg zur Übersicht. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/profile/design-fixture` | Spieleridentität. Anmeldung bzw. öffentliche Sichtbarkeit prüfen; private Inhalte kontogebunden. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/universe/geografie` | Wissen entdecken. Kategorie im Atlas auswählen, sortieren und zum Training wechseln. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/missing-route` | Betriebszustand. Kontext lesen und über einen verfügbaren Weg zurückkehren. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/settings?bereich=Allgemein` | Einstellungen. Gewählten Abschnitt direkt öffnen; Gruppierung, Eingabeflächen und Sprachwahl. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/settings?bereich=Sprache` | Einstellungen. Gewählten Abschnitt direkt öffnen; Gruppierung, Eingabeflächen und Sprachwahl. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/settings?bereich=Profil` | Einstellungen. Gewählten Abschnitt direkt öffnen; Gruppierung, Eingabeflächen und Sprachwahl. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/settings?bereich=Darstellung` | Einstellungen. Gewählten Abschnitt direkt öffnen; Gruppierung, Eingabeflächen und Sprachwahl. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/settings?bereich=Audio` | Einstellungen. Gewählten Abschnitt direkt öffnen; Gruppierung, Eingabeflächen und Sprachwahl. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/settings?bereich=Gameplay` | Einstellungen. Gewählten Abschnitt direkt öffnen; Gruppierung, Eingabeflächen und Sprachwahl. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/settings?bereich=Datenschutz` | Einstellungen. Gewählten Abschnitt direkt öffnen; Gruppierung, Eingabeflächen und Sprachwahl. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/settings?bereich=Konto` | Einstellungen. Gewählten Abschnitt direkt öffnen; Gruppierung, Eingabeflächen und Sprachwahl. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |
| `/settings?bereich=Barrierefreiheit` | Einstellungen. Gewählten Abschnitt direkt öffnen; Gruppierung, Eingabeflächen und Sprachwahl. | 11 Breiten ohne Dokumentüberlauf oder JS-Ausnahme |

| Weitere Route | Zweck, Zugang und Nachweis |
| --- | --- |
| `/match/:matchId` | Servergebundenes Match, Auswahl, Auflösung, Abschluss und Wiederaufnahme. Nachweise aus dem isolierten Trainingsspiel und dem Referenzmatch. |
| `/universe/:slug` und Unterkategorien | Eigene Auswahl, Listen-, Karten- und Galaxieansicht, Favoriten und Trainingseinstieg. Browser-Fixture mit publizierten Testkategorien. |
| `/dev/design-system` | Nur Entwicklung. Komponenten, Fokus, Eingaben, Ränge und Darstellung. Designsystem-Browsersuite. |
| `/dev/dashboard` | Gekennzeichnetes Spielerbeispiel im Entwicklungsmodus. Dashboard-Browsersuite. |
| `/dev/match-ui` | Reproduzierbare Referenzfrage für Feedback-, Timeout- und Verbindungszustände. Match-UI-Browsersuite. |
| `/dev/motion-audio` | Animation, Audio und reduzierte Bewegung. Phase-2-Browsersuite. |
| `/dev/realtime` | Separat aktiviertes technisches Echtzeitlabor. Aktueller technischer Browsertest mit zwei Browserkontexten bestanden. |

Die einzelnen Admin- und Redaktionsrouten stehen im [Verwaltungsinventar](ADMIN_UI_GUIDELINES.md). [Vorherdaten](evidence/before/guest-layout.json) und [Nachherdaten](evidence/after/guest-layout.json) enthalten die tatsächlich aufgelösten Seitentitel und Überlaufbreiten.
