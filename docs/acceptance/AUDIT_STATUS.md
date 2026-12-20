# AUD19 · Stand der 90 Arbeitspakete

**20.12.2026 · Gesamtstatus BLOCKIERT** · 48 lokal geprüft, 42 offen. Stand der integrierten Anwendung [e745a7e](https://github.com/Philip222111/crazyquizbro/commit/e745a7e44786470f3d2bf110826b63182f6066db). Der Quellstand der einzelnen Messung steht im verlinkten Fachbericht. Die private Variante AUD19 Plus ist ein ungeprüfter Entwurf auf def128a. Es gibt keine Veröffentlichung.

[Auftrag und geltende Ergänzungen](../requirements/TASK_AUDIT_19.md) · [Prüfbericht und Befehle](AUDIT_19.md) · [Anforderungsmatrix](../requirements/REQUIREMENTS_MATRIX.md) · [Unveränderte Ausgangskriterien](https://github.com/Philip222111/crazyquizbro/blob/3d95e7039d0045c623be384e705bde637022406e/NAECHSTE_SCHRITTE.md)

Die Kurzkennungen haben das Präfix AUD19-. „Lokal geprüft“ gilt für die jeweils beschriebene Umsetzung oder Untersuchung. Offene externe Nachweise bleiben beim zuständigen Punkt sichtbar. Die folgenden Zuständigkeiten bezeichnen benötigte Rollen, keine bereits beauftragten Personen. Nächster offener Punkt ist B01. Parallel kann die Redaktion die privaten Blindprüfungen vorbereiten. Z04 und Z05 bleiben gesperrt.

### A01

**Ausgangspunkt und Vorgänger abgleichen** · [Lokal geprüft](AUDIT_19.md)

Lokaler Arbeitsbaum und GitHub verglichen, Altfehler im Schnellprofil und in Firefox reproduziert.

### A02

**Windows-Fehler im Render-Test korrigieren** · [Lokal geprüft](AUDIT_19.md)

Render-Prüfung für Windows- und Unix-Zeilenenden samt Negativfällen bestanden.

### A03

**Fehlgeschlagene Tests auffindbar machen** · [Lokal geprüft](AUDIT_19.md)

Fehlerpfade mit maskierten Windows-Trennzeichen sind wieder erkennbar. Die Ausgabe beschränkt sich auf Test und Position.

### A04

**Privaten Katalog abgleichen** · [Lokal geprüft](AUDIT_19.md)

Privaten Bestand per Fast-forward auf b7b483d angeglichen, Vollprofil mit passendem Q3-Manifest ohne Auslassung bestanden.

### A05

**Gerätewechsel absichern** · [Lokal geprüft](AUDIT_19.md)

Der Start prüft Revision, Zweig, Offlinebetrieb und bestehende Änderungen ohne lokale Arbeit zu überschreiben.

### A06

**Öffentliche Abnahme trennen** · [Lokal geprüft](AUDIT_19.md)

Der öffentliche Test führt alle 17 Prüfpunkte aus. Die Mengengrenze bleibt bei 1’000 und schlägt bei acht Welten erwartungsgemäss an.

### B01

**Zählung reproduzieren** · [Offen](AUDIT_BANK.md)

Der öffentliche Baum liefert nur Summen. Beim Betreiber den anonymisierten Freigabestand mit kanonischen Kennungen, Filtern, Stufen und Zeitlimits im autorisierten Testsystem abgleichen.

### B02

**Drei Bestände auseinanderhalten** · [Offen](AUDIT_BANK.md)

Die privaten Bestände sind getrennt, ORIGINAL-01 hat 567 ausgewiesene Familien. Die Fachredaktion muss die Lernziele im privaten Katalog einzeln belegen und die veröffentlichte Version vom Betrieb bestätigen lassen.

### B03

**Schwächste Unterthemen zuerst bearbeiten** · [Offen](AUDIT_BANK.md)

Für sieben knappe Unterthemen bestanden 168 Starts und 126 Knappheitsfälle in der isolierten Vorschau. Die Redaktion muss die neuen Lernziele und Zuordnungen im privaten Bestand bestätigen und mit freigegebenen Fassungen nachprüfen.

### B04

**Handwerk** · [Offen](AUDIT_BANK.md)

Öffentlich 26 von 1’000. Die Handwerksredaktion muss im privaten Bestand Holz, Metall und Textil einzeln fachlich prüfen. Die Simulation fand 953 wiederkehrende Gruppen in 1’000 Ziehungen.

### B05

**Logik und Rätsel** · [Offen](AUDIT_BANK.md)

Öffentlich 348 von 1’000. Redaktion für Logik prüft Regel-Eindeutigkeit und unterscheidbare Lösungswege bei Zahlenrätseln und Mustern in der Blindprüfung.

### B06

**Mystery** · [Offen](AUDIT_BANK.md)

Öffentlich 668 von 1’000. Die Redaktion muss Täuschung, Darstellbarkeit, Nutzungsrechte und sprachgleiche Wahrnehmung an den privaten Fassungen bestätigen.

### B07

**Mathematik** · [Offen](AUDIT_BANK.md)

Öffentlich 679 von 1’000. Mathematikredaktion prüft Geometrie, Rechenweg, Einheit und Rundung einzeln. Die Simulation fand 932 Gruppenwiederholungen.

### B08

**Psychologie** · [Offen](AUDIT_BANK.md)

Öffentlich 777 von 1’000. Fachredaktion prüft die dünnste Teilgruppe in Psychologie gegen wissenschaftliche Belege und die sechs Definitionen.

### B09

**Kuriositäten** · [Offen](AUDIT_BANK.md)

Öffentlich 782 von 1’000. Die Redaktion muss bei Kuriositäten Belege und Varianten im privaten Vergleich trennen. 466 Kontakte mit einer kürzlich verwendeten Familie.

### B10

**Technologie** · [Offen](AUDIT_BANK.md)

Öffentlich 855 von 1’000. Technologieredaktion prüft die private Versionsbindung, Quellenstände und nächste Fälligkeit für veränderliche Inhalte.

### B11

**Gaming** · [Offen](AUDIT_BANK.md)

Öffentlich 929 von 1’000. Gaming-Redaktion prüft Plattform, Version und regionale Benennungen in allen sechs Blindsätzen.

### B12

**Übrige 16 Welten** · [Offen](AUDIT_BANK.md)

Die 16 Weltzeilen und simulierten Wiederholungen liegen vor. Die Redaktion muss für alle sechs Fassungen je Aufgabe die Prüf- und Freigabeprotokolle der drei Unterthemen vervollständigen.

### B13

**Leere Zusatzthemen behandeln** · [Lokal geprüft](AUDIT_UI.md)

Acht Grenzfälle einschliesslich leerer Themen, Favoriten und explizitem Wechsel zur übergeordneten Welt geprüft.

### B14

**Bestand sicher übernehmen** · [Offen](AUDIT_BANK.md)

Die isolierte Vorschau sowie Import- und Versionswechseltests sind dokumentiert. Redaktion und Betrieb brauchen für eine vollständige Übernahme einen individuell freigegebenen Bestand, Importprobe und Rückkehrnachweis im Zieltestsystem.

### C01

**Aufgabenvielfalt beurteilen (Q3-043, Q3-048)** · [Offen](AUDIT_BANK.md)

Bei 24’000 Ziehungen gab es 5’279 erneute Familienkontakte. Die Redaktion muss Varianten, identische Rechenwege und wirklich verschiedene Lernziele im privaten Arbeitsbestand einzeln trennen.

### C02

**Antwortqualität prüfen (Q3-044)** · [Offen](AUDIT_BANK.md)

Verdachtsfälle zu Lösungslänge, Antwortwörtern und Optionsmengen sind gezählt. Fachprüfer lösen die privaten Aufgaben unabhängig und begründen die drei falschen Optionen einzeln.

### C03

**Sprachfassungen blind prüfen (Q3-045, Q3-047)** · [Offen](AUDIT_BANK.md)

144 Blindlisten liegen bereit. Sprachkundige bearbeiten sie unabhängig und prüfen nach jeder Änderung den Vergleich aller sechs Fassungen erneut.

### C04

**Lernwert der Erklärungen erhöhen (Q3-050, Q3-096)** · [Offen](AUDIT_BANK.md)

Automatisch geprüfte Rechenwege sind nur Teil der Anforderung. Redaktion prüft in den privaten Einzelbögen, ob jede Auflösung einen konkreten Lernschritt vermittelt.

### C05

**Veraltende Fakten verwalten (Q3-051)** · [Offen](AUDIT_BANK.md)

Die Fristgrenzen sind geprüft. Der Redaktion fehlen für 22’644 Sprachfassungen die Aktualitätsbelege. Im privaten Katalog Quelle, Rechte und Überprüfungsdatum bestätigen.

### C06

**Schwierigkeitsstufen kalibrieren (Q3-046)** · [Offen](AUDIT_BANK.md)

Der Auswertungsplan gilt vor Erhebung. Die Spielanalyse benötigt anonymisierte Gruppen mit mindestens 100 unabhängigen menschlichen Erstversuchen je Thema, Stufe, Sprache und Erfahrung. Keine Umstufung anhand von Botdaten.

### C07

**Blitz unter Zeitdruck prüfen (Q3-033)** · [Offen](AUDIT_BANK.md)

Die Redaktion muss die kurzen Versionen in echten zeitgebundenen Blindversuchen auf schmalen Geräten prüfen. Bei 155 Kombinationen gibt es genau fünf geeignete Aufgaben.

### C08

**Spielbarkeit mit Filtern nachweisen (Q3-041)** · [Offen](AUDIT_BANK.md)

Die Vorschau erreicht 432 von 432 Blitzgruppen bei freier Stufe. Die Spielprüfung muss Stufe, Sprachpaar, Tausch und Modus nach der redaktionellen Freigabe am tatsächlichen Bestand wiederholen.

### C09

**Wiederholungsschutz messen (FAIR-05)** · [Lokal geprüft](AUDIT_BANK.md)

Drei Pools mit je 1’800 Ziehungen über den Serverselektor und separate Tests zu Sprachwechsel und eigener Spielhistorie.

### C10

**Freigabe je Fassung nachweisen (Q3-040)** · [Offen](AUDIT_BANK.md)

Keine menschliche Einzelabnahme der Vorschau. Berechtigte Prüfer müssen jede Revision im geschützten Verfahren mit zweitem Faktor und Audit freigeben.

### D01

**Langsamen Erstaufruf eingrenzen (Q3-112)** · [Offen](AUDIT_ONLINE.md)

Kalt- und Warmwerte liegen als Stichproben vor. Betrieb muss vor einem weiteren Messlauf Ziele definieren und Start-, Proxy- und Datenbankzeiten am freigegebenen Testhost korrelieren.

### D02

**Start und Wiederholung robust machen** · [Lokal geprüft](AUDIT_ONLINE.md)

Abrufe werden gebündelt und kontrolliert wiederholt. Fehler, Abbruch und Retry-After auch bei Wiederkehr geprüft.

### D03

**Tatsächliche Ladezeit reduzieren (Q3-081)** · [Offen](AUDIT_ONLINE.md)

Weniger übertragene Daten, kein nachgewiesener schnellerer Spieleinstieg. Webteam vergleicht die Startpfade mit leerem und warmem Cache bei gleichem Netzprofil auf schwacher Mobilhardware.

### D04

**Dauerbetrieb der Quizshow prüfen (Q3-086, Q3-109)** · [Offen](AUDIT_ONLINE.md)

Der Kurztest erfasste zehn Ansichten und simulierte Hintergrundtabs. Geräteprüfung misst mindestens 20 Minuten je Bewegungsstufe mit echten Hintergrundtabs, Strommessung und wiederholten Raumwechseln.

### D05

**Kapazitätsgrenze bestimmen** · [Lokal geprüft](AUDIT_ONLINE.md)

Lokal bis 100 Verbindungen in zehn Räumen stufenweise geprüft. Überzählige Verbindung abgewiesen, 1’000 Zustellungen auf der letzten Stufe. Separate Wertungstests mit bis zu 50 Partien. Keine Kapazitätszusage für Livebetrieb.

### E01

**Logo-Link in Firefox wiederherstellen** · [Lokal geprüft](AUDIT_19.md)

Logo bleibt per Tastatur und Zeiger über die Breitenwechsel in drei Browsern erreichbar.

### E02

**Zuletzt gewählte Trainingsvariante erhalten** · [Lokal geprüft](AUDIT_19.md)

Trainingsvariante nach Navigation, Neuladen und Kontowechsel überprüft. Sechs isolierte Gäste spielten in sechs Sprachen.

### E03

**Ersten Spielstart beobachten (Q3-007)** · [Offen](AUDIT_UI.md)

Die Produktprüfung benötigt fünf unvorbereitete Erstnutzer. Je Person Einstieg und Verständnis von Gegner, Dauer, Rang und Gaststatus im Testsystem protokollieren.

### E04

**Gastfortschritt erklären (Q3-008)** · [Lokal geprüft](AUDIT_UI.md)

Gaststatus, Tabgrenzen, Anmeldung und Rückkehr in den Sprach- und Browsertests nachvollzogen.

### E05

**Gesperrte Einstiege verständlich machen** · [Lokal geprüft](AUDIT_UI.md)

Gesperrte Wege und selektierter Modus bleiben nachvollziehbar. Die Einladung bleibt über die E-Mail-Bestätigung erhalten.

### F01

**Gegnerzuordnung auswerten** · [Offen](AUDIT_ONLINE.md)

Bei 24 simulierten Spielern kam keine gewertete 4-gegen-4-Partie zustande. Spielanalyse vergleicht die Simulation mit einer freigegebenen anonymen Stichprobe einschliesslich Freunden, Revanchen und Sperren.

### F02

**Dünn besetzte Suche prüfen** · [Lokal geprüft](AUDIT_ONLINE.md)

Freiwilliger Botwechsel respektiert die Auswahl. Bei konkurrierendem Abbruch und Treffer entsteht höchstens eine aktive Partie.

### F03

**Einladungen und Teamräume durchspielen** · [Lokal geprüft](AUDIT_ONLINE.md)

Achterraum, letzter Beitritt, ungültige und abgelaufene Einladung, Hostrechte, zwei Unterbrechungen, Wiederaufnahme und Revanche geprüft.

### F04

**Echtzeit über den vorgesehenen Proxy prüfen (Q3-114)** · [Offen](AUDIT_ONLINE.md)

Betrieb und Geräteprüfung wiederholen Abbruch, Wiederaufnahme und Zustandsvergleich am vorgesehenen freigegebenen Proxy beim Wechsel zwischen WLAN und Mobilfunk.

### F05

**Rangpunkte und Teams verifizieren** · [Lokal geprüft](AUDIT_ONLINE.md)

Nach hartem Abbruch und Neustart blieb pro Person genau eine Buchung. Rang-, Team- und Remisfälle mit isolierten Konten geprüft.

### F06

**Pyramide vollständig abnehmen** · [Lokal geprüft](AUDIT_ONLINE.md)

Pyramide solo und mit zehn Testteilnehmern, inklusive Sicherungen, Tausch, Sprachbindung und neun gemeinsamen Siegern.

### G01

**Browser- und Gerätematrix schliessen (Q3-106)** · [Offen](AUDIT_UI.md)

Drei Browser-Engines wurden automatisiert geprüft. Geräteprüfung dokumentiert noch physische iOS- und Android-Geräte mit OS, Ausrichtung, Tastatur und den vollständigen Spielerwegen.

### G02

**Screenreader im Live-Spiel testen (Q3-107)** · [Offen](AUDIT_UI.md)

Automatische Fokusprüfungen decken die tatsächlichen Ansagen nicht ab. Barrierefreiheitsprüfung durchläuft ein Spiel samt Abbruch und Rückkehr mit einem aktiven Screenreader.

### G03

**Fokus und grosse Schrift prüfen (Q3-108)** · [Lokal geprüft](AUDIT_UI.md)

Fokus, Textmarkierung, zweiter Tab, 200 Prozent Schrift und Rückkehr aus Dialogen geprüft. Fokusverlust der Freundesliste in WebKit behoben.

### G04

**Visuelle Regressionen erweitern (Q3-110)** · [Lokal geprüft](AUDIT_UI.md)

Acht neue Bildreferenzen und ein negativer Test mit verdeckter Kaufaktion ergänzen den bestehenden Vergleich.

### G05

**Ton auf echten Geräten prüfen (Q3-017)** · [Offen](AUDIT_UI.md)

Web-Audio-Ereignisse sind geprüft. Geräteprüfung muss Lautsprecher und Kopfhörer real abhören. WebKit unter Windows bot keinen AudioContext.

### G06

**Bewegung und Lesbarkeit absichern** · [Offen](AUDIT_UI.md)

Animationen und Zeitvorgaben sind lokal geprüft. Für den Abschluss muss die Geräteprüfung den Energievergleich unter D04 auf schwacher Hardware durchführen.

### H01

**Betreiberseiten vervollständigen (Q3-119)** · [Offen](AUDIT_19.md)

Für den Schweizer Einladungstest ab 18 sind drei eigene Seiten vorhanden. Verantwortliche Stelle muss tatsächliche Identität, erreichbaren privaten Kontakt, Dienstleister, Länder, Fristen und Rechtsprüfung vor öffentlicher Verwendung bestätigen.

### H02

**Mailzustellung nachweisen (Q3-117)** · [Offen](AUDIT_19.md)

Mailpit prüft lokale Zustellung. Der Mailbetrieb muss Testpostfächer und Versandweg freigeben und die wirkliche Zustellung und Rückläufer prüfen.

### H03

**Anmeldung und Kontolebenszyklus prüfen** · [Lokal geprüft](AUDIT_ONLINE.md)

Zweiter Faktor, Gerätewechsel, paralleler Login, Export, Löschung und Erhalt der gegnerischen Wertung im Testsystem geprüft.

### H04

**Moderation betriebsbereit machen** · [Offen](AUDIT_19.md)

Synthetische Profile, Rollen, Scan und Rücknahme sind geprüft. Die Moderationsleitung prüft vor echter Übernahme Migration und bereinigte Bestandsvorschau getrennt im vorgesehenen System. Keine automatische Umbenennung im echten Bestand.

### H05

**Zielversion nachweisen (Q3-113)** · [Offen](AUDIT_ONLINE.md)

Betrieb muss den gemeinsam ausgelieferten Stand von Web, API, Schema, Schaltern und Katalog am vorgesehenen Host nachweisen.

### H06

**Wiederherstellung erproben (Q3-115)** · [Offen](AUDIT_ONLINE.md)

Die lokale Wiederherstellung von zwölf Tabellen mit 36 auf 39 Migrationen gelang. Betrieb legt Aufbewahrung, Zuständigkeit, zulässigen Datenverlust und Wiederanlaufzeit fest und erprobt eine vollständige Sicherung am getrennten Providerziel.

### H07

**Überwachung und Ausfälle testen (Q3-116)** · [Offen](AUDIT_ONLINE.md)

Acht Meldungen wurden lokal quittiert. Betrieb benennt den Einsatzdienst und prüft den genehmigten externen Zustellweg einschliesslich Ausfall des Meldewegs.

### H08

**Ausgelieferte Sicherheitskonfiguration kontrollieren** · [Offen](AUDIT_ONLINE.md)

Öffentliche Header sind stichprobenweise geprüft. Betreiber muss Weiterleitungen, Cookies, Sitzungswiderruf und die ausgelieferte Konfiguration mit eigens autorisierten Testkonten am Ziel bestätigen.

### I01

**API-Antworten vollständig prüfen (Q3-090)** · [Lokal geprüft](AUDIT_19.md)

Geteilte Verträge validieren Training, Spiel und Profile einschliesslich Konto-ID und Exportversion. Ungültige Daten und echte Antworten getestet.

### I02

**Geschäftslogik trennen (Q3-097)** · [Lokal geprüft](AUDIT_ONLINE.md)

Teile der Onlinesuche ausgelagert. Abbruch und gleichzeitige Vermittlung unter Sperre geprüft.

### I03

**Weitere grosse Module überprüfen** · [Lokal geprüft](AUDIT_ONLINE.md)

Gemeinsame Schwierigkeitsbeschriftungen wiederverwendet und grosse Module auf weitere trennbare Aufgaben geprüft.

### I04

**Farben konsolidieren (Q3-098)** · [Lokal geprüft](AUDIT_UI.md)

Direkte Farben in semantische Gestaltungsvorgaben überführt. Systemfarben und Kontrast im Browser geprüft.

### I05

**Dokumentationslinks reparieren** · [Lokal geprüft](AUDIT_19.md)

33 veraltete lokale Verweise korrigiert und einen Test für lokale Anforderungslinks ergänzt.

### I06

**Wiederaufnahme vereinfachen** · [Offen](AUDIT_19.md)

Die Wiederaufnahme ist verlinkt. Für 01–14 fehlen bestätigte Originale oder einzelne Bestätigungen der Rekonstruktionen durch den Projektinhaber im Anforderungsarchiv.

### K01

**Persönliches Ziel in der Lobby** · [Lokal geprüft](AUDIT_LEARNING.md)

Nächstes persönliches Ziel in der Lobby mit Fortschritt und passendem Spieleinstieg.

### K02

**Tägliche Herausforderungen** · [Lokal geprüft](AUDIT_LEARNING.md)

Tagesstern aus bestätigter Partie. Datum und Wechsel um Mitternacht UTC geprüft.

### K03

**Wochenaufgaben und Abwechslung** · [Lokal geprüft](AUDIT_LEARNING.md)

Wochenziele für drei Spieltage und drei Welten. Keine doppelte Buchung über Tabs.

### K04

**Fortschritt je Wissenswelt** · [Lokal geprüft](AUDIT_LEARNING.md)

Fortschritt und Treffer je Wissenswelt aus der eigenen Historie. Übersetzungen werden über Faktenkennungen verbunden.

### K05

**Wissenstitel und Erfolge** · [Lokal geprüft](AUDIT_LEARNING.md)

Erreichte Titel auswählbar. Auswahl lokal pro Konto ohne Vorteile in der Wertung.

### K06

**Rekorde und Modusauswahl** · [Lokal geprüft](AUDIT_LEARNING.md)

Persönliche Rekorde pro vergleichbarer Regelkonfiguration. Die Pyramide berücksichtigt die gespeicherten Spielregeln.

### K07

**Saisonziele und Rangentwicklung** · [Lokal geprüft](AUDIT_LEARNING.md)

Rangentwicklung über Woche, 30 Tage und Quartal, Saisonziel mit drei gewerteten Siegen.

### K08

**Shopkosten verständlich machen** · [Lokal geprüft](AUDIT_ONLINE.md)

Fehlbetrag und Schätzung mit 40 und 80 Prozent Treffern. Aktualisierung nach Kauf und mobile Stabilität geprüft.

### K09

**Stärken und Schwächen im Profil** · [Lokal geprüft](AUDIT_LEARNING.md)

Themenquote aus abgeschlossenen Erstversuchen mit Hinweis bei weniger als zehn Fakten.

### K10

**Automatisches Schwächentraining** · [Lokal geprüft](AUDIT_LEARNING.md)

Empfehlung aus eigenen schwächeren Welten. Verfügbarkeit vor dem Start erneut serverseitig geprüft.

### K11

**Eigene Fehler gezielt wiederholen** · [Lokal geprüft](AUDIT_LEARNING.md)

Ein bis fünf eigene Fehler erneut üben. Keine zweite Partie bei wiederholtem Klick.

### K12

**Zeitlich gestaffelte Wiederholung** · [Lokal geprüft](AUDIT_LEARNING.md)

Wiederholung nach 24, 72 und 168 Stunden, vierter Treffer beendet den Zyklus. Zeitgrenzen und Versionswechsel getestet.

### K13

**Persönliche Empfehlung nach dem Match** · [Lokal geprüft](AUDIT_LEARNING.md)

Nach dem Ergebnis führt die Empfehlung zur verfügbaren Übung oder zur freien Auswahl.

### K14

**Antworttempo auswerten** · [Lokal geprüft](AUDIT_LEARNING.md)

Serverseitig erfasste Antwortzeit, falsche Antworten und Zeitabläufe getrennt ausgewertet.

### K15

**Beherrschte Themen und Lernwege** · [Lokal geprüft](AUDIT_LEARNING.md)

Beherrschung ab 80 Prozent, zehn Familien und drei Spielen. Die Genauigkeit hängt von der redaktionellen Familienzuordnung ab.

### K16

**Reaktionen des Astronauten** · [Lokal geprüft](AUDIT_UI.md)

Reaktionen des Astronauten an bestätigte Spielereignisse gekoppelt und bei reduzierter Bewegung geprüft.

### K17

**Eigene Atmosphäre je Welt** · [Lokal geprüft](AUDIT_UI.md)

Alle 24 Welten mit eigenem Symbol und passender Umgebung geprüft.

### K18

**Ton und Bewegung synchronisieren** · [Lokal geprüft](AUDIT_UI.md)

Ton und Bewegung auf Bestätigung, doppelte Ereignisse, Stummschaltung und erneute Verbindung geprüft.

### K19

**Bot-Persönlichkeiten deutlicher zeigen** · [Lokal geprüft](AUDIT_UI.md)

Vier erkennbare Botstile in Spielansicht und 50’000 simulierten Entscheidungen geprüft.

### Z01

**Vollständigkeit abgleichen** · [Lokal geprüft](AUDIT_19.md)

Alle 90 Kennungen hier einzeln zugeordnet, alle 33 offenen Q3-Punkte in der Matrix verlinkt und auf Vollständigkeit getestet.

### Z02

**Abschliessende Regression durchführen** · [Lokal geprüft](AUDIT_19.md)

Integrierte lokale Regression mit zugehörigem privaten Q3-Bestand durchgeführt. Geräte- und Betriebsgrenzen sowie Einzelwiederholungen im Prüfbericht.

### Z03

**Dauerhaften Abschlussbericht sichern** · [Lokal geprüft](AUDIT_19.md)

Quellen, Änderungen, Entscheidungen, Testergebnisse, Prüfbefehle und verbleibende Freigaben sind in den dauerhaften Projektberichten erfasst.

### Z04

**Löschreife prüfen** · [Offen](AUDIT_19.md)

Die unter B bis I aufgeführten Pflichtabnahmen fehlen. Projektleitung und jeweilige Verantwortliche müssen diese am angegebenen Prüfort abschliessen, anschliessend die komplette Nachweisliste erneut kontrollieren.

### Z05

**Nur diese Arbeitsliste löschen** · [Offen](AUDIT_19.md)

Z04 ist offen. Erst nach erfolgreicher Gesamtabnahme entfernt die Entwicklung ausschliesslich die temporäre Arbeitsliste im Entwicklungszweig, prüft Links und Diff und reicht die Löschung per Pull Request ein.
