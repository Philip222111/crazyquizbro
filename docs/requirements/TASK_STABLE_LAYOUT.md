# Stabile Bedienung bei Sprachwechsel und Interaktion

Der [Originalauftrag](sources/STABLE_LAYOUT.md) vom 18. Dezember 2026 ergänzt [MC-009-M1](sources/MOTION_REFINEMENT_WORK_ORDER.md) und [PLAY-08](TASK_BUTTON_HIERARCHY.md). Ausgangspunkt ist main bei 687b3c8 nach [NAME](TASK_NAME_MODERATION.md).

- **LAY-01** Die gemeinsame Navigation und gleichbleibende Bedienelemente behalten bei gleicher Fenstergrösse ihre Position in en, de, fr, it, es und pt. Übersetzungen und Textvergrösserung bleiben lesbar.
- **LAY-02** Klicks, Rückmeldungen und Sprachwechsel sollen die umgebende Seite ruhig lassen. Übergänge berücksichtigen die Bewegungspräferenz. Fokus, Scrollposition und Eingaben bleiben bei gleicher Ansicht erhalten.
- **LAY-03** Im Browser Positionen vor und nach der Bedienung auf schmalen und breiten Bildschirmen vergleichen. Navigation, geladene Inhalte, Tastatur, reduzierte Bewegung und Überlauf prüfen. Grenzen im Prüfbericht dokumentieren.

Es gelten [DESIGN.md](../../DESIGN.md) und die bestehenden API- und Spielregeln. Responsive Umbrüche bei geänderter Breite und zusätzlicher Platz für neue Inhalte bleiben möglich.

## Ergänzung vom 18. Dezember 2026

Die [Folgenachricht](sources/STABLE_LAYOUT.md) präzisiert LAY-02 für einen deutlicher sichtbaren Übergang und autorisiert die Veröffentlichung.

- **LAY-04** Bei Seiten-, Sprach- und Ansichtswechseln den neuen Inhalt weich einblenden. Bedienelemente bleiben ortsfest, reduzierte Bewegung wird beachtet.
- **LAY-05** Den geprüften Stand über den Pull Request in main integrieren und die produktive Vercel-Version mit der öffentlichen Adresse abgleichen.
