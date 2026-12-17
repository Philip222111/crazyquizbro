import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import type { Request } from "express";
import { z } from "zod";
import { supportedLocales, type Locale } from "@mindclash/shared";
import {
  CORE_PATH,
  shopCommand,
  type ShopCommand,
  lobbyModes,
  pyramidRules,
  teamCapacities,
  type LobbyMode,
  type LobbyKind,
} from "@mindclash/shared/game";
import {
  AllowGuest,
  AuthGuard,
  AuthOriginGuard,
  requestIdentity,
} from "../auth/auth.guard.js";
import { AuthSecurity } from "../auth/security.js";
import { Envelope } from "../common/envelope.js";
import { CONFIG, type RuntimeConfig } from "../config/runtime-config.js";
import { listLobbyFriends, sendLobbyInvite } from "./lobby-invitations.js";
import { CoreOnline } from "./core-online.js";
import {
  changeSocial,
  invitationCount,
  searchPlayers,
  social,
  type SocialAction,
} from "./core-social.js";
import {
  leaderboard,
  progress,
  progressSummary,
  seasonBoard,
} from "./core-rating.js";
import { coreQuestionLanguages } from "./questions.js";
import { gameNotFound } from "./store.js";

import { inventory, changeEquipment } from "./shop.js";
import { dailyPuzzle } from "./daily-puzzle.js";

class PuzzleAnswer {
  static schema = z.strictObject({
    day: z.number().int(),
    choice: z.number().int().min(0).max(3),
  });
  declare day: number;
  declare choice: number;
}

class ShopInput {
  static schema = shopCommand;
  declare action: ShopCommand["action"];
  declare item: string;
}
const id = z.uuid().transform((value) => value.toLowerCase());
const capacity = z.literal(teamCapacities);
class QueueInput {
  static schema = z.strictObject({
    mode: z.enum(["RANKED", "UNRANKED"]),
    capacity,
    language: z.enum(supportedLocales).optional(),
  });
  declare mode: "RANKED" | "UNRANKED";
  declare capacity: number;
  declare language?: Locale;
}
class LobbyInput {
  static schema = z
    .strictObject({
      mode: z.enum(lobbyModes).default("UNRANKED"),
      capacity: z.union([capacity, z.literal(pyramidRules.maxPlayers)]),
      requestId: id,
      inviteUserId: id.optional(),
      language: z.enum(supportedLocales).optional(),
    })
    .refine(
      ({ mode, capacity, inviteUserId }) =>
        (!inviteUserId || capacity === 2) &&
        (mode === "PYRAMID") === (capacity === pyramidRules.maxPlayers),
    );
  declare mode: LobbyMode;
  declare capacity: number;
  declare requestId: string;
  declare inviteUserId?: string;
  declare language?: Locale;
}
class CodeInput {
  static schema = z.strictObject({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-F0-9]{10}$/),
  });
  declare code: string;
}
class MatchParam {
  static schema = z.strictObject({ matchId: id });
  declare matchId: string;
}
class PlayerInput {
  static schema = z.strictObject({ userId: id });
  declare userId: string;
}
class LobbyKindInput {
  static schema = z.strictObject({
    kind: z.enum(["match", "show"]).default("match"),
  });
  declare kind: LobbyKind;
}
class InviteInput {
  static schema = LobbyKindInput.schema.extend({ userId: id });
  declare kind: LobbyKind;
  declare userId: string;
}
class SocialInput extends PlayerInput {
  static override schema = PlayerInput.schema.extend({
    action: z.enum(["request", "accept", "remove", "block", "unblock"]),
  });
  declare action: SocialAction;
}
class SearchQuery {
  static schema = z.strictObject({
    q: z.string().trim().normalize().min(2).max(80),
  });
  declare q: string;
}

@Controller(CORE_PATH)
@Envelope()
export class CoreController {
  constructor(
    @Inject(CONFIG) private readonly config: RuntimeConfig,
    private readonly online: CoreOnline,
    private readonly security: AuthSecurity,
  ) {}

  @Get("features")
  features() {
    return {
      training: this.config.training && !!this.config.database,
      online: this.config.coreMultiplayer && !!this.config.database,
    };
  }

  @Get("daily")
  puzzle() {
    return dailyPuzzle().question;
  }

  @Post("daily")
  answerPuzzle(@Body() answer: PuzzleAnswer) {
    const { question, reveal } = dailyPuzzle();
    if (answer.day !== question.day) throw gameNotFound();
    return { ...reveal, right: answer.choice === reveal.correct };
  }

  @Get("question-languages")
  @AllowGuest()
  @UseGuards(AuthOriginGuard, AuthGuard)
  questionLanguages(@Req() request: Request) {
    return this.online.read(
      this.actor(request, false),
      coreQuestionLanguages,
      true,
    );
  }

  private actor(request: Request, online = true) {
    if (
      !(online
        ? this.features().online
        : this.features().training || this.features().online)
    )
      throw gameNotFound();
    return requestIdentity(request);
  }
  private async limit(request: Request, action: string, maximum = 24) {
    const actor = this.actor(request);
    await this.security.limit(
      "core-" + action,
      request.ip ?? "unknown",
      actor.user.id,
      maximum,
    );
    return actor;
  }

  @Get("shop")
  @AllowGuest()
  @UseGuards(AuthOriginGuard, AuthGuard)
  shop(@Req() request: Request) {
    return this.online.read(
      this.actor(request, false),
      (tx, _now, userId) => inventory(tx, userId),
      true,
    );
  }

