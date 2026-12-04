# Browser-Kompatibilität

Die Prüfungen verwenden die vorhandene Playwright-Infrastruktur. Chrome und Edge verwenden die installierten Chromium-Browser. Firefox und WebKit stammen aus Playwright. WebKit dient als Abdeckung der Browser-Engine. Eine separat installierte Safari-Version ist auf dem lokalen Windows-Rechner nicht verfügbar.

| Browser unter Windows | Version       | Phase-2-Suite | Audio                                                                             |
| --------------------- | ------------- | ------------: | --------------------------------------------------------------------------------- |
| Google Chrome         | 158.0.8127.88 |           3/3 | Native Wiedergabe                                                                 |
| Microsoft Edge        | 158.0.4370.45 |           3/3 | Native Wiedergabe                                                                 |
| Playwright Chromium   | 159.0.8154.6  |           3/3 | Native Wiedergabe                                                                 |
| Playwright Firefox    | 159.0         |           3/3 | Native Wiedergabe                                                                 |
| Playwright WebKit     | 27.2          |           3/3 | Fehlermeldung geprüft. Der lokale Engine-Build stellt keinen Audiokontext bereit. |

Die Prüfmatrix umfasst 13 Breiten von 320 bis 3440 CSS-Pixeln sowie zusätzliche niedrige Querformate. Die Chromium-Prüfung emuliert zwei Touchkontakte und eine vergrösserte Visual Viewport. Die Layoutprüfung verwendet CSS-Pixel und Browserkontexte. Physische iOS- und Android-Geräte sowie echte Bildschirmtastaturen bleiben eigenständige Geräteprüfungen.

Web Audio ist optional, setzt eine Benutzeraktion voraus und hat bei fehlender Browserunterstützung eine Statusmeldung. Navigation und Zugriff auf Inhalte bleiben dabei verfügbar. Die Tests instrumentieren native Oszillatoren sowie Gain und das Schliessen des Kontexts.

`pnpm test:phase2` verwendet standardmässig Google Chrome. `BROWSER_CHANNEL=msedge` und `BROWSER_CHANNEL=chromium` wählen die entsprechenden Chromium-Browser. `TEST_BROWSER=firefox` oder `TEST_BROWSER=webkit` wählen die Playwright-Engine. Die Browser können mit `pnpm exec playwright-core install chromium firefox webkit` installiert werden. Der Regressionslauf für die Fokus-Rückgabe nach Escape bestand im lokalen WebKit zehnmal hintereinander.
