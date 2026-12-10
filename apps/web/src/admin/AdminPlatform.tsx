import { useI18n } from "../i18n/LanguageProvider";
import { useState } from "react";
import { modes } from "../app/catalog";
import { availabilityLabels } from "../app/availability";
import { changeAdmin, useAdminQuery } from "./admin-api";
import {
  Action,
  dateValue,
  display,
  Feedback,
  Table,
  Text,
  type Row,
} from "./AdminComponents";

export function Controls({
  owner,
  section,
}: {
  owner: string;
  section: string;
}) {
  const { t, label, locale } = useI18n();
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
      <h2>{label(title)}</h2>
      <p>{row[key] ? t("Aktiv") : t("Deaktiviert")}</p>
      {key === "maintenance" && (
        <p>
          {display(row.message)} {t("· Ende")}{" "}
          {typeof row.until === "string" &&
          Number.isFinite(Date.parse(row.until))
            ? new Date(row.until).toLocaleString(locale)
            : display(row.until)}
        </p>
      )}
      {key === "publicProfiles" && (
        <p>
          {t(
            "Geplante Spielmodi behalten ihren technischen Entwicklungsstatus.",
          )}
        </p>
      )}
      {key === "publicProfiles" && (
        <Table
          columns={["name", "Technischer Status"]}
          rows={modes.map((mode) => ({
            name: label(mode.title),
            "Technischer Status": label(
              availabilityLabels[mode.availability].label,
            ),
          }))}
        />
      )}
      <Action
        title={t("{title} ändern", { title })}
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
          label={t("Aktiv")}
          options={["true", "false"]}
          initial={String(row[key])}
          required
        />
        {key === "maintenance" && (
          <>
            <Text
              name="message"
              label={t("Wartungsmeldung")}
              initial={String(row.message || "Wartungsarbeiten")}
              required
            />
            <Text
              name="until"
              label={t("Angekündigtes Ende")}
              type="datetime-local"
            />
          </>
        )}
        <Text name="reason" label={t("Begründung")} required />
        <Text
          name="password"
          label={t("Dein Passwort")}
          type="password"
          required
        />
      </Action>
    </section>
  );
}
export function Announcements({ owner }: { owner: string }) {
  const { t } = useI18n();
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
          entry
            ? t("Ausgewählte Ankündigung bearbeiten")
            : t("Ankündigung erstellen")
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
          label={t("Titel")}
          initial={String(entry?.title ?? "")}
          required
        />
        <Text
          name="message"
          label={t("Nachricht")}
          initial={String(entry?.message ?? "")}
          required
        />
        <Text
          name="kind"
          label={t("Typ")}
          options={["INFO", "UPDATE", "MAINTENANCE", "TECHNICAL", "IMPORTANT"]}
          initial={String(entry?.kind ?? "INFO")}
          required
        />
        <Text
          name="status"
          label={t("Status")}
          options={["DRAFT", "PUBLISHED", "ARCHIVED"]}
          initial={String(entry?.status ?? "DRAFT")}
          required
        />
        <Text
          name="priority"
          label={t("Priorität")}
          options={["0", "1", "2"]}
          initial={String(entry?.priority ?? 0)}
          required
        />
        <Text
          name="startsAt"
          label={t("Start")}
          type="datetime-local"
          initial={localDate(entry?.startsAt)}
        />
        <Text
          name="endsAt"
          label={t("Ende")}
          type="datetime-local"
          initial={localDate(entry?.endsAt)}
        />
        <Text name="reason" label={t("Begründung")} required />
      </Action>
      {entry && (
        <button onClick={() => setEntry(undefined)}>
          {t("Neue Ankündigung")}
        </button>
      )}
      {q.data ? (
        <>
          <Table
            rows={q.data.items}
            columns={["title", "kind", "priority", "status", "updatedAt"]}
            onSelect={setEntry}
          />
          <nav aria-label={t("Ergebnisseiten")} className="admin-pager">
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
