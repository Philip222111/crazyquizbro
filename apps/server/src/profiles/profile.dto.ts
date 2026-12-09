import { supportedLocales } from "@mindclash/shared";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { savedTrainingPresetsSchema } from "@mindclash/shared/training";
import { z } from "zod";
import {
  normalizeUsername,
  playerLimits,
  profileAccents,
  profileCatalog,
  type ProfileUpdate,
} from "@mindclash/shared";

const catalogIds = new Set<string>(profileCatalog.map(([id]) => id));
const cosmetic = z
  .string()
  .max(32)
  .refine((value) => catalogIds.has(value))
  .nullable();
const accent = z.enum(
  Object.keys(profileAccents) as (keyof typeof profileAccents)[],
);
const displayName = z
  .string()
  .max(100)
  .transform((value) => value.normalize("NFKC").trim())
  .pipe(
    z
      .string()
      .min(2)
      .max(playerLimits.displayName)
      .regex(/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._'’-]*$/u)
      .refine(
        (value) =>
          !/(?:^|\s)(?:admin(?:istrator)?|moderator|support|mindclash|system)\d*(?:\s|$)/i.test(
            value
              .normalize("NFKD")
              .replace(/\p{M}/gu, "")
              .replace(/[._'’-]+/g, " "),
          ),
      ),
  );
const bio = z
  .string()
  .max(playerLimits.bio + 30)
  .transform((value) => value.replace(/\r\n/g, "\n").trim())
  .pipe(
    z
      .string()
      .max(playerLimits.bio)
      .refine(
        (value) =>
          value.split("\n").length <= 6 &&
          !/[<>\p{Cf}\p{Cs}\p{Zl}\p{Zp}]/u.test(value) &&
          !/\p{Cc}/u.test(value.replaceAll("\n", "")),
      ),
  );
const edit = z.strictObject({
  displayName,
  bio,
  avatar: cosmetic,
  banner: cosmetic,
  accent,
});
const settings = z.strictObject({
  language: z.enum(supportedLocales),
  showInterestsOnDashboard: z.boolean(),
});
const privacy = z.strictObject({
  publicProfile: z.boolean(),
  bio: z.boolean(),
  interests: z.boolean(),
  signature: z.boolean(),
  joinedAt: z.boolean(),
});
const ids = (max: number) =>
  z
    .array(z.uuid().transform((id) => id.toLowerCase()))
    .max(max)
    .refine((value) => new Set(value).size === value.length);
const knowledge = z
  .strictObject({
    favorites: ids(playerLimits.favorites).optional(),
    interests: ids(playerLimits.interests).optional(),
    loadout: ids(playerLimits.loadout).optional(),
  })
  .refine((value) => Object.keys(value).length > 0);

export class ProfileUpdateDto implements ProfileUpdate {
  @ApiProperty({ minimum: 0, description: "Revision aus GET /profiles/me" })
  declare revision: number;
  @ApiPropertyOptional({
    type: Object,
    description: "displayName, bio, avatar, banner und accent",
  })
  declare edit?: ProfileUpdate["edit"];
  @ApiPropertyOptional({
    type: Object,
    description: "language und showInterestsOnDashboard",
  })
  declare settings?: ProfileUpdate["settings"];
  @ApiPropertyOptional({
    type: Object,
    description: "publicProfile, bio, interests, signature und joinedAt",
  })
  declare privacy?: ProfileUpdate["privacy"];
  @ApiPropertyOptional({
    type: Object,
    description: "Geordnete UUID-Listen favorites, interests und loadout",
  })
  declare knowledge?: ProfileUpdate["knowledge"];
  @ApiPropertyOptional({ type: Array, description: "Eigene Trainingsvorlagen" })
  declare trainingPresets?: ProfileUpdate["trainingPresets"];
  static schema = z
    .strictObject({
      revision: z.number().int().min(0).max(2_147_483_646),
      trainingPresets: savedTrainingPresetsSchema.optional(),
      edit: edit.optional(),
      settings: settings.optional(),
      privacy: privacy.optional(),
      knowledge: knowledge.optional(),
    })
    .refine((value) => Object.keys(value).length > 1);
}

export class PublicNameDto {
  declare username: string;
  static schema = z.strictObject({
    username: z
      .string()
      .max(64)
      .transform(normalizeUsername)
      .pipe(z.string().regex(/^[a-z0-9_-]{3,32}$/)),
  });
}

export class DeletePlayerDto {
  @ApiProperty({ format: "password", writeOnly: true })
  declare password: string;
  @ApiProperty({ enum: ["KONTO LÖSCHEN"] })
  declare confirmation: string;
  static schema = z.strictObject({
    password: z.string().min(1).max(128),
    confirmation: z.literal("KONTO LÖSCHEN"),
  });
}
