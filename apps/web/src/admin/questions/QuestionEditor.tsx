import { usePlayer } from "../../profiles/PlayerProvider";
import { editorialLabel } from "../editorial-labels";
import { useI18n } from "../../i18n/LanguageProvider";
import {
  isLocale,
  supportedLocales,
  type AuthUser,
  type Locale,
} from "@mindclash/shared";
import { validateQuestionDraft } from "@mindclash/shared/question-validation";
import { categoryName } from "../../i18n/categories";
import { nativeNames } from "../../i18n/messages";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  booleanAnswerLabels,
  questionDraftSchema,
  qualityIssues,
  questionDifficulties,
  normalizeQuestionText,
  questionFormats,
  type QuestionDraft,
  type QuestionSourceInput,
} from "@mindclash/shared/questions";
import { DifficultyBadge, CategoryCard } from "../../components/gaming";
import { changeAdmin, useAdminQuery } from "../admin-api";
import { Feedback, Heading } from "../AdminComponents";
import {
  blankSolution,
  field,
  flag,
  QuestionSolutionFields,
  QuestionTextarea,
} from "./QuestionSolution";

export const base = "/admin/questions";
export type QuestionInfo = {
  id: string;
  version: number;
  versionCount: number;
  languageVersions: {
    language: Locale;
    id: string | null;
    version: number | null;
    publishedVersion: number | null;
    status: string | null;
    sourcesChecked: boolean;
    playable: boolean;
  }[];
  publishedVersion: number | null;
  status: string;
  category: {
    id: string;
    name: string;
    slug: string;
    parent?: { name: string } | null;
  };
  editorId: string | null;
  authorId: string | null;
  developmentKey: string | null;
  origin: string | null;
  text: string;
  type: string;
  difficulty: string;
  language: string;
  editorial: QuestionDraft | null;
  options: { text: string; isCorrect: boolean }[];
  sources: { name: string; reference: string }[];
  reviews: {
    status: string;
    reviewerId: string;
    comment: string;
    reviewedAt: string;
    version: number;
  }[];
  quality: { level: string; message: string }[];
};
const emptyDraft: QuestionDraft = {
  schemaVersion: 1,
  text: "",
  categoryId: "",
  language: "de",
  difficulty: "MEDIUM",
  explanation: "",
  timeLimit: 25,
  hints: [],
  tags: [],
  notes: "",
  sources: [],
  currency: null,
  translationOf: null,
  solution: blankSolution("MULTIPLE_CHOICE"),
};
const formatIssue = (message: string, label: (key: string) => string) => {
  const parts = /^([a-zA-Z0-9_.]+): (.*)$/u.exec(message);
  return parts ? parts[1] + ": " + label(parts[2]!) : label(message);
};
const newSource = (): QuestionSourceInput => ({
  title: "",
  author: "",
  url: "",
  accessed: new Date().toISOString().slice(0, 10),
  description: "",
  status: "TO_CHECK",
  note: "",
});
interface EditorProps {
  admin: AuthUser;
  question?: QuestionInfo;
}
export function Editor(props: EditorProps) {
  const { profile, error } = usePlayer();
  if (!props.question && !profile && !error) return <Feedback />;
  return <QuestionEditorForm {...props} />;
}
function QuestionEditorForm({ admin, question }: EditorProps) {
  const { t, locale, label: localized } = useI18n();
  const [draft, setDraft] = useState<QuestionDraft>(
    question?.editorial ?? { ...emptyDraft, language: locale },
  );
  const [reason, setReason] = useState("");
  const [messages, setMessages] = useState<
    { level?: string; message: string }[]
  >([]);
  const [invalidDraft, setInvalidDraft] = useState<QuestionDraft>();
  const [candidates, setCandidates] = useState<
    { id: string; text: string; exact: boolean }[]
  >([]);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const categories = useAdminQuery<{
    items: {
      id: string;
      name: string;
      slug: string;
      active: boolean;
      parentId: string | null;
    }[];
  }>("categories", admin.id);
  const set = <K extends keyof QuestionDraft>(
    key: K,
    value: QuestionDraft[K],
  ) => setDraft((current) => ({ ...current, [key]: value }));
  const selected = categories.data?.items.find(
    (item) => item.id === draft.categoryId,
  );
  async function run(action: "check" | "save") {
    const parsed = questionDraftSchema.safeParse(draft);
    setInvalidDraft(parsed.success ? undefined : draft);
    if (!parsed.success) {
      setMessages([]);
      return;
    }
    setBusy(true);
    setMessages([]);
    try {
      if (action === "check") {
        const checked = (await changeAdmin("questions/validate", admin.id, {
          draft: parsed.data,
          reason: "Strukturelle Prüfung",
        })) as {
          quality: { level: string; message: string }[];
          candidates: { id: string; text: string; exact: boolean }[];
        };
        setMessages(
          checked.quality.length
            ? checked.quality
            : [{ message: "Strukturelle Prüfungen bestanden." }],
        );
        setCandidates(checked.candidates.filter((c) => c.id !== question?.id));
      } else {
        const result = (await changeAdmin(
          question ? "questions/" + question.id : "questions",
          admin.id,
          {
            draft: parsed.data,
            reason,
            ...(question ? { version: question.version } : {}),
          },
          question ? "patch" : "post",
        )) as { id: string };
        await navigate(base + "/" + result.id);
      }
    } catch (error) {
      setMessages([
        {
          message:
            error instanceof Error
              ? error.message
              : "Die Frage konnte nicht gespeichert werden.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  }
  if (!categories.data) return <Feedback error={categories.error} />;
  const roots = new Map(
    categories.data.items.map((category) => [category.id, category]),
  );
  const categoryTitle = (category?: { slug: string; name: string }) =>
    category ? categoryName(category.slug, locale, category.name) : "";
  return (
    <>
      <Heading title={question ? t("Frage bearbeiten") : t("Neue Frage")} />
      <div className="question-editor">
        <form
          className="question-form"
          onSubmit={(event) => {
            event.preventDefault();
            void run("save");
          }}
        >
          <fieldset className="question-panel">
            <legend>{t("Inhalt und Themenzuordnung")}</legend>
            <QuestionTextarea
              label={t("Fragetext")}
              required
              maxLength={1200}
              value={draft.text}
              onChange={(event) => set("text", event.target.value)}
            />
            <div className="question-fields">
              <label>
                {t("Kategorie")}
                <select
                  required
                  value={draft.categoryId}
                  onChange={(event) => set("categoryId", event.target.value)}
                >
                  <option value="">{t("Kategorie wählen")}</option>
                  {categories.data.items
                    .filter(
                      (category) =>
                        category.active || category.id === draft.categoryId,
                    )
                    .map((category) => (
                      <option
                        key={category.id}
                        value={category.id}
                        disabled={!category.active}
                      >
                        {category.parentId
                          ? categoryTitle(roots.get(category.parentId)) + " / "
                          : ""}
                        {categoryTitle(category)}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                {t("Schwierigkeit")}
                <select
                  value={draft.difficulty}
                  onChange={(event) =>
                    set(
                      "difficulty",
                      event.target.value as QuestionDraft["difficulty"],
                    )
                  }
                >
                  {questionDifficulties.map((difficulty) => (
                    <option key={difficulty} value={difficulty}>
                      {t(difficulty)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t("Sprache")}
                <select
                  value={draft.language}
                  disabled={!!draft.international}
                  onChange={(event) => set("language", event.target.value)}
                >
                  {!supportedLocales.some(
                    (code) => code === draft.language,
                  ) && <option value={draft.language}>{draft.language}</option>}
                  {supportedLocales.map((code) => (
                    <option key={code} value={code}>
                      {nativeNames[code]}
                    </option>
                  ))}
                </select>
              </label>
              {field(
                "Zeitlimit in Sekunden",
                draft.timeLimit,
                (value) => set("timeLimit", Number(value)),
                "number",
              )}
            </div>
            <QuestionTextarea
              label={t("Erklärung")}
              value={draft.explanation}
              onChange={(event) => set("explanation", event.target.value)}
            />
            <QuestionTextarea
              label={t("Redaktionelle Notizen")}
              value={draft.notes}
              onChange={(event) => set("notes", event.target.value)}
            />
            <QuestionTextarea
              label={t("Hinweise (eine Zeile pro Hinweis)")}
              defaultValue={draft.hints.join("\n")}
              onBlur={(event) =>
                set(
                  "hints",
                  event.target.value
                    .split("\n")
                    .map((v) => v.trim())
                    .filter(Boolean),
                )
              }
            />
            <label>
              {t("Tags (durch Komma getrennt)")}
              <input
                defaultValue={draft.tags.join(", ")}
                onBlur={(event) =>
                  set(
                    "tags",
                    event.target.value
                      .split(",")
                      .map((v) => v.trim())
                      .filter(Boolean),
                  )
                }
              />
            </label>
            {!draft.international &&
              field(
                "Originalfrage bei Übersetzungen (ID)",
                draft.translationOf ?? "",
                (value) => set("translationOf", value || null),
              )}
          </fieldset>
          <QuestionSolutionFields
            answerIds={draft.international?.answerIds}
            solution={draft.solution}
            change={(value) => set("solution", value)}
          />
          <fieldset className="question-panel">
            <legend>{t("Quellen und Aktualität")}</legend>
            {draft.sources.map((source, index) => {
              const update = (values: Partial<QuestionSourceInput>) =>
                set(
                  "sources",
                  draft.sources.map((current, i) =>
                    i === index ? { ...current, ...values } : current,
                  ),
                );
              return (
                <fieldset key={index} className="question-option">
                  <legend>
                    {t("Quelle")} {index + 1}
                  </legend>
                  {field("Quellentitel", source.title, (title) =>
                    update({ title }),
                  )}
                  {field("Organisation oder Autor", source.author, (author) =>
                    update({ author }),
                  )}
                  {field(
                    "Quellen-URL",
                    source.url,
                    (url) => update({ url }),
                    "url",
                  )}
                  {field(
                    "Veröffentlichung",
                    source.published ?? "",
                    (published) =>
                      update({ published: published || undefined }),
                    "date",
                  )}
                  {field(
                    "Abrufdatum",
                    source.accessed ?? "",
                    (accessed) => update({ accessed: accessed || undefined }),
                    "date",
                  )}
                  {field(
                    "Quellenbeschreibung",
                    source.description,
                    (description) => update({ description }),
                  )}
                  {field("Quellennotiz", source.note, (note) =>
                    update({ note }),
                  )}
                  {flag(
                    "Quelle redaktionell geprüft",
                    source.status === "CHECKED",
                    (checked) =>
                      update({ status: checked ? "CHECKED" : "TO_CHECK" }),
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      set(
                        "sources",
                        draft.sources.filter((_, i) => i !== index),
                      )
                    }
                  >
                    {t("Quelle entfernen")}
                  </button>
                </fieldset>
              );
            })}
            <button
              type="button"
              disabled={draft.sources.length >= 10}
              onClick={() => set("sources", [...draft.sources, newSource()])}
            >
              {t("Quelle hinzufügen")}
            </button>
            {flag("Zeitabhängige Frage", Boolean(draft.currency), (enabled) =>
              set("currency", enabled ? { nextReview: "" } : null),
            )}
            {draft.currency && (
              <>
                {field(
                  "Zuletzt geprüft",
                  draft.currency.checked ?? "",
                  (value) =>
                    set("currency", {
                      nextReview: draft.currency?.nextReview ?? "",
                      ...draft.currency,
                      checked: value || undefined,
                    }),
                  "date",
                )}
                {field(
                  "Nächste Prüfung",
                  draft.currency.nextReview,
                  (value) =>
                    set("currency", { ...draft.currency, nextReview: value }),
                  "date",
                )}
                {field(
                  "Gültig bis",
                  draft.currency.validUntil ?? "",
                  (value) =>
                    set("currency", {
                      nextReview: draft.currency?.nextReview ?? "",
                      ...draft.currency,
                      validUntil: value || undefined,
                    }),
                  "date",
                )}
              </>
            )}
          </fieldset>
          <label>
            {t("Änderungsgrund")}
            <input
              value={reason}
              minLength={3}
              maxLength={400}
              required
              onChange={(event) => setReason(event.target.value)}
            />
          </label>
          <div className="question-inline">
            <button type="submit" disabled={busy}>
              {t("Entwurf speichern")}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void run("check")}
            >
              {t("Qualität prüfen")}
            </button>
          </div>
          {(messages.length > 0 || invalidDraft) && (
            <ul role="status">
              {invalidDraft && <DraftIssues input={invalidDraft} />}
              {messages.map(({ level, message }, index) => (
                <li key={index}>
                  {level && localized(level) + " · "}
                  {formatIssue(message, localized)}
                </li>
              ))}
            </ul>
          )}
          {candidates.length > 0 && (
            <section>
              <h2>{t("Potenzielle Duplikate")}</h2>
              <ul>
                {candidates.map((c) => (
                  <li key={c.id}>
                    <Link to={base + "/" + c.id}>{c.text}</Link> ·{" "}
                    {c.exact
                      ? t("Gleicher normalisierter Text")
                      : t("Ähnliche Suchbegriffe")}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </form>
        <aside className="question-preview-area">
          <Preview
            key={JSON.stringify(draft.solution)}
            draft={draft}
            category={selected}
          />
          <QuestionDNA
            draft={draft}
            category={categoryTitle(selected)}
            version={question?.version}
            status={question?.status}
          />
        </aside>
      </div>
    </>
  );
}
function DraftIssues({ input, limit }: { input: unknown; limit?: number }) {
  const { locale, label } = useI18n();
  const result = validateQuestionDraft(input, locale);
  return result.error?.issues.slice(0, limit).map((issue, index) => (
    <li key={index}>
      {issue.path.length > 0 && (
        <>
          <code>{issue.path.join(".")}</code>
          {" · "}
        </>
      )}
      {label(issue.message)}
    </li>
  ));
}

export function QuestionDNA({
  draft,
  category,
  version,
  status,
}: {
  draft: QuestionDraft;
  category?: string;
  version?: number;
  status?: string;
}) {
  const { t, label, locale } = useI18n();
  const valid = questionDraftSchema.safeParse(draft).success;
  const quality = valid ? qualityIssues(draft) : [];
  const features = [
    Boolean(draft.text),
    Boolean(draft.categoryId),
    Boolean(draft.explanation),
    draft.sources.some((s) => s.status === "CHECKED"),
    valid,
    !draft.currency || Boolean(draft.currency.nextReview),
  ];
  return (
    <section className="admin-panel">
      <h2>{t("Question DNA")}</h2>
      <dl className="admin-fields">
        {Object.entries({
          Kategorie: category ?? "–",
          Format: t(questionFormats[draft.solution.format][0]),
          Schwierigkeit: t(draft.difficulty),
          Sprache: isLocale(draft.language)
            ? nativeNames[draft.language]
            : draft.language,
          Zeitlimit: draft.timeLimit + " s",
          Quellen: draft.sources.length,
          Version: version ?? t("Entwurf"),
          Status: label(status ?? "DRAFT"),
          Aktualität: draft.currency?.nextReview
            ? new Intl.DateTimeFormat(locale, { timeZone: "UTC" }).format(
                new Date(draft.currency.nextReview + "T00:00:00Z"),
              )
            : t("Zeitunabhängig"),
        }).map(([name, value]) => (
          <div key={name}>
            <dt>{label(name)}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>
        {t("Strukturelle Vollständigkeit")}{" "}
        <strong>
          {features.filter(Boolean).length} / {features.length}
        </strong>
      </p>
      {(!valid || quality.length > 0) && (
        <ul>
          {!valid && <DraftIssues input={draft} limit={8} />}
          {quality.slice(0, 8).map((issue, index) => (
            <li key={index}>
              {editorialLabel(issue.level, label)} ·{" "}
              {formatIssue(issue.message, label)}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
export function Preview({
  draft,
  category,
}: {
  draft: QuestionDraft;
  category?: { slug: string; name: string };
}) {
  const { t, locale } = useI18n();
  const [answer, write] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const sol = draft.solution;
  let choices: string[] = [];
  if (sol.format === "MULTIPLE_CHOICE" || sol.format === "MULTIPLE_SELECT")
    choices = sol.options.map((option) => option.text);
  if (sol.format === "TRUE_FALSE")
    choices = booleanAnswerLabels(draft.language);
  const correct = () => {
    const value = answer[0] ?? "";
    switch (sol.format) {
      case "MULTIPLE_CHOICE":
      case "MULTIPLE_SELECT":
        return (
          choices.length > 1 &&
          JSON.stringify([...answer].sort()) ===
            JSON.stringify(
              sol.options
                .flatMap((item, index) => (item.correct ? [String(index)] : []))
                .sort(),
            )
        );
      case "TRUE_FALSE":
        return value === (sol.answer ? "0" : "1");
      case "FREE_TEXT":
        return (
          Boolean(value) &&
          sol.answers.some(
            (a) =>
              normalizeQuestionText(a, sol) ===
              normalizeQuestionText(value, sol),
          )
        );
      case "NUMBER":
      case "ESTIMATE": {
        const parsed = Number(value.replace(",", "."));
        return (
          Boolean(value.trim()) &&
          Number.isFinite(parsed) &&
          (!sol.requireUnit || (answer[1] ?? "").trim() === sol.unit) &&
          (!sol.range || (parsed >= sol.range[0] && parsed <= sol.range[1])) &&
          Math.abs(parsed - sol.value) <=
            Math.max(
              sol.absoluteTolerance,
              Math.abs(sol.value) * sol.relativeTolerance,
            )
        );
      }
      case "ORDER":
        return sol.items.every((item, index) => item === answer[index]);
      case "MATCHING":
        return sol.pairs.every(
          ([id, right]) =>
            answer[sol.left.findIndex((item) => item.id === id)] === right,
        );
      case "CLOZE":
        return sol.gaps.every((gap, index) =>
          gap.answers.some(
            (item) =>
              normalizeQuestionText(item) ===
              normalizeQuestionText(answer[index] ?? ""),
          ),
        );
      case "TIMELINE":
        return [...sol.events]
          .sort((a, b) => a.year - b.year)
          .every((item, index) => item.text === answer[index]);
      default:
        return undefined;
    }
  };
  const select = (index: number, value: string) =>
    write((current) => {
      const next = [...current];
      next[index] = value;
      return next;
    });
  const order =
    sol.format === "ORDER"
      ? sol.items
      : sol.format === "TIMELINE"
        ? sol.events.map((event) => event.text)
        : null;
  return (
    <section className="admin-panel question-preview">
      <h2>{t("Redaktionelle Vorschau")}</h2>
      {category && (
        <CategoryCard
          slug={category.slug}
          title={categoryName(category.slug, locale, category.name)}
        />
      )}
      <p>
        <DifficultyBadge level={draft.difficulty} /> · {draft.timeLimit}{" "}
        {t("Sekunden")}
      </p>
      <h3>{draft.text || t("Fragetext")}</h3>
      {choices.length > 0 ? (
        choices.map((choice, index) => (
          <label key={index} className="question-check">
            <input
              type={sol.format === "MULTIPLE_SELECT" ? "checkbox" : "radio"}
              name="preview-choice"
              checked={answer.includes(String(index))}
              onChange={(event) =>
                write(
                  sol.format === "MULTIPLE_SELECT"
                    ? event.target.checked
                      ? [...answer, String(index)]
                      : answer.filter((a) => a !== String(index))
                    : [String(index)],
                )
              }
            />
            {choice || t("Antwort {n}", { n: index + 1 })}
          </label>
        ))
      ) : order ? (
        order.map((_, i) => (
          <label key={i}>
            {t("Position")} {i + 1}
            <select
              value={answer[i] ?? ""}
              onChange={(e) => select(i, e.target.value)}
            >
              <option value="">{t("Auswählen")}</option>
              {[...order].sort().map((item, i) => (
                <option key={i}>{item}</option>
              ))}
            </select>
          </label>
        ))
      ) : sol.format === "MATCHING" ? (
        sol.left.map((left, i) => (
          <label key={left.id}>
            {left.text || left.id}
            <select
              value={answer[i] ?? ""}
              onChange={(e) => select(i, e.target.value)}
            >
              <option value="">{t("Auswählen")}</option>
              {sol.right.map((right) => (
                <option key={right.id} value={right.id}>
                  {right.text || right.id}
                </option>
              ))}
            </select>
          </label>
        ))
      ) : sol.format === "CLOZE" ? (
        <>
          <p>{sol.template}</p>
          {sol.gaps.map((gap, i) => (
            <div key={gap.id}>
              {field(t("Lücke") + " " + gap.id, answer[i] ?? "", (value) =>
                select(i, value),
              )}
            </div>
          ))}
        </>
      ) : ["FREE_TEXT", "NUMBER", "ESTIMATE"].includes(sol.format) ? (
        <>
          {field("Testantwort", answer[0] ?? "", (value) => select(0, value))}
          {"requireUnit" in sol &&
            sol.requireUnit &&
            field("Einheit der Testantwort", answer[1] ?? "", (value) =>
              select(1, value),
            )}
        </>
      ) : (
        <p>{t("Medienformat redaktionell vorbereitet.")}</p>
      )}
      <div className="question-inline">
        <button type="button" onClick={() => setChecked(true)}>
          {t("Testantwort prüfen")}
        </button>
        <button
          type="button"
          onClick={() => {
            write([]);
            setChecked(false);
          }}
        >
          {t("Vorschau zurücksetzen")}
        </button>
      </div>
      {checked && (
        <div role="status">
          <p>
            {correct() === undefined
              ? t("Vorschau ohne Medienauswertung")
              : correct()
                ? t("Strukturell richtige Antwort")
                : t("Abweichende Antwort")}
          </p>
          <p>{draft.explanation}</p>
          <details>
            <summary>{t("Lösungsdefinition anzeigen")}</summary>
            <pre>{JSON.stringify(sol, null, 2)}</pre>
          </details>
        </div>
      )}
    </section>
  );
}
