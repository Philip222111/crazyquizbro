import type { Prisma } from "@prisma/client";

// Changes that affect pair selection must acquire this before locking an account.
export async function lockMatchmaking(tx: Prisma.TransactionClient) {
  await tx.$queryRaw`SELECT 1::int FROM pg_advisory_xact_lock(439219, 1)`;
}
