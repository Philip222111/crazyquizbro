# Bekannte Probleme und Grenzen

- Keine bekannten abnahmeblockierenden Fehler in Task 01.
- Die vollständige ursprüngliche Projektbeschreibung und die vollständigen Inhalte von Task 04–60 fehlen. Keine Spielregeln oder Arbeitspakete ergänzend erfunden.
- ESLint 9 meldet bei Installation das Ende seines Supportzyklus. Lint funktioniert; ein Wechsel der Toolchain sollte separat auf Kompatibilität geprüft werden.
- pnpm meldet ein übersprungenes esbuild-Installationsskript. Build und Browserstart mit den installierten Plattformbinärdateien wurden auf Windows geprüft; andere Betriebssysteme sind nicht getestet.
- Statusanzeige: Ergebnis der letzten Prüfung, kein kontinuierliches Monitoring. Health meldet keinen Migrationsstand; dafür `pnpm db:status` verwenden.
- Die Seed-Fragen sind nicht redaktionell geprüft und bleiben DRAFT. Die Wahr/Falsch-Validierung unterstützt derzeit deutsche und englische Optionsbeschriftungen.
- Das Rate Limit arbeitet pro Prozess. Hinter einem Reverse Proxy teilen sich gemäss aktueller Konfiguration alle Requests vom selben unmittelbaren Peer dessen Limit.
- Fragenversionen, die bereits vor der dritten Migration überschrieben wurden, werden nicht erfunden. Bestehende Match-Snapshots bleiben erhalten; danach verlassene Versionen werden separat archiviert.
- Windows/OneDrive kann bei der wiederholten Prisma-Codegenerierung EBUSY-Dateisperren verursachen. Bei Bedarf aus einem nicht synchronisierten lokalen Ordner mit unverändertem Lockfile installieren und starten; die abschliessenden Browserläufe waren dort erfolgreich.
