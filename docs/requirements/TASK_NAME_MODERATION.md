# NAME · Automatische Moderation von Spielernamen

[Originalauftrag des Projektinhabers](sources/NAME_MODERATION.txt) vom 17. Dezember 2026 · [Umsetzung, Abnahme und Grenzen](../acceptance/NAME_MODERATION.md)

Ausgangspunkt ist `048bcf3`. Jede Kennung entspricht dem gleich nummerierten Abschnitt des Originalauftrags. Ziel ist eine kostenlose, lokal betriebene Moderation in der bestehenden Konten-, Profil- und Verwaltungsoberfläche von MINDCLASH. Die bisherigen Funktionen und das Erscheinungsbild bleiben erhalten.

## Abnahmekriterien

| Kennung | Erwartetes Verhalten |
| --- | --- |
| NAME-01 | Das Backend prüft Registrierung, Profilerstellung, Änderung, Meldung und Altbestand. Es weist verbotene Eingaben vor der Speicherung mit der vorgegebenen Meldung ab und verrät den Treffer nicht. |
| NAME-02 | Lokale Regeln für Deutsch, Schweizerdeutsch, Englisch, Französisch, Italienisch, Spanisch, Portugiesisch und Türkisch decken die verlangten Kategorien ab. Wortteil, ganzer Name, Kombination, Kontext, Rollenreservierung und Ausnahme sind getrennt pflegbar. Quellen und Lizenzen sind dokumentiert. |
| NAME-03 | Begrenzte Vergleichsvarianten erkennen die Beispiele aus dem Auftrag, einschliesslich Unicode, Zeichenersatz, Wiederholungen und Zusätzen. Die zulässige Schreibweise bleibt erhalten. Kurze Codes und unsichere Treffer führen allein zu keiner Sanktion. |
| NAME-04 | Die Meldeoption „Unangemessener Spielername“ erfasst beide Konto-IDs, Namen, Version, Zeitpunkt, Grund und Status. Der Server verhindert Selbstmeldungen, Duplikate, Spam und Manipulation. |
| NAME-05 | Jede Meldung löst eine Prüfung aus. Drei berechtigte Konten in sieben Tagen führen zur vertieften Prüfung, fünf zur höheren Priorität. Die Grenzen sind einstellbar. Nur ein eindeutiger Verstoss oder eine autorisierte Bestätigung erlaubt eine Massnahme am weiterhin aktuellen Namen. Unklare Fälle gehen an die Moderation. |
| NAME-06 | Betroffene erhalten je bestätigtem Fall höchstens einmal einen eindeutigen zufälligen Ersatznamen, die vorgeschriebene Benachrichtigung und eine kostenlose Neuwahl. Identität, Fortschritt, Besitz und Beziehungen bleiben erhalten. Ranglisten, Profile, Zwischenspeicher und aktive Sitzungen zeigen den neuen Namen. |
| NAME-07 | Die Bestandsprüfung bietet zuerst eine Vorschau und verarbeitet Datensätze in begrenzten Gruppen. Nach Regeländerungen kann sie erneut laufen. Sie trennt klare Verstösse von Prüffällen und verhindert doppelte Massnahmen. Während der Entwicklung bleiben Produktionskonten von Massenänderungen ausgenommen. |
| NAME-08 | Berechtigte Moderatoren sehen Meldungen, Anzahl unterschiedlicher Meldender, Historie und abgeschlossene Fälle. Sie können bestätigen, ablehnen, umbenennen, Fehlentscheidungen rückgängig machen, Sperrbegriffe pflegen und Ausnahmen ergänzen. |
| NAME-09 | Ein zugriffsgeschütztes Protokoll mit konfigurierbarer Aufbewahrung dokumentiert Konto-ID, alten und neuen Namen, Zeitpunkt, Regel, Grund, Entscheidungsart und gegebenenfalls den zuständigen Moderator. |
| NAME-10 | Die Prüfung verwendet lokale Daten, effiziente Suche, serverseitigen Cache und konfigurierbare Regeln. Sie benötigt keine externen Anfragen, KI-Dienste oder laufende Prüfung pro Spieltick. |
| NAME-11 | Automatische Tests prüfen die Erkennung, harmlose Grenzfälle, Rollen, Missbrauch, konkurrierende Änderungen, Kollisionen, kostenlose Neuwahl und den Datenerhalt bestehender Konten. |
| NAME-12 | Der Abschlussbericht nennt geänderte Dateien, Funktionen, Sprachumfang, Pflege der Listen, Grenzwerte, Vorgehen für den Altbestand, Prüfergebnisse, verbleibende Lücken und Grenzen der Erkennung. |

## Anschluss an bestehende Anforderungen

[Auftrag 19.2-B, Abschnitte 4–6](sources/TASK_19_2_B_WORK_ORDER.md) unterscheidet zwischen dem eindeutigen Anmeldenamen und dem sichtbaren Anzeigenamen. Die Normalisierung des Anmeldenamens, der Schutz historischer Profilverweise, der Passwortnachweis bei selbst gewählten Änderungen und der Datenschutz gelten weiter. Eine Wiederherstellung darf frühere Identitäten keinem fremden Konto zuordnen. Bei der Kontolöschung sind die neuen personenbezogenen Daten nach Abschnitt 15 zu berücksichtigen.

Die [Anmeldung in zwei Schritten](TASK_LOGIN_2FA.md) und die [bestehenden sechs Oberflächensprachen](sources/TASK_19_2_D_SIX_LANGUAGES.md) gelten weiter. Die acht Sprachbereiche aus NAME-02 betreffen die Filterregeln.
