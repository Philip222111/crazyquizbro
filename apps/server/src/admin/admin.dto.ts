import { z } from "zod";
import { categoryIcons } from "@mindclash/shared";
import { queryInteger, slug, uuid } from "../common/validation.js";

export const roles = z.enum(["PLAYER", "EDITOR", "MODERATOR", "ADMIN"]);
export const accounts = z.enum([
  "ACTIVE",
  "SUSPENDED",
  "ANONYMIZED",
  "PENDING_VERIFICATION",
  "DISABLED",
]);
export const questionStatuses = z.enum([
  "DRAFT",
  "IN_REVIEW",
  "APPROVED",
  "REJECTED",
  "ARCHIVED",
]);
export const reportStatuses = z.enum([
  "OPEN",
  "ASSIGNED",
  "RESOLVED",
  "REJECTED",
]);
const difficulty = z.enum(["EASY", "MEDIUM", "HARD", "EXPERT"]);
export const text = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .refine((value) => !/[<>\p{Cc}\p{Cf}]/u.test(value));
const reason = text(400);
const password = z.string().min(1).max(128);
const date = z.iso.datetime().transform((value) => new Date(value));
const optionalDate = date.nullable();
const page = {
  page: queryInteger(1000).optional().default(1),
  q: text(120).optional(),
};
export class ListQuery {
  static schema = z.strictObject({
    ...page,
    role: roles.optional(),
    status: accounts.optional(),
    verified: z.enum(["true", "false"]).optional(),
    sort: z.enum(["newest", "oldest", "username"]).optional(),
  });
  declare page: number;
  declare q?: string;
  declare role?: z.infer<typeof roles>;
  declare status?: z.infer<typeof accounts>;
  declare verified?: string;
  declare sort?: string;
}
export class Id {
  static schema = z.strictObject({ id: uuid });
  declare id: string;
}
export class Measure {
  static schema = z.strictObject({
    action: z.enum([
      "suspend",
      "restore",
      "disable",
      "enable",
      "revoke",
      "role",
      "note",
      "clear-bio",
      "reset-name",
    ]),
    reason,
    password: password.optional(),
    role: roles.optional(),
    until: date.optional(),
    nameVersion: z.number().int().positive().optional(),
  });
  declare action: z.infer<typeof Measure.schema>["action"];
  declare reason: string;
  declare password?: string;
  declare role?: z.infer<typeof roles>;
  declare until?: Date;
  declare nameVersion?: number;
}
export class CategoryChange {
  static schema = z.strictObject({
    name: text(120),
    slug,
    description: text(1200),
    parentId: uuid.nullable(),
    sortOrder: z.number().int().min(0).max(100000),
    active: z.boolean(),
    iconRef: z.enum(categoryIcons),
    themeColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    reason,
  });
  declare name: string;
  declare slug: string;
  declare description: string;
  declare parentId: string | null;
  declare sortOrder: number;
  declare active: boolean;
  declare iconRef: string;
  declare themeColor: string;
  declare reason: string;
}
export class Reason {
  static schema = z.strictObject({ reason });
  declare reason: string;
}
export class QuestionQuery {
  static schema = z.strictObject({
    ...page,
    status: questionStatuses.optional(),
    difficulty: difficulty.optional(),
    categoryId: uuid.optional(),
  });
  declare page: number;
  declare q?: string;
  declare status?: z.infer<typeof questionStatuses>;
  declare difficulty?: z.infer<typeof difficulty>;
  declare categoryId?: string;
}
export class HistoryQuery {
  static schema = z.strictObject({
    ...page,
    resource: text(32).optional(),
    result: z.enum(["SUCCEEDED", "REJECTED", "FAILED"]).optional(),
    actorId: uuid.optional(),
    action: text(48).optional(),
    from: date.optional(),
    to: date.optional(),
  });
  declare page: number;
  declare q?: string;
  declare resource?: string;
  declare result?: "SUCCEEDED" | "REJECTED" | "FAILED";
  declare actorId?: string;
  declare action?: string;
  declare from?: Date;
  declare to?: Date;
}
export class PlatformChange {
  static schema = z.discriminatedUnion("key", [
    z.strictObject({
      key: z.literal("registrations"),
      enabled: z.boolean(),
      reason,
      password,
    }),
    z.strictObject({
      key: z.literal("publicProfiles"),
      enabled: z.boolean(),
      reason,
      password,
    }),
    z.strictObject({
      key: z.literal("maintenance"),
      enabled: z.boolean(),
      reason,
      password,
      message: text(400),
      until: optionalDate,
    }),
  ]);
  declare key: "registrations" | "publicProfiles" | "maintenance";
  declare enabled: boolean;
  declare reason: string;
  declare password: string;
  declare message?: string;
  declare until?: Date | null;
}
export class AnnouncementChange {
  static schema = z
    .strictObject({
      title: text(100),
      message: text(600),
      kind: z.enum(["INFO", "UPDATE", "MAINTENANCE", "TECHNICAL", "IMPORTANT"]),
      priority: z.number().int().min(0).max(2),
      status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
      startsAt: optionalDate,
      endsAt: optionalDate,
      reason,
    })
    .refine(
      (value) =>
        !value.startsAt || !value.endsAt || value.endsAt > value.startsAt,
    );
  declare title: string;
  declare message: string;
  declare kind: string;
  declare priority: number;
  declare status: string;
  declare startsAt: Date | null;
  declare endsAt: Date | null;
  declare reason: string;
}
export class ReportInput {
  static schema = z
    .strictObject({
      reason: z.enum([
        "NAME",
        "BIO",
        "AVATAR",
        "IMPERSONATION",
        "OTHER",
        "SOCIAL_HARASSMENT",
        "SOCIAL_SPAM",
        "SOCIAL_OTHER",
        "SOCIAL_APPEAL",
      ]),
      detail: text(400),
      nameVersion: z.number().int().positive().max(2147483647).optional(),
    })
    .refine(
      (input) =>
        (input.reason === "NAME") === (input.nameVersion !== undefined),
    );
  declare nameVersion?: number;
  declare reason: string;
  declare detail: string;
}
export class ReportQuery {
  static schema = z.strictObject({
    ...page,
    status: reportStatuses.optional(),
  });
  declare page: number;
  declare q?: string;
  declare status?: z.infer<typeof reportStatuses>;
}
export class ReportDecision {
  static schema = z.strictObject({
    action: z.enum(["assign", "resolve", "reject"]),
    reason,
    priority: z.number().int().min(0).max(2),
    updatedAt: date,
    remove: z.enum(["none", "bio", "avatar"]).default("none"),
  });
  declare action: "assign" | "resolve" | "reject";
  declare reason: string;
  declare priority: number;
  declare updatedAt: Date;
  declare remove: "none" | "bio" | "avatar";
}
