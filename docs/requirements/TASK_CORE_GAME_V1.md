# Core Game V1.0 · Reduziertes Spielkonzept

Der Projektinhaber beauftragte am 11. Dezember 2026 die Umsetzung der Anlage bei erhaltener Gestaltung MC-009-R2. [Originalanlage](sources/REDUCED_GAME_V1_WORK_ORDER.txt) · [Gestaltungsregeln](../../DESIGN.md)

| ID | Anforderungen |
| --- | --- |
| CORE-01 | Spieleroberfläche auf Start, Spielen und Wissenswelten konzentrieren. Rangliste und Freunde erscheinen mit betriebsbereitem Multiplayer. Profil und Einstellungen liegen im Kontomenü. Geplante Spielerreiter und Modusvorschauen entfallen aus der aktiven Navigation. |
| CORE-02 | Solo und Training mit vorhandenem Matchpfad. Ein Thema, 5, 10 oder 20 Fragen, 3 Schwierigkeitsstufen, feste Antwortzeit und Standardwertung. Automatische Verfügbarkeit, letzte Auswahl speichern, automatische Bots mit drei Stufen. |
| CORE-03 | Unranked für 2–4 Menschen mit Suche nach einem Spiel oder privater Lobby und Beitrittscode. Ranked für 1 gegen 1 mit gleichen Regeln, sprach- und ratingbezogener Suche, serverseitigem Rating, sieben Rängen und globaler Rangliste. |
| CORE-04 | Single Choice, Serveruhr, Punkte, Auflösung, Combo, Ergebnis, Wiederholung, Rückkampf, Tastatur und Wiederverbindung. Verwaltungs- und Redaktionstechnik bleibt nutzbar. |
| CORE-05 | Kartenkatalog mit allen aktiven Welten und Unterkategorien. Suche, Favoriten und thematischer Spieleinstieg. Komplexe Auswahl- und Galaxiefunktionen bleiben als vorhandener Code erhalten. |
| CORE-06 | Profil mit Identität, 24 Avataren und Bannern, kompaktem Fortschritt und Matchhistorie. Einstellungen Allgemein, Gameplay, Audio, Konto und Datenschutz. |
| CORE-07 | Spielersuche, Freundschaftsanfragen, Freunde, Spieleinladungen, Blockierung und Meldung. |
| CORE-08 | Futuristisches Design und sechs Oberflächensprachen erhalten. Spiel- und Rollenverträge serverseitig prüfen, Migrationen additiv ausrollen und neue Spielerwege automatisiert prüfen. |
| CORE-09 | Fragenbestand und Veröffentlichung je Sprache weiterführen. 10’000+ Fragen sind ein langfristiges Ziel. Releases V1.1, V1.2 und V2.0 bleiben Folgephasen. |
| CORE-10 | Die Spieleroberflächen für den Umfang von V1.0 verdichten. Startseite, Spielauswahl und Wissenswelten erhalten kleinere, aufeinander abgestimmte Flächen und nutzen vorhandene Spielgrafik und Akzentfarben. Wichtige Einstiege bleiben auf Desktop und Handy schnell erreichbar. |
| CORE-11 | Die einklappbare Seitenleiste durch eine eigenständige Hauptnavigation ersetzen. Die fünf direkten Einstiege und das Kontomenü werden auf breiten und schmalen Bildschirmen bedienbar gehalten. Der Spieleinstieg und der aktive Bereich sollen unmittelbar erkennbar sein. |

CORE-10 wurde am 11. Dezember 2026 als visuelle Folgekorrektur durch die Nachricht des Projektinhabers beauftragt. Er beschreibt die reduzierte Ansicht als leerer und fade und bittet um eine kompaktere Gestaltung für die geringere Anzahl Inhalte.

CORE-11 folgt der Bitte des Projektinhabers vom 11. Dezember 2026 nach einem modernen, kreativen und ruhigen Ersatz für die aufklappbare Seitenleiste.

Seit dem 12. Dezember 2026 ersetzen CORE-12 bis CORE-15 den Solo-Einstieg aus CORE-02 und die Teilnehmerformate aus CORE-03. [Folgeauftrag](TASK_CORE_PYRAMID_AND_TEAMS.md)

## Abnahme

- Eine frische Spielersitzung sieht die reduzierte Navigation, die bestehende Gaming-Gestaltung und die verfügbaren Modi. Startseite und Menü lassen sich bei schmaler Darstellung bedienen.
- Ein verifiziertes Konto kann eine vorhandene Wissenswelt öffnen, favorisieren und das Thema mit der reduzierten Solo-Konfiguration starten. Bot-Training startet mit automatisch gewählten Gegnern. Die Oberfläche berücksichtigt den tatsächlichen Bestand in der gewählten Sprache.
- Zwei verifizierte Konten können ein Ranked-Duell mit gleichen Regeln spielen. Ein zweites Konto kann eine private Einladung annehmen oder per Code beitreten. Unranked gilt für Gruppen mit zwei bis vier Personen.
- Der Server erzwingt Phasen, Berechtigungen, Zeitfenster und Wertung. Ein beendetes Ranked-Duell aktualisiert das Rating genau einmal. Das Resultat zeigt den eigenen Verlauf. Blockierungen und die Sichtbarkeit des öffentlichen Profils wirken serverseitig.
- Profil, Datenschutz, Administration, redaktionelle Daten und ältere Spielstände werden über die produktiven Einstiegspunkte oder die bereits vorhandenen Verwaltungswege geprüft. Neuerstellte Auswahltexte sind in allen sechs Produktsprachen vorhanden.

[Implementierungs- und Prüfbericht](../acceptance/CORE_GAME_V1.md)
