# Öffentlicher Spieltest

Fortsetzung am 15. Dezember 2026 im [Prüfbericht QUAL-01](QUALITY_PHASES.md). Die private Vorschau und die Auswahl im Entwicklungsbranch wurden weiter geprüft. Die unabhängige Abnahme für HOST-07 steht aus.

## HOST-07 · Qualität der sechs Sprachfassungen · 15. Dezember 2026

**BLOCKIERT für die vollständige Abnahme.** [Auftrag](../requirements/TASK_FREE_HOSTING.md) · [Entscheidung des Auftraggebers](../requirements/sources/FREE_HOSTING.md) · [Kriterien BANK-01 bis BANK-04](../requirements/TASK_BALANCED_BANK.md). HOST-05 und HOST-06 bestanden im vereinbarten Umfang. Schritt 4 und alle folgenden Schritte bleiben bis zur vollständigen Prüfung ausgesetzt.

### Bestand und Änderungen

- Produkt ab 414d9cd, privater Fragenbestand ab 171e88a, beide vorab mit GitHub abgeglichen. Die ursprüngliche Auswertung und der isolierte Sechs-Sprachen-Test bestanden vor den Änderungen. Der [bisherige Bericht](BALANCED_BANK.md) beschreibt die Grenzen der Zählung.
- Private Revision 040433f auf feat/world-question-bank. 1’050 bearbeitete Fragen in acht Welten mit 6’300 Sprachfassungen. 1’035 Folgeversionen, elf inhaltliche Ersetzungen sowie vier neue Kennungen wegen ausgetauschter Antwortoptionen. Die öffentlichen Testpakete, ihre Prüfsummen und sämtliche produktiven Freigaben bleiben unverändert.
- Im Entwurf sind die 113 Treffer für eine pauschale englische Quellenformulierung entfernt. 94 englische Texte über 140 Zeichen verbleiben von ursprünglich 466. Ein separater Lösungsabgleich aus dem angezeigten Text bestätigt alle 5’130 Fassungen der 855 neu formulierten Übungen. Der Abgleich mit den beiden SIX-Listen und den Nobelpreisdaten bestätigt 147 Währungscodepaare, zwei Metallcodes sowie neun Zuordnungen von Jahr und Preisträger in sechs Sprachen. Das ist eine Teilprüfung der Fakten.
- Der erste Import in das leere Testschema stoppte bei der ersten gezogenen Folgeversion. `tests/world-bank-fixture.mjs` prüft nun das Vorgängerpaket, Zuordnungen und unveränderte internationale Kennungen. Der Test importiert die erste Revision und danach die Änderung innerhalb derselben Transaktion. Die Prüfungen des Spielservers bleiben unverändert. Vier Gruppen mit geänderten Antwortkennungen wurden im privaten Entwurf separat angelegt.

### Technische Prüfung und offene Abnahme

Die Paketprüfung war fehlerfrei. Der Wiederholungslauf mit dem kombinierten Bestand bestand mit 144’000 Fassungen aus 24 Welten, 8’076 Importpaketen, 144 Trainingsstarts und isoliertem Duell. Geprüft wurden je Welt 1’000 IDs, die Aufteilung 334/333/333 und 250/400/250/100 sowie je fünf gezogene Fragen in sechs Sprachen. Die Ähnlichkeitsprüfung meldete 60’549 Text- und 30’707 Optionshinweise. Diese sind paarweise Treffer und keine Zahl unabhängiger Dubletten.

1. 5’883 IDs gehören zu 193 Gruppen mit ähnlichen Texten oder gleichen Aufgabentypen. Bei einer Zählung je Gruppe verbleiben 18’310 Kandidaten. Die Differenz von 5’690 muss inhaltlich geklärt werden. Besonders Logik, Handwerk und Mathematik brauchen mehr eigenständige Lernziele.
2. Weitere Hinweise betreffen 2’138 Gruppen mit Überschneidungen. 4’825 Sprachfassungen überschreiten 140 Zeichen und in 2’046 kommt der Lösungstext in der Frage vor. Das kann je nach Aufgabenstellung zulässig sein. Die Hinweise erfordern eine Einzelprüfung.
3. Die unabhängige Prüfung von Quellen, Rechten, Fachlichkeit, Schwierigkeit, Erklärung und sprachlicher Gleichwertigkeit steht pro Revision aus. Keine redaktionelle Freigabe aus technischen Tests ableiten. Der private Prüfindex umfasst alle 144’000 Fassungen und verweist auf die jeweilige Paketprüfsumme.

