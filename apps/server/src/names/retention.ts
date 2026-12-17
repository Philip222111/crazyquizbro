import { day } from "../auth/security.js";
import { retentionDays, type Tx } from "./policy.js";

// Run with the hourly security cleanup. Keep a current open case until reviewed.
// Historical URL reservations retain their hashes, not the cleartext alias.
export async function pruneNames(tx: Tx, now: Date) {
  const before = new Date(+now - retentionDays * day);
  // Keep the accountable action and time, redact user-supplied explanations
  // and rule text on the same schedule as the corresponding name records.
  await tx.$executeRaw`UPDATE "AdminAuditEvent" SET reason='REDACTED',details=NULL
    WHERE resource IN ('name-case','name-policy') AND "createdAt"<${before}
    AND (reason <> 'REDACTED' OR details IS NOT NULL)`;
  await tx.nameHistory.deleteMany({ where: { createdAt: { lt: before } } });
  await tx.nameCase.deleteMany({
    where: { status: { not: "OPEN" }, updatedAt: { lt: before } },
  });
  await tx.$executeRaw`UPDATE "UsernameClaim" c SET name=NULL FROM "User" u
  WHERE c."userId"=u.id AND c."claimedAt"<${before} AND c.name IS NOT NULL AND c.name<>u.username`;
}
