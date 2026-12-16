import {
  Body,
  Controller,
  Get,
  Inject,
  Injectable,
  Module,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
  type CanActivate,
  type OnModuleDestroy,
  type OnModuleInit,
} from "@nestjs/common";
import { z } from "zod";
import type { Request } from "express";
import {
  GAME_PATH,
  gameAnswerSchema,
  gameCommandSchema,
  gameCreateSchema,
  gameLimits,
  reportReasonSchema,
  type ReportReason,
  type GameAnswer,
  type GameCreate,
} from "@mindclash/shared/game";
import { AuthModule } from "../auth/auth.module.js";
import {
  AllowGuest,
  AuthGuard,
  AuthOriginGuard,
  requestIdentity,
} from "../auth/auth.guard.js";
import { AuthSecurity } from "../auth/security.js";
import { Envelope } from "../common/envelope.js";
import type { JsonLogger } from "../common/logger.js";
import { queryInteger, uuid } from "../common/validation.js";
import {
  CONFIG,
  LOGGER,
  type RuntimeConfig,
} from "../config/runtime-config.js";
import { DatabaseModule } from "../database/database.module.js";
import { PrismaService } from "../database/prisma.service.js";
import { GameEngine } from "./engine.js";
import { gameNotFound, type EngineMode } from "./store.js";
import { TrainingController } from "./training.controller.js";
import { CoreController } from "./core.controller.js";
import { CoreOnline } from "./core-online.js";
import { QuizshowController } from "./quizshow.controller.js";
import { QuizshowService } from "./quizshow.service.js";

class CreateMatch implements GameCreate {
  static schema = gameCreateSchema;
  declare requestId: string;
  declare config: GameCreate["config"];
  declare invitees: string[];
}
class Command {
  static schema = gameCommandSchema;
  declare requestId: string;
}
class Answer implements GameAnswer {
  static schema = gameAnswerSchema;
  declare requestId: string;
  declare optionId: string;
}
class MatchId {
  static schema = z.strictObject({
    matchId: uuid.transform((id) => id.toLowerCase()),
  });
  declare matchId: string;
}
class RoundId extends MatchId {
  static override schema = MatchId.schema.extend({
    roundId: uuid.transform((id) => id.toLowerCase()),
  });
  declare roundId: string;
}
class QuestionReport {
  static schema = z.strictObject({
    number: z.number().int().min(1).max(gameLimits.questions),
    reason: reportReasonSchema,
  });
  declare number: number;
  declare reason: ReportReason;
}
class EventCursor {
  static schema = z.strictObject({
    after: z
      .union([z.literal("0").transform(() => 0), queryInteger(2147483647)])
      .optional()
      .default(0),
  });
  declare after: number;
}

@Injectable()
class GameScope implements CanActivate {
  constructor(@Inject(CONFIG) private readonly config: RuntimeConfig) {}
  canActivate() {
    if (
      !this.config.gameEngine &&
      !this.config.training &&
      !this.config.coreMultiplayer
    )
      throw gameNotFound();
    return true;
  }
}

@Controller(GAME_PATH)
@UseGuards(GameScope, AuthOriginGuard, AuthGuard)
@Envelope()
class GameController {
  constructor(
    private readonly engine: GameEngine,
    private readonly security: AuthSecurity,
  ) {}

