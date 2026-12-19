import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import type { Request } from "express";
import { z } from "zod";
import { gameCommandSchema } from "@mindclash/shared/game";
import {
  TRAINING_PATH,
  trainingConfigSchema,
  trainingCreateSchema,
  trainingModeCatalog,
  trainingPresets,
  type TrainingConfig,
} from "@mindclash/shared/training";
import {
  AllowGuest,
  AuthGuard,
  AuthOriginGuard,
  requestIdentity,
} from "../auth/auth.guard.js";
import { AuthSecurity } from "../auth/security.js";
import { Envelope } from "../common/envelope.js";
import { CONFIG, type RuntimeConfig } from "../config/runtime-config.js";
import { botCatalog } from "./bots/rules.js";
import { GameEngine } from "./engine.js";
import { gameNotFound } from "./store.js";

class Configuration {
  static schema = trainingConfigSchema;
}
class TrainingCreation {
  static schema = trainingCreateSchema;
}
class PreviousMatch {
  static schema = z.strictObject({
    matchId: z.uuid().transform((value) => value.toLowerCase()),
  });
  declare matchId: string;
}
class Practice {
  static schema = gameCommandSchema.extend({ topicId: z.uuid() });
  declare requestId: string;
  declare topicId: string;
}
class Repeat {
  static schema = gameCommandSchema;
  declare requestId: string;
}

@Controller(TRAINING_PATH)
@AllowGuest()
@UseGuards(AuthOriginGuard, AuthGuard)
@Envelope()
export class TrainingController {
  constructor(
    @Inject(CONFIG) private readonly config: RuntimeConfig,
    private readonly engine: GameEngine,
    private readonly security: AuthSecurity,
  ) {}
  private enabled() {
    if (!this.config.training) throw gameNotFound();
  }
  @Get("catalog")
  catalog() {
    this.enabled();
    return {
      modes: trainingModeCatalog,
      bots: botCatalog,
      presets: trainingPresets,
    };
  }
  @Post("availability")
  async available(@Req() request: Request, @Body() config: Configuration) {
    this.enabled();
    const actor = requestIdentity(request);
    await this.security.limit(
      "training-availability",
      request.ip ?? "unknown",
      actor.user.id,
      40,
    );
    return this.engine.trainingAvailability(actor, config as TrainingConfig);
  }
  @Post("matches")
  async create(@Req() request: Request, @Body() body: TrainingCreation) {
    this.enabled();
    const actor = requestIdentity(request);
    await this.security.limit(
      "game-create",
      request.ip ?? "unknown",
      actor.user.id,
      12,
    );
    return this.engine.createTraining(actor, body);
  }
  @Post("matches/:matchId/repeat")
  async repeat(
    @Req() request: Request,
    @Param() { matchId }: PreviousMatch,
    @Body() { requestId }: Repeat,
  ) {
    this.enabled();
    const actor = requestIdentity(request);
    await this.security.limit(
      "game-create",
      request.ip ?? "unknown",
      actor.user.id,
      12,
    );
    return this.engine.repeatTraining(actor, matchId, requestId);
  }
  @Post("matches/:matchId/practice")
  async practice(
    @Req() request: Request,
    @Param() { matchId }: PreviousMatch,
    @Body() { requestId, topicId }: Practice,
  ) {
    this.enabled();
    const actor = requestIdentity(request);
    await this.security.limit(
      "game-create",
      request.ip ?? "unknown",
      actor.user.id,
      12,
    );
    return this.engine.practice(actor, matchId, requestId, topicId);
  }
  @Get("learning")
  async learning(@Req() request: Request) {
    this.enabled();
    const actor = requestIdentity(request);
    await this.security.limit("training-learning",request.ip ?? "unknown",actor.user.id,60);
    return this.engine.learning(actor);
  }
  @Get("statistics")
  statistics(@Req() request: Request) {
    this.enabled();
    return this.engine.statistics(requestIdentity(request));
  }
}
