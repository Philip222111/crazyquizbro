import { categoryName } from "../i18n/categories";
import { Link } from "react-router-dom";
import type { Locale } from "@mindclash/shared";
import { nativeNames } from "../i18n/messages";
import { useI18n } from "../i18n/LanguageProvider";
import { editorialStatuses } from "@mindclash/shared/questions";
import { useState, type ReactNode } from "react";
import { useAdminQuery } from "./admin-api";
import { Feedback, Fields, Table, Text, type Row } from "./AdminComponents";

export function Records({
  owner,
  path,
  columns,
  filters,
  link,
}: {
  owner: string;
  path: string;
  columns: string[];
  filters?: ReactNode;
  link?: string;
}) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const q = useAdminQuery<{ items: Row[]; hasNext: boolean }>(
    path + "?page=" + page + query,
    owner,
  );
  return (
    <>
      <form
        className="admin-filters"
        onSubmit={(event) => {
          event.preventDefault();
          const params = new URLSearchParams();
          for (const [key, value] of new FormData(event.currentTarget)) {
            if (typeof value === "string" && value.trim())
              params.set(
                key,
                key === "from" || key === "to"
                  ? new Date(value).toISOString()
                  : value.trim(),
              );
          }
          setQuery(params.size ? "&" + params : "");
          setPage(1);
        }}
      >
        <Text
          name="q"
          label={
            path === "audit-log" || path === "security/events"
              ? t("Aktionstyp")
              : t("Suche")
          }
        />
        {filters}
        <button>{t("Filtern")}</button>
      </form>
      {q.data ? (
        <>
          <Table
            rows={q.data.items}
            columns={columns}
            link={link ?? (path === "users" ? "users" : undefined)}
          />
          <nav className="admin-pager" aria-label={t("Ergebnisseiten")}>
            <button disabled={page === 1} onClick={() => setPage(page - 1)}>
              {t("Zurück")}
            </button>
            <span>
              {t("Seite")} {page}
            </span>
            <button
              disabled={!q.data.hasNext}
              onClick={() => setPage(page + 1)}
            >
              {t("Weiter")}
            </button>
          </nav>
        </>
      ) : (
        <Feedback error={q.error} />
      )}
    </>
  );
}
export function Dashboard({ owner }: { owner: string }) {
  const { t, label, locale } = useI18n();
  const q = useAdminQuery<{
    accounts: {
      status: string;
      emailVerified: boolean;
      _count: { _all: number };
    }[];
    categories: { active: boolean; _count: { _all: number } }[];
    questions: { status: string; _count: { _all: number } }[];
    openReports: number;
    roots: number;
    emptyPublishedCategories: number;
    publishedQuestions: number;
    audit: number | null;
    security: { type: string; _count: { _all: number } }[] | null;
    control: {
      maintenance: boolean;
      registrations: boolean;
      publicProfiles: boolean;
    } | null;
    recent: { day: string; registrations: number }[];
  }>("dashboard", owner);
  if (!q.data) return <Feedback error={q.error} />;
  const { accounts, categories, questions, openReports, recent } = q.data;
  const total = accounts.reduce((sum, row) => sum + row._count._all, 0);
  return (
    <>
      <div className="admin-stats">
        {[
          ["Konten", total],
          [
            "E-Mail bestätigt",
            accounts
              .filter((a) => a.emailVerified)
              .reduce((sum, a) => sum + a._count._all, 0),
          ],
          [
            "Aktive Kategorien",
            categories.find((c) => c.active)?._count._all ?? 0,
          ],
          ["Offene Profilmeldungen", openReports],
          [
            "Entwurfsfragen",
            questions.find((q) => q.status === "DRAFT")?._count._all ?? 0,
          ],
          [
            "Freigegebene Fragen",
            questions.find((q) => q.status === "APPROVED")?._count._all ?? 0,
          ],
          ["Veröffentlichte Fragen", q.data.publishedQuestions],
        ].map(([key, value]) => (
          <div className="admin-panel" key={key}>
            <span>{label(String(key))}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <section className="admin-panel">
        <h2>{t("Betrieb und offene Arbeiten")}</h2>
        <Fields
          data={{
            Hauptkategorien: q.data.roots,
            "Aktive Kategorien ohne veröffentlichte Fragen":
              q.data.emptyPublishedCategories,
            Wartung: q.data.control?.maintenance,
            Registrierung: q.data.control?.registrations,
            "Öffentliche Profile": q.data.control?.publicProfiles,
            ...(q.data.audit === null
              ? {}
              : {
                  "Verwaltungsaktionen (24 h)": q.data.audit,
                  "Fehlgeschlagene Anmeldungen (24 h)":
                    q.data.security?.find((e) => e.type === "login_failed")
                      ?._count._all ?? 0,
                }),
          }}
          keys={[
            "Hauptkategorien",
            "Aktive Kategorien ohne veröffentlichte Fragen",
            "Wartung",
            "Registrierung",
            "Öffentliche Profile",
            ...(q.data.audit === null
              ? []
              : [
                  "Verwaltungsaktionen (24 h)",
                  "Fehlgeschlagene Anmeldungen (24 h)",
                ]),
          ]}
        />
      </section>
      <section className="admin-panel">
        <h2>{t("Registrierungen pro Tag (UTC)")}</h2>
        <ul className="admin-chart">
          {recent.map((day) => (
            <li key={day.day}>
              <time dateTime={day.day}>
                {new Date(day.day).toLocaleDateString(locale, {
                  timeZone: "UTC",
                })}
              </time>
              <meter
                min={0}
                max={Math.max(1, ...recent.map((d) => d.registrations))}
                value={day.registrations}
              />
              <strong>{day.registrations.toLocaleString(locale)}</strong>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>{t("Kontostatus")}</h2>
        <Table
          columns={["status", "emailVerified", "Konten"]}
          rows={accounts.map((a) => ({ ...a, Konten: a._count._all }))}
        />
      </section>
    </>
  );
}
export function System({ owner }: { owner: string }) {
  const { t } = useI18n();
  const q = useAdminQuery<Row>("system", owner);
  return q.data ? (
    <section className="admin-panel">
      <Fields
        data={q.data}
        keys={[
          "backend",
          "database",
          "redis",
          "realtime",
          "apiVersion",
          "checkedAt",
          "durationMs",
        ]}
      />
      <button onClick={q.reload}>{t("Status prüfen")}</button>
    </section>
  ) : (
    <Feedback error={q.error} />
  );
}
export function ContentHealth({ owner }: { owner: string }) {
  const { t, label, locale } = useI18n();
  const q = useAdminQuery<{
    categories: (Row & { name: string; slug: string })[];
    playableQuestions: number;
    playableByLanguage: { language: Locale; count: number }[];
    statuses: { status: string; _count: { _all: number } }[];
  }>("content-health", owner);
  if (!q.data) return <Feedback error={q.error} />;
  const { statuses } = q.data;
  return (
    <>
      <p>
        <Link to="/admin/questions/coverage">
          {t("Content Coverage Matrix")}
        </Link>{" "}
        · <Link to="/admin/questions/quality">{t("Inhaltsqualität")}</Link>
      </p>
      <section>
        <h2>{t("Redaktionsstand")}</h2>
        <p>
          {t("Fragen insgesamt:")}{" "}
          {statuses.reduce((total, row) => total + row._count._all, 0)}
        </p>
        <p>
          {t("Im regulären Trainingspool spielbare Single-Choice-Fragen:")}{" "}
          {q.data.playableQuestions}
        </p>
        <table>
          <thead>
            <tr>
              <th>{label("Sprache")}</th>
              <th>{label("Spielbar")}</th>
            </tr>
          </thead>
          <tbody>
            {q.data.playableByLanguage.map((v) => (
              <tr key={v.language}>
                <th scope="row">{nativeNames[v.language]}</th>
                <td>{v.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Table
          columns={["status", "Fragen"]}
          rows={editorialStatuses.map((status) => ({
            status,
            Fragen: statuses.find((s) => s.status === status)?._count._all ?? 0,
          }))}
        />
      </section>
      <section>
        <h2>{t("Fragen und Lücken pro aktiver Kategorie")}</h2>
        <Table
          columns={[
            "name",
            "children",
            "currentVersions",
            "approved",
            "published",
          ]}
          rows={q.data.categories.map((category) => ({
            ...category,
            name: categoryName(category.slug, locale, category.name),
            currentVersions: category.questions,
          }))}
        />
      </section>
    </>
  );
}