  @Post()
  async create(@Req() request: Request, @Body() input: CreateMatch) {
    const actor = requestIdentity(request);
    await this.security.limit(
      "game-create",
      request.ip ?? "unknown",
      actor.user.id,
      12,
    );
    return this.engine.create(actor, input);
  }
  @Get(":matchId")
  @AllowGuest()
  async get(@Req() request: Request, @Param() { matchId }: MatchId) {
    const actor = requestIdentity(request);
    await this.security.limitMatchRead(actor.user.id);
    return this.engine.get(actor, matchId);
  }
  @Post(":matchId/join")
  @AllowGuest()
  join(
    @Req() request: Request,
    @Param() { matchId }: MatchId,
    @Body() input: Command,
  ) {
    return this.engine.change(
      requestIdentity(request),
      matchId,
      "join",
      input.requestId,
    );
  }
  @Post(":matchId/ready")
  @AllowGuest()
  ready(
    @Req() request: Request,
    @Param() { matchId }: MatchId,
    @Body() input: Command,
  ) {
    return this.engine.change(
      requestIdentity(request),
      matchId,
      "ready",
      input.requestId,
    );
  }
  @Post(":matchId/start")
  @AllowGuest()
  start(
    @Req() request: Request,
    @Param() { matchId }: MatchId,
    @Body() input: Command,
  ) {
    return this.engine.change(
      requestIdentity(request),
      matchId,
      "start",
      input.requestId,
    );
  }
  @Post(":matchId/rounds/:roundId/answer")
  @AllowGuest()
  answer(
    @Req() request: Request,
    @Param() { matchId, roundId }: RoundId,
    @Body() input: Answer,
  ) {
    return this.engine.answer(
      requestIdentity(request),
      matchId,
      roundId,
      input,
    );
  }
  @Post(":matchId/cancel")
  @AllowGuest()
  cancel(
    @Req() request: Request,
    @Param() { matchId }: MatchId,
    @Body() input: Command,
  ) {
    return this.engine.change(
      requestIdentity(request),
      matchId,
      "cancel",
      input.requestId,
    );
  }
  @Get(":matchId/result")
  @AllowGuest()
  result(@Req() request: Request, @Param() { matchId }: MatchId) {
    return this.engine.result(requestIdentity(request), matchId);
  }
  @Post(":matchId/question-reports")
  @AllowGuest()
  async report(
    @Req() request: Request,
    @Param() { matchId }: MatchId,
    @Body() input: QuestionReport,
  ) {
    const actor = requestIdentity(request);
    await this.security.limit(
      "question-report",
      request.ip ?? "unknown",
      actor.user.id,
      10,
    );
    return this.engine.report(actor, matchId, input.number, input.reason);
  }
  @Get(":matchId/events")
  @AllowGuest()
  events(
    @Req() request: Request,
    @Param() { matchId }: MatchId,
    @Query() query: EventCursor,
  ) {
    return this.engine.events(requestIdentity(request), matchId, query.after);
  }
}

@Injectable()
class GameScheduler implements OnModuleInit, OnModuleDestroy {
  private running?: Promise<number>;
  private timer?: NodeJS.Timeout;
  private warned = false;

  constructor(
    @Inject(CONFIG) private readonly config: RuntimeConfig,
    @Inject(LOGGER) private readonly logger: JsonLogger,
    private readonly engine: GameEngine,
    private readonly quizshow: QuizshowService,
  ) {}

  onModuleInit() {
    if (
      (!this.config.gameEngine &&
        !this.config.training &&
        !this.config.coreMultiplayer) ||
      !this.config.database
    )
      return;
    const poll = () => {
      if (this.running) return;
      this.running = Promise.allSettled([
        this.engine.advanceDue(({ matchId, version }) =>
          this.logger.event("DEBUG", "game.transition", { matchId, version }),
        ),
        this.config.coreMultiplayer ? this.quizshow.advanceDue() : undefined,
      ]).then(([engine, show]) => {
        if (engine.status === "rejected") throw engine.reason;
        if (show.status === "rejected") throw show.reason;
        return engine.value;
      });
      void this.running
        .then(
          () => {
            this.warned = false;
          },
          () => {
            if (!this.warned)
              this.logger.event("WARN", "game.scheduler_failed", {
                code: "GAME_TICK_FAILED",
              });
            this.warned = true;
          },
        )
        .finally(() => {
          this.running = undefined;
        });
    };
    this.timer = setInterval(poll, gameLimits.schedulerIntervalMs);
    this.timer.unref();
    poll();
  }
  async onModuleDestroy() {
    clearInterval(this.timer);
    await this.running?.catch(() => {});
  }
}

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [
    GameController,
    TrainingController,
    CoreController,
    QuizshowController,
  ],
  providers: [
    GameScope,
    GameScheduler,
    CoreOnline,
    QuizshowService,
    {
      provide: GameEngine,
      useFactory: (prisma: PrismaService, config: RuntimeConfig) => {
        const modes: EngineMode[] = [];
        if (config.gameEngine) modes.push("REFERENCE");
        if (config.training) modes.push("TRAINING");
        if (config.coreMultiplayer) modes.push("RANKED", "UNRANKED", "PYRAMID");
        return new GameEngine(prisma, undefined, undefined, undefined, modes);
      },
      inject: [PrismaService, CONFIG],
    },
  ],
  exports: [GameEngine],
})
export class GameModule {}
