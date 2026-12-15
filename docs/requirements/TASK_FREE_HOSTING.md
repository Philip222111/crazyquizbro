# HOST-01 · Kostenlose Testbereitstellung

15. Dezember 2026 · [Auftrag](sources/FREE_HOSTING.md) · Konkretisiert die bisherige Hosting-Vorbereitung für den externen Test.

Die aktuelle Version mit Frontend, persistentem Spielserver, PostgreSQL und Redis nur in kostenlosen Tarifen bereitstellen. Keine automatische Kostenfreigabe. Keine privaten Konten, Zugangsdaten, nicht freigegebenen Fragen oder Testdaten veröffentlichen. Lokale Builds und tatsächliche öffentliche Funktionsprüfungen unterscheiden. Konten, E-Mail, Gastspiel, Multiplayer und Fragenverfügbarkeit mit isolierten Daten prüfen und noch nötige Fremdzugänge benennen. GitHub Actions bleiben ausgesetzt.

## HOST-02 · Öffentlicher Test mit OpenTDB

15. Dezember 2026 · [Freigabe](sources/FREE_HOSTING.md). Der erste öffentliche Gasttest erhält ausschliesslich die 5’299 englischen Fragen aus dem verifizierten OpenTDB-Bestand. Quellenangabe, Lizenz, Bindung der Fragen und Antworten an den genehmigten Bestand sowie die transaktionale Prüfung je Version beibehalten. Privater und deutscher Bestand sind ausgeschlossen. Der lokale Import bleibt auf lokale Datenbanken beschränkt. Die neue Freigabe ersetzt keine persönliche Kontofreigabe.

## HOST-03 · Mehrsprachiger Test und Gerätewechsel

15. Dezember 2026 · [Erweiterter Auftrag](sources/FREE_HOSTING.md). Alle sechs Oberflächensprachen und den spielbaren Testbestand samt Online-Duellen bereitstellen. Entwürfe für den öffentlichen Test kennzeichnen und nach Rechten abgrenzen. Diese Freigabe erweitert HOST-02, ohne fachliche Prüfungen zu ersetzen. Den schnellen Einstieg mit der Maus prüfen. Die Weiterarbeit mit beiden Repositorys dokumentieren. Kostenlosen Versandweg vorbereiten, keine persönlichen Daten oder Geheimnisse übertragen.

## HOST-04 · Öffentliche Registrierung

15. Dezember 2026 · [Fehlermeldung](sources/FREE_HOSTING.md). Die öffentliche Kontoregistrierung prüfen und die Ursache der Nichtverfügbarkeit beheben. Serverzustand vor dem Erfassen von Zugangsdaten anzeigen. Bestehende Konten, Faktoren und Bestätigungen schützen. Sprachfassungen, erfolgreiche und abgewiesene Registrierungen sowie Login prüfen.

Die Entscheidung des Auftraggebers bestätigt T11-001. Der Auftraggeber verifiziert den Brevo-Absender und hinterlegt die SMTP-Daten in Render. Die Anwendung darf fehlenden Versand weder durch eine automatische Aktivierung ersetzen noch als erfolgreichen Versand ausgeben.

15. Dezember 2026 · Ergänzung zu HOST-04. Beim erneuten Start trat ein undifferenzierter Startfehler auf. Die Konfiguration des Mailversands prüfen, Eingabefehler sicher zuordnen und das Ergebnis bei Render sowie auf der Registrierungsseite kontrollieren. Die E-Mail-Bestätigung bleibt erforderlich.

HOST-04 · Die Diagnose identifiziert AUTH_SMTP_URL. Für die Einrichtung dürfen Login und SMTP-Schlüssel getrennt und unkodiert im Serverdienst eingegeben werden. Bei einer fehlerhaften Transportadresse bleiben Registrierung und Mailversand gesperrt, während der öffentliche Gastbetrieb verfügbar bleibt. Keine Änderung an den Kontoanforderungen.

