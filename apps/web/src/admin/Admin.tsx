import { useI18n } from "../i18n/LanguageProvider";
import { LanguageSelect } from "../i18n/LanguageSelect";
import { PlayerProvider } from "../profiles/PlayerProvider";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { FactorGate } from "../auth/FactorGate";
import { lazy, Suspense, useRef, useState } from "react";
import { type ReactNode } from "react";
import { Link, NavLink, Route, Routes } from "react-router-dom";
import {
  Activity,
  ChartColumn,
  Flag,
  FolderTree,
  History,
  LayoutDashboard,
  Megaphone,
  Menu,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import {
  adminRights,
  allowed,
  type AdminRight,
  type AuthUser,
} from "@mindclash/shared";
import { AuthProvider, useAuth } from "../auth/AuthProvider";
import { Heading, Table, Text } from "./AdminComponents";
import { Records, Dashboard, System, ContentHealth } from "./AdminOverview";
import { UserDetail, ReportDetail } from "./AdminPeople";
import { Categories, CategoryDetail } from "./AdminCategories";
import { Announcements, Controls } from "./AdminPlatform";
import "./admin.css";
const QuestionsWorkspace = lazy(() => import("./questions/QuestionsWorkspace"));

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
      <PlayerProvider>
        <LanguageProvider>
          <AdminLayout />
        </LanguageProvider>
      </PlayerProvider>
    </AuthProvider>
  );
}
function AdminLayout() {
  const { t, label: localized } = useI18n();
  const { state } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const main = useRef<HTMLElement>(null);
  if (state.status === "initializing")
    return (
      <main className="admin-content" role="status">
        {t("Sitzung wird geprüft …")}
      </main>
    );
  if (
    state.status !== "authenticated" ||
    !allowed(state.user.role, "admin.dashboard.read")
  )
    return (
      <main className="admin-content">
        <h1>{t("Kein Administrationszugriff")}</h1>
        {state.status === "guest" && (
          <Link to="/login?weiter=%2Fadmin">{t("Anmelden")}</Link>
        )}{" "}
        <Link to="/">{t("Zur Plattform")}</Link>
      </main>
    );
  const admin = state.user;
  return (
    <FactorGate key={admin.id} owner={admin.id}>
      <div className="admin-app">
        <aside className="admin-sidebar">
          <div className="admin-sidebar-header">
            <Link to="/admin" className="admin-brand">
              <img src="/favicon.svg" alt="" /> MINDCLASH
            </Link>
            <button
              type="button"
              className="admin-nav-toggle"
              aria-expanded={menuOpen}
              aria-controls="admin-navigation"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <Menu size={18} aria-hidden="true" /> {t("Verwaltung")}
            </button>
          </div>
          <nav id="admin-navigation" aria-label={t("Verwaltung")} data-open={menuOpen}>
            {pages
              .filter(([, , , right]) => allowed(admin.role, right))
              .map(([path, label, Icon]) => (
                <NavLink
                  key={path}
                  end={!path}
                  to={"/admin" + (path ? "/" + path : "")}
                  onClick={(event) => {
                    if (!menuOpen || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    setMenuOpen(false);
                    requestAnimationFrame(() => main.current?.focus());
                  }}
                >
                  <Icon size={17} aria-hidden="true" />
                  {localized(label)}
                </NavLink>
              ))}
          </nav>
        </aside>
        <div className="admin-workspace">
          <header className="admin-header">
            <LanguageSelect />
            <Link to="/">{t("Zur Plattform")}</Link>
            <span>
              {admin.displayName} · {localized(admin.role)}
            </span>
          </header>
          <main className="admin-content" ref={main} tabIndex={-1}>
            <Routes>
              {pages.map(([path, title, , right]) => (
                <Route
                  key={path}
                  path={path === "questions" ? "questions/*" : path || "/"}
                  element={
                    <AdminPage
                      key={path}
                      admin={admin}
                      title={localized(title)}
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
                element={
                  <Heading title={t("Administrationsseite nicht gefunden")} />
                }
              />
            </Routes>
          </main>
        </div>
      </div>
    </FactorGate>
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
  const { t } = useI18n();
  if (!allowed(admin.role, right))
    return <Heading title={t("Zugriff verweigert")} />;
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
                label={t("Rolle")}
                options={["PLAYER", "EDITOR", "MODERATOR", "ADMIN"]}
              />
              <Text
                name="status"
                label={t("Status")}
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
                label={t("E-Mail bestätigt")}
                options={["true", "false"]}
              />
              <Text
                name="sort"
                label={t("Reihenfolge")}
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
      return (
        <Suspense
          fallback={<p role="status">{t("Fragenverwaltung wird geladen …")}</p>}
        >
          <QuestionsWorkspace admin={admin} />
        </Suspense>
      );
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
              label={t("Status")}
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
                  "result",
                  "details",
                  "requestId",
                  "actorId",
                  "reason",
                  "createdAt",
                ]
          }
          filters={
            <>
              <Text name="from" label={t("Von")} type="datetime-local" />
              <Text name="to" label={t("Bis")} type="datetime-local" />
              <Text name="actorId" label={t("Konto-ID")} />
              {path === "audit-log" && (
                <>
                  <Text name="resource" label={t("Ressource")} />
                  <Text
                    name="result"
                    label={t("Ergebnis")}
                    options={["SUCCEEDED", "REJECTED", "FAILED"]}
                  />
                </>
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
