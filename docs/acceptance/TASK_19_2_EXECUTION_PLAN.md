# Task 19.2 – Ausführungsplan

Grundlage ist der [Originalauftrag](../requirements/sources/TASK_19_2_WORK_ORDER.md). Neue Referenzen T19.2-01 bis T19.2-58 entsprechen seinen nummerierten Abschnitten. Frühere IDs und die Herkunft rekonstruierter Anforderungen bleiben erhalten.

| Reihenfolge | Umsetzung und Nachweis | Stand |
| --- | --- | --- |
| 1 | Privates Ziel, Git-Stände, Vorgänger, Frozen-Installation und Unit-Basis prüfen | Ausgangsstände verifiziert; 34/34 Unit-Tests |
| 2 | D/C und E: privilegierte Sitzungen, Wiederherstellung, Datenschutz, sichere Importe und reguläre Review-Grenzen | Export, Bootstrap-Zielprüfung und Importvorschau erweitert. Pflicht-2FA und Recovery lokal umgesetzt ([19.2-A](TASK_19_2_A.md)) |
| 3 | A/F: technische Basis, schreibende Operationen, Nebenläufigkeit und Datenintegrität | 15 Migrationen, drei Legacy-Upgrades und reale Stack-Tests bestanden; Einzelprüfung offen |
| 4 | E/I: privaten Bestand nach Welt, Schwierigkeit und Quellen ergänzen, importieren und nach unabhängiger Freigabe sechs Modi durchspielen | 352 von 2 400, isolierter Vollimport bestanden, reguläre Publikation offen |
| 5 | B/C/D/G/H: Kontoänderungen, Profile, Verwaltung, Matchoberfläche, synchronisierte Vorlagen und Bot-Parameter | Vorlagen synchronisiert, Dashboard-Anzeigename korrigiert, Bot-Simulation ausgeführt |
| 6 | J: Gesamtregression, Geräteansichten, Barrierefreiheit und vergleichbare Leistungsdaten | Browser-Fixtures und Teilregression bestanden; vollständige Abnahme offen |
| 7 | K/L: Remote verifizieren, PR-Kette abgleichen, Einzelabnahmen und Abschlussbericht erstellen | Zwischenstand beider Repos gesichert, individuelle Prüfblätter angelegt; Integration offen |

Die lokale Prüfung läuft auf dem konsolidierten Branch docs/requirements-01-19. Produktänderungen und private Content-Änderungen werden getrennt gesichert. Für die verifizierten Einzelschritte und die nächste offene Anforderung siehe [Wiederaufnahme](TASK_19_2_RESUME.md).

Paket 19.2-B behandelt die Konto- und Profilfunktionen aus Schritt 5. [Abnahme und lokale Prüfbefehle](TASK_19_2_B.md)

**Ergänzung zu Schritt 4, Task 19.2-C.1.** Die lokal autorisierte Solo-Redaktion ist eingerichtet. Der Inhaber entscheidet in seiner persönlichen 2FA-Sitzung über die geeigneten Revisionen. Die reguläre Matchabnahme folgt auf die bestätigte Veröffentlichung und Trainingsaktivierung. [Aktuelle Wiederaufnahme](TASK_19_2_C_1.md)

**Schritt 4, Stand 19.2-C.** Die Einzelprüfung liegt für 106 Fragen vor. Basis und 105 Folgerevisionen sind isoliert importiert und wiederholt. Der reguläre Import braucht die Sitzung der Redaktion. Danach folgen unabhängige Freigabe, Publikation, lokale Aktivierung und sechs vollständige Matchabnahmen. [Prüfung und Wiederaufnahme](TASK_19_2_C.md)
