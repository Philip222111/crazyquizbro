import { useI18n } from "../../i18n/LanguageProvider";
import { useRef, useState } from "react";
import { soloDecisionLimit } from "@mindclash/shared/question-exchange";
import type {
  ContentIdentity,
  QuestionDraft,
  QuestionSourceInput,
} from "@mindclash/shared/questions";
import { ApiClientError } from "../../api-client";
import { changeAdmin, useAdminQuery } from "../admin-api";
import { Feedback, Heading } from "../AdminComponents";

type Batch = {
  schemaVersion: 1;
  content: ContentIdentity[];
  questions: QuestionDraft[];
};
type Row = {
  key: string;
  id?: string;
  version?: number;
  revision: number;
  text: string;
  action: "approve" | "publish" | "blocked" | "done";
  reason: string;
  blockedStatus?: string;
  proof?: string;
  sources: QuestionSourceInput[];
  options: { text: string; correct: boolean }[];
  explanation?: string;
};
type Workspace =
  | { enabled: false }
  | {
      enabled: true;
      pin: string;
      commit: string;
      base: Batch[];
      revisions: Batch[];
      rows: Row[];
    };
type Preview = {
  index: number;
  key: string;
  valid: boolean;
  action: string;
  issues: unknown[];
};
type Item = {
  id: string;
  version: number;
  status: string;
  reason: string;
  blockedStatus?: string;
};
type Plan = { batch: Batch; rows: Preview[] };

async function confirmBatch(
  path: "questions/import/confirm" | "local-editorial/decision",
  owner: string,
  input: Record<string, unknown>,
) {
  const body = { ...input, batchId: crypto.randomUUID() };
  try {
    return await changeAdmin(path, owner, body);
  } catch (error) {
    if (!(error instanceof ApiClientError) || !error.isTransient) throw error;
    await new Promise((resolve) => setTimeout(resolve, 300));
    return changeAdmin(path, owner, body);
  }
}

