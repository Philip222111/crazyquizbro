import { supportedLocales, type AdminRight } from "@mindclash/shared";
import { playableQuestions } from "../../game/questions.js";
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { Request } from "express";
import {
  qualityIssues,
  questionDraftSchema,
  type QuestionDraft,
} from "@mindclash/shared/questions";
import {
  AuthGuard,
  AuthOriginGuard,
  requestIdentity,
} from "../../auth/auth.guard.js";
import type { Identity } from "../../auth/sessions.js";
import { Envelope } from "../../common/envelope.js";
import { ApiException } from "../../common/errors.js";
import { PrismaService } from "../../database/prisma.service.js";
import { AdminGuard, AdminWrites, Requires } from "../admin-security.js";
import { found, pageResult, windowFor } from "../admin-data.js";
import { Id } from "../admin.dto.js";
import {
  BulkSubmit,
  CanonicalAlias,
  CoverageTarget,
  Decision,
  EditQuestion,
  ImportConfirm,
  ImportPreview,
  NewQuestion,
  QuestionExport,
  QuestionList,
  QuestionVersion,
} from "./question.dto.js";
import {
  create,
  current,
  hash,
  listSelect,
  publishReviewed,
  submitReviewedDraft,
  soloApproval,
  locked,
  normalized,
  readDraft,
  reviewable,
  revise,
  validatedCategory,
  type Stored,
} from "./question-store.js";

import {
  canEditQuestion,
  planContentImport,
  saveContentImport,
} from "./content-import.js";
import { setCanonicalAlias } from "./canonical-alias.js";

const decisionRights = {
  submit: "questions.submit",
  "request-changes": "questions.review",
  approve: "questions.review",
  reject: "questions.review",
  publish: "questions.publish",
  archive: "questions.archive",
  restore: "questions.editOwn",
} satisfies Record<Decision["action"], AdminRight>;
function owner(row: Stored, actor: Identity) {
  if (!canEditQuestion(row, actor)) throw new ApiException("FORBIDDEN", 403);
}
function submitted(tx: Prisma.TransactionClient, row: Stored, actor: Identity) {
  owner(row, actor);
  return submitReviewedDraft(tx, row);
}
const releaseCte = Prisma.sql`releases AS (
          SELECT current.id,current."publishedVersion",current.origin,current."developmentKey",
                 coalesce(revision.snapshot,to_jsonb(current)) AS content
          FROM "Question" current
          LEFT JOIN "QuestionRevision" revision ON revision."questionId"=current.id AND revision.version=current."publishedVersion"
          WHERE current."publishedVersion" IS NOT NULL
        )`;

@Controller("/api/v1/admin/questions")
@Envelope()
@UseGuards(AuthOriginGuard, AuthGuard, AdminGuard)
export class QuestionsAdmin {
  constructor(
    private readonly prisma: PrismaService,
    private readonly changes: AdminWrites,
  ) {}

