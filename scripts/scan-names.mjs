import { realpath } from "node:fs/promises";
import { dirname, isAbsolute, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { ScanError, scanNames } from "../apps/server/dist/names/scan.js";

async function main() {
  const { values } = parseArgs({
    options: {
      "dry-run": { type: "string" },
      apply: { type: "string" },
      confirm: { type: "string" },
      "batch-size": { type: "string", default: "50" },
      "pause-ms": { type: "string", default: "150" },
    },
  });
  const file = values.apply ?? values["dry-run"];
  const batchSize = Number(values["batch-size"]);
  const pauseMs = Number(values["pause-ms"]);
  if (
    !file ||
    !isAbsolute(file) ||
    (values.apply === undefined
      ? values.confirm !== undefined
      : values["dry-run"] !== undefined ||
        !/^[a-f0-9]{64}$/.test(values.confirm ?? "")) ||
    !Number.isInteger(batchSize) ||
    batchSize < 1 ||
    batchSize > 250 ||
    !Number.isInteger(pauseMs) ||
    pauseMs < 25 ||
    pauseMs > 5000
  )
    throw new ScanError(
      "Aufruf mit --dry-run /pfad/plan.ndjson oder --apply /pfad/plan.ndjson --confirm <sha256> und gültigen Grenzen.",
    );
  const checkout = fileURLToPath(new URL("../", import.meta.url));
  const path = await realpath(values.apply ? file : dirname(file));
  const distance = relative(checkout, path);
  if (!isAbsolute(distance) && distance.split(sep)[0] !== "..")
    throw new ScanError("Vorschau ausserhalb des Repositorys speichern.");
  const result = await scanNames({
    file,
    confirm: values.confirm,
    batchSize,
    pauseMs,
  });
  console.log(
    JSON.stringify({ mode: values.apply ? "apply" : "dry-run", ...result }),
  );
}

main().catch((error) => {
  // Do not print Prisma exceptions, connection URLs, names or paths to logs.
  console.error(
    error instanceof ScanError
      ? error.message
      : error.code === "EEXIST"
        ? "Vorschau existiert bereits. Neuen Pfad wählen."
        : "Namensprüfung abgebrochen. Argumente, Datenbank, Regelstand und Dateirechte prüfen.",
  );
  process.exitCode = 1;
});
