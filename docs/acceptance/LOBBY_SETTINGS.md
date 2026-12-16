# PLAY-07 · Lobby-Einstellungen und Hauptmenüsprache

[Auftrag](../requirements/TASK_LOBBY_SETTINGS.md) vom 16. Dezember 2026. Grundlage ist `main` bei `d83ca07`. Vor der Änderung bestanden elf Prüfungen für PLAY-06, Spielauswahl, Teamduelle, den gemeinsamen Fragenbestand und die Quizshow. Die redaktionelle Freigabe der separaten Entwürfe aus ORIGINAL-01 bleibt offen. An diesen Daten ändert PLAY-07 nichts.

## Verhalten und Sicherheit

- Der Dialog hat eine Überschrift mit dem Motiv des Spielmodus. Die Sichtbarkeit verwendet dieselbe Schaltflächengruppe wie beim Erstellen. Für die Kapazität gilt die aktuelle Belegung als Untergrenze. Hosts können weiterhin direkt eine Zahl eingeben. Die Schalter verwenden die Komponenten der Website. Wissenswelten haben ihre jeweiligen Symbole und eine gemeinsame Rücksetzung. Bis zu zwölf einzelne Welten sind möglich. Die Zeitlimits lassen sich einzeln, auf den Standard oder alle auf null setzen. Die Aktionsleiste bleibt erreichbar. Nur der Host darf speichern. Alle Regeln werden weiterhin serverseitig validiert.
- Training, Schnellstart, Pyramide, Spielersuche, Freundeseinladung und privater Raum übernehmen die Sprache aus dem Hauptmenü. Alte Links mit `sprache` erlauben keine abweichende Auswahl mehr. Der Themenkatalog prüft das Angebot der ausgewählten Sprache. Eine bereits gestartete Partie behält ihre Sprachfassung.
- Beim Start einer mehrsprachigen Pyramide ordnet der Server die freigegebenen Fassungen anhand der gemeinsamen Frage und der Antwortschlüssel zu. Er prüft Kategorie, Schwierigkeit und Lösung und hält die Reihenfolge für Haupt- und Ersatzfragen fest. Der Client erhält nur die aktuelle Ansicht. Vor der Auflösung fehlen Lösung und Erklärung. Eine unvollständige Zuordnung im öffentlichen Bestand verhindert den Spielstart. Für ältere Spielstände und eigenständige einsprachige Testbestände bleibt die Raumsprache verfügbar. Keine Datenbankmigration, keine Änderung an Belohnungen, Rangwertung oder Zeitmessung.

## Dateien

- Web unter `apps/web/src` mit `quizshow/{ShowLobby,ShowSettingsForm,PyramidEntry,editor.css,quizshow.css}`, `lobby/{Entry,entry.css,room.css}`, den Aufrufen in `app/{CorePlay,CoreWorlds,FriendControls,OnlinePlay,QuickPlay,QuestionLanguage,core-api,topicAvailability,core.css,friends.css}` und sechs Sprachkatalogen.
- Server unter `apps/server/src/game` mit `questions.ts`, `quizshow-languages.ts`, `quizshow-state.ts` und `quizshow.service.ts`. Tests in `tests/`, Testbefehl in `package.json`, Designvorgaben in [DESIGN.md](../../DESIGN.md) und neuer Auftrag im Anforderungskatalog.

## Prüfungen

- Build, Typprüfung und ESLint bestanden. Die erste Typprüfung während des Browsertests scheiterte an einer unter Windows gesperrten Prisma-Datei. Nach Testende bestand der erneute Lauf. 76 Unit-Tests bestanden im Standardlauf. Der zunächst übersprungene Test für die Kurztexte des privaten Bestands bestand mit gesetztem Datenpfad.
- Chromium mit isolierten Konten prüfte Sprachwechsel, alte Themenlinks, Startanfragen in sechs Sprachen, private und öffentliche Räume, Spielerlimit, Schalter, Weltwahl, Timer, Speichern, schreibgeschützte Regeln, Escape und Fokusrückkehr. Der Regeldialog wurde bei 320, 390 und 1366 Pixeln geprüft. Die WCAG-Prüfung mit axe für den offenen Dialog meldete keine Verstösse.
- Die Integrationstests für Pyramide und zweisprachige Pyramide bestanden einschliesslich Jokerwechsel, unveränderter Antwort-IDs und Auflösung. Browserprüfungen für mehrsprachiges Ranked, Freundesmenü, Moduswahl und Solo-Training in sechs Sprachen sowie das Paket der Hintergrundbilder bestanden. Zwei an eine laufende Vorschau gebundene Tests für Hintergründe wurden ohne `WORLD_PREVIEW_PORT` übersprungen. Keine physischen Mobilgeräte, kein Screenreader und keine produktiven Testpartien.
- Der vollständige HOST-03-Test mit den beiden Zusatzpaketen bestand. Sechs isolierte Konten spielten in einer Pyramiden-Lobby. Der Server hinterlegte alle 30 Frageplätze einschliesslich Ersatzfragen, ordnete die sechs Sprachen zu und zeigte für die erste Frage allen dieselben Antwort-IDs in derselben Reihenfolge. Der Bestand von 21’064 gemeinsamen Fragen blieb erhalten.

## Nachprüfen

Mit Node 22 und den isolierten Testdiensten aus dem [README](../../README.md) nacheinander `corepack pnpm build`, `corepack pnpm typecheck`, `corepack pnpm lint` und `corepack pnpm test:core` ausführen. Für den isolierten Test mit dem vollständigen öffentlichen Katalog gelten die [Pfade für HOST-03](ORIGINAL_SIX.md). Keine Produktivdatenbank als Testziel verwenden. Für die Ansicht mit `corepack pnpm dev` und aktivierten Spielmodi zwei Testkonten in getrennten Sitzungen öffnen, unterschiedliche Sprachen wählen und unter `/play?modus=pyramid` einen privaten Raum per Code teilen.
