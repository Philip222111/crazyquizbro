import { day } from "../auth/security.js";
import { current, conflict, openCase, rename } from "./store.js";
import {
  policy,
  inspectNames,
  reviewAt,
  priorityAt,
  windowDays,
  type Tx,
} from "./policy.js";

// Reporter and subject locks are held in UUID order by ProfileReporting.
// The unique key also protects concurrent requests on different servers.
export async function reportName(
  tx: Tx,
  targetId: string,
  reporterId: string,
  version: number,
) {
  const user = await current(tx, targetId);
  if (user.nameVersion !== version) conflict();
  const rules = await policy(tx);
  const row = await openCase(tx, user, "REPORT");
  if (
    await tx.nameReport.findUnique({
      where: { caseId_reporterId: { caseId: row.id, reporterId } },
    })
  )
    conflict();
  await tx.nameReport.create({ data: { caseId: row.id, reporterId } });
  const eligible = {
    caseId: row.id,
    reporter: { status: "ACTIVE" as const, emailVerified: true, guest: false },
  };
  const recent = await tx.nameReport.count({
    where: {
      ...eligible,
      createdAt: { gte: new Date(Date.now() - windowDays * day) },
    },
  });
  const count = await tx.nameReport.count({ where: eligible });
  const deep = recent >= reviewAt;
  const result = inspectNames(rules, user, deep);
  // A manual dismissal or reversal protects this version under this policy.
  if (user.nameDismissed === rules.hash) {
    if (row.status === "OPEN")
      await tx.nameCase.update({
        where: { id: row.id },
        data: { status: "REJECTED" },
      });
    return;
  }
  if (!["OPEN", "REJECTED"].includes(row.status)) conflict();
  const updated = await tx.nameCase.update({
    where: { id: row.id },
    data: {
      status: "OPEN",
      priority: count >= priorityAt ? 2 : deep ? 1 : 0,
      rule: result.rule || (deep ? "DEEP_REVIEW" : "REPORT"),
      updatedAt: new Date(Math.max(Date.now(), +row.updatedAt + 1)),
    },
  });
  // Never use priority or number of reports as evidence of a violation.
  if (result.verdict === "deny")
    await rename(
      tx,
      user,
      updated,
      result.field,
      result.rule,
      "REPORT_POLICY",
      null,
    );
}