  @Get()
  @Requires("questions.read")
  async list(@Query() q: QuestionList) {
    const filters: Prisma.Sql[] = [];
    if (q.q)
      filters.push(
        Prisma.sql`to_tsvector('simple',q.text) @@ plainto_tsquery('simple',${q.q})`,
      );
    if (q.tag)
      filters.push(
        Prisma.sql`q.editorial->'tags' ? ${q.tag.normalize("NFKC").toLowerCase()}`,
      );
    if (q.categoryId)
      filters.push(Prisma.sql`q."categoryId"=${q.categoryId}::uuid`);
    if (q.rootId)
      filters.push(Prisma.sql`q."categoryId" IN (WITH RECURSIVE tree AS (
    SELECT id FROM "Category" WHERE id=${q.rootId}::uuid UNION ALL SELECT c.id FROM "Category" c JOIN tree t ON c."parentId"=t.id
  ) SELECT id FROM tree)`);
    if (q.status)
      filters.push(Prisma.sql`q.status=${q.status}::"QuestionStatus"`);
    if (q.type) filters.push(Prisma.sql`q.type=${q.type}::"QuestionType"`);
    if (q.difficulty)
      filters.push(Prisma.sql`q.difficulty=${q.difficulty}::"Difficulty"`);
    if (q.language) filters.push(Prisma.sql`lower(q.language)=${q.language}`);
    if (q.from)
      filters.push(
        Prisma.sql`q."createdAt">=${q.from}::date::timestamp AT TIME ZONE 'UTC'`,
      );
    if (q.to)
      filters.push(
        Prisma.sql`q."createdAt"<(${q.to}::date+1)::timestamp AT TIME ZONE 'UTC'`,
      );
    const where = filters.length
      ? Prisma.sql`WHERE ${Prisma.join(filters, " AND ")}`
      : Prisma.empty;
    const sort =
      q.sort === "oldest"
        ? Prisma.sql`q."createdAt" ASC, q.id ASC`
        : q.sort === "newest"
          ? Prisma.sql`q."createdAt" DESC,q.id DESC`
          : Prisma.sql`q."updatedAt" DESC,q.id DESC`;
    const window = windowFor(q.page);
    const releases =
      q.status === "PUBLISHED"
        ? Prisma.sql`${releaseCte}, entries AS (
          SELECT id,"publishedVersion" AS version,"publishedVersion",origin,"developmentKey",
                 content->>'text' AS text,(content->>'type')::"QuestionType" AS type,
                 (content->>'difficulty')::"Difficulty" AS difficulty,'PUBLISHED'::"QuestionStatus" AS status,
                 (content->>'categoryId')::uuid AS "categoryId",content->>'language' AS language,
                 (content->>'createdAt')::timestamptz AS "createdAt",(content->>'updatedAt')::timestamptz AS "updatedAt",
                 (content->>'editorId')::uuid AS "editorId",content->'editorial' AS editorial
          FROM releases
        ),`
        : Prisma.empty;
    const source =
      q.status === "PUBLISHED" ? Prisma.sql`entries` : Prisma.sql`"Question"`;
    const rows = await this.prisma.db.$queryRaw<
      Prisma.QuestionGetPayload<{ select: typeof listSelect }>[]
    >`
      WITH ${releases} page AS (
        SELECT q.id,q.text,q.type,q.difficulty,q.version,q.status,q.language,q."createdAt",q."updatedAt",
               q."publishedVersion",q."developmentKey",q."editorId",q.origin,q."categoryId"
        FROM ${source} q
        ${where} ORDER BY ${sort} LIMIT ${window.take} OFFSET ${window.skip}
      )
      SELECT q.id,q.text,q.type,q.difficulty,q.version,q.status,q.language,q."createdAt",q."updatedAt",
             q."publishedVersion",q."developmentKey",q."editorId",q.origin,
             jsonb_build_object('id',category.id,'name',category.name,'slug',category.slug,'parent',CASE WHEN parent.id IS NOT NULL THEN
               jsonb_build_object('id',parent.id,'name',parent.name,'slug',parent.slug) ELSE NULL END) AS category
      FROM page q JOIN "Category" category ON category.id=q."categoryId"
      LEFT JOIN "Category" parent ON parent.id=category."parentId"
      ORDER BY ${sort}`;
    return pageResult(rows, q.page);
  }
  @Get("coverage")
  @Requires("questions.read")
  coverage(@Query() q: QuestionList) {
    return this.prisma.db.$queryRaw<
      {
        id: string;
        name: string;
        slug: string;
        difficulty: string;
        status: string;
        count: number;
        unchecked: number;
        overdue: number;
      }[]
    >`WITH RECURSIVE topics AS (
   SELECT id,id AS root FROM "Category" WHERE "parentId" IS NULL
   UNION ALL SELECT c.id,t.root FROM "Category" c JOIN topics t ON c."parentId"=t.id
  ), entries AS (
    SELECT q."categoryId",q.difficulty,q.status,q.type,q.language,q.editorial
    FROM "Question" q WHERE q.status <> 'PUBLISHED' AND q."developmentKey" IS NULL
    UNION ALL
    SELECT (s.content->>'categoryId')::uuid,(s.content->>'difficulty')::"Difficulty",'PUBLISHED'::"QuestionStatus",
           (s.content->>'type')::"QuestionType",s.content->>'language',s.content->'editorial'
    FROM "Question" q LEFT JOIN "QuestionRevision" r ON r."questionId"=q.id AND r.version=q."publishedVersion"
    CROSS JOIN LATERAL (SELECT coalesce(r.snapshot,to_jsonb(q)) AS content) s
    WHERE q."publishedVersion" IS NOT NULL
  ), totals AS (
   SELECT t.root,q.difficulty,q.status,count(*)::integer AS count,
     count(*) FILTER (WHERE NOT coalesce(q.editorial->'sources' @> '[{"status":"CHECKED"}]'::jsonb,false))::integer AS unchecked,
     count(*) FILTER (WHERE q.editorial->'currency'->>'nextReview' < (now() AT TIME ZONE 'UTC')::date::text
       OR q.editorial->'currency'->>'validUntil' < (now() AT TIME ZONE 'UTC')::date::text)::integer AS overdue
   FROM entries q JOIN topics t ON t.id=q."categoryId"
   WHERE (${q.categoryId ?? null}::uuid IS NULL OR q."categoryId"=${q.categoryId ?? null}::uuid)
     AND (${q.type ?? null}::"QuestionType" IS NULL OR q.type=${q.type ?? null}::"QuestionType")
     AND (${q.language ?? null}::text IS NULL OR lower(q.language)=${q.language ?? null})
     AND (${q.status ?? null}::"QuestionStatus" IS NULL OR q.status=${q.status ?? null}::"QuestionStatus")
   GROUP BY t.root,q.difficulty,q.status
  ) SELECT c.id,c.name,c.slug,totals.difficulty,totals.status,coalesce(totals.count,0) AS count,
      coalesce(totals.unchecked,0) AS unchecked,coalesce(totals.overdue,0) AS overdue
    FROM "Category" c LEFT JOIN totals ON totals.root=c.id WHERE c."parentId" IS NULL
    ORDER BY c."sortOrder",c.name,c.id LIMIT 20000`;
  }
  @Get("targets")
  @Requires("questions.read")
  targets(@Query() query: QuestionList) {
    return this.prisma.db.questionCoverageTarget.findMany({
      where: query.categoryId
        ? { categoryId: query.categoryId }
        : { category: { parentId: null } },
      orderBy: [{ categoryId: "asc" }, { difficulty: "asc" }],
      take: 2000,
      select: {
        categoryId: true,
        difficulty: true,
        target: true,
        category: { select: { name: true, slug: true, parentId: true } },
      },
    });
  }