  @Post("shop")
  @AllowGuest()
  @UseGuards(AuthOriginGuard, AuthGuard)
  async purchase(@Req() request: Request, @Body() input: ShopInput) {
    const actor = this.actor(request, false);
    await this.security.limit(
      "core-shop",
      request.ip ?? "unknown",
      actor.user.id,
      60,
    );
    return this.online.shopWrite(actor, (tx, id) =>
      changeEquipment(tx, id, input),
    );
  }

  @Get("progress")
  @UseGuards(AuthOriginGuard, AuthGuard)
  progress(@Req() request: Request) {
    return this.online.read(this.actor(request, false), (tx, _now, userId) =>
      progress(tx, userId),
    );
  }

  @Get("progress/summary")
  @UseGuards(AuthOriginGuard, AuthGuard)
  summary(@Req() request: Request) {
    return this.online.read(this.actor(request, false), (tx, _now, userId) =>
      progressSummary(tx, userId),
    );
  }

  @Get("leaderboard/season/me")
  @UseGuards(AuthOriginGuard, AuthGuard)
  personalSeason(@Req() request: Request) {
    if (!this.features().online) throw gameNotFound();
    return this.online.read(this.actor(request, false), (tx, now, userId) =>
      seasonBoard(tx, now, userId),
    );
  }

  @Get("leaderboard/season")
  @UseGuards(AuthOriginGuard)
  season() {
    if (!this.features().online) throw gameNotFound();
    return this.online.publicLeaderboard((tx) => seasonBoard(tx));
  }

  @Get("leaderboard")
  @UseGuards(AuthOriginGuard)
  leaderboard() {
    if (!this.features().online) throw gameNotFound();
    return this.online.publicLeaderboard(leaderboard);
  }
  @Get("queue")
  @UseGuards(AuthOriginGuard, AuthGuard)
  queue(@Req() request: Request) {
    return this.online.queue(this.actor(request));
  }
  @Post("queue")
  @UseGuards(AuthOriginGuard, AuthGuard)
  async enqueue(@Req() request: Request, @Body() input: QueueInput) {
    return this.online.enqueue(
      await this.limit(request, "queue"),
      input.mode,
      input.capacity,
      input.language,
    );
  }
  @Post("queue/cancel")
  @UseGuards(AuthOriginGuard, AuthGuard)
  async cancel(@Req() request: Request) {
    return this.online.cancelQueue(await this.limit(request, "queue"));
  }
  @Post("lobbies")
  @UseGuards(AuthOriginGuard, AuthGuard)
  async createLobby(@Req() request: Request, @Body() input: LobbyInput) {
    return this.online.createLobby(
      await this.limit(request, "lobby", 12),
      input.capacity,
      input.requestId,
      input.mode,
      input.language,
      input.inviteUserId,
    );
  }
  @Post("lobbies/join")
  @UseGuards(AuthOriginGuard, AuthGuard)
  async joinCode(@Req() request: Request, @Body() { code }: CodeInput) {
    return this.online.joinCode(await this.limit(request, "code", 16), code);
  }
  @Get("lobbies/:matchId")
  @UseGuards(AuthOriginGuard, AuthGuard)
  lobby(@Req() request: Request, @Param() { matchId }: MatchParam) {
    return this.online.lobby(this.actor(request), matchId);
  }
  @Get("lobbies/:matchId/friends")
  @UseGuards(AuthOriginGuard, AuthGuard)
  lobbyFriends(
    @Req() request: Request,
    @Param() { matchId }: MatchParam,
    @Query() { kind }: LobbyKindInput,
  ) {
    return this.online.read(this.actor(request), (tx, now, host) =>
      listLobbyFriends(tx, now, host, kind, matchId),
    );
  }
  @Post("lobbies/:matchId/invite")
  @UseGuards(AuthOriginGuard, AuthGuard)
  async invite(
    @Req() request: Request,
    @Param() { matchId }: MatchParam,
    @Body() { userId, kind }: InviteInput,
  ) {
    return this.online.write(
      await this.limit(request, "invite"),
      (tx, now, host) => sendLobbyInvite(tx, now, host, kind, matchId, userId),
    );
  }
  @Post("lobbies/:matchId/join")
  @UseGuards(AuthOriginGuard, AuthGuard)
  async joinInvite(@Req() request: Request, @Param() { matchId }: MatchParam) {
    return this.online.joinInvite(
      await this.limit(request, "invite-accept"),
      matchId,
    );
  }
  @Post("matches/:matchId/rematch")
  @UseGuards(AuthOriginGuard, AuthGuard)
  async rematch(@Req() request: Request, @Param() { matchId }: MatchParam) {
    return this.online.rematch(
      await this.limit(request, "rematch", 12),
      matchId,
    );
  }
  @Get("players")
  @UseGuards(AuthOriginGuard, AuthGuard)
  async search(@Req() request: Request, @Query() { q }: SearchQuery) {
    return this.online.read(
      await this.limit(request, "search", 40),
      (tx, _now, userId) => searchPlayers(tx, userId, q),
    );
  }
  @Get("invitation-count")
  @UseGuards(AuthOriginGuard, AuthGuard)
  invitationCount(@Req() request: Request) {
    return this.online.read(this.actor(request), invitationCount);
  }
  @Get("friends")
  @UseGuards(AuthOriginGuard, AuthGuard)
  friends(@Req() request: Request) {
    return this.online.read(this.actor(request), social);
  }
  @Post("friends")
  @UseGuards(AuthOriginGuard, AuthGuard)
  async modifyFriend(@Req() request: Request, @Body() input: SocialInput) {
    return this.online.write(
      await this.limit(request, "social"),
      (tx, _now, userId) =>
        changeSocial(tx, userId, input.userId, input.action),
    );
  }
}
