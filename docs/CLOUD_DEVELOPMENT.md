# Vorübergehende Entwicklung in Codex Cloud

## Task 13

Admin-E2E und Migration laufen mit dem isolierten Cloud- oder GitHub-Actions-Teststack. Screenshots verwenden nur Testdaten und werden als Runtime-Artefakt abgelegt.

Seit der Wiederaufnahme von Task 12 gilt die Cloud-Entwicklung bis zur ausdrücklichen Rückkehr zum Haupt-PC. Für eine neue Sitzung zuerst den aktuellen GitHub-Branch mit dem gesicherten Commit vergleichen. Pakete gemäss Lockfile installieren. Im Cloud-Checkout erzeugt `pnpm env:init` die private Testkonfiguration; `pnpm infra:test:up` startet PostgreSQL, Redis und Mailpit. Die Konfiguration bleibt ausserhalb der Versionskontrolle. Die regulären Kommandos stehen in [Entwicklungsumgebung](LOCAL_DEVELOPMENT.md). Für lokale Prüfläufe mit gesperrtem Prisma-Binärdownload ist unten der Quellbuild beschrieben.


Die Arbeitsstrategie steht verbindlich in [AGENTS.md](../AGENTS.md#vorübergehende-cloud-entwicklungsstrategie). Quellcode, Tests und Anleitungen liegen im Repository. Git-Änderungen anhand ihres Arbeitspakets prüfen und über den Projektworkflow übernehmen.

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

Build, Typprüfung und Datenbanktests verwenden den generierten Prisma-Client. Im Final-Green-Lauf vom 10. Dezember 2026 lieferte der Proxy für die Prüfsumme auf `binaries.prisma.sh` HTTP 403. Der native Quellbuild gelang mit dem offiziellen Engine-Commit aus `pnpm-lock.yaml`. Eine Freigabe der Binärdomain erlaubt den regulären Download durch Prisma.

### Nativer Quellbuild für Linux x86-64 mit OpenSSL 3

Für Prisma 6.19.3 werden Git, Rust 1.90.0 (über rustup), ein C/C++-Compiler, pkg-config, Perl, OpenSSL-Entwicklungsheader und libclang benötigt. Die Cargo-Abhängigkeiten stammen aus dem Lockfile des Engine-Repositories. Im Produktstamm nach der Frozen-Lockfile-Installation ausführen. Der Build verwendet vier parallele Jobs.

```bash
set -euo pipefail
engine_commit=c2990dca591cba766e3b7ef5d9e8a84796e47ab7
rg -F "@prisma/engines-version@7.1.1-3.${engine_commit}" pnpm-lock.yaml >/dev/null
engine_source=$(mktemp -d)
git -C "$engine_source" init --quiet
git -C "$engine_source" fetch --depth=1 https://github.com/prisma/prisma-engines.git "$engine_commit"
git -C "$engine_source" checkout --quiet --detach FETCH_HEAD
test "$(git -C "$engine_source" rev-parse HEAD)" = "$engine_commit"
(
  cd "$engine_source"
  export CARGO_NET_GIT_FETCH_WITH_CLI=true CARGO_INCREMENTAL=0 CARGO_PROFILE_DEV_DEBUG=0
  cargo +1.90.0 build --locked -j 4 -p schema-engine-cli -p query-engine-node-api
)
prisma_dir=$(node -p "require('path').dirname(require.resolve('prisma/package.json',{paths:['./apps/server']}))")
engine_dir=$(node -p "require('path').dirname(require.resolve('@prisma/engines/package.json',{paths:[process.argv[1]]}))" "$prisma_dir")
lib_name=libquery_engine-debian-openssl-3.0.x.so.node
install -m 755 "$engine_source/target/debug/schema-engine" "$engine_dir/schema-engine-debian-openssl-3.0.x"
install -m 755 "$engine_source/target/debug/libquery_engine.so" "$engine_dir/$lib_name"
"$engine_dir/schema-engine-debian-openssl-3.0.x" --version | rg -F "$engine_commit"
node -e 'if (require(process.argv[1]).version().commit !== process.argv[2]) process.exit(1)' "$engine_dir/$lib_name" "$engine_commit"
install -m 755 "$engine_dir/$lib_name" "$prisma_dir/$lib_name"
corepack pnpm db:generate
corepack pnpm build
```

Die lokal kompilierten Dateien liegen unter `node_modules`. Nach dessen Austausch kann man sie aus dem erhaltenen Build-Verzeichnis erneut installieren. Für parallele Prüfläufe in anderen Installationen derselben Engine-Version akzeptiert Prisma die absoluten Pfade über `PRISMA_SCHEMA_ENGINE_BINARY` und `PRISMA_QUERY_ENGINE_LIBRARY`. Dieses Verfahren wurde für lokale Funktionsprüfungen mit dem Debug-Build verwendet.
