import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { supportedLocales, type Locale } from "@mindclash/shared";
import {
  QUIZSHOW_PATH,
  showActionSchema,
  type ShowAction,
} from "@mindclash/shared/quizshow";
import { z } from "zod";
import {
  AuthGuard,
  AuthOriginGuard,
  requestIdentity,
} from "../auth/auth.guard.js";
import { AuthSecurity } from "../auth/security.js";
import { Envelope } from "../common/envelope.js";
import { RateWindowException } from "../common/errors.js";
import { CONFIG, type RuntimeConfig } from "../config/runtime-config.js";
import { QuizshowService } from "./quizshow.service.js";
import { gameNotFound } from "./store.js";

const id = z.uuid().transform((value) => value.toLowerCase());
class ShowRoom {
  static schema = z.strictObject({ id });
  declare id: string;
}
class CreateShow {
  static schema = z.strictObject({ requestId: id, public: z.boolean().optional(), language: z.enum(supportedLocales).optional() });
  declare requestId: string;
  declare public?: boolean;
  declare language?: Locale;
}
class JoinShow {
  static schema = z.union([
    z.strictObject({ id }),
    z.strictObject({
      code: z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^[A-F0-9]{10}$/),
    }),
  ]);
  declare id?: string;
  declare code?: string;
}
class ShowCommand {
  static schema = z.strictObject({ action: showActionSchema });
  declare action: ShowAction;
}

@Controller(QUIZSHOW_PATH)
@UseGuards(AuthOriginGuard, AuthGuard)
export class QuizshowController {
  private readonly streams = new Map<string, number>();
  constructor(
    @Inject(CONFIG) private readonly config: RuntimeConfig,
    private readonly game: QuizshowService,
    private readonly security: AuthSecurity,
  ) {}

  private actor(request: Request) {
    if (!this.config.coreMultiplayer || !this.config.database)
      throw gameNotFound();
    return requestIdentity(request);
  }

  @Get("rooms")
  @Envelope()
  list(@Req() request: Request) {
    return this.game.list(this.actor(request));
  }

  @Post("rooms")
  @Envelope()
  async create(@Req() request: Request, @Body() { requestId, language, public: isPublic }: CreateShow) {
    const actor = this.actor(request);
    await this.security.limit(
      "quizshow-create",
      request.ip ?? "unknown",
      actor.user.id,
      12,
    );
    return this.game.create(actor, requestId, language, isPublic);
  }

  @Post("join")
  @Envelope()
  async join(@Req() request: Request, @Body() target: JoinShow) {
    const actor = this.actor(request);
    await this.security.limit(
      "quizshow-join",
      request.ip ?? "unknown",
      actor.user.id,
      20,
    );
    return this.game.join(
      actor,
      target.id ? { id: target.id } : { code: target.code! },
    );
  }

  @Get(":id")
  @Envelope()
  snapshot(@Req() request: Request, @Param() { id }: ShowRoom) {
    return this.game.snapshot(this.actor(request), id, true);
  }

  @Post(":id")
  @Envelope()
  change(
    @Req() request: Request,
    @Param() { id }: ShowRoom,
    @Body() { action }: ShowCommand,
  ) {
    return this.game.change(this.actor(request), id, action);
  }

  @Get(":id/live")
  async live(
    @Req() request: Request,
    @Param() { id }: ShowRoom,
    @Res() response: Response,
  ) {
    const actor = this.actor(request);
    const userId = actor.user.id;
    const count = this.streams.get(userId) ?? 0;
    if (count >= 3 || (this.streams.size >= 500 && !count))
      throw new RateWindowException(5);
    this.streams.set(userId, count + 1);
    let timer: NodeJS.Timeout | undefined;
    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      const remaining = (this.streams.get(userId) ?? 1) - 1;
      if (remaining) this.streams.set(userId, remaining);
      else this.streams.delete(userId);
    };
    response.once("close", close);
    try {
      const first = await this.game.snapshot(actor, id, true);
      if (closed) return;
      response.set({
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-store, no-transform",
        "X-Accel-Buffering": "no",
      });
      response.flushHeaders();
      const signature = (state: typeof first) =>
        `${state.version}:${state.players.map(({ connected }) => Number(connected)).join("")}`;
      let latest = signature(first);
      let sentAt = Date.now();
      const write = (state: typeof first) => {
        if (!response.write("data: " + JSON.stringify(state) + "\n\n"))
          response.end();
      };
      write(first);
      const poll = async () => {
        if (closed) return;
        try {
          const state = await this.game.snapshot(actor, id, true);
          if (closed) return;
          if (signature(state) !== latest || Date.now() - sentAt >= 12_000) {
            latest = signature(state);
            sentAt = Date.now();
            write(state);
          }
          timer = setTimeout(() => void poll(), 750);
        } catch {
          response.end();
          close();
        }
      };
      timer = setTimeout(() => void poll(), 750);
    } catch (error) {
      close();
      throw error;
    }
  }
}