  @Patch("targets")
  @Requires("questions.plan")
  updateTarget(@Req() request: Request, @Body() input: CoverageTarget) {
    return this.changes.run(
      request,
      "questions.plan",
      async (tx, _actor, audit) => {
        const category = found(
          await tx.category.findUnique({
            where: { id: input.categoryId },
            select: { id: true, archivedAt: true },
          }),
        );
        if (category.archivedAt) throw new ApiException("CONFLICT", 409);
        const result = await tx.questionCoverageTarget.upsert({
          where: {
            categoryId_difficulty: {
              categoryId: input.categoryId,
              difficulty: input.difficulty,
            },
          },
          create: {
            categoryId: input.categoryId,
            difficulty: input.difficulty,
            target: input.target,
          },
          update: { target: input.target },
        });
        await audit(
          "question-target",
          "category",
          input.categoryId,
          input.reason,
          { difficulty: input.difficulty, target: input.target },
        );
        return result;
      },
    );
  }

  @Get("statistics")
  @Requires("questions.read")
  async statistics() {
    const db = this.prisma.db;
    const [mix, published, withoutSources, duplicates, due] = await Promise.all(
      [
        db.question.groupBy({
          by: ["type", "status", "difficulty", "language"],
          _count: { _all: true },
          orderBy: { _count: { type: "desc" } },
          take: 100,
        }),
        db.question.count({ where: { publishedVersion: { not: null } } }),
        db.question.count({ where: { sources: { none: {} } } }),
        db.$queryRaw<
          { count: number }[]
        >`SELECT count(*)::integer AS count FROM (SELECT "normalizedKey",language FROM "Question" WHERE "normalizedKey" IS NOT NULL GROUP BY 1,2 HAVING count(*)>1) d`,
        db.$queryRaw<
          { count: number }[]
        >`SELECT count(*)::integer AS count FROM "Question" WHERE editorial->'currency'->>'nextReview' < to_char(now() AT TIME ZONE 'UTC','YYYY-MM-DD') AND status <> 'ARCHIVED'`,
      ],
    );
    return {
      mix,
      published,
      withoutSources,
      duplicates: duplicates[0]?.count ?? 0,
      due: due[0]?.count ?? 0,
    };
  }
  @Get(":id")
  @Requires("questions.read")
  async detail(@Param() { id }: Id) {
    return this.prisma.db.$transaction(
      async (tx) => {
        const row = await current(tx, id);
        const count = await tx.questionRevision.count({
          where: { questionId: id },
        });
        const draft = row.editorial ? readDraft(row.editorial) : null;
        const canonical = draft?.international?.canonicalId;
        const original = row.originalId ?? row.id;
        const versions = await tx.$queryRaw<{
          id:string; language:string; version:number; publishedVersion:number|null;
          status:string; sourcesChecked:boolean;
        }[]>`SELECT id,language,version,"publishedVersion",status,
          coalesce(jsonb_array_length(editorial->'sources') > 0,false)
          AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(editorial->'sources') s
            WHERE s->>'status' IS DISTINCT FROM 'CHECKED') AS "sourcesChecked"
          FROM "Question" WHERE ${canonical
            ? Prisma.sql`editorial->'international'->>'canonicalId' = ${canonical}`
            : Prisma.sql`id=${original}::uuid OR "originalId"=${original}::uuid`}
          ORDER BY (id=${id}::uuid) DESC,id`;
        const playable = await playableQuestions(tx,versions.map(v=>v.id),new Date());
        return {
          ...row,
          versionCount: count + 1,
          quality: draft ? qualityIssues(draft) : [],
          languageVersions: supportedLocales.map(language => {
            const v = versions.find(v=>v.language.toLowerCase().split("-")[0]===language);
            return { language,id:v?.id ?? null, version:v?.version ?? null,
              publishedVersion:v?.publishedVersion ?? null,status:v?.status ?? null,
              sourcesChecked:v?.sourcesChecked ?? false, playable:v ? playable.has(v.id) : false };
          }),
        };
      },
      { isolationLevel: "RepeatableRead" },
    );
  }
  @Get(":id/versions")
  @Requires("questions.read")
  async versions(@Param() { id }: Id, @Query() q: QuestionList) {
    const rows = await this.prisma.db.questionRevision.findMany({
      where: { questionId: id },
      orderBy: { version: "desc" },
      select: { version: true, recordedAt: true },
      ...windowFor(q.page),
    });
    return pageResult(rows, q.page);
  }
  @Get(":id/versions/:version")
  @Requires("questions.read")
  async version(@Param() { id, version }: QuestionVersion) {
    return this.prisma.db.$transaction(
      async (tx) => {
        const row = await current(tx, id);
        if (row.version === version) return row;
        return found(
          await tx.questionRevision.findUnique({
            where: { questionId_version: { questionId: id, version } },
            select: { snapshot: true },
          }),
        ).snapshot;
      },
      { isolationLevel: "RepeatableRead" },
    );
  }
  @Post()
  @Requires("questions.create")
  create(@Req() request: Request, @Body() input: NewQuestion) {
    return this.changes.run(
      request,
      "questions.create",
      async (tx, actor, audit) => {
        const result = await create(tx, input.draft, actor.user.id, "MANUAL");
        await audit("question-create", "question", result.id, input.reason, {
          version: result.version,
        });
        return result;
      },
    );
  }
  @Patch(":id")
  @Requires("questions.editOwn")
  edit(
    @Req() request: Request,
    @Param() { id }: Id,
    @Body() input: EditQuestion,
  ) {
    return this.changes.run(
      request,
      "questions.editOwn",
      async (tx, actor, audit) => {
        const row = await locked(tx, id, input.version);
        owner(row, actor);
        if (
          !row.editorial ||
          row.status === "IN_REVIEW" ||
          row.status === "ARCHIVED"
        )
          throw new ApiException("CONFLICT", 409);
        const result = await revise(tx, row, input.draft, actor.user.id);
        await audit("question-revise", "question", id, input.reason, {
          version: result.version,
        });
        return result;
      },
    );
  }
  @Post(":id/decision")
  @Requires("questions.read")
  decide(
    @Req() request: Request,
    @Param() { id }: Id,
    @Body() input: Decision,
  ) {
    const right = decisionRights[input.action];
    return this.changes.run(request, right, async (tx, actor, audit) => {
      const row = await locked(tx, id, input.version);
      if (!row.editorial) throw new ApiException("CONFLICT", 409);
      const result = await this.transition(tx, row, actor, input);
      await audit("question-" + input.action, "question", id, input.reason, {
        version: result.version,
      });
      return result;
    });
  }
  private async transition(
    tx: Prisma.TransactionClient,
    row: Stored,
    actor: Identity,
    input: Decision,
  ) {
    const id = row.id;
    if (input.action === "submit") return submitted(tx, row, actor);
    if (input.action === "restore") {
      owner(row, actor);
      if (row.status === "IN_REVIEW") throw new ApiException("CONFLICT", 409);
      const previous =
        input.sourceVersion && input.sourceVersion !== row.version
          ? found(
              await tx.questionRevision.findUnique({
                where: {
                  questionId_version: {
                    questionId: id,
                    version: input.sourceVersion,
                  },
                },
              }),
            )
          : null;
      const draft = previous
        ? (previous.snapshot as { editorial?: unknown }).editorial
        : row.editorial;
      return revise(tx, row, readDraft(draft), actor.user.id);
    }
    if (input.action === "archive") {
      if (row.status === "ARCHIVED") throw new ApiException("CONFLICT", 409);
      return tx.question.update({
        where: { id },
        data: { status: "ARCHIVED", publishedVersion: null },
        select: { id: true, version: true, status: true },
      });
    }
    if (input.action === "publish") {
      if (await soloApproval(tx, id, row.version)) throw new ApiException("FORBIDDEN", 403);
      return publishReviewed(tx, row);
    }
    if (row.status !== "IN_REVIEW") throw new ApiException("CONFLICT", 409);
    if (row.authorId === actor.user.id || row.editorId === actor.user.id)
      throw new ApiException("FORBIDDEN", 403);
    const status = {
      approve: "APPROVED",
      reject: "REJECTED",
      "request-changes": "CHANGES_REQUESTED",
    }[input.action] as "APPROVED" | "REJECTED" | "CHANGES_REQUESTED";
    if (status === "APPROVED") reviewable(row);
    const review = await tx.questionReview.create({
      data: {
        questionId: id,
        version: row.version,
        status,
        comment: input.reason,
        reviewerId: actor.user.id,
      },
    });
    return tx.question.update({
      where: { id },
      data: { status, reviewedAt: review.reviewedAt },
      select: { id: true, version: true, status: true },
    });
  }

