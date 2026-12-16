import { appliedFamilies } from "./applied-families.generated.js";
import { Prisma } from "@prisma/client";
import { questionFamilies } from "./question-families.generated.js";

// The trial importer deliberately strips editorial metadata. Bucket variants by
// an opaque digest of the canonical ID so a locale switch keeps the same family.
// A bucket changes only the draw order. It never decides eligibility or scoring.
const groups = JSON.stringify(
  Object.fromEntries(
    [...questionFamilies, ...appliedFamilies].flatMap((group, index) =>
      group.split(" ").map((digest) => [digest, index]),
    ),
  ),
);

// Both callers deduplicate canonical IDs and filter releases before this step.
// Non-members form singleton groups. Prefer one of each family, then seconds,
// without exhausting a small pool or reviving withdrawn questions.
export function diversityOrder(salt: string, perTier = false) {
  const partition = perTier ? Prisma.sql`difficulty,` : Prisma.empty;
  return Prisma.sql`
    families AS (
      SELECT key, value AS family FROM jsonb_each_text(${groups}::jsonb)
    ), draws AS (
      SELECT f.*, md5(${salt} || canonical) AS draw,
        coalesce(g.family, canonical) AS family
      FROM candidates f LEFT JOIN families g
        ON g.key = left(encode(sha256(convert_to('mc-family-v1/' || canonical, 'UTF8')), 'hex'), 20)
    ), diversified AS (
      SELECT *, row_number() OVER (
        PARTITION BY ${partition} family ORDER BY seen NULLS FIRST, draw, id
      ) AS family_slot,
      max(seen) OVER (PARTITION BY ${partition} family) AS family_seen
      FROM draws
    )`;
}
