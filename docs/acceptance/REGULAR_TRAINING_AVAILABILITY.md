# Reguläre Trainingsverfügbarkeit

## Cloud-Prüfung vom 10. Dezember 2026

Der reguläre Cloud-Datenbestand enthält 120 technische Entwürfe und keine veröffentlichten Spielrevisionen. Alle sechs Sprachen haben hier null regulär verfügbare Fragen. Der internationale Solo-Katalog stellt 60 einzeln vorgeprüfte Fassungen bereit, zehn je Sprache. Die sechs korrigierten Folgefassungen werden erst nach genau passendem Import zum persönlichen Entscheid angeboten. Vorhergehende Fassungen bleiben für diesen Entscheid gesperrt. Im separaten Testszenario erreichte der Pool nach bestätigter Solo-Freigabe und eigenständigem Veröffentlichungsschritt genau zehn tatsächlich verfügbare Fragen je Sprache.

Das isolierte Sprach-Modus-Raster belegt vollständige Spiele mit jeweils fünf privaten Originalfragen. Punkte, Konfiguration und Zugriffsbedingungen sind im [aktuellen Spielbericht](FINAL_GREEN_UPDATE_2.md#internationale-spielprüfung) dokumentiert. Für einen neuen Cloud-Start siehe [lokale Redaktion](FINAL_GREEN_RESUME.md#vorbereitete-solo-redaktion-in-dieser-cloud).

## Historische Messung vom 9. Dezember 2026

Die erneute Abfrage in 19.2-C.1 ergab in der regulären Datenbank weiterhin null verfügbare Fragen. Im isolierten Teststack fand die Engine nach Veröffentlichung des privaten Pakets 105 Fragen. Alle sechs Modi wurden dort in Chromium vollständig durchgespielt. In der persönlichen Umgebung stehen Import und Inhaltsentscheidung aus. [Ergebnisse und Unterschiede der beiden Datenbestände](TASK_19_2_C_1.md)

**0 von 6 Trainingsmodi mit spielbarer Konfiguration.** Messung in `mindclash_dev` am 2026-12-09T19:48:58.443Z. Die Game Engine wurde lesend für jede aktive Wurzel einzeln mit jeder Schwierigkeit und mit allen vier Stufen abgefragt. Es gab in der gesamten Datenbank keine veröffentlichte Revision.

| Wissenswelt | EASY | MEDIUM | HARD | EXPERT | Veröffentlicht (Single Choice) | Spielbar (Single Choice) | Unterstützte Matchlängen |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Aktualität | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Essen & Trinken | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Film & Serien | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Gaming | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Geografie | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Geschichte | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Handwerk | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Kunst & Kultur | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Kuriositäten | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Literatur | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Logik & Rätsel | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Mathematik | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Medizin | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Musik | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Mystery | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Natur & Tiere | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Politik | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Psychologie | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Sport | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Sprachen | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Technologie | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Weltraum | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Wirtschaft | 0 | 0 | 0 | 0 | 0 | 0 | keine |
| Wissenschaft | 0 | 0 | 0 | 0 | 0 | 0 | keine |

## Auswahl und Konfiguration

Die Engine zählt verschiedene Fragen mit gültiger veröffentlichter Revision, aktiver Kategoriehierarchie, geprüftem Quellenbeleg, gültigen Fristen, Erklärung und genau einer richtigen Option unter zwei bis sechs Optionen. Technische Entwicklungsfragen und archivierte oder abgelehnte Fragen sind ausgeschlossen. Beim Aufbau eines Matches prüft der Handler den Snapshot. Eine neuere Arbeitsfassung kann neben einer gültigen veröffentlichten Version bestehen. [Fragenauswahl](../../apps/server/src/game/questions.ts)

Benötigt werden so viele unterschiedliche zulässige Fragen wie Runden. Die Engine erlaubt 1–30. Die UI bietet 5, 10, 15, 20 und 30 sowie die tatsächlich verfügbare Höchstzahl, wenn sie kleiner und positiv ist. Schnellstart braucht zehn EASY/MEDIUM, Quick Brain fünf, Marathon 30. Individuelles und thematisches Training beschränken den Pool durch die Auswahl. Entspanntes Training verwendet PURE_ACCURACY, 120 Sekunden Antwortzeit und mindestens acht Sekunden Auflösung. Duell mit einem, Arena mit zwei bis drei Bots: dieselben Fragen für alle Teilnehmer. Die Anzahl der Gegner vervielfacht den Fragenbedarf nicht. [Konfiguration](../../packages/shared/src/training.ts) · [Trainingszentrum](../../apps/web/src/training/TrainingPage.tsx)

## Bestand für die unabhängige Freigabe

| Private Auswahl | EASY | MEDIUM | HARD | EXPERT | Zusammen |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mathematik | 9 | 25 | 13 | 3 | 50 |
| Logik & Rätsel | 11 | 14 | 8 | 0 | 33 |
| Technologie | 2 | 9 | 5 | 0 | 16 |
| Weltraum | 1 | 3 | 2 | 0 | 6 |
| Gesamt | 23 | 51 | 28 | 3 | 105 |

Nach Veröffentlichung aller 105 Revisionen kämen rechnerisch 74 EASY/MEDIUM für den Schnellstart infrage. Für einen thematischen Marathon kämen Mathematik und Logik & Rätsel infrage. Reines EXPERT-Training hätte höchstens drei Fragen. Die tatsächliche Verfügbarkeit muss nach jeder Freigabe neu abgefragt werden. [Redaktionsablauf und nächste Schritte](TASK_19_2_C.md)
