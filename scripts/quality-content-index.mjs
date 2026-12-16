import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { appliedFamilies } from "../apps/server/src/game/applied-families.generated.ts";
import { questionFamilies } from "../apps/server/src/game/question-families.generated.ts";

const sha = (data) => createHash("sha256").update(data).digest("hex");
const tables = [questionFamilies, appliedFamilies];

// Paired after running both private family exporters in check mode. A changed
// package or changed group membership requires a fresh editorial comparison.
// The first table also contains legacy IDs needed for earlier match histories.
const lock = {
  version: "mc-family-v1",
  manifest: "85fd8a78f8698fb3a6b95f8823f478a6fc1f63c0997691c44996e0e2923377a8",
  index: "c273bb0f0df06f90540c910a15064d24a39841be2d2824052602b10e3e9049e5",
};

export function checkPair(manifest, families, expected) {
  if (
    sha(manifest) !== expected.manifest ||
    sha(JSON.stringify(families)) !== expected.index
  )
    throw new Error("Snapshot and family index do not match the reviewed pair");
}

const lookup = new Map();
for (const [index, group] of tables.flat().entries())
  for (const member of group.split(" ")) {
    if (lookup.has(member)) throw new Error("Ambiguous family membership");
    lookup.set(member, index);
  }

export function familyOf(id) {
  return lookup.get(sha(lock.version + "/" + id).slice(0, 20));
}

// Never pass an untrusted manifest path or raw private content into errors.
export function* pendingPackages(root) {
  const manifest = readFileSync(join(root, "manifest.json"));
  checkPair(manifest, tables, lock);
  for (const pack of JSON.parse(manifest).packages) {
    if (
      !/^worlds\/[a-z0-9-]+\.json$/.test(pack.file) ||
      pack.review !== "PENDING"
    )
      throw new Error("Expected a pending review package");
    const bytes = readFileSync(join(root, pack.file));
    if (sha(bytes) !== pack.sha256)
      throw new Error("Package bytes differ from the pinned manifest");
    const { questions, world } = JSON.parse(bytes);
    yield { questions, world, sha256: pack.sha256 };
  }
}
