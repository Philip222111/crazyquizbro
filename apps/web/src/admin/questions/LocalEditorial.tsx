import { useRef, useState } from "react";
import { soloDecisionLimit } from "@mindclash/shared/question-exchange";
import type {
  ContentIdentity,
  QuestionDraft,
  QuestionSourceInput,
} from "@mindclash/shared/questions";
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
type Item = { id: string; version: number; status: string; reason: string };
type Plan = { batch: Batch; rows: Preview[] };

export default function LocalEditorial({ owner }: { owner: string }) {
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
  const [progress, setProgress] = useState("");
  const data = q.data;
  if (!data) return <Feedback error={q.error} />;
  if (!data.enabled)
    return (
      <>
        <Heading title="Lokale Solo-Redaktion" />
        <p>Der lokale Solo-Modus ist deaktiviert.</p>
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
      setProgress("");
    }
  }
  async function preview(batches: Batch[], label: string) {
    const out: Plan[] = [];
    for (const [n, batch] of batches.entries()) {
      setProgress(label + " · " + (n + 1) + " / " + batches.length);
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
      setProgress(label + " · " + (n + 1) + " / " + plan.length);
      const reply = (await changeAdmin("questions/import/confirm", owner, {
        ...batch,
        batchId: crypto.randomUUID(),
        reason: "Bestätigter lokaler Paketimport",
      })) as { items: { id: string }[] };
      if (reply.items?.length !== batch.content.length)
        throw new Error("Unvollständiges Importergebnis. Bestand neu prüfen.");
    }
    const replay = await preview(
      plan.map((p) => p.batch),
      label + " · Wiederholung",
    );
    if (replay.some((p) => p.rows.some((r) => r.action !== "skip")))
      throw new Error("Wiederholungsimport enthält unerwartete Änderungen.");
  }
  function selectStage(s: "approve" | "publish") {
    setStage(s);
    resetSelection();
    setOutcomes([]);
  }
  return (
    <section className="local-editorial">
      <Heading title="Lokale Solo-Redaktion" />
      <p>
        <strong>Solo-Modus aktiv.</strong> Deine Entscheidung gilt für diese
        Entwicklungsdatenbank. Für eine öffentliche Produktionsfreigabe ist eine
        unabhängige redaktionelle Prüfung erforderlich.
      </p>
      <h2>Privaten Bestand importieren</h2>
      <p>
        {rows.length} Fragen, {rows.filter((r) => r.proof).length} fachlich
        belegte Folgerevisionen. Privater Stand {data.commit.slice(0, 12)}.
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
        Importvorschau öffnen
      </button>
      {plans && (
        <>
          <details>
            <summary>
              Basisvorschau · {plans.flatMap((p) => p.rows).length} Einträge
            </summary>
            <ul>
              {plans
                .flatMap((p) => p.rows)
                .map((r) => (
                  <li key={r.key}>
                    {r.key} · {r.action}
                  </li>
                ))}
            </ul>
          </details>
          <details>
            <summary>Vorgesehene Folgerevisionen</summary>
            <ul>
              {data.revisions
                .flatMap((b) => b.content)
                .map((i) => (
                  <li key={i.key}>
                    {i.key} · Revision {i.revision}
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
            Basis und Folgerevisionen importieren
          </button>
        </>
      )}
      <h2>Revisionen prüfen</h2>
      <p>
        {rows.filter((r) => r.action === "approve").length} zur lokalen Freigabe
        · {rows.filter((r) => r.action === "publish").length} zur
        Veröffentlichung · {rows.filter((r) => r.action === "done").length}{" "}
        lokal veröffentlicht.
      </p>
      <fieldset disabled={busy}>
        <legend>Aktion</legend>
        <label>
          <input
            type="radio"
            name="solo-stage"
            checked={stage === "approve"}
            onChange={() => selectStage("approve")}
          />{" "}
          Solo-Freigabe
        </label>{" "}
        <label>
          <input
            type="radio"
            name="solo-stage"
            checked={stage === "publish"}
            onChange={() => selectStage("publish")}
          />{" "}
          Veröffentlichung
        </label>
        <p>
          <button
            onClick={() => {
              setSelected(eligible.map(token));
              setConfirmed(false);
            }}
            disabled={!eligible.length}
          >
            Alle {eligible.length} geeigneten Revisionen auswählen
          </button>{" "}
          <button onClick={resetSelection} disabled={!selected.length}>
            Auswahl aufheben
          </button>
        </p>
        <label>
          <input
            type="checkbox"
            checked={showBlocked}
            onChange={(e) => setShowBlocked(e.target.checked)}
          />{" "}
          Auch übrige Fragen und Ausschlussgründe anzeigen
        </label>
        <ul
          className="local-review-list"
          aria-label="Fragen und Versionsnachweise"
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
                    Paketrevision {r.revision} ·{" "}
                    {r.version
                      ? "Arbeitsversion " + r.version
                      : "ausstehender Import"}{" "}
                    · {r.reason}
                  </summary>
                  {r.proof && (
                    <>
                      <p>{r.proof}</p>
                      <p>{r.explanation}</p>
                      <ul>
                        {r.options.map((o) => (
                          <li key={o.text}>
                            {o.text}
                            {o.correct ? " · geprüfte Lösung" : ""}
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
                          {s.accessed && " · abgerufen " + s.accessed} ·{" "}
                          {["publish", "done"].includes(r.action)
                            ? "lokal bestätigt"
                            : "persönliche Prüfung offen"}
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
            <h3>Entscheidung für {chosen.length} ausgewählte Revisionen</h3>
            <label>
              Begründung{" "}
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
                  ? " Ich habe die angegebenen Lösungen und Quellen geprüft und bestätige meine lokale Solo-Freigabe."
                  : " Ich bestätige die lokale Veröffentlichung der ausgewählten freigegebenen Arbeitsversionen."}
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
                    setProgress(
                      "Entscheidung " +
                        (i + 1) +
                        "–" +
                        (i + entries.length) +
                        " von " +
                        chosen.length,
                    );
                    const response = (await changeAdmin(
                      "local-editorial/decision",
                      owner,
                      {
                        entries,
                        action: stage,
                        catalog: data.pin,
                        batchId: crypto.randomUUID(),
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
                    results.filter((r) => r.status !== "excluded").length +
                      " Versionen bearbeitet, " +
                      results.filter((r) => r.status === "excluded").length +
                      " ausgeschlossen.",
                  );
                  if (stage === "approve") setStage("publish");
                })
              }
            >
              {stage === "approve"
                ? "Ausgewählte Revisionen lokal freigeben"
                : "Ausgewählte Revisionen veröffentlichen"}
            </button>
          </>
        )}
      </fieldset>
      {progress && <p role="status">{progress}</p>}
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert">{error}</p>}
      {outcomes.length > 0 && (
        <details open>
          <summary>Ergebnisse pro Frage</summary>
          <ul>
            {outcomes.map((r) => (
              <li key={r.id}>
                {rows.find((q) => q.id === r.id)?.text ?? r.id} · Version{" "}
                {r.version} · {r.status} · {r.reason}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
