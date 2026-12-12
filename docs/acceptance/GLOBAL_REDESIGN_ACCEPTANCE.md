# Gestalterische Abnahme 19.2-R und 19.2-F

**PARTIAL.** Der überarbeitete Produktstand verwendet die Art Direction «Wettkampfprotokoll». Die qualitative Gesamtbewertung beträgt nach der zweiten visuellen Iteration 85,3/100. Damit ist das gestalterische Punktziel erreicht. Die Geräteabnahme mit physischem Touchgerät und Screenreader bleibt offen. Die verbleibenden Prüfungen stehen unter [Fortsetzung](../design/REDESIGN_RESUME.md).

## Reale Änderungen

- Das Dashboard gewichtet das Trainingszentrum als primären Einstieg. Es zeigt einem angemeldeten Spieler seine Trainingsanzahl, seinen Punkterekord, sein letztes Ergebnis und die Wiederholung über die bestehende Trainings-API. Die Anfragen sind kontogebunden. Fehlgeschlagene Statistikabrufe lassen sich wiederholen.
- Shell, Anmeldung, Einstellungen, Profile, Training, Wissensregister, Administration und Frageneditor verwenden matte Flächen und semantische Farbrollen. Die dunkle Matchansicht bewahrt die Hervorhebung von Zeit, Spieler und Kategorie. Die bestehende Avatar- und Bannerauswahl bleibt adressierbar.
- Modusbeschreibungen erscheinen als Register mit Verfügbarkeitsangabe. Schein-Nachrichten, die Arena-Illustration auf der Startseite und die grossflächige Hintergrundanimation entfallen. Ladezustände, Ergebnisrückmeldung und Einstellungen zur Bewegungsreduktion bleiben verfügbar.
- Englisch ist beim Start verfügbar. Die fünf zusätzlichen UI-Textkataloge lädt der Browser beim Sprachwechsel oder beim Wiederherstellen der gespeicherten Sprache. Farben folgen der Systempräferenz, im Match gilt die dunkle Arena.

## Bildvergleich

Die ersten drei Vergleiche zeigen den echten Produktbuild in der Cloud mit einem Gastkonto-Zustand und nicht erreichbarer API. Die Seite benennt den Fehler und bietet einen erneuten Abruf. Die Aufnahmen enthalten keine privaten Fragen oder Konten.

| Fläche | 390 × 844, vorher → nachher | 1440 × 900, vorher → nachher |
| --- | --- | --- |
| Dashboard | [Vorher](../design/evidence/before/dashboard-390.png) · [Nachher](../design/evidence/after/dashboard-390.png) | [Vorher](../design/evidence/before/dashboard-1440.png) · [Nachher](../design/evidence/after/dashboard-1440.png) |
| Training als Gast | [Vorher](../design/evidence/before/training-390.png) · [Nachher](../design/evidence/after/training-390.png) | [Vorher](../design/evidence/before/training-1440.png) · [Nachher](../design/evidence/after/training-1440.png) |
| Anmeldung | [Vorher](../design/evidence/before/login-390.png) · [Nachher](../design/evidence/after/login-390.png) | [Vorher](../design/evidence/before/login-1440.png) · [Nachher](../design/evidence/after/login-1440.png) |


Für den zweiten Vergleich starteten beide Produktionsbuilds gegen dieselbe isolierte PostgreSQL-Datenbank mit aktuellen API-Verträgen. Jede Aufnahme verwendet dieselbe Rolle und Kontopräferenz. Die fünf Paare zeigen den Zustand ohne eingeblendete Geheimnisse. Im Match werden die Antwortoptionen serverseitig pro Runde gemischt. Beide Screenshots zeigen die aktive Frage vor der Wertung.

