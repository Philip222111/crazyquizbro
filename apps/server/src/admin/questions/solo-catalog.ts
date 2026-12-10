import { readFileSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import {
  contentIdentitySchema,
  questionContentDraftSchema,
  questionDraftSchema,
  qualityIssues,
  type ContentIdentity,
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
  revisions: z.array(pack),
  evidence: z.record(z.string(), z.string().trim().min(1)),
  translationEvidence: z
    .array(
      z.strictObject({
        key: z.string(),
        revision: z.number().int().positive(),
        digest: z.hash("sha256"),
        answerId: z.uuid(),
        checked: z.iso.date(),
        references: z.array(z.url()).min(1).max(10),
        note: z.string().trim().min(12).max(1500),
      }),
    )
    .optional(),
});
type Candidate = {
  draft: QuestionDraft;
  revision: number;
  digest: string;
  proof: string;
};
export function privateCatalogDirectory(
  configured = process.env.MINDCLASH_PRIVATE_CATALOG_DIR,
) {
  if (!configured) return join(homedir(), ".mindclash", "private");
  if (!isAbsolute(configured))
    throw new Error("Der private Katalogpfad muss absolut sein.");
  const dir = realpathSync(configured);
  const checkout = realpathSync(
    fileURLToPath(new URL("../../../../../", import.meta.url)),
  );
  const pathFromCheckout = relative(checkout, dir);
  if (
    pathFromCheckout !== ".." &&
    !pathFromCheckout.startsWith(".." + sep) &&
    !isAbsolute(pathFromCheckout)
  ) {
    throw new Error(
      "Der private Katalogpfad muss ausserhalb des Produktrepositorys liegen.",
    );
  }
  return dir;
}

export function loadSoloCatalog(pin: string) {
  if (!/^[0-9a-f]{64}$/.test(pin))
    throw new Error("Ungültige Katalog-Prüfsumme.");
  const bytes = readFileSync(
    join(privateCatalogDirectory(), pin + ".json"),
    "utf8",
  );
  if (hash(bytes) !== pin)
    throw new Error("Prüfsumme des privaten Fragenpakets stimmt nicht.");
  return parseSoloCatalog(bytes);
}
function stableAnswerKey(draft: QuestionDraft) {
  const meta = draft.international;
  if (!meta || draft.solution.format !== "MULTIPLE_CHOICE") return undefined;
  const correct = draft.solution.options.findIndex((option) => option.correct);
  return JSON.stringify([
    meta.canonicalId,
    meta.languageSpecific,
    meta.answerIds[correct],
    [...meta.answerIds].sort(),
  ]);
}

export function parseSoloCatalog(bytes: string) {
  const data = catalogSchema.parse(JSON.parse(bytes));
  const candidates = new Map<string, Candidate>();
  const latest = new Map<
    string,
    { identity: ContentIdentity; draft: QuestionDraft }
  >();
  const revisions = new Map<string, { revision: number; digest: string }>();
  for (const batch of data.base) {
    for (const [index, identity] of batch.content.entries()) {
      if (latest.has(identity.key))
        throw new Error("Doppelte Basisfrage im Katalog.");
      latest.set(identity.key, { identity, draft: batch.questions[index]! });
    }
  }
  for (const batch of data.revisions) {
    for (const [index, identity] of batch.content.entries()) {
      const draft = batch.questions[index]!;
      const base = latest.get(identity.key);
      if (
        !base ||
        revisions.has(identity.key) ||
        identity.revision !== base.identity.revision + 1 ||
        draft.language !== base.draft.language ||
        stableAnswerKey(draft) !== stableAnswerKey(base.draft)
      )
        throw new Error("Folgerevision und Basisfrage müssen zusammengehören.");
      latest.set(identity.key, { identity, draft });
      revisions.set(identity.key, {
        revision: identity.revision,
        digest: importDigest(draft, identity),
      });
      if (draft.international) continue;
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
  const proofs = new Map(
    data.translationEvidence?.map((proof) => [proof.key, proof]),
  );
  if (proofs.size !== (data.translationEvidence?.length ?? 0))
    throw new Error("Doppelter Übersetzungsnachweis.");
  for (const { identity, draft } of latest.values()) {
    const proof = proofs.get(identity.key);
    if (!proof) continue;
    const input: Partial<QuestionDraft> = { ...draft };
    delete input.categoryId;
    const portable = questionContentDraftSchema.parse(input);
    const meta = portable.international;
    if (
      candidates.has(identity.key) ||
      proof.revision !== identity.revision ||
      !meta ||
      portable.solution.format !== "MULTIPLE_CHOICE" ||
      meta.answerIds[portable.solution.options.findIndex((o) => o.correct)] !==
        proof.answerId ||
      hash(JSON.stringify({ identity, draft: portable })) !== proof.digest ||
      proof.checked > new Date().toISOString().slice(0, 10) ||
      proof.references.length !== portable.sources.length ||
      !portable.sources.every((s) => proof.references.includes(s.url))
    ) {
      throw new Error(
        "Übersetzungsnachweis, Quellen und ausgewählte Fragenrevision stimmen nicht überein.",
      );
    }
    candidates.set(identity.key, {
      draft,
      revision: identity.revision,
      digest: importDigest(draft, identity),
      proof: proof.note,
    });
    proofs.delete(identity.key);
  }
  if (proofs.size)
    throw new Error("Übersetzungsnachweis ohne zugehörige Sprachversion.");
  return { data, candidates, revisions };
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
  return {
    ...blocked(
      "Redaktionsstatus " +
        row.status +
        " oder geänderte Arbeitsversion verhindert die Aktion.",
    ),
    blockedStatus: row.status,
  };
}
