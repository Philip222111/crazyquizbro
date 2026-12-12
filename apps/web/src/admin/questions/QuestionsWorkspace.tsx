import { editorialLabel } from "../editorial-labels";
import { useI18n } from "../../i18n/LanguageProvider";
import { useState, type FormEvent } from "react";
import {
  Link,
  NavLink,
  Route,
  Routes,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { nativeNames } from "../../i18n/messages";
import { categoryName } from "../../i18n/categories";
import { validateQuestionDraft } from "@mindclash/shared/question-validation";
import { allowed, isLocale, type AuthUser } from "@mindclash/shared";
import {
  editorialStatuses,
  formatSchema,
  questionFormats,
  questionDifficulties,
  questionDraftSchema,
  type QuestionDraft,
} from "@mindclash/shared/questions";
import {
  questionExchangeBytes,
  readQuestionExchange,
  writeQuestionCsv,
} from "@mindclash/shared/question-exchange";
import {
  Action,
  Feedback,
  Heading,
  Table,
  Text,
  adminFieldLabel,
} from "../AdminComponents";
import { changeAdmin, useAdminQuery } from "../admin-api";
import {
  base,
  Editor,
  Preview,
  QuestionDNA,
  type QuestionInfo,
} from "./QuestionEditor";
import "./questions.css";
import LocalEditorial from "./LocalEditorial";
import { TranslationStatus } from "./TranslationStatus";

export default function QuestionsWorkspace({ admin }: { admin: AuthUser }) {
  const { t, label: localized } = useI18n();
  if (!allowed(admin.role, "questions.read"))
    return <Heading title={t("Zugriff verweigert")} />;
  const items = [
    ["", "Fragenübersicht"],
    ["review", "Review Queue"],
    ["archive", "Archiv"],
    ["quality", "Inhaltsqualität"],
    ["coverage", "Content Coverage Matrix"],
  ];
  if (allowed(admin.role, "questions.create"))
    items.push(["new", "Neue Frage"]);
  if (allowed(admin.role, "questions.import")) items.push(["import", "Import"]);
  if (allowed(admin.role, "questions.review"))
    items.push(["local", "Lokale Solo-Redaktion"]);
  if (allowed(admin.role, "questions.export")) items.push(["export", "Export"]);
  return (
    <div className="questions-workspace">
      <nav className="question-nav" aria-label={t("Fragenverwaltung")}>
        {items.map(([path, label]) => (
          <NavLink key={path} end={!path} to={base + (path ? "/" + path : "")}>
            {localized(label ?? "")}
          </NavLink>
        ))}
      </nav>
      <Routes>
        <Route index element={<QuestionList admin={admin} />} />
        <Route
          path="local"
          element={
            admin.role === "ADMIN" ? (
              <LocalEditorial key={admin.id} owner={admin.id} />
            ) : (
              <Heading title={t("Zugriff verweigert")} />
            )
          }
        />
        <Route
          path="review"
          element={<QuestionList key="review" admin={admin} queue />}
        />
        <Route
          path="archive"
          element={<QuestionList key="archive" admin={admin} archived />}
        />
        <Route path="quality" element={<Statistics admin={admin} />} />
        <Route path="coverage" element={<Coverage admin={admin} />} />
        <Route
          path="new"
          element={
            allowed(admin.role, "questions.create") ? (
              <Editor admin={admin} />
            ) : (
              <Heading title={t("Zugriff verweigert")} />
            )
          }
        />
        <Route
          path="import"
          element={
            allowed(admin.role, "questions.import") ? (
              <Exchange admin={admin} />
            ) : (
              <Heading title={t("Zugriff verweigert")} />
            )
          }
        />
        <Route
          path="export"
          element={
            allowed(admin.role, "questions.export") ? (
              <Exchange admin={admin} download />
            ) : (
              <Heading title={t("Zugriff verweigert")} />
            )
          }
        />
        <Route path=":id" element={<Detail key="details" admin={admin} />} />
        <Route
          path=":id/edit"
          element={<Detail key="edit" admin={admin} view="edit" />}
        />
        <Route
          path=":id/versions"
          element={<Detail key="versions" admin={admin} view="versions" />}
        />
        <Route
          path="*"
          element={<Heading title={t("Fragenansicht nicht gefunden")} />}
        />
      </Routes>
    </div>
  );
}

function showFormat(type: string) {
  const parsed = formatSchema.safeParse(type);
  return parsed.success ? questionFormats[parsed.data][0] : type;
}
type ListItem = {
  id: string;
  text: string;
  type: string;
  difficulty: string;
  status: string;
  language: string;
  version: number;
  publishedVersion: number | null;
  category: {
    name: string;
    slug: string;
    parent?: { name: string; slug: string };
  };
  updatedAt: string;
  createdAt: string;
  editorId: string | null;
  developmentKey: string | null;
};
function filtersForm(
  event: FormEvent<HTMLFormElement>,
  set: (options: URLSearchParams) => void,
) {
  event.preventDefault();
  const values = new URLSearchParams();
  for (const [key, value] of new FormData(event.currentTarget))
    if (typeof value === "string" && value.trim())
      values.set(key, value.trim());
  set(values);
}
function Categories({ owner, value }: { owner: string; value?: string }) {
  const { t, locale } = useI18n();
  const result = useAdminQuery<{
    items: {
      id: string;
      name: string;
      slug: string;
      parentId: string | null;
    }[];
  }>("categories", owner);
  return (
    <label>
      {t("Kategorie")}
      <select name="categoryId" defaultValue={value ?? ""}>
        <option value="">{t("Alle Kategorien")}</option>
        {result.data?.items.map((category) => (
          <option key={category.id} value={category.id}>
            {category.parentId ? "↳ " : ""}
            {categoryName(category.slug, locale, category.name)}
          </option>
        ))}
      </select>
    </label>
  );
}
function QuestionList({
  admin,
  queue,
  archived,
}: {
  admin: AuthUser;
  queue?: boolean;
  archived?: boolean;
}) {
  const { t, label, locale } = useI18n();
  const [query, set] = useSearchParams();
  const params = new URLSearchParams(query);
  if (archived) params.set("status", "ARCHIVED");
  else if (queue && !params.has("status")) params.set("status", "IN_REVIEW");
  const q = useAdminQuery<{ items: ListItem[]; hasNext: boolean }>(
    "questions?" + params,
    admin.id,
  );
  const page = Number(params.get("page") ?? 1);
  const [selected, setSelected] = useState<{ id: string; version: number }[]>(
    [],
  );
  function go(next: number) {
    params.set("page", String(next));
    set(params);
    setSelected([]);
  }
  return (
    <>
      <Heading
        title={
          queue
            ? t("Review Queue")
            : archived
              ? t("Fragenarchiv")
              : t("Question Management Center")
        }
      />
      <form
        className="admin-filters"
        onSubmit={(event) =>
          filtersForm(event, (next) => {
            set(next);
            setSelected([]);
          })
        }
      >
        <Text
          name="q"
          label={t("Fragen durchsuchen")}
          initial={params.get("q") ?? ""}
        />
        <Text name="tag" label={t("Tag")} initial={params.get("tag") ?? ""} />
        <Categories
          owner={admin.id}
          value={params.get("categoryId") ?? undefined}
        />
        {params.has("rootId") && (
          <input
            type="hidden"
            name="rootId"
            value={params.get("rootId") ?? ""}
          />
        )}
        {!archived && (
          <Text
            name="status"
            label={t("Status")}
            options={
              queue
                ? ["IN_REVIEW", "CHANGES_REQUESTED", "REJECTED", "APPROVED"]
                : editorialStatuses
            }
            initial={params.get("status") ?? ""}
          />
        )}
        <Text
          name="type"
          label={t("Format")}
          options={Object.keys(questionFormats)}
          optionLabel={(value) => label(showFormat(value))}
          initial={params.get("type") ?? ""}
        />
        <Text
          name="difficulty"
          label={t("Schwierigkeit")}
          options={questionDifficulties}
          initial={params.get("difficulty") ?? ""}
        />
        <Text
          name="language"
          label={t("Sprache")}
          initial={params.get("language") ?? ""}
        />
        <Text
          name="from"
          label={t("Erstellt ab")}
          type="date"
          initial={params.get("from") ?? ""}
        />
        <Text
          name="to"
          label={t("Erstellt bis")}
          type="date"
          initial={params.get("to") ?? ""}
        />
        <Text
          name="sort"
          label={t("Sortierung")}
          options={["updated", "newest", "oldest"]}
          initial={params.get("sort") ?? "updated"}
          required
        />
        <button>{t("Filtern")}</button>
      </form>
      {q.data ? (
        <>
          <div
            className="admin-table"
            role="region"
            tabIndex={0}
            aria-label={t("Fragenliste")}
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">{t("Frage")}</th>
                  <th scope="col">{t("Kategorie")}</th>
                  <th scope="col">{t("Format")}</th>
                  <th scope="col">{t("Schwierigkeit")}</th>
                  <th scope="col">{t("Status")}</th>
                  <th scope="col">{t("Version")}</th>
                  <th scope="col">{t("Sprache")}</th>
                  <th scope="col">{t("Geändert")}</th>
                  <th scope="col">{t("Auswahl")}</th>
                </tr>
              </thead>
              <tbody>
                {q.data.items.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <Link
                        to={
                          base +
                          "/" +
                          row.id +
                          (params.get("status") === "PUBLISHED"
                            ? "/versions?version=" + row.version
                            : "")
                        }
                      >
                        {row.text}
                      </Link>
                      <small>
                        {row.id}
                        {row.developmentKey ? t(" · Entwicklung") : ""}
                      </small>
                    </td>
                    <td>
                      {row.category.parent?.name &&
                        categoryName(
                          row.category.parent.slug,
                          locale,
                          row.category.parent.name,
                        ) + " / "}
                      {categoryName(
                        row.category.slug,
                        locale,
                        row.category.name,
                      )}
                    </td>
                    <td>{label(showFormat(row.type))}</td>
                    <td>{label(row.difficulty)}</td>
                    <td>{label(row.status)}</td>
                    <td>
                      {row.version}
                      {row.publishedVersion &&
                      row.publishedVersion !== row.version
                        ? t(" · veröffentlicht {version}", {
                            version: row.publishedVersion,
                          })
                        : ""}
                    </td>
                    <td>
                      {isLocale(row.language)
                        ? nativeNames[row.language]
                        : row.language}
                    </td>
                    <td title={new Date(row.createdAt).toLocaleString(locale)}>
                      {new Date(row.updatedAt).toLocaleDateString(locale)}
                    </td>
                    <td>
                      {!row.developmentKey &&
                        row.status === "DRAFT" &&
                        allowed(admin.role, "questions.submit") && (
                          <input
                            type="checkbox"
                            aria-label={t("Entwurf auswählen: {title}", {
                              title: row.text,
                            })}
                            checked={selected.some((i) => i.id === row.id)}
                            disabled={
                              selected.length >= 20 &&
                              !selected.some((i) => i.id === row.id)
                            }
                            onChange={(event) =>
                              setSelected(
                                event.target.checked
                                  ? [
                                      ...selected,
                                      { id: row.id, version: row.version },
                                    ]
                                  : selected.filter((i) => i.id !== row.id),
                              )
                            }
                          />
                        )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!q.data.items.length && (
            <p>{t("Keine Fragen für diese Filter gefunden.")}</p>
          )}
          <div className="admin-pager">
            <button onClick={() => go(page - 1)} disabled={page <= 1}>
              {t("Zurück")}
            </button>
            <span>
              {t("Seite")} {page}
            </span>
            <button onClick={() => go(page + 1)} disabled={!q.data.hasNext}>
              {t("Weiter")}
            </button>
          </div>
          {selected.length > 0 && (
            <Action
              title={t(
                new Intl.PluralRules(locale).select(selected.length) === "one"
                  ? "{count} Entwurf einreichen"
                  : "{count} Entwürfe einreichen",
                {
                  count: selected.length,
                },
              )}
              submit={async (data) => {
                await changeAdmin("questions/bulk/submit", admin.id, {
                  entries: selected,
                  reason: data.get("reason"),
                });
                setSelected([]);
                q.reload();
              }}
            >
              <p>
                {t(
                  "Alle ausgewählten Versionen werden gemeinsam geprüft und zur Prüfung eingereicht.",
                )}
              </p>
              <ul>
                {selected.map((item) => (
                  <li key={item.id}>
                    {q.data?.items.find((row) => row.id === item.id)?.text ??
                      item.id}{" "}
                    {t("· Version")} {item.version}
                  </li>
                ))}
              </ul>
              <Text name="reason" label={t("Begründung")} required />
            </Action>
          )}
        </>
      ) : (
        <Feedback error={q.error} />
      )}
    </>
  );
}
function Detail({
  admin,
  view,
}: {
  admin: AuthUser;
  view?: "edit" | "versions";
}) {
  const { t, label, locale } = useI18n();
  const { id } = useParams();
  const q = useAdminQuery<QuestionInfo>("questions/" + id, admin.id);
  if (!q.data) return <Feedback error={q.error} />;
  const row = q.data;
  const editable =
    Boolean(row.editorial) &&
    !row.developmentKey &&
    (row.authorId === admin.id || allowed(admin.role, "questions.editAny"));
  if (view === "edit")
    return editable &&
      row.status !== "IN_REVIEW" &&
      row.status !== "ARCHIVED" ? (
      <Editor key={row.id + row.version} admin={admin} question={row} />
    ) : (
      <Heading title={t("Bearbeitung gesperrt")} />
    );
  if (view === "versions")
    return <Versions admin={admin} row={row} editable={editable} />;
  const actions: { action: string; name: string; enabled: boolean }[] = [
    {
      action: "submit",
      name: "Zur Prüfung einreichen",
      enabled: editable && row.status === "DRAFT",
    },
    {
      action: "request-changes",
      name: "Änderungen anfordern",
      enabled:
        row.status === "IN_REVIEW" && allowed(admin.role, "questions.review"),
    },
    {
      action: "approve",
      name: "Frage freigeben",
      enabled:
        row.status === "IN_REVIEW" && allowed(admin.role, "questions.review"),
    },
    {
      action: "reject",
      name: "Frage ablehnen",
      enabled:
        row.status === "IN_REVIEW" && allowed(admin.role, "questions.review"),
    },
    {
      action: "publish",
      name: "Version veröffentlichen",
      enabled:
        row.status === "APPROVED" && allowed(admin.role, "questions.publish"),
    },
    {
      action: "archive",
      name: "Frage archivieren",
      enabled:
        row.status !== "ARCHIVED" && allowed(admin.role, "questions.archive"),
    },
    {
      action: "restore",
      name: "Als Entwurf wiederherstellen",
      enabled: row.status === "ARCHIVED" && editable,
    },
  ];
  return (
    <>
      <Heading title={t("Redaktionelle Prüfung")} />
      <div className="question-inline">
        <Link to={base + "/" + id + "/versions"}>{t("Versionshistorie")}</Link>
        {editable && !["IN_REVIEW", "ARCHIVED"].includes(row.status) && (
          <Link to={base + "/" + id + "/edit"}>{t("Frage bearbeiten")}</Link>
        )}
      </div>
      <p>
        {row.id} {t("· Version")} {row.version} {t("von")} {row.versionCount} ·{" "}
        {label(row.status)}
        {row.publishedVersion
          ? t(" · Veröffentlicht: {version}", { version: row.publishedVersion })
          : ""}
      </p>
      <TranslationStatus row={row} />
      {row.developmentKey && (
        <p>{t("Entwicklungsfrage aus dem Referenzbestand.")}</p>
      )}
      {row.editorial ? (
        <div className="question-editor">
          <div>
            <Preview
              key={row.version}
              draft={row.editorial}
              category={row.category}
            />
            <section className="admin-panel">
              <h2>{t("Quellen und Prüfnotizen")}</h2>
              <p>{row.editorial.notes}</p>
              <ul>
                {row.editorial.sources.map((source) => (
                  <li key={source.url}>
                    <a href={source.url} target="_blank" rel="noreferrer">
                      {source.title}
                    </a>{" "}
                    · {source.author} · {label(source.status)}
                  </li>
                ))}
              </ul>
              {row.reviews.map((review, i) => (
                <article key={i}>
                  <strong>
                    {label(review.status)} {t("· Version")} {review.version}
                  </strong>
                  <p>{review.comment}</p>
                  <small>
                    {new Date(review.reviewedAt).toLocaleString(locale)}
                  </small>
                </article>
              ))}
            </section>
          </div>
          <QuestionDNA
            draft={row.editorial}
            category={categoryName(
              row.category.slug,
              locale,
              row.category.name,
            )}
            version={row.version}
            status={editorialLabel(row.status, label)}
          />
        </div>
      ) : (
        <section className="admin-panel">
          <h2>{row.text}</h2>
          <p>
            {categoryName(row.category.slug, locale, row.category.name)} ·{" "}
            {label(showFormat(row.type))} · {label(row.difficulty)}
          </p>
          <ul>
            {row.options.map((option) => (
              <li key={option.text}>
                {option.text}
                {option.isCorrect ? t(" · richtig") : ""}
              </li>
            ))}
          </ul>
          <ul>
            {row.sources.map((source) => (
              <li key={source.name}>
                {source.name} · {source.reference}
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="admin-actions">
        {row.editorial &&
          actions
            .filter(
              (action) =>
                action.enabled &&
                (!["approve", "request-changes", "reject"].includes(
                  action.action,
                ) ||
                  (row.authorId !== admin.id && row.editorId !== admin.id)),
            )
            .map((action) => (
              <Action
                key={action.action}
                title={action.name}
                submit={async (data) => {
                  await changeAdmin("questions/" + id + "/decision", admin.id, {
                    action: action.action,
                    version: row.version,
                    reason: data.get("reason"),
                  });
                  q.reload();
                }}
              >
                <Text name="reason" label={t("Begründung")} required />
              </Action>
            ))}
      </div>
      {row.status === "IN_REVIEW" && (
        <Link to={base + "/review"}>{t("Zur Review Queue")}</Link>
      )}
    </>
  );
}
function Versions({
  admin,
  row,
  editable,
}: {
  admin: AuthUser;
  row: QuestionInfo;
  editable: boolean;
}) {
  const { t, locale, label } = useI18n();
  const [page, setPage] = useState(1);
  const [search] = useSearchParams();
  const requested = search.get("version");
  const [pick, setPick] = useState(
    requested &&
      /^[1-9]\d{0,9}$/.test(requested) &&
      Number(requested) <= row.version
      ? Number(requested)
      : (row.publishedVersion ?? row.version),
  );
  const q = useAdminQuery<{
    items: { version: number; recordedAt: string }[];
    hasNext: boolean;
  }>(`questions/${row.id}/versions?page=${page}`, admin.id);
  const revision = useAdminQuery<QuestionInfo>(
    `questions/${row.id}/versions/${pick}`,
    admin.id,
  );
  const current = row.editorial;
  const previous = revision.data?.editorial;
  return (
    <>
      <Heading title={t("Versionsvergleich")} />
      <Link to={base + "/" + row.id}>{t("Zur Frage")}</Link>
      <label>
        {t("Version auswählen")}
        <select
          value={pick}
          onChange={(event) => setPick(Number(event.target.value))}
        >
          <option value={row.version}>
            {t("Version")} {row.version} {t("(aktuell)")}
          </option>
          {pick !== row.version &&
            !q.data?.items.some((item) => item.version === pick) && (
              <option value={pick}>
                {t("Version")} {pick}
              </option>
            )}
          {q.data?.items.map((item) => (
            <option value={item.version} key={item.version}>
              {t("Version")} {item.version} ·{" "}
              {new Date(item.recordedAt).toLocaleDateString(locale)}
            </option>
          ))}
        </select>
      </label>
      <div className="admin-pager">
        <button onClick={() => setPage(page - 1)} disabled={page <= 1}>
          {t("Neuere Revisionen")}
        </button>
        <button onClick={() => setPage(page + 1)} disabled={!q.data?.hasNext}>
          {t("Ältere Revisionen")}
        </button>
      </div>
      {revision.data ? (
        <section className="admin-panel">
          <h2>
            {t("Version")} {pick} {t("und Version")} {row.version}
          </h2>
          <p>{revision.data.text}</p>
          {current && previous ? (
            <div className="question-diff">
              {(Object.keys(current) as (keyof QuestionDraft)[])
                .filter(
                  (key) =>
                    JSON.stringify(current[key]) !==
                    JSON.stringify(previous[key]),
                )
                .map((key) => (
                  <article key={key}>
                    <h3>{adminFieldLabel(key, label)}</h3>
                    <div>
                      <section>
                        <strong>
                          {t("Version")} {pick}
                        </strong>
                        <pre>{JSON.stringify(previous[key], null, 2)}</pre>
                      </section>
                      <section>
                        <strong>{t("Aktuelle Version")}</strong>
                        <pre>{JSON.stringify(current[key], null, 2)}</pre>
                      </section>
                    </div>
                  </article>
                ))}
            </div>
          ) : (
            <Table
              rows={revision.data.options}
              columns={["text", "isCorrect"]}
            />
          )}
          {editable &&
            pick !== row.version &&
            Boolean(previous) &&
            row.status !== "IN_REVIEW" && (
              <Action
                title={t("Historische Version als Entwurf übernehmen")}
                submit={async (data) => {
                  await changeAdmin(
                    "questions/" + row.id + "/decision",
                    admin.id,
                    {
                      action: "restore",
                      version: row.version,
                      sourceVersion: pick,
                      reason: data.get("reason"),
                    },
                  );
                  location.assign(base + "/" + row.id);
                }}
              >
                <Text name="reason" label={t("Begründung")} required />
              </Action>
            )}
        </section>
      ) : (
        <Feedback error={revision.error} />
      )}
    </>
  );
}
function Coverage({ admin }: { admin: AuthUser }) {
  const { t, label, locale } = useI18n();
  const [query, set] = useSearchParams();
  const result = useAdminQuery<
    {
      id: string;
      name: string;
      slug: string;
      difficulty: string | null;
      status: string | null;
      count: number;
      unchecked: number;
      overdue: number;
    }[]
  >("questions/coverage?" + query, admin.id);
  const targets = useAdminQuery<
    {
      categoryId: string;
      difficulty: string;
      target: number;
      category: { name: string; slug: string; parentId: string | null };
    }[]
  >("questions/targets?" + query, admin.id);
  const groups = new Map<
    string,
    {
      name: string;
      count: Record<string, number>;
      published: number;
      unchecked: number;
      overdue: number;
    }
  >();
  for (const row of result.data ?? []) {
    const group = groups.get(row.id) ?? {
      name: categoryName(row.slug, locale, row.name),
      count: {},
      published: 0,
      unchecked: 0,
      overdue: 0,
    };
    group.published += row.status === "PUBLISHED" ? row.count : 0;
    group.unchecked += row.unchecked;
    group.overdue += row.overdue;
    if (row.difficulty)
      group.count[row.difficulty] =
        (group.count[row.difficulty] ?? 0) + row.count;
    groups.set(row.id, group);
  }
  return (
    <>
      <Heading title={t("Content Coverage Matrix")} />
      {allowed(admin.role, "questions.plan") && (
        <Action
          title={t("Redaktionelle Zielmenge festlegen")}
          submit={async (data) => {
            await changeAdmin(
              "questions/targets",
              admin.id,
              {
                categoryId: data.get("categoryId"),
                difficulty: data.get("difficulty"),
                target: Number(data.get("target")),
                reason: data.get("reason"),
              },
              "patch",
            );
            targets.reload();
          }}
        >
          <Categories owner={admin.id} />
          <Text
            name="difficulty"
            label={t("Schwierigkeit")}
            options={questionDifficulties}
            initial="EASY"
            required
          />
          <Text
            name="target"
            label={t("Zielanzahl (0 entfernt die Vorgabe)")}
            type="number"
            required
          />
          <Text name="reason" label={t("Begründung")} required />
        </Action>
      )}
      <form
        className="admin-filters"
        onSubmit={(event) => filtersForm(event, set)}
      >
        <Categories
          owner={admin.id}
          value={query.get("categoryId") ?? undefined}
        />
        <Text
          name="status"
          label={t("Status")}
          initial={query.get("status") ?? ""}
          options={editorialStatuses}
        />
        <Text
          name="type"
          label={t("Format")}
          initial={query.get("type") ?? ""}
          options={Object.keys(questionFormats)}
          optionLabel={(value) => label(showFormat(value))}
        />
        <Text
          name="language"
          label={t("Sprache")}
          initial={query.get("language") ?? ""}
        />
        <button>{t("Filtern")}</button>
      </form>
      {result.data ? (
        <div
          className="admin-table"
          role="region"
          aria-label={t("Fragenabdeckung")}
          tabIndex={0}
        >
          <table>
            <thead>
              <tr>
                <th scope="col">{t("Wissenswelt")}</th>
                {questionDifficulties.map((difficulty) => (
                  <th key={difficulty} scope="col">
                    {t(difficulty)}
                  </th>
                ))}
                <th scope="col">{t("Veröffentlicht")}</th>
                <th scope="col">{t("Ohne geprüfte Quelle")}</th>
                <th scope="col">{t("Wiedervorlage fällig")}</th>
              </tr>
            </thead>
            <tbody>
              {[...groups].map(([id, group]) => (
                <tr key={id}>
                  <th scope="row">{group.name}</th>
                  {questionDifficulties.map((difficulty) => {
                    const link = new URLSearchParams(query);
                    link.set("rootId", id);
                    link.set("difficulty", difficulty);
                    return (
                      <td key={difficulty}>
                        <Link
                          to={base + "?" + link}
                          aria-label={
                            group.name +
                            " " +
                            t(difficulty) +
                            ": " +
                            (group.count[difficulty] ?? 0)
                          }
                        >
                          {group.count[difficulty] ?? 0}
                        </Link>
                      </td>
                    );
                  })}
                  <td>{group.published}</td>
                  <td>{group.unchecked}</td>
                  <td>{group.overdue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Feedback error={result.error} />
      )}
      <section>
        <h2>{t("Redaktionelle Zielmengen")}</h2>
        {targets.data ? (
          <Table
            rows={targets.data
              .filter((item) => item.target > 0)
              .map((item) => ({
                name: categoryName(
                  item.category.slug,
                  locale,
                  item.category.name,
                ),
                difficulty: item.difficulty,
                Ziel: item.target,
              }))}
            columns={["name", "difficulty", "Ziel"]}
          />
        ) : (
          <Feedback error={targets.error} />
        )}
      </section>
    </>
  );
}
function Statistics({ admin }: { admin: AuthUser }) {
  const { t, label, locale } = useI18n();
  const q = useAdminQuery<{
    published: number;
    withoutSources: number;
    duplicates: number;
    due: number;
    mix: (ListItem & { _count: { _all: number } })[];
  }>("questions/statistics", admin.id);
  return (
    <>
      <Heading title={t("Inhaltsqualität")} />
      {q.data ? (
        <>
          <div className="admin-stats">
            {Object.entries({
              Veröffentlicht: q.data.published,
              "Ohne Quellen": q.data.withoutSources,
              Duplikatgruppen: q.data.duplicates,
              "Aktualitätsprüfung fällig": q.data.due,
            }).map(([key, value]) => (
              <div key={key} className="admin-panel">
                {label(key)}
                <strong>{new Intl.NumberFormat(locale).format(value)}</strong>
              </div>
            ))}
          </div>
          <Table
            rows={q.data.mix.map((row) => ({
              ...row,
              type: label(showFormat(row.type)),
              difficulty: label(row.difficulty),
              status: label(row.status),
              language: isLocale(row.language)
                ? nativeNames[row.language]
                : row.language,
              Anzahl: row._count._all,
            }))}
            columns={["type", "language", "status", "difficulty", "Anzahl"]}
          />
        </>
      ) : (
        <Feedback error={q.error} />
      )}
    </>
  );
}
function saveFile(content: string, name: string, mime: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Exchange({
  admin,
  download,
}: {
  admin: AuthUser;
  download?: boolean;
}) {
  const { t, locale, label: localized } = useI18n();
  const [file, setFile] = useState<File>();
  const [message, setMessage] = useState<string | number>("");
  const [busy, setBusy] = useState(false);
  const [batchId, setBatchId] = useState("");
  const [preview, setPreview] = useState<{
    questions: unknown[];
    rows: {
      index: number;
      valid: boolean;
      issues?: string[];
      quality?: { message: string }[];
      candidates?: { text: string }[];
      repeated?: boolean;
    }[];
  }>();
  function importIssues(index: number, issues: string[]) {
    if (!issues.length || !preview) return [];
    const parsed = validateQuestionDraft(preview.questions[index], locale);
    return parsed.success
      ? issues.map(localized)
      : parsed.error.issues.map((issue) =>
          [issue.path.join("."), localized(issue.message)]
            .filter(Boolean)
            .join(" · "),
        );
  }
  async function previewFile() {
    if (!file) return;
    setBusy(true);
    setMessage("");
    setPreview(undefined);
    try {
      if (file.size > questionExchangeBytes)
        throw new Error("Datei zu gross. Maximal 28 kB.");
      const input = readQuestionExchange(
        new TextDecoder("utf-8", { fatal: true }).decode(
          await file.arrayBuffer(),
        ),
        file.name.toLowerCase().endsWith(".csv") ? "csv" : "json",
      );
      const value = (await changeAdmin(
        "questions/import/preview",
        admin.id,
        input,
      )) as { rows: NonNullable<typeof preview>["rows"] };
      setPreview({ ...input, rows: value.rows });
      setBatchId(crypto.randomUUID());
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Die Vorschau konnte nicht geladen werden.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Heading
        title={download ? t("Fragen exportieren") : t("Fragen importieren")}
      />
      {download ? (
        <section className="admin-panel">
          <Action
            title={t("Export vorbereiten")}
            submit={async (data) => {
              const ids = String(data.get("ids") ?? "")
                .trim()
                .split(/[\s,]+/)
                .filter(Boolean);
              const categoryId = data.get("categoryId"),
                status = data.get("status");
              const result = (await changeAdmin("questions/export", admin.id, {
                ...(ids.length ? { ids } : {}),
                ...(categoryId ? { categoryId } : {}),
                ...(status ? { status } : {}),
                reason: data.get("reason"),
              })) as { questions: QuestionDraft[] };
              if (data.get("format") === "CSV") {
                if (
                  !result.questions.some(
                    (question) =>
                      question.solution.format === "MULTIPLE_CHOICE",
                  )
                )
                  throw new Error(
                    "Die Auswahl enthält keine einfache Multiple-Choice-Frage für CSV.",
                  );
                saveFile(
                  writeQuestionCsv(result.questions),
                  "mindclash-fragen.csv",
                  "text/csv;charset=utf-8",
                );
              } else
                saveFile(
                  JSON.stringify(result, null, 2),
                  "mindclash-fragen.json",
                  "application/json",
                );
            }}
          >
            <Text
              name="ids"
              label={t("Fragen-IDs (optional, durch Komma getrennt)")}
            />
            <Categories owner={admin.id} />
            <Text
              name="status"
              label={t("Status")}
              options={editorialStatuses}
            />
            <Text
              name="format"
              label={t("Dateiformat")}
              options={["JSON", "CSV"]}
              initial="JSON"
              required
            />
            <Text name="reason" label={t("Exportgrund")} required />
            <p>
              {t(
                "Bis zu 100 Fragen. JSON enthält Lösungsdaten und Versionen. CSV beschränkt sich auf einfache Multiple-Choice-Fragen.",
              )}
            </p>
          </Action>
        </section>
      ) : (
        <section className="admin-panel">
          <label>
            {t("Fragen-Datei (JSON oder CSV)")}
            <input
              type="file"
              accept=".csv,.json"
              onChange={(event) => {
                setFile(event.target.files?.[0]);
                setPreview(undefined);
                setMessage("");
              }}
            />
          </label>
          <button
            type="button"
            disabled={!file || busy}
            onClick={() => void previewFile()}
          >
            {t("Importvorschau erstellen")}
          </button>
          {preview && (
            <section>
              <h2>{t("Importvorschau")}</h2>
              <p>
                {preview.rows.filter((row) => row.valid).length} {t("von")}{" "}
                {preview.rows.length} {t("als Entwurf importierbar.")}
              </p>
              <Table
                rows={preview.rows.map((row) => ({
                  Zeile: row.index + 1,
                  Status: row.valid ? t("Entwurf") : t("Überspringen"),
                  Hinweise: [
                    ...importIssues(row.index, row.issues ?? []),
                    ...(row.quality ?? []).map((issue) =>
                      localized(issue.message),
                    ),
                    ...(row.candidates ?? []).map(
                      (candidate) =>
                        t("Mögliches Duplikat:") + " " + candidate.text,
                    ),
                    ...(row.repeated ? [t("Wiederholung in der Datei")] : []),
                  ].join(" · "),
                }))}
                columns={["Zeile", "Status", "Hinweise"]}
              />
              {preview.rows.some((row) => row.valid) && (
                <Action
                  title={t("Import bestätigen")}
                  submit={async (data) => {
                    const questions = preview.rows
                      .filter((row) => row.valid)
                      .map((row) =>
                        questionDraftSchema.parse(preview.questions[row.index]),
                      );
                    const result = (await changeAdmin(
                      "questions/import/confirm",
                      admin.id,
                      {
                        schemaVersion: 1,
                        batchId,
                        questions,
                        reason: data.get("reason"),
                      },
                    )) as { items: unknown[] };
                    setMessage(result.items.length);
                    setPreview(undefined);
                  }}
                >
                  <p>
                    {t(
                      "Gültige Datensätze werden gemeinsam als Entwürfe gespeichert.",
                    )}
                  </p>
                  <Text name="reason" label={t("Importgrund")} required />
                </Action>
              )}
              <button type="button" onClick={() => setPreview(undefined)}>
                {t("Vorschau verwerfen")}
              </button>
            </section>
          )}
          {message !== "" && (
            <p role="status">
              {typeof message === "number"
                ? t(
                    new Intl.PluralRules(locale).select(message) === "one"
                      ? "{count} Entwurf gespeichert."
                      : "{count} Entwürfe gespeichert.",
                    { count: message },
                  )
                : localized(message)}
            </p>
          )}
        </section>
      )}
    </>
  );
}