Der unveränderte Ausgangsbestand bestand mit der erweiterten Testlogik erneut alle 144 Starts und das Duell (1/1, 118,7 Sekunden). Die kombinierte Kopie bestand 1/1 in 121,2 Sekunden. Projektweiter Lint bestanden. Für HOST-07 wurden nur private Inhalte, Prüfwerkzeuge, eine Testhilfe und Dokumentation geändert. Der geprüfte Anwendungsbuild aus HOST-06 blieb unverändert.

### Lokal wiederholen

Bei laufender lokaler Testinfrastruktur `corepack pnpm build:base` ausführen. Zum regulären lokalen Start dient `corepack pnpm dev`. Die private Anleitung `sources/host-07/README.md` beschreibt die Reproduktion, die drei Quelldateien und die Erstellung der 24 Prüflisten. Die Dateien unter `revisions/host-07` enthalten nur die Änderungen. Für die kombinierte Testkopie `BALANCED_BANK_TEST_ROOT` auf die Ausgabe von `preview.mjs` setzen und `node --experimental-strip-types --env-file=.env --test tests/world-bank-six.integration.mjs` ausführen. Die Testdatenbank simuliert redaktionelle Zustände ausschliesslich für die technische Stichprobe. Keine persönlichen Konten, öffentlichen Ranglisten oder Freigaben verändert.

## HOST-06 · Online-Duell und Rangprüfung · 15. Dezember 2026

[Umfang und Freigabe](../requirements/TASK_FREE_HOSTING.md). HOST-05 vorab bestanden. Zwei verifizierte, markierte Testkonten mit getrennten Postfächern. Öffentlich ausschliesslich private, ungewertete Lobby. Getrennte Browserprozesse auf einem Rechner gemäss bestätigter Änderung. Die reale Verbindung zweier physischer Geräte wurde nicht erprobt.

- Erster Durchgang auf 3aed187. Mehrere HTTP 429 beim Abruf von Spielständen auf derselben Verbindung. Alle 20 Antworten kamen an, aber der Browser konnte die letzte Auflösung vor dem Endergebnis nicht mehr anzeigen. Eine Unterbrechung und der Wiedereinstieg in Runde drei gelangen.
- Korrektur f8eb114. Nur GET und HEAD auf den Spielstand mit gültiger Match-ID haben am selben Netzwerkausgang ein separates Limit für bis zu acht Mitspieler. Jeder Spieler behält im selben Zeitfenster sein eigenes Abruflimit über seine Sitzungen und Matches hinweg. Die Zuordnung erfolgt serverseitig nach der Authentifizierung. Redis zählt je Spieler einen zusätzlichen Vorgang pro Abruf. Allgemeine Endpunkte, Antworten, Anmeldung und Healthchecks behalten ihre Grenzen.
- Vor der Änderung 8/8 API- und Limitprüfungen sowie 4/4 Spieltests. Der neue Test verbrauchte zunächst durch die zusätzliche WebSocket-Laborprüfung beim Start beider Prozesse bereits zwei Anfragen. Das Testlabor ist im neuen Test wie im öffentlichen Betrieb deaktiviert. Danach Server-Build, Typprüfung, Lint, 9/9 API- und Limitprüfungen, 12/12 Konto-, Hosting- und Sprachprüfungen und 4/4 Spieltests bestanden. Rangänderungen von +16 und −16 sowie die einmalige Wertung und Teamwertung wurden isoliert geprüft.
- Reproduktion nach dem Build mit `node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/api.test.mjs tests/redis-http-rate.integration.mjs tests/core-game.integration.mjs tests/core-pyramid-teams.integration.mjs tests/core-game.browser.mjs tests/duel-languages.browser.mjs`. Die zwölf Kontoprüfungen sind unter HOST-05 dokumentiert.

**ABGESCHLOSSEN im vereinbarten Umfang.** Öffentliche Wiederholung auf f8eb114 über die Vercel-Domain. Chromium mit Englisch bei 1440 × 844 und Firefox mit Portugiesisch bei 390 × 844. Die zwei getrennten Konten spielten über einen privaten Lobby-Code zehn Runden. Insgesamt 20 erfolgreiche Antwortanfragen, keine HTTP 429. In jeder Runde nach der ersten Antwort Wartezustand und keine vorzeitige Auflösung. Beide Sprachfassungen der Auswertung und beide Ergebnisübersichten sichtbar. In Runde drei wurde der Firefox-Kontext für 1,7 Sekunden offline gesetzt, wieder verbunden und die Seite neu geladen. Beide Browser setzten dieselbe Runde fort. Die SMTP-Prüfung nach dem Deployment war erfolgreich. Der Test auf einem zweiten physischen Gerät und ein öffentlich gewertetes Spiel waren gemäss Freigabe ausgenommen.