export default function LocalEditorial({ owner }: { owner: string }) {
  const { label: localizedMessage, t } = useI18n();
  const q = useAdminQuery<Workspace>("local-editorial", owner);
  const [plans, setPlans] = useState<Plan[]>();
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [stage, setStage] = useState<"approve" | "publish">("approve");
  const [confirmed, setConfirmed] = useState(false);
  const [reason, setReason] = useState("");
  const [outcomes, setOutcomes] = useState<Item[]>([]);
  const [showBlocked, setShowBlocked] = useState(false);
  const [progress, setProgress] = useState<{
    label: string;
    current: number | string;
    total: number;
    repeat: boolean;
  }>();
  const data = q.data;
  if (!data) return <Feedback error={q.error} />;
  if (!data.enabled)
    return (
      <>
        <Heading title={t("Lokale Solo-Redaktion")} />
        <p>{t("Der lokale Solo-Modus ist deaktiviert.")}</p>
      </>
    );
  const rows = data.rows;
  const token = (r: Row) => r.id + ":" + r.version;
  const chosen = rows.filter(
    (r) => selected.includes(token(r)) && r.action === stage,
  );
  const eligible = rows.filter((r) => r.action === stage);
  function resetSelection() {
    setSelected([]);
    setConfirmed(false);
    setReason("");
  }
  async function run(work: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await work();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Aktion fehlgeschlagen.");
      setPlans(undefined);
      resetSelection();
      q.reload();
    } finally {
      running.current = false;
      setBusy(false);
      setProgress(undefined);
    }
  }
  async function preview(batches: Batch[], label: string, repeat = false) {
    const out: Plan[] = [];
    for (const [n, batch] of batches.entries()) {
      setProgress({ label, current: n + 1, total: batches.length, repeat });
      const reply = (await changeAdmin(
        "questions/import/preview",
        owner,
        batch,
      )) as { rows: Preview[] };
      if (
        !Array.isArray(reply.rows) ||
        reply.rows.length !== batch.content.length ||
        reply.rows.some(
          (r, i) =>
            r.index !== i ||
            r.key !== batch.content[i]?.key ||
            typeof r.valid !== "boolean" ||
            (r.valid && !["create", "skip", "revise"].includes(r.action)),
        )
      )
        throw new Error("Unvollständige oder widersprüchliche Importvorschau.");
      const conflict = reply.rows.filter((r) => !r.valid);
      if (conflict.length)
        throw new Error(
          "Importkonflikt: " +
            conflict
              .map((r) => r.key + " · " + r.issues.join(", "))
              .join(" / "),
        );
      out.push({ batch, rows: reply.rows });
    }
    return out;
  }
  async function apply(plan: Plan[], label: string) {
    for (const [n, { batch, rows: actions }] of plan.entries()) {
      if (actions.every((r) => r.action === "skip")) continue;
      setProgress({ label, current: n + 1, total: plan.length, repeat: false });
      const reply = (await confirmBatch("questions/import/confirm", owner, {
        ...batch,
        reason: "Bestätigter lokaler Paketimport",
      })) as { items: { id: string }[] };
      if (reply.items?.length !== batch.content.length)
        throw new Error("Unvollständiges Importergebnis. Bestand neu prüfen.");
    }
    const replay = await preview(
      plan.map((p) => p.batch),
      label,
      true,
    );
    if (replay.some((p) => p.rows.some((r) => r.action !== "skip")))
      throw new Error("Wiederholungsimport enthält unerwartete Änderungen.");
  }
  function decisionReason(item: { reason: string; blockedStatus?: string }) {
    return item.blockedStatus
      ? t(
          "Redaktionsstatus {status} oder geänderte Arbeitsversion verhindert die Aktion.",
          { status: localizedMessage(item.blockedStatus) },
        )
      : localizedMessage(item.reason);
  }
  function selectStage(s: "approve" | "publish") {
    setStage(s);
    resetSelection();
    setOutcomes([]);
  }
  return (
    <section className="local-editorial">
      <Heading title={t("Lokale Solo-Redaktion")} />
      <p>
        <strong>{t("Solo-Modus aktiv.")}</strong>{" "}
        {t(
          "Deine Entscheidung gilt für diese Entwicklungsdatenbank. Für eine öffentliche Produktionsfreigabe ist eine unabhängige redaktionelle Prüfung erforderlich.",
        )}
      </p>
      <h2>{t("Privaten Bestand importieren")}</h2>
      <p>
        {rows.length} {t("Fragen,")} {rows.filter((r) => r.proof).length}{" "}
        {t("fachlich belegte Folgerevisionen. Privater Stand")}{" "}
        {data.commit.slice(0, 12)}.
      </p>
      <button
        disabled={busy}
        onClick={() =>
          void run(async () => {
            setPlans(await preview(data.base, "Basisvorschau"));
            setNotice(
              "Basisvorschau vollständig. Die Folgerevisionen werden nach der Basis gegen die Datenbank geprüft.",
            );
          })
        }
      >
        {t("Importvorschau öffnen")}
      </button>
      {plans && (
        <>
          <details>
            <summary>
              {t("Basisvorschau ·")} {plans.flatMap((p) => p.rows).length}{" "}
              {t("Einträge")}
            </summary>
            <ul>
              {plans
                .flatMap((p) => p.rows)
                .map((r) => (
                  <li key={r.key}>
                    {r.key} · {localizedMessage(r.action)}
                  </li>
                ))}
            </ul>
          </details>
          <details>
            <summary>{t("Vorgesehene Folgerevisionen")}</summary>
            <ul>
              {data.revisions
                .flatMap((b) => b.content)
                .map((i) => (
                  <li key={i.key}>
                    {i.key} {t("· Revision")} {i.revision}
                  </li>
                ))}
            </ul>
          </details>
          <button
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await apply(plans, "Basisimport");
                await apply(
                  await preview(data.revisions, "Revisionsvorschau"),
                  "Folgeimport",
                );
                setPlans(undefined);
                resetSelection();
                q.reload();
                setNotice(
                  "Basis- und Folgeimport abgeschlossen. Beide Wiederholungen ohne weitere Schreibvorgänge.",
                );
              })
            }
          >
            {t("Basis und Folgerevisionen importieren")}
          </button>
        </>
      )}
      <h2>{t("Revisionen prüfen")}</h2>
      <p>
        {rows.filter((r) => r.action === "approve").length}{" "}
        {t("zur lokalen Freigabe ·")}{" "}
        {rows.filter((r) => r.action === "publish").length}{" "}
        {t("zur Veröffentlichung ·")}{" "}
        {rows.filter((r) => r.action === "done").length}{" "}
        {t("lokal veröffentlicht.")}
      </p>
      <fieldset disabled={busy}>
        <legend>{t("Aktion")}</legend>
        <label>
          <input
            type="radio"
            name="solo-stage"
            checked={stage === "approve"}
            onChange={() => selectStage("approve")}
          />{" "}
          {t("Solo-Freigabe")}
        </label>{" "}
        <label>
          <input
            type="radio"
            name="solo-stage"
            checked={stage === "publish"}
            onChange={() => selectStage("publish")}
          />{" "}
          {t("Veröffentlichung")}
        </label>
        <p>
          <button
            onClick={() => {
              setSelected(eligible.map(token));
              setConfirmed(false);
            }}
            disabled={!eligible.length}
          >
            {t("Alle")} {eligible.length} {t("geeigneten Revisionen auswählen")}
          </button>{" "}
          <button onClick={resetSelection} disabled={!selected.length}>
            {t("Auswahl aufheben")}
          </button>
        </p>
        <label>
          <input
            type="checkbox"
            checked={showBlocked}
            onChange={(e) => setShowBlocked(e.target.checked)}
          />{" "}
          {t("Auch übrige Fragen und Ausschlussgründe anzeigen")}
        </label>
        <ul
          className="local-review-list"
          aria-label={t("Fragen und Versionsnachweise")}
        >
          {rows
            .filter((r) => showBlocked || r.proof)
            .map((r) => (
              <li key={r.key}>
                <label>
                  <input
                    type="checkbox"
                    disabled={!r.id || r.action !== stage}
                    checked={selected.includes(token(r))}
                    onChange={(e) => {
                      setSelected((prev) =>
                        e.target.checked
                          ? [...prev, token(r)]
                          : prev.filter((t) => t !== token(r)),
                      );
                      setConfirmed(false);
                    }}
                  />{" "}
                  {r.text}
                </label>
                <details>
                  <summary>
                    {t("Paketrevision")} {r.revision} ·{" "}
                    {r.version
                      ? t("Arbeitsversion {version}", { version: r.version })
                      : t("ausstehender Import")}{" "}
                    · {decisionReason(r)}
                  </summary>
                  {r.proof && (
                    <>
                      <p>{r.proof}</p>
                      <p>{r.explanation}</p>
                      <ul>
                        {r.options.map((o) => (
                          <li key={o.text}>
                            {o.text}
                            {o.correct ? t(" · geprüfte Lösung") : ""}
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                  {r.sources.length > 0 && (
                    <ul>
                      {r.sources.map((s, index) => (
                        <li key={index}>
                          <a href={s.url} target="_blank" rel="noreferrer">
                            {s.title}
                          </a>{" "}
                          {s.accessed &&
                            t(" · abgerufen {date}", { date: s.accessed })}{" "}
                          ·{" "}
                          {["publish", "done"].includes(r.action)
                            ? t("lokal bestätigt")
                            : t("persönliche Prüfung offen")}
                        </li>
                      ))}
                    </ul>
                  )}
                </details>
              </li>
            ))}
        </ul>
        {chosen.length > 0 && (
          <>
            <h3>
              {t("Entscheidung für")} {chosen.length}{" "}
              {t("ausgewählte Revisionen")}
            </h3>
            <label>
              {t("Begründung")}{" "}
              <input
                value={reason}
                maxLength={400}
                onChange={(e) => {
                  setReason(e.target.value);
                  setConfirmed(false);
                }}
              />
            </label>
            <p>
              <label>
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                />
                {stage === "approve"
                  ? t(
                      " Ich habe die angegebenen Lösungen und Quellen geprüft und bestätige meine lokale Solo-Freigabe.",
                    )
                  : t(
                      " Ich bestätige die lokale Veröffentlichung der ausgewählten freigegebenen Arbeitsversionen.",
                    )}
              </label>
            </p>
            <button
              disabled={!confirmed || reason.trim().length < 10}
              onClick={() =>
                void run(async () => {
                  const results: Item[] = [];
                  setOutcomes([]);
                  for (let i = 0; i < chosen.length; i += soloDecisionLimit) {
                    const entries = chosen
                      .slice(i, i + soloDecisionLimit)
                      .map((r) => ({ id: r.id, version: r.version }));
                    setProgress({
                      label: "Entscheidung",
                      current: i + 1 + "–" + (i + entries.length),
                      total: chosen.length,
                      repeat: false,
                    });
                    const response = (await confirmBatch(
                      "local-editorial/decision",
                      owner,
                      {
                        entries,
                        action: stage,
                        catalog: data.pin,
                        confirmed: true,
                        reason: reason.trim(),
                      },
                    )) as { results: Item[] };
                    results.push(...response.results);
                    setOutcomes([...results]);
                  }
                  resetSelection();
                  q.reload();
                  setNotice(
                    t(
                      "{edited} Versionen bearbeitet, {excluded} ausgeschlossen.",
                      {
                        edited: results.filter((r) => r.status !== "excluded")
                          .length,
                        excluded: results.filter((r) => r.status === "excluded")
                          .length,
                      },
                    ),
                  );
                  if (stage === "approve") setStage("publish");
                })
              }
            >
              {stage === "approve"
                ? t("Ausgewählte Revisionen lokal freigeben")
                : t("Ausgewählte Revisionen veröffentlichen")}
            </button>
          </>
        )}
      </fieldset>
      {progress && (
        <p role="status">
          {localizedMessage(progress.label)}
          {progress.repeat && " · " + t("Wiederholung")} · {progress.current} /{" "}
          {progress.total}
        </p>
      )}
      {notice && <p role="status">{localizedMessage(notice)}</p>}
      {error && <p role="alert">{localizedMessage(error)}</p>}
      {outcomes.length > 0 && (
        <details open>
          <summary>{t("Ergebnisse pro Frage")}</summary>
          <ul>
            {outcomes.map((r) => (
              <li key={r.id}>
                {rows.find((q) => q.id === r.id)?.text ?? r.id} {t("· Version")}{" "}
                {r.version} · {localizedMessage(r.status)} ·{" "}
                {r.status === "excluded" ? decisionReason(r) : r.reason}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
