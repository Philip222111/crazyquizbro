import { Controller, Get, Module } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import {
  API,
  APPLICATION_VERSION,
  type VersionResponse,
} from "@mindclash/shared";

@ApiTags("System")
@Controller()
class VersionController {
  @Get(API.version)
  @ApiOperation({ summary: "Abwärtskompatible Versionsabfrage" })
  @ApiOkResponse({
    schema: {
      type: "object",
      required: ["version"],
      properties: { version: { type: "string", example: APPLICATION_VERSION } },
    },
  })
  version(): VersionResponse {
    return { version: APPLICATION_VERSION };
  }
}

@Module({ controllers: [VersionController] })
export class VersionModule {}
