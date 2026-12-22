# MC-R8 · Redesign des Spielerbereichs

Auftrag vom 02.01.2027. Verbindliche Originalquelle ist [PROMPT.md im Referenzarchiv](https://github.com/Philip222111/crazyquizbro/blob/fe4f5ac73a6fec6eee4164da09006c64e0668be8/docs/design/MINDCLASH_Codex.zip), zusammen mit views.json, main.css und den 83 Ansichten. Der Auftrag präzisiert MC-009-R2 bis R7 für das Spieler-Frontend. Die neue Farb- und Schriftvorgabe ersetzt die ältere Vorgabe für Korallrot und Manrope.

- MC-R8-01 · Gemeinsame Navigation und Komponenten, Space Grotesk, Inter, goldene Hauptaktion, violette Auswahl, Tastatur- und Bewegungszustände.
- MC-R8-02 · Übertragung aller Ansichten auf vorhandene Routen und Komponenten. Keine neue Anwendungslogik, statischen Beispieldaten oder eingebetteten Referenzseiten.
- MC-R8-03 · Unveränderte Spielregeln, Datenwege, Animationen und Interaktionen haben bei Abweichungen Vorrang.
- MC-R8-04 · Visueller Vergleich bei 1440 × 900 und DPR 1. Zusätzlich 1366 × 768, 1920 × 1080, 768 × 1024, 390 × 844, Sprachwechsel und interaktive Prüfungen. Lokaler Entwicklungsbranch ohne Push, Merge oder Deployment.

## Arbeitsliste

Alle Zustände sind für den visuellen Vergleich mit isolierten Browserdaten vorgesehen. Die IDs folgen views.json. Die Platzhalter für dynamische IDs und die beispielhaften Namen bezeichnen Testdaten.

| ID | Zustand | Route | Einstieg unter apps/web/src |
|---|---|---|---|
| 01 | Start als Gast | / | app/CoreHome.tsx |
| 02 | Spielmodi als Gast | /play | app/CorePlay.tsx |
| 03 | Gasttraining | /play?modus=training | app/CorePlay.tsx |
| 04 | Unranked als Gast | /play?modus=unranked | app/CorePlay.tsx |
| 05 | Ranked als Gast | /play?modus=ranked | app/CorePlay.tsx |
| 06 | Pyramide als Gast | /play?modus=pyramid | app/CorePlay.tsx |
| 07 | Freunde als Gast | /friends | app/Friends.tsx |
| 08 | Profil als Gast | /profile | profiles/ProfilePage.tsx |
| 09 | Shop als Gast | /shop | app/Shop.tsx |
| 10 | Konto als Gast | /settings?bereich=Konto | app/Page.tsx |
| 11 | Datenschutz als Gast | /settings?bereich=Datenschutz | app/Page.tsx |
| 12 | Anmelden | /login | auth/AuthPage.tsx |
| 13 | Registrieren | /register | auth/AuthPage.tsx |
| 14 | Code nach Registrierung | /verify-email?bestaetigung=1 | auth/AuthPage.tsx |
| 15 | E-Mail bestätigen | /verify-email | auth/AuthPage.tsx |
| 16 | Bestätigungslink | /verify-email | auth/AuthPage.tsx |
| 17 | Zwei-Faktor-Anmeldung | /login | auth/AuthPage.tsx |
| 18 | Wiederherstellungscode | /login | auth/AuthPage.tsx |
| 19 | Passwort vergessen | /forgot-password | auth/AuthPage.tsx |
| 20 | Neues Passwort | /reset-password | auth/AuthPage.tsx |
| 21 | Unvollständiger Link | /reset-password | auth/AuthPage.tsx |
| 22 | Start mit Konto | / | app/CoreHome.tsx |
| 23 | Kontomenü | / | app/Shell.tsx |
| 24 | Wissenswelten | /universe | app/CoreWorlds.tsx |
| 25 | Wissenswelt · Weltraum | /universe/weltraum | app/CoreWorlds.tsx |
| 26 | Unterthema · Planeten | /universe/weltraum/planeten | app/CoreWorlds.tsx |
| 27 | Unbekannte Wissenswelt | /universe/unbekannt | app/CoreWorlds.tsx |
| 22a | Spielmodi mit Konto | /play | app/CorePlay.tsx |
| 28 | So spielst du | /play | app/CorePlay.tsx |
| 29 | Training mit Bots | /play?modus=training | app/CorePlay.tsx |
| 30 | Solo · Blitz | /play?modus=training | app/CorePlay.tsx |
| 31 | Solo · Entspannt | /play?modus=training | app/CorePlay.tsx |
| 32 | Unranked | /play?modus=unranked | app/CorePlay.tsx |
| 32a | Unranked · Code eingetragen | /play?modus=unranked | app/CorePlay.tsx |
| 33 | Ranked | /play?modus=ranked | app/CorePlay.tsx |
| 34 | Spielersuche | /play?modus=ranked | app/CorePlay.tsx |
| 35 | Pyramide | /play?modus=pyramid | app/CorePlay.tsx |
| 35a | Pyramide · Code eingetragen | /play?modus=pyramid | app/CorePlay.tsx |
| 36 | Private Lobby | /match/… | match/MatchPage.tsx |
| 37 | Freunde einladen | /match/… | match/MatchPage.tsx |
| 38 | Online-Duell | /match/… | match/MatchPage.tsx |
| 39 | Solo · Frage | /match/… | match/MatchPage.tsx |
| 40 | Solo · Richtig | /match/… | match/MatchPage.tsx |
| 40a | Solo · Falsch | /match/… | match/MatchPage.tsx |
| 41 | Solo · Ergebnis | /match/… | match/MatchPage.tsx |
| 42 | Abbruch im Duell | /match/… | match/MatchPage.tsx |
| 43 | Pyramiden-Lobby | /quizshow/… | quizshow/QuizshowPage.tsx |
| 44 | Spielregeln | /quizshow/… | quizshow/QuizshowPage.tsx |
| 45 | Frage | /quizshow/… | quizshow/QuizshowPage.tsx |
| 46 | Richtige Antwort | /quizshow/… | quizshow/QuizshowPage.tsx |
| 46a | Falsche Antwort | /quizshow/… | quizshow/QuizshowPage.tsx |
| 47 | Ergebnis | /quizshow/… | quizshow/QuizshowPage.tsx |
| 48 | Abbruch der Quizshow | /quizshow/… | quizshow/QuizshowPage.tsx |
| 49 | Shop | /shop | app/Shop.tsx |
| 50 | Inventar | /shop?tab=locker | app/Shop.tsx |
| 51 | Coin-Pakete | /shop?tab=coins | app/Shop.tsx |
| 52 | Globale Rangliste | /leaderboards | app/CoreOnlinePages.tsx |
| 53 | Quartalssaison | /leaderboards | app/CoreOnlinePages.tsx |
| 54 | Freunde | /friends | app/Friends.tsx |
| 55 | Freunde suchen | /friends | app/Friends.tsx |
| 56 | Herausforderung | /friends | app/Friends.tsx |
| 57 | Anfragen | /friends?tab=requests | app/Friends.tsx |
| 58 | Einladungen | /friends?tab=invites | app/Friends.tsx |
| 59 | Blockierte Spieler | /friends?tab=blocked | app/Friends.tsx |
| 60 | Mein Profil | /profile | profiles/ProfilePage.tsx |
| 61 | Profil bearbeiten | /profile?bearbeiten=1 | profiles/ProfilePage.tsx |
| 62 | Profilvorschau | /profile?vorschau=1 | profiles/ProfilePage.tsx |
| 63 | Öffentliches Profil | /profile/luna | profiles/ProfilePage.tsx |
| 64 | Spieler melden | /profile/luna | profiles/ProfilePage.tsx |
| 65 | Profil nicht verfügbar | /profile/unbekannt | profiles/ProfilePage.tsx |
| 66 | Allgemein | /settings?bereich=Allgemein | app/Page.tsx |
| 67 | Gameplay | /settings?bereich=Gameplay | app/Page.tsx |
| 68 | Audio | /settings?bereich=Audio | app/Page.tsx |
| 69 | Konto | /settings?bereich=Konto | app/Page.tsx |
| 70 | Kontodaten ändern | /settings?bereich=Konto | app/Page.tsx |
| 71 | Zwei-Faktor-Sicherheit | /settings?bereich=Konto | app/Page.tsx |
| 72 | Datenschutz | /settings?bereich=Datenschutz | app/Page.tsx |
| 73 | Hilfe und Datenschutz | /help | app/Help.tsx |
| 74 | Systemstatus | /system | app/Page.tsx |
| 75 | Wartung | /maintenance | app/Page.tsx |
| 76 | Offline | /offline | app/Page.tsx |
| 77 | Anwendungsfehler | /error | app/Page.tsx |
| 78 | Seite nicht gefunden | /404 | app/Page.tsx |
