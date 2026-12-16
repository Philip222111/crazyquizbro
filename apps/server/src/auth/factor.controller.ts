import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
  Req,
  Res,
} from "@nestjs/common";
import { z } from "zod";
import type { Request, Response } from "express";
import { AuthGuard, AuthOriginGuard, CurrentUser } from "./auth.guard.js";
import { AuthSecurity } from "./security.js";
import { FactorService } from "./factor.service.js";
import type { Identity } from "./sessions.js";
import { Envelope } from "../common/envelope.js";
const proof = z.string().regex(/^(?:\d{6}|[a-f0-9]{32})$/i);
const password = z.string().min(1).max(128);
class ChangeDto {
  declare action: "setup" | "confirm" | "verify" | "renew";
  declare password?: string;
  declare code?: string;
  static schema = z.discriminatedUnion("action", [
    z.strictObject({
      action: z.literal("setup"),
      password,
      code: proof.optional(),
    }),
    z.strictObject({
      action: z.literal("confirm"),
      code: z.string().regex(/^\d{6}$/),
    }),
    z.strictObject({ action: z.literal("verify"), code: proof }),
    z.strictObject({ action: z.literal("renew"), password, code: proof }),
  ]);
}
@Controller("/api/v1/auth/factor")
@UseGuards(AuthOriginGuard, AuthGuard)
@Envelope()
export class FactorController {
  constructor(
    private readonly factors: FactorService,
    private readonly security: AuthSecurity,
  ) {}
  @Get() status(@CurrentUser() actor: Identity) {
    return this.factors.status(actor);
  }
  @Post() async change(
    @CurrentUser() actor: Identity,
    @Body() input: ChangeDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.factors.change(
      actor,
      input.action,
      req.ip ?? "unknown",
      input,
    );
    if (result.cookie)
      this.security.setCookie(res, result.cookie, result.remember);
    return result.body;
  }
}
