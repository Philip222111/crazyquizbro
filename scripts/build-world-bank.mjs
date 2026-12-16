import {
  lstat,
  mkdir,
  mkdtemp,
  readdir,
  realpath,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import {
  basename,
  dirname,
  isAbsolute,
  join,
  relative,
  resolve,
  sep,
} from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  inspectContent,
  worldFileSchemaVersion,
  worlds,
} from "./question-content.mjs";

const product = fileURLToPath(new URL("../", import.meta.url));

async function verifiedPackage(path) {
  const report = await inspectContent(path);
  const errors = report.issues.filter(({ level }) => level === "error");
  if (errors.length) throw new Error(`${basename(path)}: ${errors[0].code}`);
  return report;
}

export async function buildWorldBank(inputs, destination) {
  const rows = [];
  for (const input of inputs) rows.push(...(await verifiedPackage(input)).rows);
  return writeWorldFiles(rows, destination);
}

export async function writeWorldFiles(rows, destination) {
  const outputName = basename(resolve(destination));
  const parent = await realpath(dirname(resolve(destination)));
  const target = join(parent, outputName);
  const fromProduct = relative(await realpath(product), target);
  if (
    !isAbsolute(fromProduct) &&
    fromProduct !== ".." &&
    !fromProduct.startsWith(".." + sep)
  )
    throw new Error(
      "Der Fragenbestand muss ausserhalb des Produktrepositorys liegen.",
    );

  const byWorld = new Map([...worlds.keys()].map((world) => [world, []]));
  for (const { identity, draft } of rows) {
    if (!draft.international || identity.revision !== 1)
      throw new Error(
        "Weltdateien bündeln internationale Erstfassungen. Folgerevisionen separat importieren.",
      );
    byWorld.get(identity.world).push({ identity, draft });
  }
  for (const [world, questions] of byWorld)
    if (!questions.length)
      throw new Error("Für diese Wissenswelt fehlen Fragen: " + world);

  const stage = await mkdtemp(join(parent, "." + outputName + "-"));
  try {
    const folder = join(stage, "worlds");
    await mkdir(folder);
    for (const [world, questions] of byWorld) {
      questions.sort((a, b) =>
        a.identity.key.localeCompare(b.identity.key, "en"),
      );
      const header = JSON.stringify({
        schemaVersion: worldFileSchemaVersion,
        packageVersion: "1.0.0",
        world,
      });
      const body = questions
        .map((question) => JSON.stringify(question))
        .join(",\n");
      await writeFile(
        join(folder, world + ".json"),
        header.slice(0, -1) + ',"questions":[\n' + body + "\n]}\n",
      );
    }
    const report = await inspectContent(stage, { checkManifest: false });
    const error = report.issues.find(({ level }) => level === "error");
    if (error)
      throw new Error(
        `Ungültiger Weltbestand: ${error.code} (${error.package ?? error.file})`,
      );
    await writeFile(
      join(stage, "manifest.json"),
      JSON.stringify(report.manifest, null, 2) + "\n",
    );

    const previous = await lstat(target).catch((error) => {
      if (error.code !== "ENOENT") throw error;
      return undefined;
    });
    if (!previous) await rename(stage, target);
    else {
      if (previous.isSymbolicLink() || !previous.isDirectory())
        throw new Error("Das Ziel ist kein reguläres Verzeichnis.");
      const existing = await verifiedPackage(target);
      if (JSON.stringify(existing.manifest) !== JSON.stringify(report.manifest))
        throw new Error(
          "Ziel enthält einen anderen Bestand. Eine neue Ausgabe verwenden.",
        );
    }
    return report.manifest;
  } finally {
    if (
      dirname(stage) === parent &&
      basename(stage).startsWith("." + outputName + "-")
    )
      await rm(stage, { recursive: true, force: true });
  }
}

if (
  process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url
) {
  const [source, target, ...extras] = process.argv.slice(2);
  if (!source || !target)
    throw new Error(
      "Aufruf: node --experimental-strip-types scripts/build-world-bank.mjs <international-ordner> <privates-ziel> [zusatzpakete …]",
    );
  const inputs = (await readdir(source, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .map((entry) => join(source, entry.name))
    .sort();
  const manifest = await buildWorldBank([...inputs, ...extras], target);
  console.log(
    JSON.stringify({
      files: manifest.packages.length,
      questions: manifest.canonicalCount,
      versions: manifest.questionCount,
    }),
  );
}
