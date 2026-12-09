import { z } from "zod";
import { soloDecisionLimit } from "@mindclash/shared/question-exchange";
import {
  contentIdentitySchema,
  type ContentIdentity,
  editorialStatuses,
  formatSchema,
  questionDifficulties,
  questionDraftSchema,
  type QuestionDraft,
} from "@mindclash/shared/questions";
import { queryInteger, uuid } from "../../common/validation.js";

const version = z.number().int().positive().max(2147483647);
const reason = z
  .string()
  .trim()
  .min(3)
  .max(400)
  .refine((value) => !/[<>\p{Cc}\p{Cf}]/u.test(value));
const actions = z.enum([
  "submit",
  "request-changes",
  "approve",
  "reject",
  "publish",
  "archive",
  "restore",
]);
const search = {
  q: z.string().trim().min(1).max(160).optional(),
  tag: z.string().trim().min(1).max(40).optional(),
  page: queryInteger(1000).optional().default(1),
  categoryId: uuid.optional(),
  rootId: uuid.optional(),
  status: z.enum(editorialStatuses).optional(),
  type: formatSchema.optional(),
  difficulty: z.enum(questionDifficulties).optional(),
  language: z
    .string()
    .regex(/^[a-z0-9-]{2,35}$/)
    .optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  sort: z.enum(["newest", "oldest", "updated"]).default("updated"),
};
export class QuestionList {
  static schema = z.strictObject(search);
  declare q?: string;
  declare tag?: string;
  declare page: number;
  declare categoryId?: string;
  declare rootId?: string;
  declare status?: z.infer<typeof search.status>;
  declare type?: z.infer<typeof formatSchema>;
  declare difficulty?: z.infer<typeof search.difficulty>;
  declare language?: string;
  declare from?: string;
  declare to?: string;
  declare sort: z.infer<typeof search.sort>;
}
export class QuestionVersion {
  static schema = z.strictObject({
    id: uuid,
    version: queryInteger(2147483647),
  });
  declare id: string;
  declare version: number;
}
export class NewQuestion {
  static schema = z.strictObject({ draft: questionDraftSchema, reason });
  declare draft: QuestionDraft;
  declare reason: string;
}
export class EditQuestion extends NewQuestion {
  static override schema = NewQuestion.schema.extend({ version });
  declare version: number;
}
export class Decision {
  static schema = z.strictObject({
    action: actions,
    version,
    reason,
    sourceVersion: version.optional(),
  });
  declare action: z.infer<typeof actions>;
  declare version: number;
  declare reason: string;
  declare sourceVersion?: number;
}
export const maxImportRows = 20;
const content = z
  .array(contentIdentitySchema)
  .min(1)
  .max(maxImportRows)
  .optional();
function validContentRows(input: {
  questions: unknown[];
  content?: ContentIdentity[];
}) {
  return (
    !input.content ||
    (input.content.length === input.questions.length &&
      new Set(input.content.map((row) => row.key)).size ===
        input.content.length)
  );
}
export class ImportPreview {
  static schema = z
    .strictObject({
      schemaVersion: z.literal(1),
      questions: z.array(z.unknown()).min(1).max(maxImportRows),
      content,
    })
    .refine(validContentRows);
  declare questions: unknown[];
  declare content?: ContentIdentity[];
}
export class CanonicalAlias {
  static schema = z
    .strictObject({
      legacy: contentIdentitySchema.shape.key,
      equivalent: contentIdentitySchema.shape.key,
      legacyVersion: version,
      equivalentVersion: version,
      action: z.enum(["link", "unlink"]).default("link"),
      inverseEvidence: z
        .strictObject({
          legacy: z.string().regex(/^[a-f0-9]{64}$/),
          equivalent: z.string().regex(/^[a-f0-9]{64}$/),
        })
        .optional(),
      reason,
    })
    .refine((value) => value.legacy !== value.equivalent);
  declare legacy: string;
  declare equivalent: string;
  declare legacyVersion: number;
  declare equivalentVersion: number;
  declare action: "link" | "unlink";
  declare inverseEvidence?: { legacy: string; equivalent: string };
  declare reason: string;
}
export class ImportConfirm {
  static schema = z
    .strictObject({
      schemaVersion: z.literal(1),
      questions: z.array(questionDraftSchema).min(1).max(maxImportRows),
      content,
      batchId: uuid,
      reason,
    })
    .refine(validContentRows);
  declare questions: QuestionDraft[];
  declare batchId: string;
  declare content?: ContentIdentity[];
  declare reason: string;
}
export class QuestionExport {
  static schema = z
    .strictObject({
      ids: z.array(uuid).min(1).max(100).optional(),
      categoryId: uuid.optional(),
      status: z.enum(editorialStatuses).optional(),
      reason,
    })
    .refine((value) => value.ids || value.categoryId || value.status);
  declare ids?: string[];
  declare categoryId?: string;
  declare status?: z.infer<typeof search.status>;
  declare reason: string;
}
const versionSelection = (limit: number) =>
  z
    .array(z.strictObject({ id: uuid, version }))
    .min(1)
    .max(limit)
    .refine((rows) => new Set(rows.map((row) => row.id)).size === rows.length);
export class BulkSubmit {
  static schema = z.strictObject({
    entries: versionSelection(20),
    reason,
  });
  declare entries: { id: string; version: number }[];
  declare reason: string;
}

export class CoverageTarget {
  static schema = z.strictObject({
    categoryId: uuid,
    difficulty: z.enum(questionDifficulties),
    target: z.number().int().min(0).max(10000),
    reason,
  });
  declare categoryId: string;
  declare difficulty: (typeof questionDifficulties)[number];
  declare target: number;
  declare reason: string;
}

export class SoloDecision extends BulkSubmit {
  static override schema = BulkSubmit.schema.extend({
    entries: versionSelection(soloDecisionLimit),
    action: z.enum(["approve", "publish"]),
    catalog: z.string().regex(/^[0-9a-f]{64}$/),
    batchId: uuid,
    confirmed: z.literal(true),
    reason: reason.refine((value) => value.length >= 10),
  });
  declare action: "approve" | "publish";
  declare catalog: string;
  declare batchId: string;
  declare confirmed: true;
}