## HOST-05 · Kontosystem · 15. Dezember 2026

**ABGESCHLOSSEN für den geprüften Kontoablauf.** [Auftrag und Umfang](../requirements/TASK_FREE_HOSTING.md) · [Matrix](../requirements/REQUIREMENTS_MATRIX.md). Die historische Mailblockade aus HOST-04 ist in diesem Lauf behoben. Die Bestätigung bleibt verpflichtend.

Vorprüfung für den Entwicklungsbranch ddd5df7 und den privaten Fragenstand 171e88a jeweils gegen GitHub. Der öffentliche Server 3aed187 unterscheidet sich vom damaligen Branch nur in Dokumenten. Datenbank und Redis bereit, SMTP verfügbar. Der erste lokale Lauf scheiterte bei der Hostingprüfung einmal an einer Windows-Dateisperre in Zod. Unverändert wiederholt bestanden alle zwölf lokalen Auth-, Hosting-, Browser- und Sprachtests. Befehle siehe HOST-04.

Öffentlich über Vercel und Render mit einer isolierten, ausdrücklich freigegebenen Mail.tm-Adresse geprüft. Keine Verwendung persönlicher Konten. Registrierung HTTP 202, Bestätigungsmail im Testpostfach, Bestätigung auf der eigenen Domain HTTP 200, Login HTTP 200. Die erste Prüfung der Anzeige erwartete fälschlich Grossbuchstaben und den lokalen Cookie-Namen. Der wiederholte Browserlauf prüfte den normalisierten Benutzernamen und den produktiven Cookie __Host-mindclash mit Secure und HttpOnly. Die Sitzung bestand nach Neuladen, Abmeldung HTTP 200. Passwort vergessen HTTP 202, zweite Nachricht mit Reset-Link empfangen, Passwort über die Web-App geändert HTTP 200. Das bisherige Passwort wurde mit HTTP 401 abgewiesen, die Anmeldung mit dem neuen gelang mit HTTP 200.

Die Tests erfolgten über die deutschsprachige Oberfläche mit einem mobilen und einem Desktop-Viewport. Weder Zustellung bei jedem Anbieter noch zukünftige Verfügbarkeit über andere Ausgangsadressen ist damit belegt. Keine Schlüssel, Links oder Adressen eingecheckt. Keine Änderung am produktiven Code. HOST-06 kann beginnen.

## Frühere Prüfungen HOST-01 bis HOST-04

## HOST-04 · Öffentlicher SMTP-Test am 15. Dezember 2026

**SMTP-Anmeldung erfolgreich. Öffentliche Zustellung noch ungeprüft.** Nach Abgleich der einzelnen IP mit dem ausgehenden Adressbereich des Render-Dienstes hat der Auftraggeber die Freigabe in Brevo bestätigt. Am 15. Dezember um 13:37 UTC meldete `GET /api/v1/auth/mail-status` über Vercel bei unverändertem Render-Stand 3aed187 erstmals `available=true`. Der Dienst prüft die Verbindung über SMTP mit STARTTLS. Um 13:38:15 UTC war die erneute Prüfung nach Ablauf der 60 Sekunden Cachezeit ebenfalls erfolgreich. Ein erneutes Deployment war nicht erforderlich.