| Angemeldete Fläche | 390 × 844, vorher → nachher | 1440 × 900, vorher → nachher |
| --- | --- | --- |
| Personalisierter Einstieg | [Vorher](../design/evidence/before/account-dashboard-390.png) · [Nachher](../design/evidence/after/account-dashboard-390.png) | [Vorher](../design/evidence/before/account-dashboard-1440.png) · [Nachher](../design/evidence/after/account-dashboard-1440.png) |
| Eigenes Spielerprofil | [Vorher](../design/evidence/before/profile-390.png) · [Nachher](../design/evidence/after/profile-390.png) | [Vorher](../design/evidence/before/profile-1440.png) · [Nachher](../design/evidence/after/profile-1440.png) |
| Platform Control Center | [Vorher](../design/evidence/before/control-center-390.png) · [Nachher](../design/evidence/after/control-center-390.png) | [Vorher](../design/evidence/before/control-center-1440.png) · [Nachher](../design/evidence/after/control-center-1440.png) |
| Frageneditor mit Redaktionsrechten | [Vorher](../design/evidence/before/question-editor-390.png) · [Nachher](../design/evidence/after/question-editor-390.png) | [Vorher](../design/evidence/before/question-editor-1440.png) · [Nachher](../design/evidence/after/question-editor-1440.png) |
| Aktive Frage im Referenzmatch | [Vorher](../design/evidence/before/match-390.png) · [Nachher](../design/evidence/after/match-390.png) | [Vorher](../design/evidence/before/match-1440.png) · [Nachher](../design/evidence/after/match-1440.png) |

Auf dem Telefon beanspruchte die offene Admin-Navigation fast einen Bildschirm. Der neue Schalter «Verwaltung» klappt die rollenabhängigen Ziele auf. Die Auswahl schliesst das Menü und setzt den Fokus in den Hauptbereich. Der Test für die Zwei-Faktor-Wiederherstellung und der Browserlauf mit dem Wartungsdialog betätigen den Schalter tatsächlich. Auf breiten Bildschirmen bleiben die Ziele sichtbar.

Die Spiel- und Redaktionstests lieferten ergänzende Aufnahmen einer gespeicherten synthetischen Frage und einer ausgewerteten Runde. [Redaktionelle Prüfung](../design/evidence/functional/redaktionelle-pruefung-1440.png) · [Aktive Runde](../design/evidence/functional/match-frage-1440.png) · [Mobile Punkteauflösung](../design/evidence/functional/match-aufloesung-390.png)

## Responsive und Accessibility

Headless Chromium 156.0.8078.79 öffnete im Produktionsbuild Dashboard, Modusübersicht, Training, Wissensuniversum, Login, Einstellungen und die Admin-Zugriffsschranke. Bei 320, 360, 390, 430, 768, 1024, 1280, 1440, 1920, 2560 und 3440 CSS-Pixeln blieb die Dokumentbreite auf die jeweilige Ansichtsbreite begrenzt. Bei 1024 Pixeln betrug die Höhe 480 Pixel. axe meldete bei 390 × 844 im hellen Farbschema auf diesen sieben Gastansichten keine Verletzungen der geprüften WCAG-Tags 2A, 2AA, 2.1AA und 2.2AA.

Im dunklen Schema durchlief jede der sechs Sprachen dieselben 77 Layoutfälle (462 Kombinationen). Es trat kein horizontaler Dokumentüberlauf auf. axe fand auf den sieben französischen Gastansichten im dunklen Schema bei 320 × 568 ebenfalls keine Verletzung der geprüften Regeln.

Die angemeldeten fünf Ansichten hielten die Dokumentbreite in beiden Vergleichsgrössen ein. axe meldete auf allen fünf aktuellen mobilen Ansichten keine Verletzung der oben genannten WCAG-Regeln. Die Suite für die echte Matchansicht prüfte zusätzlich 13 Viewports, Tastaturantwort, unterbrochene Verbindung, Wiederherstellung sowie ausbleibende oder verspätete Antworten.

