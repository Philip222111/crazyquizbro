# WebSocket-Protokoll

Der verbindliche [Shared-Vertrag](../packages/shared/src/realtime.ts) definiert Pfad, Version, Eventnamen, Payloads, Bestätigungen und Benachrichtigungen. Socket.IO verwendet WebSocket unter `/realtime/socket.io`. Der Client übermittelt beim Verbindungsaufbau die Protokollversion und bei Wiederaufnahme den Sitzungsnachweis. Der Server prüft eingehende Nachrichten mit den [Eingabeschemas](../apps/server/src/realtime/protocol.ts). Ein erfolgreicher technischer Raumbeitritt ist Voraussetzung für Raumnachrichten. [Laufzeittests](../tests/realtime.integration.mjs)
