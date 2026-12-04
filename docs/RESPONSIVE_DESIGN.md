# Responsives Layout

Die Application Shell verwendet bis 800 CSS-Pixel die untere Navigation. Im niedrigen Querformat gilt sie bis 1024 CSS-Pixel. Safe Areas werden am Seitenrand und an der unteren Navigation berücksichtigt. Wenn ein Textfeld fokussiert ist und der Browser eine deutlich kleinere Visual Viewport meldet, gibt die Leiste den Platz für die Tastatur frei. Das Layout bleibt scrollbar. Browserzoom und die Eingabe-Vergrösserung bleiben verfügbar.

Die Hauptaktionen, Navigation und Einstellungen verwenden mindestens 44 CSS-Pixel als Zielgrösse. Der Drawer passt seine Höhe an den dynamischen Viewport an, scrollt unabhängig und schliesst bei Escape oder beim Wechsel zum Desktop-Layout. Das bestehende Dialogelement stellt den Fokus nach dem Schliessen zurück.

Breite Ansichten behalten die Sidebar und eine begrenzte Text- und Inhaltsbreite. Auf Ultrawide-Monitoren begrenzt die zentrierte Shell auch den Abstand zwischen Navigation und Inhalt. Dashboard und Galaxie nutzen ihre vorhandenen flexiblen Raster.

Die Galaxie unterstützt Zeiger- und Touch-Pan, Zweifinger-Zoom sowie Alt + Mausrad. Normales Mausrad-Scrollen und Browserzoom bleiben ausserhalb dieser Karten-Geste bestehen. Schaltflächen und die bereits vorhandenen Tastaturkommandos bieten dieselben Operationen. Karten und Liste bleiben jederzeit erreichbar.
