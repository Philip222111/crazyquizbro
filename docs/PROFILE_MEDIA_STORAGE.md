# Profildateien und Medien

Task 12 verwendet ausschliesslich kataloggebundene SVG-Motive aus dem Build. Die API speichert zulässige IDs und liefert keine beliebigen Bild-URLs oder Dateipfade aus. Individuelle Uploads sind als optionale Erweiterung verschoben. Das Projekt hat aktuell keinen gemeinsam nutzbaren Blob-Speicher und keinen eingerichteten Moderations- und Medienlöschprozess.

Ein späterer Medienadapter soll Schreiben, Lesen und Löschen über eine opake, serverseitig erzeugte Referenz kapseln. Vor der Aktivierung sind Inhaltsprüfung, erneute Kodierung und Metadatenentfernung, Grössen- und Speichergrenzen, private Zugriffskontrolle und bereinigte verwaiste Uploads zu prüfen. Ein lokaler Speicher für einen Entwicklungsprozess und ein gemeinsam genutzter Produktionsspeicher können hinter dieser Schnittstelle liegen.