HOST-04 · 15. Dezember 2026 · [Erneuter Test](sources/FREE_HOSTING.md). Nach dem Speichern die öffentliche Registrierung erneut prüfen. Bei Ablehnung der SMTP-Anmeldung den numerischen Antwortcode zur Eingrenzung serverseitig erfassen. Keine Antworttexte oder Anmeldedaten speichern.

## Geordnete Abnahme · 15. Dezember 2026

[Auftrag und Testfreigabe](sources/FREE_HOSTING.md). Jede Stufe darf erst nach erfolgreichem Test und Abnahme ihrer Vorgänger beginnen. Nachweise getrennt im [Prüfbericht](../acceptance/FREE_HOSTING.md) führen. Keine Zugangsdaten, E-Mail-Adressen oder Links mit Token veröffentlichen.

1. HOST-05 · Mit isoliertem Testkonto online registrieren, Zustellung und Bestätigungslink, Login, Reset per E-Mail und erneuten Login prüfen. Das alte Passwort muss ungültig sein.
2. HOST-06 · Mit zwei verifizierten Testkonten und getrennten Geräten Online-Duell, mehrsprachige Darstellung, Ranked, Rangänderungen und Wiederverbindung prüfen.
3. HOST-07 · Inhaltliche Varianten, Erklärungen und Übersetzungen gemäss BANK-04 prüfen und verbessern.
4. HOST-08 · Last, Stabilität, Startverzögerung, Kontingente und wechselnde Ausgangsadressen prüfen. Keine Kosten auslösen.
5. HOST-09 · Gerätewechsel mit beiden Repositories prüfen und den vereinbarten PR-Prozess beachten.
6. HOST-10 · Sicherstellen, dass Echtgeldkäufe weiterhin deaktiviert sind.

HOST-06 · [Änderung vom 15. Dezember 2026](sources/FREE_HOSTING.md). Statt zweier physischer Geräte zwei getrennte Browserprozesse mit eigenen Sitzungen verwenden. Das öffentliche Duell läuft privat und ungewertet. Die Rangprüfung erfolgt in der isolierten Testumgebung.

HOST-06 · Fehlerbehebung vom 15. Dezember 2026. Im privaten Duell blockierten regelmässige Spielstandabrufe beider Teilnehmer nach mehrfachen HTTP 429 die Anzeige. Das allgemeine Limit und die Grenzen für Anmeldung und Antworten beibehalten. Für das Lesen des Spielstands getrennte, begrenzte Kapazität je Netzwerkadresse sowie eine Grenze je serverseitig identifiziertem Spieler vorsehen. Vor Freigabe Lastverteilung, isoliertes Ranked und das öffentliche Duell erneut prüfen.

HOST-07 · 15. Dezember 2026 · Ziel gemäss [BANK-01 bis BANK-04](TASK_BALANCED_BANK.md). Den Testbestand und alle sechs Sprachfassungen untersuchen, konkrete Fehlzuordnungen und unzureichende Erklärungen in einer separaten privaten Revision korrigieren. Die öffentlichen Prüfsummen und geschützten Publikationen nicht überschreiben. Offene fachliche und sprachliche Prüfungen ausdrücklich ausweisen.

HOST-07 · Prüfumfang vom 15. Dezember 2026. Der erste Kandidatenlauf stoppte beim Import einer zweiten Revision in ein leeres Testschema. Für den Wiederholungstest die zugehörige erste Revision über denselben geprüften Importweg voranstellen. Bei geänderten Antwortkennungen eigenständige Entwürfe vorsehen. Kein Herabsetzen von Revisionsnummern und keine Änderung am produktiven Import.

## HOST-03-R1 · Arbeitsstand nach QUAL-09

[Auftrag vom 15. Dezember 2026](sources/FREE_HOSTING.md). Den Gerätewechsel mit beiden Entwicklungsbranches vereinfachen. Die frische Einrichtung mit isolierten lokalen Diensten, dem freigegebenen Testkatalog und dem Wiedereinstieg prüfen. Keine Übertragung persönlicher Daten, Sitzungsschlüssel oder Cloud-Zugänge. Bestehende Arbeitsverzeichnisse und Datenbanken beibehalten. Die Inhaltsfreigabe bleibt separat.
