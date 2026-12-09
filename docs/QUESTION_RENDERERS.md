# Fragetypen

Die Renderer-Zuordnung in QuestionScreen wählt die zur publizierten Engine-Frage passende Interaktion. MULTIPLE_CHOICE ist der bestehende Single-Choice-Vertrag. Der Renderer nutzt die tatsächliche Anzahl von Optionen und sendet genau eine stabile Options-ID aus dem Snapshot.

Die Redaktionstexte werden als React-Text gerendert. Zeilenumbrüche und lange Inhalte bleiben lesbar. Redaktionelles HTML, nicht freigegebene zukünftige Fragen oder externe Medien werden nicht geladen. Erklärungen und die richtige Option erscheinen ausschliesslich aus dem Auflösungsfeld des Servers.

Weitere Fragetypen benötigen zuerst einen autoritativen Engine-Vertrag und eine serverseitige Auswertung. Bis dahin zeigt die Oberfläche einen verständlichen Hinweis für einen unbekannten Renderer.
