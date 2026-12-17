import { LoginProof } from "./login-proof.js";
import { CompleteLoginDto } from "./auth.dto.js";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  Param,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import type { Request, Response } from "express";
import { AUTH_PATH } from "@mindclash/shared";
import { ApiException } from "../common/errors.js";
import { Envelope } from "../common/envelope.js";
import { CommonErrors } from "../common/openapi.js";
import { CONFIG, type RuntimeConfig } from "../config/runtime-config.js";
import { AccountChanges } from "./account-changes.js";
import { EmailProof } from "./email-proof.js";
import {
  VerifyEmailDto,
  CorrectEmailDto,
  IdentityChangeDto,
} from "./auth.dto.js";
import { Accounts } from "./accounts.js";
import {
  RegisterDto,
  LoginDto,
  EmailDto,
  TokenDto,
  ResetDto,
  ChangeDto,
  SessionDto,
  EmptyDto,
} from "./auth.dto.js";
import {
  AllowGuest,
  assertExpectedAccount,
  AuthGuard,
  AuthOriginGuard,
  CurrentUser,
} from "./auth.guard.js";
import { AuthSecurity } from "./security.js";
import { Sessions, type Identity } from "./sessions.js";

@ApiTags("Authentifizierung")
@Controller(AUTH_PATH)
@Envelope()
@UseGuards(AuthOriginGuard)
@CommonErrors(400, 401, 403, 404, 409, 429, 503)
export class AuthController {
  constructor(
    @Inject(CONFIG) private readonly config: RuntimeConfig,
    private readonly proof: LoginProof,
    private readonly emails: EmailProof,
    private readonly changes: AccountChanges,
    private readonly accounts: Accounts,
    private readonly sessions: Sessions,
    private readonly security: AuthSecurity,
  ) {}

  @Post("change-identity")
  @HttpCode(200)
  @UseGuards(AuthGuard)
  async changeIdentity(
    @CurrentUser() identity: Identity,
    @Body() input: IdentityChangeDto,
    @Req() request: Request,
  ) {
    await this.security.limit(
      "account-change",
      this.ip(request),
      identity.user.id,
      8,
    );
    return this.changes.change(identity, input);
  }
  @Post("confirm-email-change")
  @HttpCode(200)
  async confirmChange(@Body() input: TokenDto, @Req() request: Request) {
    await this.security.limit("email-confirm", this.ip(request));
    return this.changes.confirm(input.token);
  }

  @Get("mail-status")
  mailStatus() {
    return this.accounts.mailStatus();
  }

  @Post("register")
  @HttpCode(202)
  async register(@Body() input: RegisterDto, @Req() request: Request) {
    await this.security.limit("register", this.ip(request), input.email, 4);
    return this.accounts.register(input);
  }

  @Post("login")
  @HttpCode(200)
  async login(
    @Body() input: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.security.limit("login", this.ip(request), input.identity, 9);
    const result = await this.accounts.login(
      input,
      this.security.cookie(request.headers.cookie),
    );
    this.security.setProof(response, result.nonce);
    return result.body;
  }

  @Post("login/complete")
  @HttpCode(200)
  async complete(
    @Body() input: CompleteLoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.proof.complete(
      input,
      this.ip(req),
      this.security.cookie(req.headers.cookie, true),
      this.security.cookie(req.headers.cookie),
    );
    this.security.setCookie(res, result.secret, result.remember);
    this.security.setProof(res);
    return result.body;
  }

  @Post("guest")
  @HttpCode(200)
  async guest(
    @Body() _body: EmptyDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    if (!this.config.training || !this.config.database)
      throw new ApiException("GAME_NOT_FOUND", 404);
    const current = await this.sessions.identify(
      this.security.cookie(request.headers.cookie),
    );
    if (current) {
      if (!current.user.guest) throw new ApiException("PROFILE_CHANGED", 409);
      return current.user;
    }
    await this.security.limit("guest-session", this.ip(request));
    const result = await this.sessions.createGuest();
    this.security.setCookie(response, result.secret, false);
    return result.user;
  }

  @Get("me")
  @AllowGuest()
  @UseGuards(AuthGuard)
  me(@CurrentUser() identity: Identity) {
    return identity.user;
  }

