# Responsive Darstellung

Die Arena nutzt zwei Bereiche auf Desktop und stapelt den Spielerbereich auf kleineren Viewports. Antwortkarten wechseln auf schmalen Geräten auf eine Spalte. Breite und Höhe des Inhalts folgen Fragen und Antworttexten. Der Dialog und die Navigation reservieren keine dauerhaft verdeckende Bildschirmfläche.

Browserprüfungen messen 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1366, 1440, 1920 und 2560 CSS-Pixel auf horizontalen Overflow. Geprüft werden zusätzlich die Zielgrösse von Antwortkarten, Touch, geschlossener Dialog und reduzierte Bewegung. Lange Texte umbrechen auf Karten und im Fragenbereich. Safe Areas und dynamische Viewport-Höhen werden über CSS berücksichtigt.
