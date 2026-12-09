import {
  Body,
  Controller,
  Get,
  HttpCode,
  Module,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import type { Request, Response } from "express";
import { PROFILE_PATH } from "@mindclash/shared";
import { AuthModule } from "../auth/auth.module.js";
import { AuthGuard, AuthOriginGuard, CurrentUser } from "../auth/auth.guard.js";
import { AuthSecurity } from "../auth/security.js";
import type { Identity } from "../auth/sessions.js";
import { CommonErrors } from "../common/openapi.js";
import { Envelope } from "../common/envelope.js";
import { DatabaseModule } from "../database/database.module.js";
import {
  DeletePlayerDto,
  ProfileUpdateDto,
  PublicNameDto,
} from "./profile.dto.js";
import { ProfilesService } from "./profiles.service.js";

@ApiTags("Spielerprofile")
@Controller(PROFILE_PATH)
@Envelope()
@UseGuards(AuthOriginGuard)
@CommonErrors(400, 401, 403, 404, 409, 429, 503)
class ProfilesController {
  constructor(
    private readonly profiles: ProfilesService,
    private readonly security: AuthSecurity,
  ) {}

  @Get("me")
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: "Eigenes Profil inklusive Einstellungen und Wissensauswahl",
  })
  me(@CurrentUser() identity: Identity) {
    return this.profiles.me(identity.user.id);
  }

  @Patch("me")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "Eigenes Profil versionsgeprüft bearbeiten" })
  update(@CurrentUser() identity: Identity, @Body() body: ProfileUpdateDto) {
    return this.profiles.update(identity, body);
  }

  @Get("me/public-preview")
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: "Eigenes Profil mit denselben Sichtbarkeitsregeln wie öffentlich",
  })
  preview(@CurrentUser() identity: Identity) {
    return this.profiles.preview(identity.user.id);
  }

  @Get("me/export")
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary:
      "Eigene Profil- und Kontodaten ohne Anmeldegeheimnisse exportieren",
  })
  export(@CurrentUser() identity: Identity) {
    return this.profiles.export(identity.user.id);
  }

  @Post("me/delete-account")
  @HttpCode(200)
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary:
      "Eigenes Konto nach Passwortprüfung anonymisieren und Sitzungen widerrufen",
  })
  async delete(
    @CurrentUser() identity: Identity,
    @Body() body: DeletePlayerDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.security.limit(
      "delete-account",
      request.ip ?? request.socket.remoteAddress ?? "unknown",
      identity.user.id,
      4,
    );
    const result = await this.profiles.removeAccount(identity, body.password);
    this.security.clearCookie(response);
    return result;
  }

  @Get(":username")
  @ApiOperation({ summary: "Freigegebenes öffentliches Profil" })
  public(@Param() params: PublicNameDto) {
    return this.profiles.readPublic(params.username);
  }
}

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [ProfilesController],
  providers: [ProfilesService],
})
export class ProfilesModule {}
