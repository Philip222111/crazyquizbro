import {
  Body,
  Controller,
  Get,
  Inject,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import type { Request } from "express";
import { AuthGuard, AuthOriginGuard } from "../../auth/auth.guard.js";
import { Envelope } from "../../common/envelope.js";
import { ApiException } from "../../common/errors.js";
import { CONFIG, type RuntimeConfig } from "../../config/runtime-config.js";
import { PrismaService } from "../../database/prisma.service.js";
import { AdminGuard, AdminWrites, Requires } from "../admin-security.js";
import { SoloDecision } from "./question.dto.js";
import { assess, attest, loadSoloCatalog, soloRow } from "./solo-catalog.js";
import {
  current,
  hash,
  publishReviewed,
  revise,
  soloApproval,
  submitReviewedDraft,
} from "./question-store.js";

@Controller("/api/v1/admin/local-editorial")
@Envelope()
@UseGuards(AuthOriginGuard, AuthGuard, AdminGuard)
export class SoloAdmin {
  private readonly catalog;
  constructor(
    @Inject(CONFIG) private readonly config: RuntimeConfig,
    private readonly prisma: PrismaService,
    private readonly changes: AdminWrites,
  ) {
    this.catalog = config.soloCatalog
      ? loadSoloCatalog(config.soloCatalog)
      : undefined;
  }

  @Get()
  @Requires("questions.review")
  async workspace() {
    if (!this.catalog) return { enabled: false };
    const { data, candidates, revisions } = this.catalog;
    const stored = await this.prisma.db.question.findMany({
      where: {
        contentKey: {
          in: data.base.flatMap((b) => b.content.map((i) => i.key)),
        },
      },
      select: soloRow,
    });
    const records = new Map(stored.map((q) => [q.contentKey, q]));
    const decisions = await this.prisma.db.adminAuditEvent.findMany({
      where: {
        resource: "question-version",
        action: "local-solo-approve",
        resourceId: { in: stored.map((q) => q.id + ":" + q.version) },
      },
      select: { resourceId: true },
    });
    const approved = new Set(decisions.map((d) => d.resourceId));
    const today = new Date().toISOString().slice(0, 10);
    const rows = data.base.flatMap((b) =>
      b.content.map((identity, index) => {
        const row = records.get(identity.key);
        const candidate = candidates.get(identity.key);
        const draft = candidate?.draft ?? b.questions[index]!;
        return {
          key: identity.key,
          id: row?.id,
          version: row?.version,
          revision: candidate?.revision ?? identity.revision,
          text: draft.text,
          proof: candidate?.proof,
          sources: draft.sources,
          options:
            candidate?.draft.solution.format === "MULTIPLE_CHOICE"
              ? candidate.draft.solution.options
              : [],
          explanation: candidate?.draft.explanation,
          ...assess(
            row,
            candidate,
            !!row && approved.has(row.id + ":" + row.version),
            today,
          ),
        };
      }),
    );
    // A replay after the second stage must not try to downgrade an exact, known revision.
    const base = data.base.flatMap((batch) => {
      const indices = batch.content
        .map((i, n) => ({ i, n }))
        .filter(({ i }) => {
          const row = records.get(i.key),
            expected = revisions.get(i.key) ?? candidates.get(i.key);
          return !(
            expected &&
            row?.contentDigest === expected.digest &&
            row.contentRevision === expected.revision
          );
        })
        .map(({ n }) => n);
      return indices.length
        ? [
            {
              schemaVersion: 1,
              content: indices.map((n) => batch.content[n]!),
              questions: indices.map((n) => batch.questions[n]!),
            },
          ]
        : [];
    });
    return {
      enabled: true,
      pin: this.config.soloCatalog,
      commit: data.commit,
      base,
      revisions: data.revisions,
      rows,
    };
  }

  @Post("decision")
  @Requires("questions.review")
  async decision(@Req() request: Request, @Body() body: SoloDecision) {
    const catalog = this.catalog;
    if (!catalog || body.catalog !== this.config.soloCatalog)
      throw new ApiException("FORBIDDEN", 403);
    return this.changes.run(
      request,
      body.action === "publish" ? "questions.publish" : "questions.review",
      async (tx, actor, audit) => {
        const digest = hash(JSON.stringify(body));
        const previous = await tx.adminAuditEvent.findFirst({
          where: {
            resource: "local-editorial-batch",
            resourceId: body.batchId,
            action: "local-solo-batch",
          },
        });
        if (previous) {
          const details = previous.details;
          if (
            previous.actorId !== actor.user.id ||
            !details ||
            typeof details !== "object" ||
            Array.isArray(details) ||
            details.digest !== digest
          )
            throw new ApiException("CONFLICT", 409);
          return { replayed: true, results: details.results };
        }
        const today = new Date().toISOString().slice(0, 10);
        const results = [];
        for (const entry of body.entries) {
          await tx.$queryRaw`SELECT id FROM "Question" WHERE id=${entry.id}::uuid FOR UPDATE`;
          const row = await tx.question.findUnique({
            where: { id: entry.id },
            select: soloRow,
          });
          const candidate = row?.contentKey
            ? catalog.candidates.get(row.contentKey)
            : undefined;
          const prior = row && (await soloApproval(tx, row.id, row.version));
          const state = assess(row ?? undefined, candidate, !!prior, today);
          if (
            !row ||
            !candidate ||
            row.version !== entry.version ||
            state.action !== body.action
          ) {
            results.push({
              ...entry,
              status: "excluded",
              ...(row?.version === entry.version && "blockedStatus" in state
                ? { blockedStatus: state.blockedStatus }
                : {}),
              reason:
                row?.version !== entry.version
                  ? "Arbeitsversion geändert oder nicht vorhanden."
                  : state.reason,
            });
            continue;
          }
          const original = await current(tx, row.id);
          let version = row.version;
          const context = {
            batchId: body.batchId,
            contentRevision: candidate.revision,
            catalog: body.catalog,
            inputVersion: entry.version,
            mode: "LOCAL_SOLO",
          };
          if (body.action === "approve") {
            // Confirming the named sources creates a new immutable working revision.
            const revision = await revise(
              tx,
              original,
              attest(candidate.draft, today),
              actor.user.id,
            );
            version = revision.version;
            await audit(
              "local-source-attestation",
              "question-version",
              row.id + ":" + version,
              body.reason,
              context,
            );
            await submitReviewedDraft(tx, await current(tx, row.id));
            await audit(
              "question-submit",
              "question-version",
              row.id + ":" + version,
              body.reason,
              context,
            );
            const review = await tx.questionReview.create({
              data: {
                questionId: row.id,
                version,
                reviewerId: actor.user.id,
                status: "APPROVED",
                comment: "Lokale Solo-Entwickler-Freigabe · " + body.reason,
              },
            });
            await tx.question.update({
              where: { id: row.id },
              data: { status: "APPROVED", reviewedAt: review.reviewedAt },
            });
          }
          await audit(
            "local-solo-" + body.action,
            "question-version",
            row.id + ":" + version,
            body.reason,
            context,
          );
          if (body.action === "publish") await publishReviewed(tx, original);
          results.push({
            id: row.id,
            version,
            status: body.action === "approve" ? "APPROVED" : "PUBLISHED",
            reason: body.reason,
          });
        }
        await audit(
          "local-solo-batch",
          "local-editorial-batch",
          body.batchId,
          body.reason,
          { digest, results, action: body.action, catalog: body.catalog },
        );
        return { replayed: false, results };
      },
    );
  }
}
