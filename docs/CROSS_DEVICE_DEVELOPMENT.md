# MINDCLASH auf einem weiteren Gerät

Benötigt werden Git, Node ab 22.14, Corepack, Docker mit Compose und ein GitHub-Konto mit Leserechten auf den privaten Bestand. Zum Sichern sind Schreibrechte für das jeweilige Ziel erforderlich.

```sh
git clone --branch docs/requirements-01-19 https://github.com/Philip222111/crazyquizbro.git
git clone --branch main https://github.com/Philip222111/mindclash-content.git
git -C crazyquizbro pull --ff-only
git -C mindclash-content pull --ff-only
cd crazyquizbro
corepack pnpm install --frozen-lockfile
corepack pnpm env:init
corepack pnpm infra:up
corepack pnpm db:migrate
corepack pnpm db:seed
corepack pnpm build
node scripts/content.mjs validate ../mindclash-content
corepack pnpm dev
```

Auf einem bestehenden Gerät die vorhandene lokale .env für die zugehörigen Datenbankvolumes verwenden. Git überträgt Code, Migrationen und Entwürfe. Lokale Konten, Sitzungen, redaktionelle Freigaben und Matches liegen in PostgreSQL. Ein frisch eingerichtetes Gerät erhält sie durch Klonen allein nicht.

Der letzte Parameter des Content-Befehls ist der frei wählbare Paketpfad. Für einen regulären Import mit lokaler Redaktionssitzung CONTENT_API_URL, CONTENT_WEB_ORIGIN und CONTENT_ADMIN_COOKIE für den laufenden Prozess setzen. Keine Sitzungsdaten im Repository speichern. In einem zweiten Terminal zuerst Vorschau, dann Import und Wiederholungsprüfung ausführen.

```sh
node scripts/content.mjs dry-run ../mindclash-content
node scripts/content.mjs import ../mindclash-content
node scripts/content.mjs dry-run ../mindclash-content
```

Erwartet werden beim zweiten Dry Run unveränderte Fragen mit Aktion `skip`. Der Import legt Entwürfe an. Eine autorisierte Redaktion prüft für jede Frage die Quellen bzw. den Lösungsnachweis, reicht die geprüfte Revision zum Review ein und lässt sie unabhängig freigeben. Erst veröffentlichte, gültige Single-Choice-Revisionen mit aktiver Kategorie werden im Training berücksichtigt. [Import und Redaktion](CONTENT_IMPORT_WORKFLOW.md)

```sh
corepack pnpm infra:test:up
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm test:unit
corepack pnpm test:training
corepack pnpm test:training:browser
```

Vor Änderungen AGENTS.md, den Arbeitsplan und die individuelle Anforderungsdatei lesen. Vor dem Push in jedem Checkout Zielbranch, Sichtbarkeit, `git status -sb` und `git diff --cached` prüfen. Änderungen gezielt stagen, auf beiden Zielbranches mit `[skip ci]` committen und den Stand mit `git push origin HEAD` sichern. Für den Vergleich `git rev-parse HEAD` und `git ls-remote origin refs/heads/BRANCHNAME` verwenden. [Lokale Dienste und Browser](LOCAL_DEVELOPMENT.md) · [Aktueller Arbeitsstand](acceptance/TASK_19_2_RESUME.md)
