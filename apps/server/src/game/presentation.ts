import { lobbyOutfits } from "./shop.js";
import { Prisma } from "@prisma/client";
import { profileDefaults } from "@mindclash/shared";
import {
  pyramidRules,
  type MatchCategoryView,
  type MatchParticipantView,
  type MatchPresentation,
} from "@mindclash/shared/game";
import { readBotSpec } from "./bots/rules.js";
import { pyramidProgress } from "./pyramid.js";
import { matchTeam } from "./teams.js";
import type { ManagedMatch, EngineConfig, Tx } from "./store.js";

export function matchCategory(tx: Tx, ids: string[]) {
  if (!ids.length) return Promise.resolve([]);
  return tx.$queryRaw<MatchCategoryView[]>`
    WITH RECURSIVE trail AS (
      SELECT id AS subject, name, slug, slug AS ancestor_slug, "parentId" AS parent, 1 AS depth
      FROM "Category" WHERE id IN (${Prisma.join(ids.map((id) => Prisma.sql`${id}::uuid`))})
      UNION ALL
      SELECT trail.subject, trail.name, trail.slug, c.slug, c."parentId", trail.depth + 1
      FROM trail JOIN "Category" c ON c.id = trail.parent WHERE trail.depth < 8
    )
    SELECT DISTINCT ON (subject) subject AS id, name, slug, ancestor_slug AS "rootSlug"
    FROM trail ORDER BY subject, depth DESC`;
}

export async function matchPresentation(
  tx: Tx,
  match: ManagedMatch,
  config: EngineConfig,
  own: { id: string; gamePhase: string | null },
  userId: string,
  comboMultiplierBps: number,
): Promise<{ participantCount: number; presentation: MatchPresentation }> {
  const [members, categories, grades, pyramid] = await Promise.all([
    tx.matchParticipant.findMany({
      where: { matchId: match.id, gamePhase: { not: null } },
      orderBy: [{ joinedAt: "asc" }, { id: "asc" }],
      select: {
        id: true,
        playerId: true,
        score: true,
        team: true,
        gamePhase: true,
        kind: true,
        botSpec: true,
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
    config.mode === "PYRAMID" ? pyramidProgress(tx, match.id, match.gameRound) : undefined,
  ]);
  const host = match.creatorId === userId;
  const joined = own.gamePhase !== "INVITED";
  const waiting = match.gamePhase === "WAITING_FOR_PLAYERS" || match.gamePhase === "READY";
  const outfits = waiting && (config.mode === "RANKED" || config.mode === "UNRANKED" || config.mode === "PYRAMID")
    ? await lobbyOutfits(tx, members.flatMap(m => m.playerId && (joined || m.id === own.id) ? [m.playerId] : []))
    : undefined;
  return {
    participantCount: members.length,
    presentation: {
      mode: config.mode,
      ...(config.mode === "TRAINING"
        ? {
            trainingMode: config.trainingMode,
            reviewMistakes: config.reviewMistakes,
          }
        : {}),
      ...((config.mode === "UNRANKED" || config.mode === "PYRAMID") && config.lobby
        ? { lobby: { capacity: config.capacity, host } }
        : {}),
      ...((config.mode === "RANKED" || config.mode === "UNRANKED") && config.teams ? { teamSize: config.capacity / 2 } : {}),
      ...(pyramid ? { pyramid } : {}),
      ownParticipantId: own.id,
      canStart: host && (match.gamePhase === "READY" || (
        config.mode === "PYRAMID" && match.gamePhase === "WAITING_FOR_PLAYERS" &&
        members.length >= pyramidRules.minPlayers && members.every(({ gamePhase }) => gamePhase === "READY")
      )),
      canCancel:
        host &&
        match.gameDueAt !== null &&
        (config.mode === "TRAINING" ||
          match.gameRound === 0 ||
          members.length === 1),
      participants: members.flatMap<MatchParticipantView>(
        ({ id, score, team, gamePhase, player, playerId, kind, botSpec }) => {
          if (!gamePhase || (!joined && id !== own.id)) return [];
          const base = { id, phase: gamePhase, total: score };
          if (kind === "BOT") {
            const bot = readBotSpec(botSpec);
            return [
              {
                ...base,
                name: bot.name,
                avatar: bot.avatar,
                banner: bot.avatar,
                accent: bot.accent,
                bot: {
                  personality: bot.id,
                  difficulty: bot.difficulty,
                  behavior: bot.behavior,
                  answered: false,
                },
              },
            ];
          }
          return player
            ? [
                {
                  ...base,
                  name: player.displayName,
                  ...(outfits && playerId ? {
                    outfit: outfits.get(playerId) ?? {},
                    host: "lobby" in config && !!config.lobby && playerId === match.creatorId,
                  } : {}),
                  avatar: player.avatarRef ?? profileDefaults.avatar,
                  banner: player.bannerRef ?? profileDefaults.banner,
                  accent: player.accent,
                  team: matchTeam(team),
                },
              ]
            : [];
        },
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
