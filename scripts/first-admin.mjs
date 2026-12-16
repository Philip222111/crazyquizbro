export async function bootstrapFirstAdmin(db, username, accountId, reason) {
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
      (accountId !== undefined && user.id !== accountId) ||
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
        reason,
      },
    });
  });
}