Die [Registrierung](https://crazyquizbro-beryl.vercel.app/register) zeigte in Chromium in allen sechs Sprachen jeweils bei 390 und 1440 Pixeln Breite die Eingabefelder und eine bedienbare Schaltfläche zur Kontoerstellung. Alle zwölf Ansichten bestanden die Prüfung auf horizontales Überlaufen. Das Formular wurde nur auf Bedienbarkeit geprüft. Kein Konto angelegt und keine externe Nachricht versendet. Der öffentliche Ablauf bis zur Bestätigung per E-Mail und Anmeldung bleibt mit einem autorisierten Testpostfach zu prüfen. Bei erneutem SMTP 525 den [Adressabgleich](../DEVICE_HANDOFF.md) wiederholen.

### Vor der IP-Freigabe

**BLOCKIERT durch SMTP 525.** Die korrigierten Einstellungen bestanden beim Deployment 88f41ab die Formatprüfung. Der Brevo-Server lehnte die Anmeldung ab. Stand 3aed187 meldete um 13:25 UTC den [SMTP-Code 525](https://help.brevo.com/hc/de/articles/115000188150-Fehlerbehebung-Probleme-mit-Brevo-SMTP). Die ausgehende IP muss in Brevo geprüft und autorisiert werden. [Vorgehen](../DEVICE_HANDOFF.md). Die Gültigkeit des Schlüssels und die tatsächliche Zustellung sind damit noch offen.

- GitHub-Branch und lokaler Stand vor dem Deployment identisch. Der erste lokale Durchlauf war durch eine Windows-Dateisperre in einer Testabhängigkeit unterbrochen. Unverändert wiederholt bestanden 11/11 Prüfungen.
- Server-Build, Typprüfung und Lint erfolgreich. Nach Ergänzung der Fehlerdiagnose bestanden 12/12 Browser-, Integrations- und Sprachprüfungen mit dem unten dokumentierten Testbefehl. Der neue Test simuliert SMTP 525 und 535 und prüft, dass Antworttexte sowie ungültige Statuswerte nicht ausgegeben werden.
- Render stellte 3aed187 bereit. Die Registrierung auf Vercel meldete in Chromium HTTP 200 mit available=false und zeigte in allen sechs Sprachen die erneute Prüfung. Bei wechselnden Breiten von 390 und 1440 Pixeln kein horizontaler Überlauf. Keine echte Registrierung übermittelt, keine externe Mail verschickt. Die E-Mail-Bestätigung bleibt erforderlich.

### Früherer Stand · Brevo-Anschluss am 15. Dezember 2026

[Auftrag](../requirements/TASK_FREE_HOSTING.md) · [Einrichtung auf Render](../DEVICE_HANDOFF.md) · [Registrierung](https://crazyquizbro-beryl.vercel.app/register)

**BLOCKIERT bei BREVO_SMTP_LOGIN.** Nach dem Wechsel auf getrennte Werte startete Render mit 8fc1043. Die lokale Formatprüfung der Serverkonfiguration meldete ein fehlendes oder ungültiges Login vor der Verbindung zu Brevo. Die öffentliche Webseite auf Vercel erhielt HTTP 200 mit available=false. Im Browser waren die Schaltflächen zum erneuten Prüfen in allen sechs Sprachen erreichbar. Bei 390 und 1440 Pixeln Breite gab es keinen horizontalen Überlauf. Eine echte Zustellung ist offen.

- Vorgänger 8e86285 mit GitHub abgeglichen. Vor Änderungen waren 5/5 Prüfungen für Authentifizierung und Hosting lokal erfolgreich. Die öffentliche Seite meldete keinen verfügbaren Maildienst.
- Der Start mit der zusammengesetzten SMTP-URL schlug vor der Anmeldung fehl. 87e2f53 identifizierte das Feld AUTH_SMTP_URL. Bei drei lokalen Fehlstarts protokollierte der Server nur die betroffene Variable. Der Fehlertext und der Inhalt wurden nicht ausgegeben.
- 8fc1043 unterstützt die getrennten Servervariablen BREVO_SMTP_LOGIN und BREVO_SMTP_KEY. Der Transport ist damit an Brevo auf Port 2525 gebunden. Bei fehlerhaften Transportangaben bleiben die Registrierung und der Versand gesperrt, ohne dass das Gastspiel ausfällt. Die Bestätigung bleibt Pflicht. Absender und erlaubte Webadresse werden weiterhin validiert.
- Server-Build mit Typprüfung und Lint erfolgreich. 7/7 Integrationsprüfungen inklusive Sonderzeichen, Zielserver und unvollständiger Zugangsdaten sowie 4/4 Browser- und Sprachprüfungen bestanden. Die Befehle stehen unten. Kein persönliches Konto angelegt, keine externe Nachricht versandt. GitHub Actions blieben ausgesetzt.
- Zum Wiederholen bei laufender lokaler Testinfrastruktur erst `corepack pnpm --filter @mindclash/server build` und `corepack pnpm lint` ausführen. Die Tests nutzen die isolierte Datenbank und ein lokales Testpostfach.

## HOST-04 · Ausgangslage vor dem Brevo-Anschluss

[Auftrag](../requirements/TASK_FREE_HOSTING.md) · [SMTP-Einrichtung](../DEVICE_HANDOFF.md) · [API](../AUTH_API.md) · [Registrierungsseite](https://crazyquizbro-beryl.vercel.app/register)

**BLOCKIERT für die echte Kontoerstellung bis zum Anschluss des Maildienstes.** Die Diagnose und die Anzeige vor der Eingabe sind auf Vercel und Render mit Stand dec0ced live. Die öffentliche Anfrage ergab vor der Änderung HTTP 503. Die E-Mail-Bestätigung bleibt erforderlich. Der Auftraggeber richtet den bestätigten Absender und die SMTP-Zugangsdaten in Render ein. Keine Daten aus dem Screenshot benutzt, kein persönliches Konto angelegt und keine externe Testnachricht gesendet.

Server und Web-App prüfen vor der Registrierung die Verfügbarkeit der SMTP-Verbindung. Bei einem Ausfall kann man erneut prüfen oder ins Gasttraining wechseln. Passwortwiederherstellung und erneute Bestätigung berücksichtigen das Ergebnis ebenfalls. Das Öffnen eines vorhandenen Bestätigungslinks und der Login bleiben unabhängig. Der neue Statusendpunkt gibt nur einen booleschen Wert aus. Die Netzprüfung versendet keine Mail und sagt nichts über die tatsächliche Zustellung aus.

- Ausgangsstand 48ffe94 mit origin abgeglichen. Fünf Prüfungen für Authentifizierung und öffentliche Seite bestanden. GitHub Actions blieben ausgesetzt.
- Server-Build, Web-Build mit Typprüfung, zwei Web-Build-Tests und Lint bestanden. Neun Prüfungen mit auth.browser, auth.integration, free-hosting.integration und ui-locales bestanden. Fehlende Konfiguration und nicht erreichbarer SMTP-Server hinterliessen keine Benutzer oder Token. Die Wiederholung, Registrierung, Verifizierung, Anmeldung und Wiederherstellung mit einem isolierten Postfach funktionierten. Bestehende Prüfungen für Tastatur und Barrierefreiheit bestanden.
- Öffentliche Browserprüfung mit Chromium, reduzierter Bewegung und 390 × 844 sowie 1440 × 900 Pixeln. Alle sechs Sprachfassungen des Hinweises erschienen ohne horizontales Überlaufen. Ohne Maildienst waren keine E-Mail- oder Passwortfelder auf der Registrierungsseite sichtbar. Die erneute Prüfung per Eingabetaste, der Gastzugang zum Training, die beiden Mailanforderungen und der Aufruf der Anmeldung funktionierten. Der Server meldete bei der Prüfung noch keine verfügbare Mailverbindung.
- Nach Einrichtung auf Render den öffentlichen Status und die echte Zustellung mit einem autorisierten Testpostfach prüfen. Die öffentlichen Abläufe für Link, Login, erneute Bestätigung und Passwort-Reset bleiben bis dahin offen. Lokal mit der Testinfrastruktur und dem Befehl `node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/auth.browser.mjs tests/auth.integration.mjs tests/free-hosting.integration.mjs tests/ui-locales.test.mjs` wiederholen.

## Abnahmestand HOST-01 bis HOST-03

15. Dezember 2026 · [Öffentlicher Test](https://crazyquizbro-beryl.vercel.app) · [Gerätewechsel und Mail-Einrichtung](../DEVICE_HANDOFF.md) · [Anforderungen](../requirements/TASK_FREE_HOSTING.md)

**HOST-02 und HOST-03 sind für das Gastspiel und den Katalog abgenommen. HOST-01 bleibt für den vollständigen Kontobetrieb BLOCKIERT.** Der Absender muss noch beim Mailanbieter bestätigt und die SMTP-Verbindung in Render konfiguriert werden. Keine Bestätigung persönlicher Konten, kein Umgehen von Verifizierungen und keine Übernahme lokaler Sitzungen oder Spielergebnisse.

## Aktuelle Bereitstellung

- Vercel Hobby, Projekt crazyquizbro. Die öffentliche Domain zeigt die Testbereitstellung des Entwicklungsbranches mit Frontendstand 5547839. Der öffentliche Test ist eine bewusste Aktualisierung der bisherigen Domain. Die Web-Dateien, API-Funktion und Vercel-Konfiguration blieben bis f3f2b5c unverändert. Keine Integration in main und keine GitHub Actions.
- Render Free, Dienst mindclash-quiz-api in Frankfurt. Manuelles Deployment f3f2b5c mit Training und Online-Modus aktiviert. Im tatsächlichen Dienst lädt Node die eigene geheime Umgebung aus /etc/secrets/mindclash.env. Der Blueprint ist eine Vorlage für die erste leere Installation. Die 33 Migrationen wurden separat auf dem direkten Neon-Anschluss angewandt. Vercel leitet /api über die eigene Domain weiter. Datenbank und Redis lieferten bei der öffentlichen Bereitschaftsprüfung beide verfügbar. Der Diagnosewert realtime betrifft das abgeschaltete WebSocket-Testlabor.
- Separates Neon-Free-Projekt und Upstash Free, keine kostenpflichtige Bereitstellung. Die Datenbank belegte nach dem Import rund 649 MiB. Vor grossen weiteren Paketen Speicher und Kontingente prüfen. Keine Last- oder Langzeitmessung. Der erste Zugriff auf einen schlafenden Render-Dienst kann verzögert sein. Die Web-App wartet in der Testumgebung bis zu 60 Sekunden.
- Privater Branch feat/world-question-bank im Repository mindclash-content. 0fa1630 enthält das reine deutsche Fragenpaket, 171e88a zusätzlich die zuvor unversionierten Arbeitsstände der Autoren. Keine privaten Lösungen im Produktrepository. Der Wechsel auf ein zweites physisches Gerät wurde nicht vor Ort erprobt.

## Bestand und Schutz

Der Stand umfasst 149’404 veröffentlichte Fassungen. 24’000 Gruppen mit je sechs Sprachen bilden 144’000 Testfassungen, hinzu kommen 5’299 englische Fragen von [Open Trivia DB](https://opentdb.com/) unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) und 105 zusätzliche Fragen aus den lokalen deutschen Veröffentlichungen. Die Schweizer Texte werden der Auswahl de zugeordnet und nicht als Übersetzungen behandelt. Kein exakter Texttreffer dieser 105 Fragen in den 24’000 deutschen Entwürfen. Regionale, sinngleiche oder ähnlich aufgebaute Fragen sind damit nicht ausgeschlossen.

- HOST-02 nutzt einen festgelegten Manifest-Hash, Nachweise für jede Frage, die SQL-Prüfung in Migration 31 und eine einmalige Transaktion. Der Import veränderte keine lokalen Veröffentlichungen.
- HOST-03 nutzt die privaten Weltdateien, das Manifest und die Herkunftsfelder. Die angegebenen Quellen sind eigene Texte und CC0-Daten, darunter [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing), [Open Quiz Bank](https://github.com/tamino-martinius/node-open-quiz-bank) und das [Tierdatenarchiv](https://api.figshare.com/v2/articles/3563457). Die Zusatzfragen basieren auf den bestehenden Projekttexten mit Verweisen auf das private Repository, NASA und RFC Editor. Dies ist eine Herkunftsprüfung, keine Einzelbegutachtung aller Inhalte oder Rechte.
- Migrationen 32 und 33 binden die beiden Testpakete an feststehende Summen und Fingerabdrücke. Text, Erklärung, Stufe, Thema, Sprache, Termine, Antwortzuordnungen und kanonische IDs sind gebunden. Der Import verifiziert den Datenstand und protokolliert die Freigabe je Paket. Der Quellencheck betrifft das Manifest. Die fachliche Prüfung der Entwürfe bleibt offen und die Oberfläche kennzeichnet den Test in allen sechs Sprachen. Keine erfundenen menschlichen Prüfvermerke. Die bekannten Inhaltsgrenzen aus [BANK-04](BALANCED_BANK.md) gelten weiter.

## Prüfungen und Fehlerbehebung am 15. Dezember

Vor HOST-03 bestanden die drei Prüfungen für OpenTDB, sauberen Hostingstart und das Duell auf Englisch und Portugiesisch. Lint, Server-Build, Web-Build mit Typprüfung und beide Web-Build-Tests bestanden. Die isolierten Tests liefen gegen lokale Testdienste. Die grossen Tests erfordern das private Nachbarrepository.

- OpenTDB 2/2 inklusive Transaktionsabbruch bei veränderter Antwort. Der Vollimport mit 33 Migrationen prüfte 144’000 plus 105 Testfassungen, die Ablehnung anderer Fingerabdrücke und geänderter Antworten, die Wiederholungssperre, die sechs Sprachen und den gemeinsamen Pool. Keine Spieler oder Scheinprüfungen im Importtest.
- Gastspiel, Münzen, Shop und Weltwahl 2/2 im lokalen Browser. Die dekorative Bodenebene fing Mausklicks ab. Sie reagiert jetzt nicht mehr auf Zeigerereignisse. Der Shop-Test klickt auf den Schnellstart. Die Pyramide und das Teamspiel bestanden im Integrationstest. Die zwei Prüfungen für isolierte Verwaltung und lokale Freigabe bestanden.
- Bei der öffentlichen Weltübersicht verursachte ein fester Datenbank-Socket-Timeout von zwei Sekunden HTTP 500. Der Socket folgt jetzt dem Anfragezeitlimit. Eine alternative Sammelabfrage wurde nach langsamer Ausführung im Test verworfen. Nur der eigene Test-Query wurde abgebrochen. Der Quizshow-Test stiess einmal auf eine Windows-Dateisperre. Nach Korrektur bestanden Vollimport, Quizshow und zweisprachiges Browserduell 3/3. In der Pyramide werden die Antworten erst für die ausgewählten Kandidaten materialisiert.
- Authentifizierung und Hauptabläufe 5/5 einschliesslich lokaler E-Mail-Verifikation und Wiederherstellung. Der öffentliche Versand, die Registrierung mit echten E-Mails und ein öffentliches Duell zwischen zwei verifizierten Konten wurden mangels Mailzugang nicht abgenommen. Das isolierte Browserduell mit Englisch und Portugiesisch prüft das Warten auf die zweite Antwort und die lokalisierte Auflösung.
- Öffentliche Domain in Chromium geprüft. Gastduelle mit deutschen und portugiesischen Fragen jeweils bis zur Auswertung von fünf Antworten, Shop nach dem portugiesischen Duell, Secure- und HttpOnly-Cookie, Tagesrätsel, Hintergrund und englischer Quellenhinweis. In der mobilen Ansicht bei 390 Pixeln alle sechs Sprachen und direkte Seitenaufrufe ohne horizontales Überlaufen geprüft. Bei 375 Pixeln eine Welt mit deutscher Oberfläche und französischen Fragen bis zur Trainingsauswahl geprüft. Der erneute öffentliche Test meldete 24 Welten und in jeder mindestens 1’000 Fragen je Sprache. Kein vollständiger Test sämtlicher Individualfragen, Browser oder Funktionen hinter der Kontoanmeldung.

### Wiederholen

```powershell
corepack pnpm infra:test:up
corepack pnpm build:base
corepack pnpm lint
corepack pnpm test:web-build
$env:OPENTDB_HOST_TEST_ROOT=(Resolve-Path ../mindclash-content/opentdb-verified).Path
$env:BALANCED_BANK_TEST_ROOT=(Resolve-Path ../mindclash-content/world-bank-balanced-2026-12-14).Path
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/hosted-opentdb.integration.mjs tests/hosted-trial.integration.mjs tests/quizshow.integration.mjs tests/duel-languages.browser.mjs
$env:MINDCLASH_PUBLIC_SMOKE="1"
node --test tests/public-host.browser.mjs
```

## Historischer Zwischenstand vor der Freigabe von HOST-02 und HOST-03

15. Dezember 2026 · [Auftrag](../requirements/TASK_FREE_HOSTING.md) · [Matrix](../requirements/REQUIREMENTS_MATRIX.md)

**BLOCKIERT für den vollständigen externen Betrieb.** Ausgangspunkt 5ff2875 auf feat/final-green-19-2-f. Die vier Tests des Vorgängers für Lobby und Sprachkataloge sowie der bisherige Web-Build bestanden vor den Änderungen. Keine GitHub Actions.

Im bestehenden Vercel-Hobby-Projekt crazyquizbro wurde der Projektstamm von apps/web auf den Repository-Stamm gesetzt, die alte Buildüberschreibung entfernt und Node 22 gewählt. VITE_API_URL ist in Preview und Production auf same-origin gesetzt. vercel.ts steuert den Build und leitet bei gesetztem MINDCLASH_RENDER_ORIGIN die API über die Frontend-Domain an das eigene Render-Ziel weiter. Der Browser bleibt damit bei einem Ursprung für Sitzungscookies. Die separate Funktion für das Tagesrätsel nutzt dieselbe Aufgabenberechnung wie der Spielserver. Kein Login oder Match ist dafür erforderlich.

render.yaml sieht genau einen kostenlosen Dienst in Frankfurt vor. Nur mit einem eigenen leeren Neon-Projekt und separat gesetzten Geheimnissen starten. Der Dienst migriert das Schema beim Start und prüft /api/health/ready. Keine lokale Datenbank übertragen. Training und Online-Matches erst nach bestätigter Verfügbarkeit eines freigegebenen Fragenbestands aktivieren. Für den E-Mail-Versand sind ein verifizierter Absender und ein SMTP-Dienst mit TLS über einen zulässigen Port nötig. [Render Free](https://render.com/docs/free) sperrt 25, 465 und 587.

Lokale Prüfung mit corepack pnpm test:web-build, corepack pnpm lint und VERCEL=1 sowie VITE_API_URL=same-origin beim Web-Build bestanden. Ein erster Testlauf konnte vercel.ts nicht einlesen, der Testbefehl nutzt nun die Typentfernung von Node 22. Die separate Typprüfung der Funktion und der Konfiguration sowie der lokale GET und sechs POST-Anfragen einschliesslich ungültiger Optionen bestanden. Die Produktionsdomain wurde nicht umgeschaltet.

## Bereitstellung und offene Zugänge

- Der [Vercel-Build für 9c6e6d1](https://vercel.com/philip11-5cc6/crazyquizbro/AuM8YD5Rfyp89pRyRLtxmpGojdbS) ist erfolgreich. Die [Vorschau](https://crazyquizbro-90bcevmc1-philip11-5cc6.vercel.app) erfordert eine Vercel-Anmeldung. Ohne Anmeldung gab es HTTP 302. Mit der vorhandenen Vercel-CLI-Berechtigung lieferten Startseite, Einstiegsskript und /profile die Web-App. Die echte Tagesaufgabe kam ohne Lösung an und die beiden POST-Prüfungen lieferten für eine falsche und eine richtige Auswahl die passende Auswertung. Kein Zugriffsschutz wurde ausgeschaltet. Der Vercel-Build meldete aufgrund der offenen engines-Angabe Node 26 trotz Projekteinstellung 22. Der lokale Test lief mit Node 22.14.
- Die [bisherige öffentliche Hauptadresse](https://crazyquizbro-beryl.vercel.app) antwortet mit HTTP 200 und verwendet noch den bisherigen Stand auf main. Keine Freigabe über den PR-Prozess vorgenommen.
- Vercel fordert für beide Marketplace-Integrationen die Annahme der jeweiligen Bedingungen, bevor Datenbanken angelegt werden können. [Neon](https://vercel.com/philip11-5cc6/~/integrations/accept-terms/neon?source=cli) und [Upstash](https://vercel.com/philip11-5cc6/~/integrations/accept-terms/upstash?source=cli) sind ausstehend. Es wurden nur free_v3 und free in fra1 ohne kostenpflichtige Extras angefordert. Nach der Bestätigung zuerst bestehende Ressourcen prüfen. Die Verbindungen gehören ausschliesslich in die Geheimnisverwaltung des Render-Dienstes.
- Die offizielle Render-CLI wurde temporär mit geprüftem SHA-256 verwendet. Die Anmeldung wurde angestossen, die Autorisierung über das Dashboard steht aus. Der Blueprint bestand die lokale [Render-Schemaprüfung](https://render.com/schema/render.yaml.json) mit Ajv 8. Keine Anwendung des Blueprints auf ein Konto. Nach der Anmeldung das Workspace-Ziel prüfen und für die frische Datenbank DATABASE_URL, REDIS_URL mit TLS und einen eigenen, dauerhaft gespeicherten AUTH_TOTP_KEY aus 32 zufälligen Bytes in Base64 setzen. Keine lokalen Schlüssel kopieren. Nach Readiness die konkrete Render-Adresse konfigurieren und die autorisierte Web-Origin für den Test abgleichen. Direkte und über die Web-Domain vermittelte Anfragen, Cold Start, Sitzungen, Mails und Matchverlauf mit zwei Testkonten erneut prüfen.
- Im aktiven Windows-Arbeitsbaum sperrte ein laufender Prozess die Prisma-DLL. In einem frischen Export ohne Umgebungsdatei bestanden nach einer vorübergehenden EBUSY-Sperre Installation mit dem eingefrorenen Lockfile und Kopiermodus, Prisma-Generierung und Server-Build. Mit isolierten lokalen Prüfdaten bestanden 2/2 Tests. Die 30 Migrationen, Produktionsstart, leere Datenbank ohne Konten oder Fragen, Readiness, fehlende Sitzung und Tagesaufgabe wurden geprüft. Redis wurde separat gegen die lokale Testinstanz geprüft. Keine Aussage über Neon oder Upstash unter Last.
- Der [Fragenbestand der lokalen Vorschau](BALANCED_BANK.md) enthält nicht zur allgemeinen Veröffentlichung freigegebene Entwürfe. Keine Übertragung. Ein regulär freigegebenes Paket, Platzbedarf innerhalb der Gratisquoten und E-Mail-Zustellung müssen vor dem Spielbetrieb geprüft werden. Keine externen Konto-, Gastspiel-, Mail- oder Multiplayer-Tests ohne erreichbaren Server. Keine neue browserbasierte Gestaltungsabnahme, da das Hosting die Darstellung nicht ändert. Keine kostenpflichtige Ressource aktiviert.

## Lokal prüfen

Mit laufender lokaler Testdatenbank und isoliertem Redis in einer Entwicklungsumgebung nacheinander ausführen. Der reguläre Start erfolgt mit `corepack pnpm dev`.

```powershell
corepack pnpm build:base
corepack pnpm test:web-build
corepack pnpm lint
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/free-hosting.integration.mjs tests/redis.integration.mjs
```