Vier angemeldete Ansichten durchliefen alle sechs Sprachen bei denselben elf Breiten (264 Kombinationen). Der erste Lauf entdeckte, dass die Kategorien- und Fragetypauswahl im Editor bei 320 px um bis zu 123 px über den Viewport ragte. Die Auswahlelemente passen sich jetzt an die Formularspalte an. Alle 264 Kombinationen bestanden im wiederholten Produktionslauf. Der Redaktionstest enthält zusätzlich den italienischen 320-px-Fall.

## Dashboard-Performance

Das Experiment verwendete für beide Builds eine frische Chromium-Sitzung je Aufruf, gzip, 412 × 823 CSS-Pixel, 150 ms Netzwerklatenz, 1638,4 kbit/s Download und vierfache CPU-Drosselung. Der Browser mass LCP und Layoutverschiebungen über PerformanceObserver. Die drei Kaltstarts pro Build liefen abwechselnd auf derselben Cloud-Maschine. Gleichzeitige lokale Prüfungen verursachten erhebliche Streuung. Die API war bei beiden Messungen nicht verfügbar.

| Messgrösse | d0ead9b | 19.2-F |
| --- | ---: | ---: |
| LCP, einzelne Läufe | 3676, 4276, 3588 ms | 2456, 2752, 2312 ms |
| LCP, Median | 3676 ms | 2456 ms |
| CLS, Median | 0,0207 | 0,0641 |
| Übertragenes JavaScript auf der Startroute, gzip | 264 252 B | 170 755 B |

Der Median unterschritt die angestrebten 2500 ms in dieser Versuchsreihe. Ein Einzellauf überschritt das Ziel. Im Ausgangsstand war die Illustration das grösste sichtbare Element. Danach war es der Hinweis zum Anmelden im Gastprofil. Die Ressourcenliste zeigte, dass der Gast auf die Kontostatistik, deren Spielschemas und die nacheinander angeforderten Routenmodule wartete. Die Kontostatistik lädt jetzt erst nach der Anmeldung. Ein kleiner Einstieg lädt beim direkten Aufruf der Startseite Dashboard und Shell parallel. Eine frühere Katalogaufteilung senkte die übertragenen Bytes zunächst auf 203 701 B.

Eine zweite Serie verglich den direkten Einstieg vor und nach dem parallelen Laden bei je drei Kaltstarts. Die Medianwerte betrugen für das Dashboard 3260 → 2424 ms, für die Anmeldung 2224 → 2248 ms und für das Training 2712 → 2592 ms. Die Anmeldung lag damit innerhalb der beobachteten Zeitstreuung, der Trainingseinstieg blieb in dieser Reihe über 2500 ms. Für INP fehlen Felddaten. Der historische Lighthouse-Lauf verwendete einen anderen Browser, Rechner und Datenzustand.

## Zweite visuelle Iteration

Beim ersten Bildvergleich belegte das Standardbanner des Profils auf dem Telefon 144 px und überlagerte den Namen mit einem grossen Farbverlauf. Der gewählte Themenakzent und sein Piktogramm erscheinen jetzt auf einer matten Fläche von 104 px Höhe bei 390 px Breite. Die Avatar- und Bannerkennungen aller 24 Kategorien bleiben über den bestehenden Katalog wählbar. [Vorher](../design/evidence/iterations/profil-bis-deac516-390.png) · [Nachher](../design/evidence/after/profile-390.png)

Im Training schnitt eine zweispaltige Schaltfläche den Namen «Themenmeisterschaft» ab. Die Variante bis 520 px zeigt Modus- und Gegnernamen mit Symbol und Beschreibung in Zeilen. Die aktive Wahl trägt eine farbige Kante und den zugänglichen Auswahlzustand. [Modi vorher](../design/evidence/iterations/training-center-bis-deac516-390.png) · [Modi nachher](../design/evidence/iterations/training-center-aktuell-390.png) · [Gegner vorher](../design/evidence/iterations/bot-configuration-bis-deac516-390.png) · [Gegner nachher](../design/evidence/iterations/bot-configuration-aktuell-390.png)

