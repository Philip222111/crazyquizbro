# Vergleich der Oberfläche im Paket 19.2-F

Die Bewertung vergleicht den Ausgangsstand d0ead9b mit dem überarbeiteten Integrationsbranch. Die zehn Kriterien gewichten sichtbare Produktentscheidungen von 0 bis 10. Für die Kontoseiten, Spiel und Adminoberflächen wurden beide Produktbuilds auf derselben Testdatenbank mit denselben Rollen und Themen geöffnet.

| Kriterium | Gewicht | Vorher | Nachher | Beobachtung |
| --- | ---: | ---: | ---: | --- |
| Identität | 15 % | 4 | 8 | Zwei gegeneinander laufende Bahnen kennzeichnen Shell, Favicon und Match. Thema und Punktestand prägen die Spielansicht. Das kompakte Profilbanner führt die gewählte Themenfarbe und das Piktogramm als gedruckte Marke weiter. Der Name gewinnt auf dem Telefon 40 Pixel. |
| Layout und Hierarchie | 12 % | 5 | 9 | Training und Thema sind ohne vorgelagerte Illustration erreichbar. Beim mobilen Vergleich stehen Benutzerzahlen bzw. das Eingabefeld des Frageneditors im ersten Bildschirm. Der schliessbare Admin-Bereich ersetzt die zuvor bildschirmfüllende Navigation. |
| Typografie | 8 % | 5 | 8 | Titel umbrechen innerhalb der verfügbaren Spalte. Tabellarische Zahlen halten den Rundenstand ruhig. Die schmale Review-Tabelle bleibt bei ausgedehnten Versionsvergleichen dicht. |
| Farbsystem | 7 % | 4 | 8 | Petrol markiert Handlungen in Shell und Verwaltung. Kategorie und Wertung besitzen unabhängige Kennzeichnungen durch Symbol, Text und Farbe. Dunkle Arena und personalisierter Banner sind im Bildpaar unterscheidbar. |
| Komponenten | 10 % | 5 | 8 | Formularrahmen, Statusfarben und Fokus verwenden gemeinsame Rollen. Im Redaktionsbereich kommen weiterhin eigene Gruppen- und Panelvarianten vor. |
| Abstände und Dichte | 7 % | 4 | 8 | Der Einstieg verliert die feste Hero-Mindesthöhe. Das kompakte Modusregister verwendet Trennlinien. Der vollständige Katalog und die Quelleneingabe bleiben auf kleinen Displays lang. |
| Benutzerführung | 15 % | 5 | 9 | Vom personalisierten Einstieg gehen Training, letztes Ergebnis und Wiederholung auf echte Spiel-IDs. Die mobile Verwaltungsnavigation führt per Tastatur in den Hauptbereich. «Schnelltraining konfigurieren» setzt den Fokus direkt ins Formular. Fehlender Bestand wird am betätigten Schnellstart mit der passenden Menge ausgewiesen. |
| Interaktionen und Zustände | 10 % | 6 | 9 | Die Spielerreise durchläuft Anmeldung, Training, Auswertung und Wiederholung. Authentifizierte Prüfungen belegen auch Offline-Wiederkehr im Match, Zahlenaufschlüsselung, unabhängige Freigabe und Veröffentlichung. |
| Responsivität und Accessibility | 8 % | 7 | 9 | Öffentliche Ansichten durchliefen elf Breiten in sechs Sprachen. Fünf geschützte mobile Kernansichten bestanden den axe-Lauf. Die reale Sprachausgabe physischer Geräte bleibt ungeprüft. |
| Texte und Glaubwürdigkeit | 8 % | 4 | 9 | Start-Slogan, generisches Nachrichtenmodul und leere Zukunfts-Widgets entfallen. Der Schnellstart nennt jetzt in sechs Sprachen die tatsächliche Fragenzahl, Zeit je Frage und Ranglistenwirkung. Der Server liefert verfügbare Mengen, Statistik und geprüfte Redaktionsstände. Eingeführte englische Produktnamen bleiben im deutschen Editor sichtbar. |

Der Ausgangsstand erreicht **48,9/100**, der erste Durchgang **81,5/100** und der geprüfte Endstand **85,3/100**. Zur letzten Veränderung tragen die überarbeitete Profilidentität (1,5 Punkte), die Führung beim Starten und Konfigurieren (1,5) sowie belegbare Angaben und Rückmeldung zur konkreten Runde (0,8) bei. Umfangreiche Redaktionsvergleiche bleiben dicht, die Anzeige aller zwölf Gegner erfordert auf kleinen Geräten Scrollen. Die Bewertung beschreibt die gesichteten Abläufe. Gerätespezifische Sprachausgabe und längerfristige Nutzung benötigen eigene Untersuchungen.

[Bildvergleich und Messergebnisse](../acceptance/GLOBAL_REDESIGN_ACCEPTANCE.md)
