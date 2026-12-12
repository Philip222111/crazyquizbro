import type { AuthRole } from "@mindclash/shared";

export function verifiedSessionRole(
  session: { verifiedRole: AuthRole | null; factorVerifiedAt: Date | null },
  now = Date.now(),
) {
  return session.factorVerifiedAt &&
    +session.factorVerifiedAt <= now &&
    now - +session.factorVerifiedAt < 8 * 3600000
    ? session.verifiedRole
    : null;
}
