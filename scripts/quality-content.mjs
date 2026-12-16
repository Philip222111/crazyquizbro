// Run after build:base with BALANCED_BANK_TEST_ROOT pointing to a private
// QUAL-01 balanced preview. stdout contains aggregate diagnostics only.
import { pathToFileURL } from "node:url";
import { supportedLocales } from "../packages/shared/dist/locales.js";
import { pendingPackages } from "./quality-content-index.mjs";
import { clusters, profile, summarize } from "./quality-content-profile.mjs";
import { inventory } from "./quality-content-inventory.mjs";
import { simulate } from "./quality-content-simulation.mjs";
import { worlds } from "./question-content.mjs";

export function auditPreview(root, today, privateReview) {
  const buckets = clusters();
  const packages = [];
  for (const { world, sha256, questions } of pendingPackages(root)) {
    const facts = profile(questions, today, buckets);
    packages.push({ world, sha256, facts });
  }
  const all = packages.flatMap((pack) => pack.facts);
  if (new Set(all.map((f) => f.id)).size !== all.length)
    throw new Error("A canonical fact crosses packages");
  const summary = {
    date: today,
    status: "PENDING",
    totals: summarize(all),
    pool: inventory(all),
    worlds: {},
  };
  for (const pack of packages) {
    const { world, facts } = pack;
    const topics = Object.fromEntries(
      worlds
        .get(world)
        .map((topic) => [
          topic,
          inventory(facts.filter((f) => f.topic === topic)),
        ]),
    );
    summary.worlds[world] = {
      totals: summarize(facts),
      pool: inventory(facts),
      topics,
      simulation: simulate(facts),
    };
    if (privateReview)
      for (const language of supportedLocales) privateReview(pack, language);
  }
  return summary;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const root = process.env.BALANCED_BANK_TEST_ROOT;
  if (!root)
    throw new Error(
      "Set BALANCED_BANK_TEST_ROOT to the isolated balanced preview",
    );
  console.log(
    JSON.stringify(
      auditPreview(root, new Date().toISOString().slice(0, 10)),
      null,
      2,
    ),
  );
}
