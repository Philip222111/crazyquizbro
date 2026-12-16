import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export async function testCatalogDirectory(t) {
  const dir = await mkdtemp(join(tmpdir(), "mindclash-private-catalog-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}
