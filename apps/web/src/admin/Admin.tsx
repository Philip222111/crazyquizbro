import { useState, type FormEvent, type ReactNode } from "react";
import { Link, NavLink, Route, Routes, useParams } from "react-router-dom";
import {
  Activity,
  ChartColumn,
  Flag,
  FolderTree,
  History,
  LayoutDashboard,
  Megaphone,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import {
  adminRights,
  allowed,
  categoryIcons,
  type AdminRight,
  type AuthUser,
} from "@mindclash/shared";
import { AuthProvider, useAuth } from "../auth/AuthProvider";
import { Dialog } from "../components/ui";
import { changeAdmin, useAdminQuery } from "./admin-api";
import { modes } from "../app/catalog";
import { availabilityLabels } from "../app/availability";
import "./admin.css";

const pages = [
  ["", "Platform Control Center", LayoutDashboard, "admin.dashboard.read"],
  ["users", "Benutzer", Users, "users.read"],
  ["roles", "Berechtigungen", Shield, "roles.manage"],
  ["categories", "Kategorien", FolderTree, "categories.read"],
  ["questions", "Fragen", ChartColumn, "questions.read"],
  ["content-health", "Content Health Center", ChartColumn, "questions.read"],
  ["moderation", "Moderation", Flag, "moderation.manage"],
  ["security", "Security Center", Shield, "security.read"],
  ["audit-log", "Audit-Protokoll", History, "audit.read"],
  ["system", "Systemstatus", Activity, "system.read"],
  ["settings", "Plattformkonfiguration", Settings, "platform.manage"],
  ["features", "Features", Settings, "platform.manage"],
  ["announcements", "Ankündigungen", Megaphone, "platform.manage"],
  ["maintenance", "Wartungsmodus", Activity, "platform.manage"],
] as const;

export default function Admin() {
  return (
    <AuthProvider>
      <AdminLayout />
    </AuthProvider>
  );
}
function AdminLayout() {
  const { state } = useAuth();
  if (state.status === "initializing")
    return (
      <main className="admin-content" role="status">
        Sitzung wird geprüft …
      </main>
    );
  if (
    state.status !== "authenticated" ||
    !allowed(state.user.role, "admin.dashboard.read")
  )
    return (
      <main className="admin-content">
        <h1>Kein Administrationszugriff</h1>
        {state.status === "guest" && (
          <Link to="/login?weiter=%2Fadmin">Anmelden</Link>
        )}{" "}
        <Link to="/">Zur Plattform</Link>
      </main>
    );
  const admin = state.user;
  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <Link to="/admin" className="admin-brand">
          <img src="/favicon.svg" alt="" /> MINDCLASH
        </Link>
        <nav aria-label="Verwaltung">
          {pages
            .filter(([, , , right]) => allowed(admin.role, right))
            .map(([path, label, Icon]) => (
              <NavLink
                key={path}
                end={!path}
                to={"/admin" + (path ? "/" + path : "")}
              >
                <Icon size={17} aria-hidden="true" />
                {label}
              </NavLink>
            ))}
        </nav>
      </aside>
      <div className="admin-workspace">
        <header className="admin-header">
          <Link to="/">Zur Plattform</Link>
          <span>
            {admin.displayName} · {admin.role}
          </span>
        </header>
        <main className="admin-content">
          <Routes>
            {pages.map(([path, title, , right]) => (
              <Route
                key={path}
                path={path || "/"}
                element={
                  <AdminPage
                    key={path}
                    admin={admin}
                    title={title}
                    right={right}
                    path={path}
                  />
                }
              />
            ))}
            <Route path="users/:id" element={<UserDetail admin={admin} />} />
            <Route
              path="categories/:id"
              element={<CategoryDetail admin={admin} />}
            />
            <Route
              path="moderation/:id"
              element={<ReportDetail admin={admin} />}
            />
            <Route
              path="*"
              element={<Heading title="Administrationsseite nicht gefunden" />}
            />
          </Routes>
        </main>
      </div>
    </div>
  );
}
function Heading({ title }: { title: string }) {
  return (
    <header className="admin-heading">
      <nav aria-label="Brotkrümel">
        <Link to="/admin">Verwaltung</Link>
      </nav>
      <h1>{title}</h1>
    </header>
  );
}
function AdminPage({
  admin,
  title,
  right,
  path,
}: {
  admin: AuthUser;
  title: string;
  right: AdminRight;
  path: string;
}) {
  if (!allowed(admin.role, right))
    return <Heading title="Zugriff verweigert" />;
  let content: ReactNode;
  switch (path) {
    case "":
      content = <Dashboard owner={admin.id} />;
      break;
    case "users":
      content = (
        <Records
          owner={admin.id}
          path="users"
          columns={[
            "username",
            "role",
            "status",
            "emailVerified",
            "createdAt",
            "updatedAt",
          ]}
          filters={
            <>
              <Text
                name="role"
                label="Rolle"
                options={["PLAYER", "EDITOR", "MODERATOR", "ADMIN"]}
              />
              <Text
                name="status"
                label="Status"
                options={[
                  "ACTIVE",
                  "PENDING_VERIFICATION",
                  "SUSPENDED",
                  "DISABLED",
                  "ANONYMIZED",
                ]}
              />
              <Text
                name="verified"
                label="E-Mail bestätigt"
                options={["true", "false"]}
              />
              <Text
                name="sort"
                label="Reihenfolge"
                options={["newest", "oldest", "username"]}
              />
            </>
          }
        />
      );
      break;
    case "categories":
      content = <Categories owner={admin.id} />;
      break;
    case "questions":
      content = (
        <Records
          owner={admin.id}
          path="questions"
          columns={[
            "text",
            "category",
            "difficulty",
            "status",
            "createdAt",
            "updatedAt",
          ]}
          filters={
            <>
              <Text
                name="status"
                label="Redaktionsstatus"
                options={[
                  "DRAFT",
                  "IN_REVIEW",
                  "APPROVED",
                  "REJECTED",
                  "ARCHIVED",
                ]}
              />
              <Text
                name="difficulty"
                label="Schwierigkeit"
                options={["EASY", "MEDIUM", "HARD", "EXPERT"]}
              />
            </>
          }
        />
      );
      break;
    case "moderation":
      content = (
        <Records
          owner={admin.id}
          path="moderation/reports"
          columns={[
            "target",
            "status",
            "reason",
            "priority",
            "assigneeId",
            "createdAt",
          ]}
          link="moderation"
          filters={
            <Text
              name="status"
              label="Status"
              options={["OPEN", "ASSIGNED", "RESOLVED", "REJECTED"]}
            />
          }
        />
      );
      break;
    case "audit-log":
    case "security":
      content = (
        <Records
          owner={admin.id}
          path={path === "security" ? "security/events" : path}
          columns={
            path === "security"
              ? ["type", "userId", "createdAt"]
              : [
                  "action",
                  "resource",
                  "resourceId",
                  "actorId",
                  "reason",
                  "createdAt",
                ]
          }
          filters={
            <>
              <Text name="from" label="Von" type="datetime-local" />
              <Text name="to" label="Bis" type="datetime-local" />
              <Text name="actorId" label="Konto-ID" />
              {path === "audit-log" && (
                <Text name="resource" label="Ressource" />
              )}
            </>
          }
        />
      );
      break;
    case "announcements":
      content = <Announcements owner={admin.id} />;
      break;
    case "roles":
      content = (
        <Table
          columns={["role", "rights"]}
          rows={Object.entries(adminRights).map(([role, rights]) => ({
            role,
            rights: rights.join(", "),
          }))}
        />
      );
      break;
    case "settings":
    case "features":
    case "maintenance":
      content = <Controls owner={admin.id} section={path} />;
      break;
    case "system":
      content = <System owner={admin.id} />;
      break;
    case "content-health":
      content = <ContentHealth owner={admin.id} />;
      break;
  }
  return (
    <>
      <Heading title={title} />
      {content}
    </>
  );
}

