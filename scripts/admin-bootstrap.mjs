import { createRequire } from "node:module";
import { localDatabaseUrl } from "../apps/server/src/database/database-url.ts";

const require = createRequire(new URL("../apps/server/package.json", import.meta.url));
const { PrismaClient } = require("@prisma/client");
const [username, confirmation] = process.argv.slice(2);
if (process.env.NODE_ENV === "production" || confirmation !== "--confirm-first-test-admin" || !/^[a-z0-9_-]{3,24}$/.test(username ?? "")) {
  throw new Error("Ein bestehender Testbenutzer und --confirm-first-test-admin sind erforderlich.");
}
const url = localDatabaseUrl(process.env.TEST_DATABASE_URL, "test");
const db = new PrismaClient({ datasourceUrl: url });
try {
  await db.$transaction(async tx => {
    await tx.$queryRaw`SELECT id FROM "PlatformControl" WHERE id=1 FOR UPDATE`;
    if (await tx.user.count({where:{role:"ADMIN"}}) || await tx.adminAuditEvent.count({where:{action:"bootstrap"}}))
      throw new Error("Der initiale Bootstrap wurde bereits ausgeführt.");
    const user = await tx.user.findUnique({where:{username},select:{id:true,role:true,status:true,emailVerified:true,passwordHash:true}});
    if (!user || user.role !== "PLAYER" || user.status !== "ACTIVE" || !user.emailVerified || !user.passwordHash)
      throw new Error("Ein aktives und bestätigtes Spielerkonto ist erforderlich.");
    await tx.user.update({where:{id:user.id},data:{role:"ADMIN"}});
    await tx.authenticationSession.deleteMany({where:{userId:user.id}});
    await tx.adminAuditEvent.create({data:{action:"bootstrap",resource:"user",resourceId:user.id,reason:"Initialer Bootstrap in isolierter Testdatenbank"}});
  });
  console.log("Testadministrator eingerichtet. Bestehende Sitzungen wurden widerrufen.");
} finally {
  await db.$disconnect();
}
