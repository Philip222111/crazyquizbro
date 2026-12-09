import { useI18n } from "../i18n/LanguageProvider";
import { useParams } from "react-router-dom";
import { allowed, type AdminRight, type AuthUser } from "@mindclash/shared";
import { changeAdmin, useAdminQuery } from "./admin-api";
import {
  Action,
  dateValue,
  Feedback,
  Fields,
  Heading,
  Table,
  Text,
  type Row,
} from "./AdminComponents";

export function UserDetail({ admin }: { admin: AuthUser }) {
  const { t } = useI18n();
  const { id } = useParams();
  const q = useAdminQuery<{ user: Row; history: Row[]; events: Row[] | null }>(
    "users/" + id,
    admin.id,
  );
  if (!allowed(admin.role, "users.read"))
    return <Heading title={t("Zugriff verweigert")} />;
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
                      label={t("Neue Rolle")}
                      options={["PLAYER", "EDITOR", "MODERATOR", "ADMIN"]}
                      initial={String(user.role)}
                      required
                    />
                  )}
                  {action === "suspend" && (
                    <Text
                      name="until"
                      label={t("Gesperrt bis (optional)")}
                      type="datetime-local"
                    />
                  )}
                  <Text name="reason" label={t("Begründung")} required />
                  {action !== "note" && (
                    <Text
                      name="password"
                      label={t("Dein Passwort")}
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
          <h2>{t("Sicherheitsereignisse")}</h2>
          <Table rows={events} columns={["type", "createdAt"]} />
        </section>
      )}
      <section>
        <h2>{t("Administrative Historie")}</h2>
        <Table
          rows={history}
          columns={["action", "reason", "details", "actorId", "createdAt"]}
        />
      </section>
    </>
  );
}
export function ReportDetail({ admin }: { admin: AuthUser }) {
  const { t } = useI18n();
  const { id } = useParams();
  const q = useAdminQuery<Row>("moderation/reports/" + id, admin.id);
  if (!allowed(admin.role, "moderation.manage"))
    return <Heading title={t("Zugriff verweigert")} />;
  if (!q.data) return <Feedback error={q.error} />;
  const row = q.data;
  return (
    <>
      <Heading title={t("Profilmeldung")} />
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
            title={t("Meldung bearbeiten")}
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
              label={t("Bearbeitung")}
              options={["assign", "resolve", "reject"]}
              initial="assign"
              required
            />
            <Text
              name="priority"
              label={t("Priorität")}
              options={["0", "1", "2"]}
              initial={String(row.priority)}
              required
            />
            <Text
              name="remove"
              label={t("Profilinhalt entfernen")}
              options={["none", "bio", "name", "avatar"]}
              initial="none"
              required
            />
            <Text name="reason" label={t("Entscheidungsgrund")} required />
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
