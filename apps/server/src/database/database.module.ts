import { Module } from "@nestjs/common";
import { PrismaService } from "./prisma.service.js";
import { QuestionService } from "./question.service.js";
import { UserDataService } from "./user-data.service.js";
@Module({
  providers: [PrismaService, QuestionService, UserDataService],
  exports: [PrismaService, QuestionService, UserDataService],
})
export class DatabaseModule {}
