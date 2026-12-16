# Quizshow – Online-Gewinnstufen-Modus

Erstelle einen professionellen, interaktiven Gewinnstufen-Spielmodus für ein Quizshow-Game, der sich an klassischen TV-Quizshows orientiert und einen kompetitiven Online-Multiplayer bietet.

## 1. Online-Multiplayer
- 1 bis 10 Spieler pro Spielrunde.
- Ein Spieler erstellt eine Lobby und erhält einen individuellen Raumcode.
- Andere Spieler können über den Raumcode oder einen Einladungslink beitreten.
- Jeder Spieler kann einen Namen und einen Avatar auswählen.
- Der Host kann Spieleinstellungen ändern, Spieler entfernen und das Spiel starten.
- Alle Spielereignisse werden in Echtzeit synchronisiert.
- Bei einem Verbindungsabbruch ist ein erneuter Beitritt möglich.

## 2. Gewinnstufen

Das Spiel besteht aus 15 Gewinnstufen mit steigendem Schwierigkeitsgrad.

| Stufe | Gewinn |
|---|---:|
| 1 | 50 € |
| 2 | 100 € |
| 3 | 200 € |
| 4 | 300 € |
| 5 | 500 € – Sicherheitsstufe |
| 6 | 1.000 € |
| 7 | 2.000 € |
| 8 | 4.000 € |
| 9 | 8.000 € |
| 10 | 16.000 € – Sicherheitsstufe |
| 11 | 32.000 € |
| 12 | 64.000 € |
| 13 | 125.000 € |
| 14 | 500.000 € |
| 15 | 1.000.000 € – Jackpot |

Alle Gewinne sind rein virtuell.

## 3. Spielablauf
- Alle Spieler erhalten gleichzeitig dieselbe Frage.
- Jede Frage besitzt vier Antwortmöglichkeiten (A, B, C und D), von denen genau eine richtig ist.
- Jeder Spieler beantwortet die Frage unabhängig von den anderen Spielern.
- Antworten bleiben geheim, bis alle Spieler geantwortet haben oder die Zeit abgelaufen ist.
- Richtige Antworten führen zur nächsten Gewinnstufe.
- Bei einer falschen Antwort scheidet der jeweilige Spieler aus und erhält den Gewinn seiner letzten erreichten Sicherheitsstufe.
- Ausgeschiedene Spieler können das weitere Spiel als Zuschauer verfolgen.
- Spieler können freiwillig aussteigen und ihren bisherigen Gewinn sichern.
- Das Spiel endet, sobald alle Spieler ausgeschieden, ausgestiegen oder auf der letzten Gewinnstufe angekommen sind.
- Mehrere Spieler können den Jackpot gewinnen.

## 4. Joker

Jeder Spieler erhält vier individuell einsetzbare Joker, die jeweils einmal pro Spiel verwendet werden können.

- **50:50-Joker:** Entfernt zwei falsche Antworten.
- **Publikumsjoker:** Zeigt eine simulierte Abstimmung des Publikums.
- **Fragenwechsel:** Ersetzt die aktuelle Frage für den jeweiligen Spieler durch eine gleichwertige Frage.
- **Zeitjoker:** Verlängert die persönliche Antwortzeit um 30 Sekunden.

## 5. Zeitlimit
- Stufe 1–5: 20 Sekunden.
- Stufe 6–10: 30 Sekunden.
- Stufe 11–14: 45 Sekunden.
- Stufe 15: 60 Sekunden.

Der Host kann die Zeitlimits individuell einstellen oder vollständig deaktivieren.

## 6. Design und Atmosphäre
Erstelle ein modernes, hochwertiges Quizshow-Design mit folgenden Elementen:

- Dunkelblauer Hintergrund mit violetten und goldenen Akzenten.
- Animiertes virtuelles Quizstudio.
- Leuchtende Antwortfelder.
- Gewinnleiter mit allen 15 Gewinnstufen.
- Goldene Hervorhebung der Sicherheitsstufen.
- Grüne Animation bei richtigen Antworten.
- Rote Animation bei falschen Antworten.
- Spannungsmusik während der Fragen.
- Dramatische Soundeffekte bei der Antwortauflösung.
- Konfetti und Feuerwerk beim Jackpot.
- Animierter Countdown.
- Responsives Design für PC, Tablet und Smartphone.

## 7. Live-Spielerübersicht

Zeige während des gesamten Spiels eine Übersicht aller teilnehmenden Spieler mit:

- Spielername und Avatar.
- Aktueller Gewinnstufe.
- Aktuellem Gewinn.
- Verbleibenden Jokern.
- Antwortstatus, ohne die gewählte Antwort zu verraten.
- Verbindungsstatus.
- Spielstatus: Aktiv, ausgeschieden, ausgestiegen oder Jackpot.

## 8. Ergebnisbildschirm
Erstelle am Ende eine animierte Siegerehrung mit einer Rangliste aller Spieler.

Berücksichtige dabei:
- Gesicherter Gesamtgewinn.
- Anzahl richtiger Antworten.
- Durchschnittliche Antwortzeit.
- Verbrauchte Joker.
- Höchste erreichte Gewinnstufe.

Bei einem Gleichstand entscheidet die durchschnittliche Antwortzeit über die Ranglistenplatzierung.

## 9. Host-Einstellungen
- Maximale Spieleranzahl zwischen 1 und 10.
- Zeitlimits.
- Fragenkategorien.
- Joker aktivieren oder deaktivieren.
- Sicherheitsstufen aktivieren oder deaktivieren.
- Gewinnbeträge individuell anpassen.
- Musik und Soundeffekte.
- Öffentliches oder privates Spiel.
- Spiel pausieren und fortsetzen.
- Revanche mit derselben Lobby.

## 10. Technische Anforderungen
- Echter funktionierender Online-Multiplayer, beispielsweise über WebSockets.
- Serverseitige Verwaltung des Spielzustands.
- Sichere serverseitige Überprüfung aller Antworten.
- Keine Übermittlung der richtigen Antworten vor der Auflösung.
- Automatische Synchronisierung aller Clients.
- Fragenpool mit unterschiedlichen Kategorien und Schwierigkeitsgraden.
- Keine doppelten Fragen innerhalb einer Spielrunde.
- Automatische Wiederverbindung bei Netzwerkproblemen.
- Separate Spielzustände für jede Lobby.
- Vollständig funktionierende Buttons, Menüs, Animationen und Spielmechaniken.

Erstelle nicht nur eine visuelle Demo, sondern einen vollständig funktionsfähigen und spielbaren Online-Gewinnstufen-Modus. Falls bereits ein Quizshow-Game existiert, integriere den neuen Modus in dessen bestehendes Design, Hauptmenü, Backend und Spielsystem, ohne andere Spielmodi zu beschädigen.