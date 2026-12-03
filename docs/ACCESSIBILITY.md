# Barrierefreiheit

Die Gestaltung orientiert sich an WCAG 2.2 AA. Chromium prüft beim Showcase den CTA-Kontrast gegen 4,5:1, vier Layoutgrössen ohne horizontalen Seitenüberlauf, den Tastaturwechsel per Pfeiltaste, native Eingaben, den Fokus im modalen Dialog und die Rückkehr zum Auslöser nach Escape. Ausserdem prüft der Test die statische Spinner-Darstellung bei reduzierter Bewegung.

Eingaben nutzen sichtbare Labels und verknüpfen Fehler mit `aria-describedby`. Status nutzt Text und Symbol. Dialoge verwenden native Modalität und `aria-labelledby`. Tabs verwenden einen beweglichen Tabstop und besitzen getrennt verknüpfte Panels. Statusmeldungen im Toast bleiben bis zum Schliessen verfügbar. Der Showcase enthält einen sichtbaren Sprunglink bei Tastaturfokus. In engen Bereichen brechen Karten um, Tabellen erhalten einen benannten scrollbaren Container.

Eine vollständige Prüfung aller Farbkombinationen, Zoomstufen, Browser, Screenreader, Eingabemethoden und Systemkontraste steht aus. Kontextaktionen sind zusätzlich als sichtbares natives Aufklappelement erreichbar. Die Showcase-Tests dokumentieren gezielte Funktions- und Kontrastprüfungen.
