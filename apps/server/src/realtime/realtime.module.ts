import { Controller, Get, Header, Module } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { REALTIME_STATUS, type RealtimeHealth } from "@mindclash/shared";
import { Envelope } from "../common/envelope.js";
import { DatabaseModule } from "../database/database.module.js";
import { PrismaService } from "../database/prisma.service.js";
import { RedisModule } from "../redis/redis.module.js";
import { RedisService } from "../redis/redis.service.js";
import { Connections } from "./connections.js";
import { Rooms } from "./rooms.js";
import { RealtimeGateway } from "./realtime.gateway.js";

@ApiTags("Entwicklung")
@Controller()
class RealtimeStatusController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly connections: Connections,
  ) {}
  @Get(REALTIME_STATUS)
  @Envelope()
  @Header("Cache-Control", "no-store")
  @ApiOperation({
    summary:
      "Status und lokale Metriken des technischen Echtzeitlabors (nur Entwicklung/Test)",
  })
  async status(): Promise<RealtimeHealth> {
    const [database, redis] = await Promise.all([
      this.prisma.status(),
      this.redis.status(),
    ]);
    const { peers, gateway, received, rejected, disconnects, limited } =
      this.connections;
    const rooms = new Set(
      [...peers.values()].flatMap((peer) => (peer.room ? [peer.room] : [])),
    );
    return {
      database,
      redis,
      gateway:
        gateway && this.redis.realtimeAttached && redis === "available"
          ? "available"
          : "unavailable",
      metrics: {
        connections: peers.size,
        rooms: rooms.size,
        received,
        rejected,
        disconnects,
        redisErrors: this.redis.errors,
        rateLimit: limited,
      },
    };
  }
}

@Module({
  imports: [DatabaseModule, RedisModule],
  providers: [Connections, Rooms, RealtimeGateway],
  controllers: [RealtimeStatusController],
})
export class RealtimeModule {}