  @Post("logout")
  @HttpCode(200)
  async logout(
    @Body() _body: EmptyDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const identity = await this.sessions.identify(
      this.security.cookie(request.headers.cookie),
      false,
    );
    if (identity) {
      assertExpectedAccount(request, identity);
      await this.sessions.revoke(identity, { id: identity.sessionId });
      await this.security.event("logout", identity.user.id);
    }
    await this.proof.cancel(this.security.cookie(request.headers.cookie, true));
    this.security.clearCookie(response);
    this.security.setProof(response);
    return { ended: true };
  }

  @Post("logout-all")
  @HttpCode(200)
  @UseGuards(AuthGuard)
  async logoutAll(
    @Body() _body: EmptyDto,
    @CurrentUser() identity: Identity,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.sessions.revoke(identity, "all");
    await this.security.event("sessions_revoked", identity.user.id);
    this.security.clearCookie(response);
    return { ended: true };
  }

  @Post("logout-others")
  @HttpCode(200)
  @UseGuards(AuthGuard)
  async logoutOthers(
    @Body() _body: EmptyDto,
    @CurrentUser() identity: Identity,
  ) {
    await this.sessions.revoke(identity, "others");
    await this.security.event("sessions_revoked", identity.user.id);
    return { ended: true };
  }

  @Get("sessions")
  @UseGuards(AuthGuard)
  list(@CurrentUser() identity: Identity) {
    return this.sessions.list(identity);
  }

  @Delete("sessions/:sessionId")
  @UseGuards(AuthGuard)
  async revoke(
    @Param() params: SessionDto,
    @CurrentUser() identity: Identity,
    @Res({ passthrough: true }) response: Response,
  ) {
    const count = await this.sessions.revoke(identity, {
      id: params.sessionId,
    });
    if (!count) throw new ApiException("RESOURCE_NOT_FOUND", 404);
    await this.security.event("session_revoked", identity.user.id);
    if (params.sessionId === identity.sessionId)
      this.security.clearCookie(response);
    return { ended: true };
  }

  @Post("verify-email")
  @HttpCode(200)
  async verify(@Body() input: VerifyEmailDto, @Req() request: Request) {
    await this.security.limit("verify", this.ip(request), input.email, 12);
    return input.token
      ? this.accounts.verify(input.token)
      : this.emails.verify(input.email, input.code);
  }

  @Post("correct-email")
  @HttpCode(202)
  async correct(@Body() input: CorrectEmailDto, @Req() request: Request) {
    await this.security.limit(
      "correct-email",
      this.ip(request),
      input.email,
      4,
    );
    await this.security.limit(
      "correct-destination",
      this.ip(request),
      input.newEmail,
      4,
    );
    await this.emails.send(input.email, input);
    return { accepted: true };
  }

  @Post("resend-verification")
  @HttpCode(202)
  async resend(@Body() input: EmailDto, @Req() request: Request) {
    await this.security.limit("resend", this.ip(request), input.email, 3);
    await this.emails.send(input.email);
    return { accepted: true };
  }

  @Post("forgot-password")
  @HttpCode(202)
  async forgot(@Body() input: EmailDto, @Req() request: Request) {
    await this.security.limit("forgot", this.ip(request), input.email, 3);
    return this.accounts.request(input.email);
  }

  @Post("reset-password")
  @HttpCode(200)
  async reset(@Body() input: ResetDto, @Req() request: Request) {
    await this.security.limit("reset", this.ip(request));
    return this.accounts.reset(input.token, input.password);
  }

  @Post("change-password")
  @HttpCode(200)
  @UseGuards(AuthGuard)
  async change(
    @Body() input: ChangeDto,
    @Req() request: Request,
    @CurrentUser() identity: Identity,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.security.limit(
      "change-password",
      this.ip(request),
      identity.user.id,
      5,
    );
    const result = await this.accounts.change(
      identity,
      input.currentPassword,
      input.password,
    );
    this.security.clearCookie(response);
    return result;
  }

  private ip(request: Request) {
    return request.ip ?? request.socket.remoteAddress ?? "unknown";
  }
}
