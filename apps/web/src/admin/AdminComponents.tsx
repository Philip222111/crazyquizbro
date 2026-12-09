import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Dialog } from "../components/ui";

export function Heading({ title }: { title: string }) {
  return (
    <header className="admin-heading">
      <nav aria-label="Brotkrümel">
        <Link to="/admin">Verwaltung</Link>
      </nav>
      <h1>{title}</h1>
    </header>
  );
}
export type Row = Record<string, unknown>;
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
  result: "Ergebnis",
  requestId: "Request-ID",
  details: "Änderung",
  resourceId: "Ressourcen-ID",
  actorId: "Verantwortlich",
  action: "Aktion",
  rights: "Berechtigungen",
  name: "Name",
  children: "Unterkategorien",
  questions: "Fragen",
  currentVersions: "Aktuelle Fassungen",
  approved: "Freigegeben",
  published: "Veröffentlicht",
  message: "Nachricht",
  title: "Titel",
  kind: "Typ",
};
export function display(value: unknown): string {
  if (typeof value === "boolean") return value ? "Ja" : "Nein";
  if (typeof value === "string" || typeof value === "number")
    return String(value);
  if (value && typeof value === "object" && "name" in value)
    return String(value.name);
  if (value && typeof value === "object" && "username" in value)
    return String(value.username);
  return "–";
}
export function Table({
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
                <td key={key}>
                  {key === "details" &&
                  row[key] &&
                  typeof row[key] === "object" ? (
                    <details>
                      <summary>Änderung anzeigen</summary>
                      <code>{JSON.stringify(row[key])}</code>
                    </details>
                  ) : (
                    display(row[key])
                  )}
                </td>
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
export function Feedback({ error }: { error?: string }) {
  return (
    <p role={error ? "alert" : "status"}>{error ?? "Daten werden geladen …"}</p>
  );
}
export function Text({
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
  const id = useId();
  return (
    <div className="admin-field">
      <label htmlFor={id}>{label}</label>
      {options ? (
        <select
          id={id}
          name={name}
          defaultValue={initial ?? ""}
          required={required}
        >
          {!required && <option value="">Alle</option>}
          {options.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          defaultValue={initial}
          required={required}
        />
      )}
    </div>
  );
}
export function Fields({ data, keys }: { data: Row; keys: string[] }) {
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
export function Action({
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
export const dateValue = (data: FormData, key: string) =>
  data.get(key) ? new Date(String(data.get(key))).toISOString() : null;
