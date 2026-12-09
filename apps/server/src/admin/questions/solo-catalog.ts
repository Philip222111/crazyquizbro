import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import {
  contentIdentitySchema,
  questionDraftSchema,
  qualityIssues,
  type QuestionDraft,
} from "@mindclash/shared/questions";
import { hash } from "./question-store.js";
import { importDigest } from "./content-import.js";

const pack = z
  .strictObject({
    schemaVersion: z.literal(1),
    content: z.array(contentIdentitySchema).min(1).max(20),
    questions: z.array(questionDraftSchema).min(1).max(20),
  })
  .refine((p) => p.content.length === p.questions.length);
const catalogSchema = z.strictObject({
  commit: z.string().regex(/^[0-9a-f]{40}$/),
  base: z.array(pack).min(1),
  revisions: z.array(pack).min(1),
  evidence: z.record(z.string(), z.string().trim().min(1)),
});
type Candidate = {
  draft: QuestionDraft;
  revision: number;
  digest: string;
  proof: string;
};
export function loadSoloCatalog(pin: string) {
  const bytes = readFileSync(
    join(homedir(), ".mindclash", "private", pin + ".json"),
    "utf8",
  );
  if (hash(bytes) !== pin)
    throw new Error("Prüfsumme des privaten Fragenpakets stimmt nicht.");
  const data = catalogSchema.parse(JSON.parse(bytes));
  const candidates = new Map<string, Candidate>();
  for (const batch of data.revisions) {
    for (const [index, identity] of batch.content.entries()) {
      const draft = batch.questions[index]!;
      const proof = data.evidence[identity.key];
      if (
        !proof ||
        candidates.has(identity.key) ||
        draft.solution.format !== "MULTIPLE_CHOICE" ||
        !draft.sources.length ||
        !draft.sources.every(
          (s) => s.url && s.accessed && s.description === proof,
        )
      )
        throw new Error(
          "Der private Katalog enthält eine Revision ohne zugehörigen Fachnachweis.",
        );
      candidates.set(identity.key, {
        draft,
        revision: identity.revision,
        digest: importDigest(draft, identity),
        proof,
      });
    }
  }
  return { data, candidates };
}
export function attest(draft: QuestionDraft, today: string): QuestionDraft {
  return {
    ...draft,
    sources: draft.sources.map((s) => ({
      ...s,
      status: "CHECKED",
      accessed: today,
    })),
  };
}
export const soloRow = {
  id: true,
  version: true,
  contentKey: true,
  contentDigest: true,
  contentRevision: true,
  contentQuestionVersion: true,
  status: true,
  publishedVersion: true,
  developmentKey: true,
  category: {
    select: {
      active: true,
      archivedAt: true,
      parent: { select: { active: true, archivedAt: true, parentId: true } },
    },
  },
} as const;
type StateRow = Prisma.QuestionGetPayload<{ select: typeof soloRow }>;
export function assess(
  row: StateRow | undefined,
  candidate: Candidate | undefined,
  hasSoloApproval: boolean,
  today: string,
) {
  const blocked = (reason: string) => ({ action: "blocked" as const, reason });
  if (!candidate)
    return blocked(
      "Kein freigabefähiger Einzelnachweis im ausgewählten Paket.",
    );
  if (!row) return blocked("Zuerst Basis- und Folgerevision importieren.");
  if (
    row.developmentKey ||
    row.contentDigest !== candidate.digest ||
    row.contentRevision !== candidate.revision
  )
    return blocked(
      "Importierte Revision und geprüfter Paketinhalt stimmen nicht überein.",
    );
  const category = row.category;
  if (
    !category.active ||
    category.archivedAt ||
    !category.parent?.active ||
    category.parent.archivedAt ||
    category.parent.parentId
  )
    return blocked(
      "Die benötigte Kategoriehierarchie ist inaktiv oder ungültig.",
    );
  const issue = qualityIssues(attest(candidate.draft, today), today).find(
    (i) => i.level === "BLOCK",
  );
  if (
    issue ||
    (candidate.draft.currency && candidate.draft.currency.nextReview < today)
  )
    return blocked(issue?.message ?? "Aktualitätsprüfung ist fällig.");
  if (row.status === "DRAFT" && row.contentQuestionVersion === row.version)
    return {
      action: "approve" as const,
      reason: "Fachnachweis vorhanden. Persönliche Quellenbestätigung offen.",
    };
  if (hasSoloApproval && row.status === "APPROVED")
    return {
      action: "publish" as const,
      reason: "Lokal und versionsgebunden freigegeben.",
    };
  if (
    hasSoloApproval &&
    row.status === "PUBLISHED" &&
    row.publishedVersion === row.version
  )
    return { action: "done" as const, reason: "Lokal veröffentlicht." };
  return blocked(
    "Redaktionsstatus " +
      row.status +
      " oder geänderte Arbeitsversion verhindert die Aktion.",
  );
}
