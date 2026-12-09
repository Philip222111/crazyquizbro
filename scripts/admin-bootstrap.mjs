import { createRequire } from "node:module";
import { localDatabaseUrl } from "../apps/server/src/database/database-url.ts";

const require = createRequire(
  new URL("../apps/server/package.json", import.meta.url),
);
const { PrismaClient } = require("@prisma/client");
const [username, confirmation, accountId] = process.argv.slice(2);
const dev = confirmation === "--confirm-first-local-admin";
const test = confirmation === "--confirm-first-test-admin";
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
if (
  process.env.NODE_ENV === "production" ||
  (!test && !dev) ||
  (dev && !uuid.test(accountId ?? "")) ||
  !/^[a-z0-9_-]{3,24}$/.test(username ?? "")
) {
  throw new Error(
    "Bestehendes Konto und explizite Zielbestätigung erforderlich. Für die Entwicklungsdatenbank zusätzlich die zuvor geprüfte Konto-ID angeben.",
  );
}
const url = localDatabaseUrl(
  dev ? process.env.DATABASE_URL : process.env.TEST_DATABASE_URL,
  dev ? "dev" : "test",
);
const db = new PrismaClient({ datasourceUrl: url });
try {
  await db.$transaction(async (tx) => {
    const control =
      await tx.$queryRaw`SELECT id FROM "PlatformControl" WHERE id=1 FOR UPDATE`;
    if (control.length !== 1)
      throw new Error("Plattforminitialisierung fehlt.");
    if (
      (await tx.user.count({ where: { role: "ADMIN" } })) ||
      (await tx.adminAuditEvent.count({ where: { action: "bootstrap" } }))
    )
      throw new Error("Der initiale Bootstrap wurde bereits ausgeführt.");
    const user = await tx.user.findUnique({
      where: { username },
      select: {
        id: true,
        role: true,
        status: true,
        emailVerified: true,
        passwordHash: true,
      },
    });
    if (
      !user ||
      (dev && user.id !== accountId) ||
      user.role !== "PLAYER" ||
      user.status !== "ACTIVE" ||
      !user.emailVerified ||
      !user.passwordHash
    )
      throw new Error(
        "Ein aktives und bestätigtes Spielerkonto ist erforderlich.",
      );
    const promoted = await tx.user.updateMany({
      where: {
        id: user.id,
        username,
        role: "PLAYER",
        status: "ACTIVE",
        emailVerified: true,
        passwordHash: user.passwordHash,
      },
      data: { role: "ADMIN" },
    });
    if (promoted.count !== 1)
      throw new Error("Kontozustand hat sich geändert.");
    await tx.authenticationSession.deleteMany({ where: { userId: user.id } });
    await tx.adminAuditEvent.create({
      data: {
        action: "bootstrap",
        resource: "user",
        resourceId: user.id,
        reason: dev
          ? "Erstzugang in lokaler Entwicklungsdatenbank"
          : "Initialer Bootstrap in isolierter Testdatenbank",
      },
    });
  });
  console.log(
    "Lokaler Administrator eingerichtet. Bestehende Sitzungen wurden widerrufen.",
  );
} finally {
  await db.$disconnect();
}
