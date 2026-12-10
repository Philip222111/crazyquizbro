# MINDCLASH auf einem weiteren Gerät

Benötigt werden Git, Node ab 22.14, Corepack, Docker mit Compose und ein GitHub-Konto mit Leserechten auf den privaten Bestand. Zum Sichern sind Schreibrechte für das jeweilige Ziel erforderlich.

```sh
git clone --branch feat/final-green-19-2-f https://github.com/Philip222111/crazyquizbro.git
git clone --branch feat/final-green-content https://github.com/Philip222111/mindclash-content.git
git -C crazyquizbro pull --ff-only
git -C mindclash-content pull --ff-only
cd crazyquizbro
corepack pnpm install --frozen-lockfile
test -f .env || corepack pnpm env:init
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

Vor Änderungen AGENTS.md, den Arbeitsplan und die individuelle Anforderungsdatei lesen. Vor dem Push in jedem Checkout Zielbranch, Sichtbarkeit, `git status -sb` und `git diff --cached` prüfen. Änderungen gezielt stagen, auf beiden Zielbranches mit `[skip ci]` committen und den Stand mit `git push origin HEAD` sichern. Für den Vergleich `git rev-parse HEAD` und `git ls-remote origin refs/heads/BRANCHNAME` verwenden. [Lokale Dienste und Browser](LOCAL_DEVELOPMENT.md) · [Aktueller Arbeitsstand](acceptance/FINAL_GREEN_RESUME.md)


## Übergabe für 19.2-F

Produktbasis `d0ead9b`, konsolidierter Quell- und Teststand `ae56e425cfe27404bea72585404ff20506406ff2`, main beim Abgleich `b890180003d5ab13085d614cb4032d69bf766928`. Die folgenden Berichtscommits sind im gemeinsam gesicherten Arbeitsbranch enthalten. Der aktuelle prüfbare Branchstand steht in [PR #20](https://github.com/Philip222111/crazyquizbro/pull/20). Privater Arbeitsstand `2df3b6154b9e1125445d81abd32319ba3f9eecaa` auf `feat/final-green-content`, private Ausgangsbasis `e86a4b9`. Prüfe nach dem Pull die vollständigen Objektnamen:

```sh
git rev-parse HEAD
git ls-remote origin refs/heads/feat/final-green-19-2-f
git -C ../mindclash-content rev-parse HEAD
git -C ../mindclash-content ls-remote origin refs/heads/feat/final-green-content
```

Für die Mengenprüfung aller internationalen Pakete verwende `node scripts/international-coverage.mjs ../mindclash-content/international/*`. Ein isolierter Vollimport nutzt `CONTENT_TEST_COLLECTION=../mindclash-content/international node --env-file=.env --test tests/international-import.integration.mjs` im Produktstamm nach Build und Start der Testdienste. Die ausführliche Browsermatrix verlangt `CONTENT_TEST_ROOT=../mindclash-content` und einen installierten Playwright-Browser. Der lokale Solo-Import und die Veröffentlichung verwenden die gesonderten, revisionsgebundenen Entscheidungen der Redaktion. Vorhandene Gerätebestände mit ihren zugehörigen Schlüsseln und Volumes weiterverwenden. Für den regulären Spielbetrieb müssen Trainingsmodus und genügend geeignete Sprachrevisionen im selben Datenbestand verfügbar sein.
