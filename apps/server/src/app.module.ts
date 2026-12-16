import { Module, type DynamicModule } from "@nestjs/common";
import {
  RuntimeConfigModule,
  type RuntimeConfig,
} from "./config/runtime-config.js";
import { HealthModule } from "./modules/health/health.module.js";
import { VersionModule } from "./modules/version/version.module.js";
import { CategoriesModule } from "./modules/categories/categories.module.js";
import { QuestionsModule } from "./modules/questions/questions.module.js";
import type { JsonLogger } from "./common/logger.js";
import { RealtimeModule } from "./realtime/realtime.module.js";
import { AuthModule } from "./auth/auth.module.js";
import { ProfilesModule } from "./profiles/profiles.module.js";

import { GameModule } from "./game/game.module.js";
import { AdminModule } from "./admin/platform.js";

@Module({})
export class AppModule {
  static with(config: RuntimeConfig, logger: JsonLogger): DynamicModule {
    return {
      module: AppModule,
      imports: [
        RuntimeConfigModule.with(config, logger),
        HealthModule,
        VersionModule,
        CategoriesModule,
        QuestionsModule,
        AuthModule,
        ProfilesModule,
        AdminModule,
        GameModule,
        ...(config.realtime.enabled ? [RealtimeModule] : []),
      ],
    };
  }
}
