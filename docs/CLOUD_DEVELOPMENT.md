# Vorübergehende Entwicklung in Codex Cloud

Die frühere Cloud-Beschränkung ist seit Task 07.1 aufgehoben. Diese Hinweise beschreiben die damalige eingeschränkte Umgebung. Für den vollständigen Stack gilt [Lokale Entwicklung](LOCAL_DEVELOPMENT.md).


Die Arbeitsstrategie steht verbindlich in [AGENTS.md](../AGENTS.md#mindclash--vorübergehende-cloud-entwicklungsstrategie). Quellcode, Tests und Anleitungen liegen im Repository. Git-Änderungen anhand ihres Arbeitspakets prüfen und über den Projektworkflow übernehmen.

## Frontend ohne Backend

Im Cloud-Checkout mit vorhandenem Node und Corepack:

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm --filter @mindclash/shared build
corepack pnpm --filter @mindclash/web dev:watch
```

Der Dev-Server stellt `/dev/design-system` bereit. Die technische Hauptseite zeigt den tatsächlichen API-Ausfall. Der Showcase nutzt ausschliesslich ausdrücklich gekennzeichnete Fixtures und stellt keine Backend-Anfragen.

```sh
corepack pnpm --filter @mindclash/web check
corepack pnpm lint
corepack pnpm test:design
```

Playwright verwendet Chrome oder einen kompatiblen Browser über `BROWSER_EXECUTABLE`. `DESIGN_SCREENSHOT_DIR` aktiviert Bildartefakte ausserhalb des Codes. Das Verfahren und die Grössen stehen unter [Designsystem](./DESIGN_SYSTEM.md).

## Backend-Prüfungen

Die regulären Befehle für Build, Typprüfung und Datenbank erwarten einen regulär generierten Prisma Client. Für getrennte Echtzeit- und HTTP-Funktionsprüfungen war eine temporäre Schema-Codegenerierung ohne native Prisma-Engine möglich. Sie nutzte dieselbe Prisma-Version im Cloud-Cachespeicher und lief ausserhalb der Produktionspipeline. Damit wurden die bestehenden Quellen gebaut und ausgeführt. Aussagen über den Datenbankzugriff erfordern weiterhin die native Abnahme. Siehe [blockierte Prüfungen](./BLOCKED_CHECKS.md).
