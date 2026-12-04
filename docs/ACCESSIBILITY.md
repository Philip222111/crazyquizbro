# Barrierefreiheit

## Gaming-Oberfläche in Task 10

Die Browserprüfung deckt Navigation und Drawer mit Escape und Fokusrückgabe, Galaxy-Bedienung per Tastatur, fokussierbare Steuerelemente, beschriftete Einstellungsfelder sowie die zugänglichen Karten- und Listenalternativen ab. Axe prüft die ausgewählten Oberflächen mit WCAG-2.0-, 2.1- und 2.2-Tags. Lighthouse ergänzt die Prüfung des Produktionsbuilds. Die Darstellung wurde bei schmalen Viewports und mit auf 200 Prozent vergrösserter Chromium Visual Viewport überprüft.

In der Sichtprüfung sind Fokus, lesbare Karten, sichtbare Statusmeldungen und erreichbare Aktionen auf den Hauptansichten berücksichtigt. Die Hauptaktionen haben mindestens 44 CSS-Pixel Zielgrösse. Der erste Lighthouse-Lauf meldete sechs abweichende zugängliche Namen im Dashboard. Die Links verwenden jetzt ihren sichtbaren Text für den zugänglichen Namen.

Diese Abnahme deckt automatisierte Regeln und ausgewählte visuelle und interaktive Prüfungen ab. Eine manuelle Screenreader-Prüfung, physische Eingabegeräte und ein vollständiger WCAG-2.2-AA-Nachweis bleiben offen. [Prüfbericht](../TEST_REPORT.md) · [Browser-Kompatibilität](BROWSER_COMPATIBILITY.md)

## Vorherige Prüfungen

Am 3. Dezember 2026 wurden die Showcase-Interaktionen, WCAG-Tags in axe, Label-Zuordnung, Fokus, Kontrast und responsive Darstellung in Chrome, Firefox und WebKit geprüft. Der Ghost-Button und die plattformübergreifende Fokusrückgabe wurden korrigiert. Umfang siehe [Abnahme](ACCEPTANCE_07_1.md).


Die Gestaltung orientiert sich an WCAG 2.2 AA. Chromium prüft beim Showcase den CTA-Kontrast gegen 4,5:1, vier Layoutgrössen ohne horizontalen Seitenüberlauf, den Tastaturwechsel per Pfeiltaste, native Eingaben, den Fokus im modalen Dialog und die Rückkehr zum Auslöser nach Escape. Ausserdem prüft der Test die statische Spinner-Darstellung bei reduzierter Bewegung.

Eingaben nutzen sichtbare Labels und verknüpfen Fehler mit `aria-describedby`. Status nutzt Text und Symbol. Dialoge verwenden native Modalität und `aria-labelledby`. Tabs verwenden einen beweglichen Tabstop und besitzen getrennt verknüpfte Panels. Statusmeldungen im Toast bleiben bis zum Schliessen verfügbar. Der Showcase enthält einen sichtbaren Sprunglink bei Tastaturfokus. In engen Bereichen brechen Karten um, Tabellen erhalten einen benannten scrollbaren Container.

Eine vollständige Prüfung aller Farbkombinationen, Zoomstufen, Browser, Screenreader, Eingabemethoden und Systemkontraste steht aus. Kontextaktionen sind zusätzlich als sichtbares natives Aufklappelement erreichbar. Die Showcase-Tests dokumentieren gezielte Funktions- und Kontrastprüfungen.
