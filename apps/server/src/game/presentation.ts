import { Prisma } from "@prisma/client";
import { profileDefaults } from "@mindclash/shared";
import type {
  GameConfig,
  MatchCategoryView,
  MatchPresentation,
} from "@mindclash/shared/game";
import type { ManagedMatch, Tx } from "./store.js";

export function matchCategory(tx: Tx, ids: string[]) {
  if (!ids.length) return Promise.resolve([]);
  return tx.$queryRaw<MatchCategoryView[]>`
    WITH RECURSIVE trail AS (
      SELECT id AS subject, name, slug, "parentId" AS parent, 1 AS depth
      FROM "Category" WHERE id IN (${Prisma.join(ids.map((id) => Prisma.sql`${id}::uuid`))})
      UNION ALL
      SELECT trail.subject, trail.name, c.slug, c."parentId", trail.depth + 1
      FROM trail JOIN "Category" c ON c.id = trail.parent WHERE trail.depth < 8
    )
    SELECT DISTINCT ON (subject) subject AS id, name, slug AS "rootSlug"
    FROM trail ORDER BY subject, depth DESC`;
}

export async function matchPresentation(
  tx: Tx,
  match: ManagedMatch,
  config: GameConfig,
  own: { id: string; gamePhase: string | null },
  userId: string,
  comboMultiplierBps: number,
): Promise<{ participantCount: number; presentation: MatchPresentation }> {
  const [members, categories, grades] = await Promise.all([
    tx.matchParticipant.findMany({
      where: { matchId: match.id, gamePhase: { not: null } },
      orderBy: [{ joinedAt: "asc" }, { id: "asc" }],
      select: {
        id: true,
        score: true,
        gamePhase: true,
        player: {
          select: {
            displayName: true,
            avatarRef: true,
            bannerRef: true,
            accent: true,
          },
        },
      },
    }),
    matchCategory(tx, [...new Set([...config.rootIds, ...config.categoryIds])]),
    tx.playerAnswer.findMany({
      where: {
        matchId: match.id,
        participantId: own.id,
        attempt: 1,
        gameOutcome: { in: ["CORRECT", "INCORRECT", "TIMEOUT"] },
      },
      select: {
        gameOutcome: true,
        matchQuestion: { select: { round: { select: { number: true } } } },
      },
    }),
  ]);
  const host = match.creatorId === userId;
  const joined = own.gamePhase !== "INVITED";
  return {
    participantCount: members.length,
    presentation: {
      mode: config.mode,
      ownParticipantId: own.id,
      canStart: host && match.gamePhase === "READY",
      canCancel:
        host &&
        match.gameDueAt !== null &&
        (match.gameRound === 0 || members.length === 1),
      participants: members.flatMap(({ id, score, gamePhase, player }) =>
        gamePhase && (joined || id === own.id)
          ? [
              {
                id,
                phase: gamePhase,
                total: score,
                name: player.displayName,
                avatar: player.avatarRef ?? profileDefaults.avatar,
                banner: player.bannerRef ?? profileDefaults.banner,
                accent: player.accent,
              },
            ]
          : [],
      ),
      categories,
      difficulties: config.difficulties,
      answerMs: config.answerMs,
      comboMultiplierBps,
      history: grades.flatMap(({ gameOutcome, matchQuestion }) =>
        gameOutcome && gameOutcome !== "PENDING"
          ? [{ number: matchQuestion.round.number, outcome: gameOutcome }]
          : [],
      ),
    },
  };
}
