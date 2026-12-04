# Redis

Die Compose-Dienste, Ports und Kennwörter sind in [Lokale Entwicklung](LOCAL_DEVELOPMENT.md) beschrieben. RedisService verwendet getrennte ioredis-Verbindungen für Befehle, Veröffentlichung und Abonnements. Readiness berücksichtigt alle drei Verbindungen und bei aktiviertem Testmodus den Adapter. RedisKeys bildet Schlüssel aus Präfix, Typ und validierter ID. Sitzungsübernahme, Raumoperationen und Limits verwenden atomare Redis-Operationen und zeitlich begrenzte Zustände. Die Redis-Integration prüft unter anderem TTL, Zähler, Sperren, Pub/Sub und Wiederverbindung.