  @Post("validate")
  @Requires("questions.editOwn")
  async validate(@Body() input: NewQuestion) {
    return this.prisma.db.$transaction(async (tx) =>
      this.previewRow(tx, input.draft),
    );
  }
  private async previewRow(tx: Prisma.TransactionClient, draft: QuestionDraft) {
    const quality = qualityIssues(draft);
    try {
      await validatedCategory(tx, draft);
    } catch (error) {
      if (!(error instanceof ApiException)) throw error;
      quality.push({
        level: "BLOCK",
        message:
          "Kategorie fehlt, ist inaktiv oder der Übersetzungsbezug ist ungültig.",
      });
    }
    return { quality, candidates: await this.duplicates(tx, draft) };
  }

  private async duplicates(tx: Prisma.TransactionClient, draft: QuestionDraft) {
    const text = normalized(draft.text);
    const key = hash(text);
    const target =
      draft.solution.format === "MULTIPLE_CHOICE" ||
      draft.solution.format === "MULTIPLE_SELECT"
        ? draft.solution.options
        : [];
    const canonical = (items: { text: string; correct: boolean }[]) =>
      items
        .map((item) => [normalized(item.text), item.correct].join(":"))
        .sort()
        .join("|");
    const optionKey = target.length ? canonical(target) : "";
    const tokens = [
      ...new Set(text.split(" ").filter((word) => word.length >= 3)),
    ].slice(0, 12);
    const candidateTerms = tokens.map(
      (term) =>
        Prisma.sql`to_tsvector('simple',q.text) @@ plainto_tsquery('simple',${term})`,
    );
    const rows = await tx.$queryRaw<
      {
        id: string;
        text: string;
        status: string;
        options: { text: string; correct: boolean }[];
      }[]
    >`
      SELECT q.id,q.text,q.status,coalesce(q.editorial->'solution'->'options',
        (SELECT jsonb_agg(jsonb_build_object('text',o.text,'correct',o."isCorrect"))
         FROM "QuestionOption" o WHERE o."questionId"=q.id),'[]'::jsonb) AS options
      FROM "Question" q WHERE lower(q.language)=${draft.language.toLowerCase()} AND (
        q."normalizedKey"=${key}
        OR to_tsvector('simple',q.text) @@ plainto_tsquery('simple',${draft.text})
        ${candidateTerms.length ? Prisma.sql`OR (${Prisma.join(candidateTerms, " OR ")})` : Prisma.empty}
        ${target.length ? Prisma.sql`OR EXISTS(SELECT 1 FROM "QuestionOption" o WHERE o."questionId"=q.id AND o."isCorrect" AND lower(o.text) IN (${Prisma.join(target.filter((option) => option.correct).map((option) => option.text.toLowerCase()))}))` : Prisma.empty}
      ) ORDER BY (q."normalizedKey" IS NOT DISTINCT FROM ${key}) DESC,
        ts_rank(to_tsvector('simple',q.text),plainto_tsquery('simple',${draft.text})) DESC,q.id LIMIT 64`;
    const matches = rows.flatMap((row) => {
      const candidate = normalized(row.text);
      const exact = candidate === text;
      const sameAnswers =
        Boolean(optionKey) && canonical(row.options) === optionKey;
      const words = new Set(candidate.split(" "));
      const overlap = tokens.filter((word) => words.has(word)).length;
      const similarity = overlap / Math.max(tokens.length, words.size, 1);
      return exact || sameAnswers || similarity >= 0.5
        ? [
            {
              id: row.id,
              text: row.text,
              status: row.status,
              exact,
              sameAnswers,
              similarity,
            },
          ]
        : [];
    });
    return matches
      .sort(
        (left, right) =>
          Number(right.exact) - Number(left.exact) ||
          Number(right.sameAnswers) - Number(left.sameAnswers) ||
          right.similarity - left.similarity,
      )
      .slice(0, 8);
  }

