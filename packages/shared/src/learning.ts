import { z } from "./schema-runtime.js";

const n = z.int().nonnegative();
const trend = z
  .object({ matches: n, before: n, delta: z.int(), after: n })
  .nullable();
const record = z.object({
  mode: z.enum(["TRAINING", "RANKED", "UNRANKED"]),
  matchId: z.uuid(),
  score: n,
  count: n,
  seconds: n,
  improved: z.boolean(),
  teamSize: n.nullable(),
});
export const learningSchema = z.object({
  schemaVersion: z.literal(1),
  asOf: z.iso.datetime(),
  today: n,
  weekDays: n,
  weekWorlds: n,
  perfect: n,
  seasonWins: n,
  pyramid: n,
  pyramidBest: z
    .object({ roomId: z.uuid(), run: n, improved: z.boolean() })
    .nullable()
    .optional(),
  trends: z.object({ week: trend, month: trend, season: trend }),
  records: z.array(record),
  worlds: z.array(
    z.object({
      id: z.uuid(),
      slug: z.string(),
      name: z.string(),
      topics: n,
      facts: n,
      correct: n,
      sessions: n,
      families: n,
      mastered: z.boolean(),
      last: z.iso.datetime(),
    }),
  ),
  pace: z.array(
    z.object({
      mode: z.string(),
      seconds: n,
      answered: n,
      incorrect: n,
      timeouts: n,
      median: n.nullable(),
    }),
  ),
});
export type Learning = z.infer<typeof learningSchema>;
