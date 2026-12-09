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
export function Announcements({ owner }: { owner: string }) {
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