  @Post("import/preview")
  @Requires("questions.import")
  preview(@Req() request: Request, @Body() input: ImportPreview) {
    return this.prisma.db.$transaction(async (tx) => {
      const rows = [];
      const seen = new Set<string>();
      for (const [index, entry] of input.questions.entries()) {
        const parsed = questionDraftSchema.safeParse(entry);
        if (!parsed.success) {
          rows.push({
            index,
            valid: false,
            issues: parsed.error.issues.map(
              (i) => i.path.join(".") + ": " + i.message,
            ),
          });
          continue;
        }
        const key = hash(
          parsed.data.language + ":" + normalized(parsed.data.text),
        );
        const repeated = seen.has(key);
        seen.add(key);
        const identity = input.content?.[index];
        if (identity) {
          const plan = await planContentImport(
            tx,
            parsed.data,
            identity,
            requestIdentity(request),
          );
          rows.push({
            index,
            valid: !repeated && plan.action !== "conflict",
            repeated,
            key: identity.key,
            action: plan.action,
            issues: plan.action === "conflict" ? [plan.message] : [],
            quality: qualityIssues(parsed.data),
          });
          continue;
        }
        const result = await this.previewRow(tx, parsed.data);
        const valid =
          !repeated &&
          !result.candidates.some((row) => row.exact) &&
          !result.quality.some((i) => i.message.startsWith("Kategorie fehlt"));
        rows.push({ index, valid, repeated, ...result });
      }
      return { rows };
    });
  }
  @Post("canonical-alias")
  @Requires("questions.editAny")
  canonicalAlias(@Req() request: Request, @Body() input: CanonicalAlias) {
    return this.changes.run(request, "questions.editAny", async (tx, _actor, audit) => {
      const result = await setCanonicalAlias(tx,input);
      if (result.changed)
        await audit("question-alias-" + input.action, "question-version", result.questionId + ":" + input.legacyVersion,
          input.reason, { equivalent:input.equivalent, equivalentVersion:input.equivalentVersion, canonicalId:result.canonicalId,
            relation:input.inverseEvidence ? "inverse-fact" : "same-answer", ...(input.inverseEvidence && {inverseEvidence:input.inverseEvidence}) });
      return result;
    });
  }
  @Post("import/confirm")
  @Requires("questions.import")
  confirm(@Req() request: Request, @Body() input: ImportConfirm) {
    return this.changes.run(
      request,
      "questions.import",
      async (tx, actor, audit) => {
        const digest = hash(
          JSON.stringify(
            input.content
              ? { questions: input.questions, content: input.content }
              : input.questions,
          ),
        );
        const batch = await tx.questionImportBatch.findUnique({
          where: { id: input.batchId },
        });
        if (batch) {
          if (batch.authorId !== actor.user.id || batch.digest !== digest)
            throw new ApiException("CONFLICT", 409);
          return { items: batch.result, replayed: true };
        }
        const items = [];
        for (const [index, draft] of input.questions.entries()) {
          const identity = input.content?.[index];
          if (identity) {
            const plan = await planContentImport(tx, draft, identity, actor);
            if (plan.action === "conflict")
              throw new ApiException("CONFLICT", 409);
            items.push(
              await saveContentImport(tx, draft, identity, actor.user.id, plan),
            );
            continue;
          }
          if ((await this.duplicates(tx, draft)).some((row) => row.exact))
            throw new ApiException("CONFLICT", 409);
          items.push(await create(tx, draft, actor.user.id, "IMPORTED"));
        }
        await tx.questionImportBatch.create({
          data: {
            id: input.batchId,
            authorId: actor.user.id,
            digest,
            result: items,
          },
        });
        await audit(
          "question-import",
          "question-batch",
          input.batchId,
          input.reason,
          { count: items.length },
        );
        return { items, replayed: false };
      },
    );
  }
  @Post("export")
  @Requires("questions.export")
  export(@Req() request: Request, @Body() input: QuestionExport) {
    return this.changes.run(
      request,
      "questions.export",
      async (tx, _actor, audit) => {
        const rows =
          input.status === "PUBLISHED"
            ? await this.exportReleases(tx, input)
            : await tx.question.findMany({
                where: {
                  id: input.ids ? { in: input.ids } : undefined,
                  categoryId: input.categoryId,
                  status: input.status,
                  editorial: { not: Prisma.DbNull },
                },
                select: {
                  id: true,
                  version: true,
                  editorial: true,
                  publishedVersion: true,
                  status: true,
                },
                orderBy: { id: "asc" },
                take: 101,
              });
        if (rows.length > 100) throw new ApiException("PAYLOAD_TOO_LARGE", 413);
        await audit("question-export", "question", "selection", input.reason, {
          count: rows.length,
        });
        return {
          schemaVersion: 1,
          questions: rows.map((row) => readDraft(row.editorial)),
          versions: rows.map(({ id, version, publishedVersion, status }) => ({
            id,
            version,
            publishedVersion,
            status,
          })),
        };
      },
    );
  }
  private exportReleases(tx: Prisma.TransactionClient, input: QuestionExport) {
    const ids = input.ids
      ? Prisma.sql`AND id IN (${Prisma.join(input.ids.map((id) => Prisma.sql`${id}::uuid`))})`
      : Prisma.empty;
    const category = input.categoryId
      ? Prisma.sql`AND (content->>'categoryId')::uuid=${input.categoryId}::uuid`
      : Prisma.empty;
    return tx.$queryRaw<
      {
        id: string;
        version: number;
        publishedVersion: number;
        status: "PUBLISHED";
        editorial: Prisma.JsonValue;
      }[]
    >`
      WITH ${releaseCte}
      SELECT id,"publishedVersion" AS version,"publishedVersion",'PUBLISHED' AS status,content->'editorial' AS editorial
      FROM releases WHERE content->'editorial' IS NOT NULL ${ids} ${category}
      ORDER BY id LIMIT 101`;
  }

  @Post("bulk/submit")
  @Requires("questions.submit")
  bulk(@Req() request: Request, @Body() input: BulkSubmit) {
    return this.changes.run(
      request,
      "questions.submit",
      async (tx, actor, audit) => {
        const results = [];
        for (const entry of [...input.entries].sort((left, right) =>
          left.id.localeCompare(right.id),
        )) {
          const result = await submitted(
            tx,
            await locked(tx, entry.id, entry.version),
            actor,
          );
          results.push(result);
          await audit("question-submit", "question", entry.id, input.reason, {
            version: result.version,
            batch: true,
          });
        }
        return { items: results };
      },
    );
  }
}
