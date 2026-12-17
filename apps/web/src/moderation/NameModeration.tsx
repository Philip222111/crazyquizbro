import { ShieldCheck } from "lucide-react";
import { useRef, useState } from "react";
import { ApiClientError } from "../api-client";
import { Button, Dialog, Select, Tabs, Textarea } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { CaseList } from "./CaseList";
import { RuleList, ruleLabels } from "./RuleList";
import { namesApi, type Change } from "./names-api";
import "./names.css";

const actions = {
  confirm: "Verstoss bestätigen und umbenennen",
  reject: "Meldung ablehnen",
  undo: "Umbenennung rückgängig machen",
} as const;

function ConfirmChange({
  owner,
  change,
  dismiss,
}: {
  owner: string;
  change?: Change;
  dismiss: (saved: boolean) => void;
}) {
  const { t, label } = useI18n();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const close = (saved: boolean) => {
    setError("");
    dismiss(saved);
  };
  // The server replaces both fields when they identify the same name.
  const linked =
    change &&
    "item" in change &&
    change.item.displayName.normalize("NFKC").toLowerCase() ===
      change.item.username;
  const title =
    change &&
    ("rule" in change
      ? t(change.enabled ? "Begriff hinzufügen" : "Begriff entfernen")
      : t(actions[change.action]));
  return (
    <Dialog
      open={!!change}
      title={title || t("Bestätigen")}
      size="standard"
      close={() => {
        if (!pending) close(false);
      }}
    >
      {change && (
        <form
          className="ds-dialog-scroll names-stack"
          onSubmit={(event) => {
            event.preventDefault();
            if (pending) return;
            const form = new FormData(event.currentTarget);
            const reason = String(form.get("reason") ?? "")
              .trim()
              .replace(/\s+/gu, " ");
            if (reason.length < 5) {
              setError("Bitte gib eine Begründung mit 5 bis 300 Zeichen ein.");
              return;
            }
            setPending(true);
            setError("");
            void namesApi
              .change(
                owner,
                change,
                reason,
                form.has("field") ? String(form.get("field")) : undefined,
              )
              .then(
                () => close(true),
                (error: unknown) => {
                  setError(
                    error instanceof ApiClientError && error.kind === "response"
                      ? error.message
                      : "Änderung nicht bestätigt. Prüfe den aktuellen Stand vor dem nächsten Versuch.",
                  );
                },
              )
              .finally(() => setPending(false));
          }}
        >
          {"rule" in change ? (
            <p>
              {t(ruleLabels[change.rule.kind])} ·{" "}
              <strong>
                <bdi>{change.rule.term}</bdi>
              </strong>
            </p>
          ) : (
            <>
              <p>
                <strong>
                  <bdi>{change.item.displayName}</bdi>
                </strong>{" "}
                · @<bdi>{change.item.username}</bdi>
              </p>
              {change.action === "confirm" && (
                <Select
                  name="field"
                  label={t("Welcher Name verstösst gegen die Regeln?")}
                  required
                  defaultValue={linked ? "BOTH" : ""}
                >
                  <option value="" disabled>
                    {t("Auswählen")}
                  </option>
                  <option value="DISPLAY" disabled={linked}>
                    {t("Anzeigename")}
                  </option>
                  <option value="USERNAME" disabled={linked}>
                    {t("Benutzername")}
                  </option>
                  <option value="BOTH">{t("Beide Namen")}</option>
                </Select>
              )}
            </>
          )}
          <Textarea
            name="reason"
            label={t("Begründung")}
            hint={t("Bitte gib eine Begründung mit 5 bis 300 Zeichen ein.")}
            minLength={5}
            maxLength={300}
            rows={3}
            required
          />
          {error && <p role="alert">{label(error)}</p>}
          <div className="names-row">
            <Button
              variant="outline"
              disabled={pending}
              onClick={() => close(false)}
            >
              {t("Abbrechen")}
            </Button>
            <Button type="submit" loading={pending}>
              {title}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}

export default function NameModeration({
  owner,
  admin,
}: {
  owner: string;
  admin: boolean;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [selected, select] = useState(0);
  const [change, setChange] = useState<Change>();
  const [revision, setRevision] = useState(0);
  const [saved, setSaved] = useState(false);
  const notice = useRef<HTMLParagraphElement>(null);
  const title = t("Spielernamen moderieren");
  const panel = {
    owner,
    revision,
    request: (next: Change) => {
      setSaved(false);
      setChange(next);
    },
  };
  return (
    <>
      <Button
        variant="outline"
        onClick={() => {
          setSaved(false);
          select(0);
          setOpen(true);
        }}
      >
        <ShieldCheck aria-hidden size={18} />
        {title}
      </Button>
      <Dialog
        title={title}
        size="wide"
        open={open}
        close={() => {
          if (!change) setOpen(false);
        }}
      >
        {open && (
          <div className="ds-dialog-scroll names-panel">
            {saved && (
              <p role="status" tabIndex={-1} ref={notice}>
                {t("Änderung gespeichert.")}
              </p>
            )}
            <Tabs
              label={title}
              selectedIndex={selected}
              onSelect={(index) => {
                setSaved(false);
                select(index);
              }}
              tabs={[
                {
                  label: t("Offen"),
                  content: selected === 0 && (
                    <CaseList {...panel} closed={false} />
                  ),
                },
                {
                  label: t("Geschlossen"),
                  content: selected === 1 && <CaseList {...panel} closed />,
                },
                ...(admin
                  ? [
                      {
                        label: t("Namensregeln"),
                        content: selected === 2 && <RuleList {...panel} />,
                      },
                    ]
                  : []),
              ]}
            />
            <ConfirmChange
              owner={owner}
              change={change}
              dismiss={(success) => {
                setChange(undefined);
                if (success) {
                  setSaved(true);
                  setRevision((v) => v + 1);
                  requestAnimationFrame(() => notice.current?.focus());
                }
              }}
            />
          </div>
        )}
      </Dialog>
    </>
  );
}
