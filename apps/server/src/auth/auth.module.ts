import { LoginProof } from "./login-proof.js";
import { EmailProof } from "./email-proof.js";
import { AccountChanges } from "./account-changes.js";
import { FactorService } from "./factor.service.js";
import { FactorController } from "./factor.controller.js";
import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module.js";
import { RedisModule } from "../redis/redis.module.js";
import { Accounts } from "./accounts.js";
import { AuthController } from "./auth.controller.js";
import { AuthGuard, AuthOriginGuard, RoleGuard } from "./auth.guard.js";
import { AuthMail } from "./mail.service.js";
import { AuthSecurity } from "./security.js";
import { Sessions } from "./sessions.js";

@Module({
  imports: [DatabaseModule, RedisModule],
  controllers: [AuthController, FactorController],
  providers: [
    LoginProof,
    EmailProof,
    AccountChanges,
    FactorService,
    Accounts,
    AuthGuard,
    AuthOriginGuard,
    RoleGuard,
    AuthMail,
    AuthSecurity,
    Sessions,
  ],
  exports: [AuthGuard, AuthOriginGuard, RoleGuard, AuthSecurity, Sessions],
})
export class AuthModule {}
