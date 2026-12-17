# SEC · Sicherheitsverbesserungen vom 17. Dezember 2026

Originalauftrag im Chat des Projektinhabers

> finde allfällige sicherheitslücken oder sonstiges und behebe/verbessere die

Die folgenden Prüfpunkte konkretisieren den Auftrag für den Entwicklungsstand `2eb70e8`.

- SEC-01 · Kontowechsel zwischen Tabs bei Sitzungsverwaltung, Abmeldung und Passwortänderung berücksichtigen. Bei abweichendem Konto keine Sitzung ändern oder zurückgeben.
- SEC-02 · Browser und Zwischenserver dürfen API-Antworten einschliesslich Fehlern nicht speichern.
- SEC-03 · Die gehostete Weboberfläche mit Browserrichtlinien absichern. Anmeldung, Spiel und konfigurierte API-Verbindungen müssen funktionieren.
- SEC-04 · Private Dateien beim Entwickeln und Veröffentlichen schützen. Abhängigkeiten auf bekannte Sicherheitsmeldungen prüfen.

Am 17. Dezember 2026 beim Prüfen von SEC-01 ergänzt. Der ursprüngliche Auftrag umfasst auch weitere Verbesserungen. Die Profilabnahme zeigte, dass die aktuelle Navigation bestehende Optionen nicht mehr anbietet.

- SEC-05 · Die freiwillige Übernahme lokaler Themen, die persönliche Reihenfolge und die Anzeige der eigenen Interessen wieder zugänglich machen. Kontoisolation und Privatsphäre im Browser prüfen.

Isolierte Testkonten verwenden. Keine GitHub Actions starten. [Abnahme und Grenzen](../acceptance/SECURITY_HARDENING.md)