Beim Schnellstart mit leerem Bestand lag die Rückmeldung am Ende der langen Konfiguration. Sie erscheint jetzt neben der ausgelösten Aktion. Bei einem reduzierten Bestand übernimmt der Spieler auf Wunsch den geprüften Schnellstart mit der verfügbaren Fragenzahl. «Schnelltraining konfigurieren» bringt den Tastaturfokus zu den Einstellungen. Der Start erklärt tatsächliche Fragenzahl, Zeitlimit und Ranglistenwirkung. [Vorher](../design/evidence/iterations/quick-feedback-bis-deac516-390.png) · [Nachher](../design/evidence/iterations/quick-feedback-aktuell-390.png)

Vier angemeldete Trainingszustände durchliefen die mobile axe-Prüfung bei 390 × 844 ohne gemeldete Regelverletzung. Zusätzlich prüfte der Produktionsbuild bei 320, 390, 430, 768 und 1440 px in allen sechs Sprachen die verfügbare Breite der Modus-, Bot- und Formularbeschriftungen in drei Trainingsansichten. Alle 90 Kombinationen bestanden. Die Browserreise prüft die Modusnamen bei 320 und 390 px, die Rückmeldung im Schnellstart, den Fokus am Konfigurationsformular sowie das vollständige Duell mit Auswertung und Wiederholung.

### Performance des Trainingseinstiegs

Beim ersten Durchgang lud die Gastansicht den geschützten Editor für Spielkonfiguration, Botkatalog und Spielschemas. Das Formular und seine Module laden nun erst für angemeldete Spieler. Fünf abwechselnde Gast-Kaltstarts je Build liefen unter den oben beschriebenen Bedingungen.

| Messgrösse | Vor der zweiten Iteration | Nach dem Aufteilen der Route |
| --- | ---: | ---: |
| LCP, Einzelwerte | 2480, 2788, 2688, 2800, 2660 ms | 2100, 2024, 2224, 2252, 1904 ms |
| LCP, Median | 2688 ms | 2100 ms |
| JavaScript-Übertragungen | 16 | 6 |
| Übertragenes JavaScript, gzip | 205 313 B | 156 065 B |
| CLS, Median | 0,00117 | 0,00117 |

[Gewichtete Einordnung](../design/ANTI_SLOP_AUDIT.md)

## Funktionale Browserprüfungen

Die zwei Dashboard-Prüfungen bestanden mit einer isolierten PostgreSQL-Datenbank. Sie durchliefen den leeren Katalog, sechs tatsächlich gespeicherte Themen, ausgefallene Anfragen, erneuten Abruf, Offline- und Online-Wechsel, Tastaturnavigation, die lokale Kompakteinstellung und den Ausschluss persönlicher Vorschau-Fixtures aus dem Produktionsbuild. Hier ist der geladene Katalog im [mobilen](../design/evidence/functional/gast-390x844.png) und [breiten](../design/evidence/functional/gast-1440x900.png) Zustand zu sehen.

Drei Designsystem-Prüfungen bestanden nach der Korrektur kontrastarmer Rangbeschriftungen und der isolierten Vite-Testkonfiguration. Sie umfassen Formulare, die 24 Kategoriekennungen, Dialog- und Tabbedienung, reduzierte Bewegung, CTA-Kontrast und einen axe-Lauf. Der Sprachwechsel-Test prüfte sechs UI-Sprachen, Erhalt der Gastpräferenz und Synchronisation der Kontopräferenz in zwei Browserkontexten.

Die geschützten Chromium-Suiten für Profil, Administration, Redaktion und Match bestanden je 1/1 mit funktionierender Datenbank. Die Trainingssuite durchlief den personalisierten Dashboard-Verweis, die Statistik des abgeschlossenen Spiels, das Ergebnis und die Wiederholung unter neuer Match-ID.
