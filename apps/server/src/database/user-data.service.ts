import { validateNames } from "../names/policy.js";
import { queueReview, reserveNeutral } from "../names/store.js";
import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "./prisma.service.js";

export function normalizeIdentity(email: string, username: string) {
  const identity = {
    email: email.trim().toLowerCase(),
    username: username.trim().toLowerCase(),
  };
  if (
    identity.email.length > 254 ||
    !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(
      identity.email,
    ) ||
    !/^[a-z0-9_]{3,32}$/.test(identity.username)
  ) {
    throw new BadRequestException("Invalid email or username");
  }
  return identity;
}

@Injectable()
export class UserDataService {
  constructor(private readonly prisma: PrismaService) {}

  async createProfileAccount(input: {
    email: string;
    username: string;
    displayName: string;
    passwordHash?: string;
  }) {
    const displayName = input.displayName.trim();
    if (!displayName || displayName.length > 80)
      throw new BadRequestException("Invalid display name");
    return this.prisma.db.$transaction(async (tx) => {
      const result = await validateNames(
        tx,
        input.username,
        displayName,
        "PLAYER",
      );
      if (
        !(await reserveNeutral(tx, input.username.trim())) ||
        !(await reserveNeutral(tx, displayName))
      )
        throw new BadRequestException();
      const created = await tx.user.create({
        data: {
          ...normalizeIdentity(input.email, input.username),
          passwordHash: input.passwordHash,
          profile: { create: { displayName } },
          settings: { create: {} },
        },
        select: { id: true, username: true, profile: true },
      });
      await queueReview(tx, created.id, result);
      return created;
    });
  }
}
