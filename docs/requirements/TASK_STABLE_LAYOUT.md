# Stabile Bedienung bei Sprachwechsel und Interaktion

Der [Originalauftrag](sources/STABLE_LAYOUT.md) vom 18. Dezember 2026 ergänzt [MC-009-M1](sources/MOTION_REFINEMENT_WORK_ORDER.md) und [PLAY-08](TASK_BUTTON_HIERARCHY.md). Ausgangspunkt ist main bei 687b3c8 nach [NAME](TASK_NAME_MODERATION.md).

- **LAY-01** Die gemeinsame Navigation und gleichbleibende Bedienelemente behalten bei gleicher Fenstergrösse ihre Position in en, de, fr, it, es und pt. Übersetzungen und Textvergrösserung bleiben lesbar.
- **LAY-02** Klicks, Rückmeldungen und Sprachwechsel sollen die umgebende Seite ruhig lassen. Übergänge berücksichtigen die Bewegungspräferenz. Fokus, Scrollposition und Eingaben bleiben bei gleicher Ansicht erhalten.
- **LAY-03** Im Browser Positionen vor und nach der Bedienung auf schmalen und breiten Bildschirmen vergleichen. Navigation, geladene Inhalte, Tastatur, reduzierte Bewegung und Überlauf prüfen. Grenzen im Prüfbericht dokumentieren.

Es gelten [DESIGN.md](../../DESIGN.md) und die bestehenden API- und Spielregeln. Responsive Umbrüche bei geänderter Breite und zusätzlicher Platz für neue Inhalte bleiben möglich.