type Row = Record<string, unknown>;
const labels: Record<string, string> = {
  username: "Benutzername",
  role: "Rolle",
  status: "Status",
  emailVerified: "E-Mail bestätigt",
  createdAt: "Erstellt",
  updatedAt: "Geändert",
  text: "Frage",
  category: "Kategorie",
  difficulty: "Schwierigkeit",
  target: "Profil",
  reason: "Begründung",
  priority: "Priorität",
  assigneeId: "Zuständig",
  type: "Typ",
  userId: "Konto-ID",
  resource: "Ressource",
  resourceId: "Ressourcen-ID",
  actorId: "Verantwortlich",
  action: "Aktion",
  rights: "Berechtigungen",
  name: "Name",
  children: "Unterkategorien",
  questions: "Fragen",
  approved: "Freigegeben",
  message: "Nachricht",
  title: "Titel",
  kind: "Typ",
};
function display(value: unknown): string {
  if (typeof value === "boolean") return value ? "Ja" : "Nein";
  if (typeof value === "string" || typeof value === "number")
    return String(value);
  if (value && typeof value === "object" && "name" in value)
    return String(value.name);
  if (value && typeof value === "object" && "username" in value)
    return String(value.username);
  return "–";
}
function Table({
  rows,
  columns,
  link,
  onSelect,
}: {
  rows: Row[];
  columns: string[];
  link?: string;
  onSelect?: (row: Row) => void;
}) {
  if (!rows.length) return <p className="admin-panel">Keine Einträge.</p>;
  return (
    <div
      className="admin-table"
      tabIndex={0}
      role="region"
      aria-label="Ergebnistabelle"
    >
      <table>
        <thead>
          <tr>
            {columns.map((key) => (
              <th scope="col" key={key}>
                {labels[key] ?? key}
              </th>
            ))}
            {(link || onSelect) && <th scope="col">Aktion</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={String(row.id ?? i)}>
              {columns.map((key) => (
                <td key={key}>{display(row[key])}</td>
              ))}
              {link && (
                <td>
                  <Link to={"/admin/" + link + "/" + String(row.id)}>
                    Details
                  </Link>
                </td>
              )}
              {onSelect && (
                <td>
                  <button type="button" onClick={() => onSelect(row)}>
                    Bearbeiten
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Feedback({ error }: { error?: string }) {
  return (
    <p role={error ? "alert" : "status"}>{error ?? "Daten werden geladen …"}</p>
  );
}
function Text({
  name,
  label,
  options,
  initial,
  type = "text",
  required = false,
}: {
  name: string;
  label: string;
  options?: readonly string[];
  initial?: string | number;
  type?: string;
  required?: boolean;
}) {
  return (
    <label>
      {label}
      {options ? (
        <select name={name} defaultValue={initial ?? ""} required={required}>
          {!required && <option value="">Alle</option>}
          {options.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      ) : (
        <input
          name={name}
          type={type}
          defaultValue={initial}
          required={required}
        />
      )}
    </label>
  );
}
function Fields({ data, keys }: { data: Row; keys: string[] }) {
  return (
    <dl className="admin-fields">
      {keys.map((key) => (
        <div key={key}>
          <dt>{labels[key] ?? key}</dt>
          <dd>{display(data[key])}</dd>
        </div>
      ))}
    </dl>
  );
}
function Records({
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
              ? "Aktionstyp"
              : "Suche"
          }
        />
        {filters}
        <button>Filtern</button>
      </form>
      {q.data ? (
        <>
          <Table
            rows={q.data.items}
            columns={columns}
            link={link ?? (path === "users" ? "users" : undefined)}
          />
          <nav className="admin-pager" aria-label="Ergebnisseiten">
            <button disabled={page === 1} onClick={() => setPage(page - 1)}>
              Zurück
            </button>
            <span>Seite {page}</span>
            <button
              disabled={!q.data.hasNext}
              onClick={() => setPage(page + 1)}
            >
              Weiter
            </button>
          </nav>
        </>
      ) : (
        <Feedback error={q.error} />
      )}
    </>
  );
}
function Dashboard({ owner }: { owner: string }) {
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
    emptyCategories: number;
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
        ].map(([key, value]) => (
          <div className="admin-panel" key={key}>
            <span>{key}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <section className="admin-panel">
        <h2>Betrieb und offene Arbeiten</h2>
        <Fields
          data={{
            Hauptkategorien: q.data.roots,
            "Aktive Kategorien ohne freigegebene Fragen":
              q.data.emptyCategories,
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
            "Aktive Kategorien ohne freigegebene Fragen",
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
        <h2>Registrierungen pro Tag (UTC)</h2>
        <ul className="admin-chart">
          {recent.map((day) => (
            <li key={day.day}>
              <span>{day.day}</span>
              <meter
                min={0}
                max={Math.max(1, ...recent.map((d) => d.registrations))}
                value={day.registrations}
              />
              <strong>{day.registrations}</strong>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Kontostatus</h2>
        <Table
          columns={["status", "emailVerified", "Konten"]}
          rows={accounts.map((a) => ({ ...a, Konten: a._count._all }))}
        />
      </section>
    </>
  );
}
function System({ owner }: { owner: string }) {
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
      <button onClick={q.reload}>Status prüfen</button>
    </section>
  ) : (
    <Feedback error={q.error} />
  );
}
function ContentHealth({ owner }: { owner: string }) {
  const q = useAdminQuery<{
    categories: Row[];
    statuses: { status: string; _count: { _all: number } }[];
  }>("content-health", owner);
  if (!q.data) return <Feedback error={q.error} />;
  return (
    <>
      <section>
        <h2>Redaktionsstand</h2>
        <Table
          columns={["status", "Fragen"]}
          rows={q.data.statuses.map((s) => ({
            status: s.status,
            Fragen: s._count._all,
          }))}
        />
      </section>
      <section>
        <h2>Fragen und Lücken pro aktiver Kategorie</h2>
        <Table
          columns={["name", "children", "questions", "approved"]}
          rows={q.data.categories}
        />
      </section>
    </>
  );
}
function Action({
  title,
  children,
  submit,
}: {
  title: string;
  children: ReactNode;
  submit: (data: FormData) => Promise<unknown>;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  async function run(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setStatus("");
    try {
      await submit(new FormData(event.currentTarget));
      setOpen(false);
      setStatus("Änderung gespeichert.");
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Änderung fehlgeschlagen.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setStatus("");
          setOpen(true);
        }}
      >
        {title}
      </button>
      {!open && status && <p role="status">{status}</p>}
      <Dialog
        open={open}
        close={() => {
          if (!busy) setOpen(false);
        }}
        title={title}
      >
        {open && (
          <form className="admin-form" onSubmit={(event) => void run(event)}>
            {children}
            {status && <p role="alert">{status}</p>}
            <button disabled={busy}>
              {busy ? "Wird gespeichert …" : "Bestätigen"}
            </button>
          </form>
        )}
      </Dialog>
    </>
  );
}
const dateValue = (data: FormData, key: string) =>
  data.get(key) ? new Date(String(data.get(key))).toISOString() : null;
function UserDetail({ admin }: { admin: AuthUser }) {
  const { id } = useParams();
  const q = useAdminQuery<{ user: Row; history: Row[]; events: Row[] | null }>(
    "users/" + id,
    admin.id,
  );
  if (!allowed(admin.role, "users.read"))
    return <Heading title="Zugriff verweigert" />;
  if (!q.data) return <Feedback error={q.error} />;
  const { user, history, events } = q.data;
  const profile = user.profile as Row | null;
  const choices: [string, string, AdminRight][] = [
    ["suspend", "Konto sperren", "users.suspend"],
    ["restore", "Sperre aufheben", "users.suspend"],
    ["disable", "Konto deaktivieren", "users.disable"],
    ["enable", "Konto reaktivieren", "users.disable"],
    ["revoke", "Sitzungen widerrufen", "users.sessions.revoke"],
    ["role", "Rolle ändern", "roles.manage"],
    ["note", "Interne Notiz hinzufügen", "moderation.manage"],
    ["clear-bio", "Beschreibung entfernen", "moderation.manage"],
    ["reset-name", "Anzeigenamen zurücksetzen", "moderation.manage"],
  ];
  const required: Record<string, string> = {
    suspend: "ACTIVE",
    restore: "SUSPENDED",
    disable: "ACTIVE",
    enable: "DISABLED",
    role: "ACTIVE",
  };
  return (
    <>
      <Heading title={String(user.username)} />
      <section className="admin-panel">
        <Fields
          data={{
            ...user,
            Anzeigename: profile?.displayName,
            Avatar: profile?.avatarRef,
          }}
          keys={[
            "id",
            "username",
            "Anzeigename",
            "Avatar",
            "role",
            "status",
            "emailVerified",
            "createdAt",
            "updatedAt",
            "suspendedUntil",
          ]}
        />
        <div className="admin-actions">
          {id !== admin.id &&
            user.status !== "ANONYMIZED" &&
            choices
              .filter(
                ([action, , right]) =>
                  allowed(admin.role, right) &&
                  (admin.role === "ADMIN" || user.role === "PLAYER") &&
                  (!required[action] || required[action] === user.status),
              )
              .map(([action, label]) => (
                <Action
                  key={action}
                  title={label}
                  submit={async (data) => {
                    await changeAdmin("users/" + id + "/actions", admin.id, {
                      action,
                      reason: data.get("reason"),
                      ...(action === "note"
                        ? {}
                        : { password: data.get("password") }),
                      ...(action === "role" ? { role: data.get("role") } : {}),
                      ...(dateValue(data, "until")
                        ? { until: dateValue(data, "until") }
                        : {}),
                    });
                    q.reload();
                  }}
                >
                  {action === "role" && (
                    <Text
                      name="role"
                      label="Neue Rolle"
                      options={["PLAYER", "EDITOR", "MODERATOR", "ADMIN"]}
                      initial={String(user.role)}
                      required
                    />
                  )}
                  {action === "suspend" && (
                    <Text
                      name="until"
                      label="Gesperrt bis (optional)"
                      type="datetime-local"
                    />
                  )}
                  <Text name="reason" label="Begründung" required />
                  {action !== "note" && (
                    <Text
                      name="password"
                      label="Dein Passwort"
                      type="password"
                      required
                    />
                  )}
                </Action>
              ))}
        </div>
      </section>
      {events && (
        <section>
          <h2>Sicherheitsereignisse</h2>
          <Table rows={events} columns={["type", "createdAt"]} />
        </section>
      )}
      <section>
        <h2>Administrative Historie</h2>
        <Table
          rows={history}
          columns={["action", "reason", "actorId", "createdAt"]}
        />
      </section>
    </>
  );
}
type Category = Row & {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  active: boolean;
  archivedAt: string | null;
  _count: {
    children: number;
    questions: number;
    rounds: number;
    playerPreferences: number;
  };
};
function Categories({ owner }: { owner: string }) {
  const q = useAdminQuery<{ items: Category[]; truncated: boolean }>(
    "categories",
    owner,
  );
  const [filter, setFilter] = useState("");
  if (!q.data) return <Feedback error={q.error} />;
  const { items, truncated } = q.data;
  const byParent = new Map<string | null, Category[]>();
  for (const row of items)
    byParent.set(row.parentId, [...(byParent.get(row.parentId) ?? []), row]);
  const matching = (item: Category) =>
    item.name.toLocaleLowerCase().includes(filter.toLocaleLowerCase()) ||
    item.slug.includes(filter.toLowerCase());
  const tree = (rows: Category[]): ReactNode => (
    <ul>
      {rows.map((row) => {
        const children = byParent.get(row.id);
        const label = (
          <Link to={"/admin/categories/" + row.id}>
            {row.name}{" "}
            <small>
              {row.archivedAt ? "Archiviert" : row.active ? "Aktiv" : "Inaktiv"}
            </small>
          </Link>
        );
        return (
          <li key={row.id}>
            {children?.length ? (
              <details>
                <summary>{label}</summary>
                {tree(children)}
              </details>
            ) : (
              label
            )}
          </li>
        );
      })}
    </ul>
  );
  return (
    <>
      <div className="admin-actions">
        <label>
          Baum durchsuchen
          <input value={filter} onChange={(e) => setFilter(e.target.value)} />
        </label>
        <CategoryEditor owner={owner} parents={items} reload={q.reload} />
      </div>
      {truncated && <p>Die Ansicht ist auf 2’000 Kategorien begrenzt.</p>}
      <section className="admin-tree" aria-label="Kategoriehierarchie">
        {filter ? (
          <ul>
            {items.filter(matching).map((row) => (
              <li key={row.id}>
                <Link to={"/admin/categories/" + row.id}>{row.name}</Link>
              </li>
            ))}
          </ul>
        ) : (
          tree(byParent.get(null) ?? [])
        )}
      </section>
    </>
  );
}
function CategoryDetail({ admin }: { admin: AuthUser }) {
  const { id } = useParams();
  const q = useAdminQuery<Category>("categories/" + id, admin.id);
  const parents = useAdminQuery<{ items: Category[] }>("categories", admin.id);
  if (!allowed(admin.role, "categories.read"))
    return <Heading title="Zugriff verweigert" />;
  if (!q.data) return <Feedback error={q.error} />;
  const item = q.data;
  return (
    <>
      <Heading title={item.name} />
      <section className="admin-panel">
        <Fields
          data={item}
          keys={[
            "slug",
            "description",
            "active",
            "archivedAt",
            "sortOrder",
            "themeColor",
            "iconRef",
          ]}
        />
        <h2>Abhängigkeiten</h2>
        <Fields
          data={item._count}
          keys={["children", "questions", "rounds", "playerPreferences"]}
        />
        {!item.archivedAt && allowed(admin.role, "categories.manage") && (
          <div className="admin-actions">
            {parents.data && (
              <CategoryEditor
                owner={admin.id}
                parents={parents.data.items.filter((row) => row.id !== id)}
                item={item}
                reload={q.reload}
              />
            )}
            <Action
              title="Kategorie archivieren"
              submit={async (data) => {
                await changeAdmin("categories/" + id + "/archive", admin.id, {
                  reason: data.get("reason"),
                });
                q.reload();
              }}
            >
              <p>
                Archivierung blendet die Kategorie öffentlich aus. Referenzen
                bleiben gespeichert. Unterkategorien müssen zuerst archiviert
                sein.
              </p>
              <Text name="reason" label="Begründung" required />
            </Action>
          </div>
        )}
      </section>
    </>
  );
}
function CategoryEditor({
  owner,
  parents,
  item,
  reload,
}: {
  owner: string;
  parents: Category[];
  item?: Category;
  reload: () => void;
}) {
  const [name, setName] = useState(item?.name ?? "");
  return (
    <Action
      title={item ? "Kategorie bearbeiten" : "Kategorie erstellen"}
      submit={async (data) => {
        const parent = String(data.get("parentId") ?? "");
        const body = {
          name: data.get("name"),
          slug: data.get("slug"),
          description: data.get("description"),
          parentId: parent || null,
          sortOrder: Number(data.get("sortOrder")),
          active: data.has("active"),
          iconRef: data.get("iconRef"),
          themeColor: data.get("themeColor"),
          reason: data.get("reason"),
        };
        await changeAdmin(
          item ? "categories/" + item.id : "categories",
          owner,
          body,
          item ? "patch" : "post",
        );
        reload();
      }}
    >
      <label>
        Name
        <input
          name="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <aside className="admin-panel">
        Kartenvorschau <strong>{name || "Kategorie"}</strong>
      </aside>
      <Text name="slug" label="Slug" initial={item?.slug} required />
      <Text
        name="description"
        label="Beschreibung"
        initial={String(item?.description ?? "")}
        required
      />
      <label>
        Übergeordnete Kategorie
        <select name="parentId" defaultValue={item?.parentId ?? ""}>
          <option value="">Hauptkategorie</option>
          {parents
            .filter((p) => !p.archivedAt)
            .map((row) => (
              <option key={row.id} value={row.id}>
                {row.name}
              </option>
            ))}
        </select>
      </label>
      <Text
        name="sortOrder"
        type="number"
        label="Sortierung"
        initial={Number(item?.sortOrder ?? 0)}
        required
      />
      <Text
        name="themeColor"
        type="color"
        label="Themenfarbe"
        initial={String(item?.themeColor ?? "#bba5ff")}
        required
      />
      <Text
        name="iconRef"
        label="Symbol"
        options={categoryIcons}
        initial={String(item?.iconRef ?? "globe")}
        required
      />
      <label>
        <input
          type="checkbox"
          name="active"
          defaultChecked={item?.active ?? true}
        />{" "}
        Aktiv
      </label>
      <Text name="reason" label="Begründung" required />
    </Action>
  );
}
function ReportDetail({ admin }: { admin: AuthUser }) {
  const { id } = useParams();
  const q = useAdminQuery<Row>("moderation/reports/" + id, admin.id);
  if (!allowed(admin.role, "moderation.manage"))
    return <Heading title="Zugriff verweigert" />;
  if (!q.data) return <Feedback error={q.error} />;
  const row = q.data;
  return (
    <>
      <Heading title="Profilmeldung" />
      <section className="admin-panel">
        <Fields
          data={row}
          keys={[
            "target",
            "reason",
            "detail",
            "status",
            "priority",
            "assigneeId",
            "decision",
            "createdAt",
          ]}
        />
        {Boolean(row.profile) && (
          <Fields
            data={row.profile as Row}
            keys={["displayName", "avatarRef", "bio"]}
          />
        )}
        {["OPEN", "ASSIGNED"].includes(String(row.status)) && (
          <Action
            title="Meldung bearbeiten"
            submit={async (data) => {
              await changeAdmin("moderation/reports/" + id, admin.id, {
                action: data.get("action"),
                reason: data.get("reason"),
                priority: Number(data.get("priority")),
                remove: data.get("remove"),
                updatedAt: row.updatedAt,
              });
              q.reload();
            }}
          >
            <Text
              name="action"
              label="Bearbeitung"
              options={["assign", "resolve", "reject"]}
              initial="assign"
              required
            />
            <Text
              name="priority"
              label="Priorität"
              options={["0", "1", "2"]}
              initial={String(row.priority)}
              required
            />
            <Text
              name="remove"
              label="Profilinhalt entfernen"
              options={["none", "bio", "name", "avatar"]}
              initial="none"
              required
            />
            <Text name="reason" label="Entscheidungsgrund" required />
          </Action>
        )}
      </section>
      <Table
        rows={row.history as Row[]}
        columns={["action", "reason", "actorId", "createdAt"]}
      />
    </>
  );
}
function Controls({ owner, section }: { owner: string; section: string }) {
  const q = useAdminQuery<Row>("settings", owner);
  if (!q.data) return <Feedback error={q.error} />;
  const row = q.data;
  const key =
    section === "settings"
      ? "registrations"
      : section === "features"
        ? "publicProfiles"
        : "maintenance";
  const title = {
    registrations: "Registrierung",
    publicProfiles: "Öffentliche Spielerprofile",
    maintenance: "Wartung",
  }[key];
  return (
    <section className="admin-panel">
      <h2>{title}</h2>
      <p>{row[key] ? "Aktiv" : "Deaktiviert"}</p>
      {key === "maintenance" && (
        <p>
          {display(row.message)} · Ende {display(row.until)}
        </p>
      )}
      {key === "publicProfiles" && (
        <p>Geplante Spielmodi behalten ihren technischen Entwicklungsstatus.</p>
      )}
      {key === "publicProfiles" && (
        <Table
          columns={["name", "Technischer Status"]}
          rows={modes.map((mode) => ({
            name: mode.title,
            "Technischer Status": availabilityLabels[mode.availability].label,
          }))}
        />
      )}
      <Action
        title={title + " ändern"}
        submit={async (data) => {
          await changeAdmin(
            "settings",
            owner,
            {
              key,
              enabled: data.get("enabled") === "true",
              password: data.get("password"),
              reason: data.get("reason"),
              ...(key === "maintenance"
                ? {
                    message: data.get("message"),
                    until: dateValue(data, "until"),
                  }
                : {}),
            },
            "patch",
          );
          q.reload();
        }}
      >
        <Text
          name="enabled"
          label="Aktiv"
          options={["true", "false"]}
          initial={String(row[key])}
          required
        />
        {key === "maintenance" && (
          <>
            <Text
              name="message"
              label="Wartungsmeldung"
              initial={String(row.message || "Wartungsarbeiten")}
              required
            />
            <Text
              name="until"
              label="Angekündigtes Ende"
              type="datetime-local"
            />
          </>
        )}
        <Text name="reason" label="Begründung" required />
        <Text name="password" label="Dein Passwort" type="password" required />
      </Action>
    </section>
  );
}
function Announcements({ owner }: { owner: string }) {
  const [page, setPage] = useState(1);
  const q = useAdminQuery<{ items: Row[]; hasNext: boolean }>(
    "announcements?page=" + page,
    owner,
  );
  const [entry, setEntry] = useState<Row>();
  const localDate = (value: unknown) =>
    typeof value === "string"
      ? new Date(+new Date(value) - new Date(value).getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16)
      : undefined;
  return (
    <>
      <Action
        key={String(entry?.id)}
        title={
          entry ? "Ausgewählte Ankündigung bearbeiten" : "Ankündigung erstellen"
        }
        submit={async (data) => {
          await changeAdmin(
            entry ? "announcements/" + String(entry.id) : "announcements",
            owner,
            {
              title: data.get("title"),
              message: data.get("message"),
              kind: data.get("kind"),
              priority: Number(data.get("priority")),
              status: data.get("status"),
              startsAt: dateValue(data, "startsAt"),
              endsAt: dateValue(data, "endsAt"),
              reason: data.get("reason"),
            },
            entry ? "patch" : "post",
          );
          q.reload();
        }}
      >
        <Text
          name="title"
          label="Titel"
          initial={String(entry?.title ?? "")}
          required
        />
        <Text
          name="message"
          label="Nachricht"
          initial={String(entry?.message ?? "")}
          required
        />
        <Text
          name="kind"
          label="Typ"
          options={["INFO", "UPDATE", "MAINTENANCE", "TECHNICAL", "IMPORTANT"]}
          initial={String(entry?.kind ?? "INFO")}
          required
        />
        <Text
          name="status"
          label="Status"
          options={["DRAFT", "PUBLISHED", "ARCHIVED"]}
          initial={String(entry?.status ?? "DRAFT")}
          required
        />
        <Text
          name="priority"
          label="Priorität"
          options={["0", "1", "2"]}
          initial={String(entry?.priority ?? 0)}
          required
        />
        <Text
          name="startsAt"
          label="Start"
          type="datetime-local"
          initial={localDate(entry?.startsAt)}
        />
        <Text
          name="endsAt"
          label="Ende"
          type="datetime-local"
          initial={localDate(entry?.endsAt)}
        />
        <Text name="reason" label="Begründung" required />
      </Action>
      {entry && (
        <button onClick={() => setEntry(undefined)}>Neue Ankündigung</button>
      )}
      {q.data ? (
        <>
          <Table
            rows={q.data.items}
            columns={["title", "kind", "priority", "status", "updatedAt"]}
            onSelect={setEntry}
          />
          <nav aria-label="Ergebnisseiten" className="admin-pager">
            <button disabled={page === 1} onClick={() => setPage(page - 1)}>
              Zurück
            </button>
            <span>Seite {page}</span>
            <button
              disabled={!q.data.hasNext}
              onClick={() => setPage(page + 1)}
            >
              Weiter
            </button>
          </nav>
        </>
      ) : (
        <Feedback error={q.error} />
      )}
    </>
  );
}
