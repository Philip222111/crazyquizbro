import { useState } from "react";
import { useRead } from "../app/useRead";
import { Button, StatusBadge } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { LoadStatus, PageControls, type PanelProps } from "./common";
import { ruleLabels } from "./RuleList";
import { kinds, namesApi, type NameCase } from "./names-api";

const states = {
  OPEN: "Offen",
  REJECTED: "Abgelehnt",
  STALE: "Veraltet",
  RENAMED: "Umbenannt",
  UNDONE: "Rückgängig gemacht",
} as const;
const levels = ["Normal", "Vertiefte Prüfung", "Hohe Priorität"] as const;
const causes = {
  AUTO: "Automatisch",
  MODERATOR: "Moderation",
  SELF: "Eigene Änderung",
  UNDO: "Rückgängig gemacht",
} as const;

function Rule({ value }: { value: string }) {
  const { t } = useI18n();
  if (!value) return null;
  if (value === "REPORT") return t("Spielermeldung");
  if (value === "DEEP_REVIEW") return t("Vertiefte Prüfung");
  if (value === "MANUAL") return t("Moderation");
  const similar = value.startsWith("similar:");
  const raw = similar ? value.slice("similar:".length) : value;
  const kind = kinds.find((key) => raw.startsWith(key + ":"));
  return (
    <>
      {similar && <>{t("Ähnlicher Begriff")} · </>}
      {kind ? t(ruleLabels[kind]) : t("Regel")} ·{" "}
      <bdi>{kind ? raw.slice(kind.length + 1) : raw}</bdi>
    </>
  );
}

function History({ owner, id }: { owner: string; id: string }) {
  const { t, locale } = useI18n();
  const history = useRead(
    (signal) => namesApi.history(owner, id, signal),
    owner + id,
  );
  if (history.error || !history.value) return <LoadStatus {...history} />;
  return (
    <section className="names-history">
      <h5>{t("Namenshistorie")}</h5>
      <small>
        {t("Konto-ID")} · {id}
      </small>
      {history.value.length === 0 && <p>{t("Keine Einträge.")}</p>}
      {history.value.map((row) => (
        <div key={row.id}>
          <strong>{t(causes[row.kind])}</strong> ·{" "}
          <time dateTime={row.createdAt}>
            {new Date(row.createdAt).toLocaleString(locale)}
          </time>
          {row.oldDisplayName !== row.newDisplayName && (
            <p>
              {t("Anzeigename")} · <bdi>{row.oldDisplayName}</bdi> →{" "}
              <bdi>{row.newDisplayName}</bdi>
            </p>
          )}
          {row.oldUsername !== row.newUsername && (
            <p>
              {t("Benutzername")} · @<bdi>{row.oldUsername}</bdi> → @
              <bdi>{row.newUsername}</bdi>
            </p>
          )}
          <p>
            {t("Begründung")} ·{" "}
            {row.kind === "SELF" ? (
              t("Eigene Änderung")
            ) : row.kind === "AUTO" ? (
              t(
                row.reason === "POLICY_SCAN"
                  ? "Bestandsprüfung"
                  : "Spielermeldung",
              )
            ) : (
              <bdi>{row.reason}</bdi>
            )}
          </p>
          <small>
            <Rule value={row.rule} />
            {row.moderatorId && (
              <>
                {" "}
                · {t("Moderation")} · {row.moderatorId}
              </>
            )}
          </small>
        </div>
      ))}
    </section>
  );
}

function CaseRow({
  owner,
  item,
  request,
}: Pick<PanelProps, "owner" | "request"> & { item: NameCase }) {
  const { t, locale } = useI18n();
  const [expanded, toggle] = useState(false);
  return (
    <article className="names-stack names-case">
      <div className="names-row">
        <h4>
          <bdi>{item.displayName}</bdi>{" "}
          <small>
            @<bdi>{item.username}</bdi>
          </small>
        </h4>
        {item.status === "OPEN" ? (
          <StatusBadge
            tone={
              item.priority === 2
                ? "danger"
                : item.priority === 1
                  ? "warning"
                  : "neutral"
            }
          >
            {t(levels[item.priority])}
          </StatusBadge>
        ) : (
          <StatusBadge tone="info">{t(states[item.status])}</StatusBadge>
        )}
      </div>
      <div className="names-meta">
        <strong>
          {t("Meldende Konten")} · {item.reportCount}
        </strong>
        <span>
          {t("Version")} · {item.version}
        </span>
        <time dateTime={item.createdAt}>
          {new Date(item.createdAt).toLocaleString(locale)}
        </time>
      </div>
      {item.rule && (
        <p>
          <Rule value={item.rule} />
        </p>
      )}
      <div className="names-row">
        <Button
          variant="ghost"
          aria-expanded={expanded}
          onClick={() => toggle(!expanded)}
        >
          {t("Namenshistorie")}
        </Button>
        {item.status === "OPEN" && (
          <>
            <Button
              variant="outline"
              onClick={() => request({ action: "reject", item })}
            >
              {t("Ablehnen")}
            </Button>
            <Button
              variant="danger"
              onClick={() => request({ action: "confirm", item })}
            >
              {t("Umbenennen")}
            </Button>
          </>
        )}
        {item.status === "RENAMED" && item.canUndo && (
          <Button
            variant="outline"
            onClick={() => request({ action: "undo", item })}
          >
            {t("Umbenennung rückgängig machen")}
          </Button>
        )}
      </div>
      {expanded && <History owner={owner} id={item.targetId} />}
    </article>
  );
}

export function CaseList({
  owner,
  revision,
  closed,
  request,
}: PanelProps & { closed: boolean }) {
  const { t } = useI18n();
  const [page, go] = useState(1);
  const cases = useRead(
    (signal) => namesApi.cases(owner, closed, page, signal),
    [owner, closed, page, revision].join("/"),
  );
  if (cases.error || !cases.value) return <LoadStatus {...cases} />;
  return (
    <section className="names-stack">
      <PageControls
        page={page}
        go={go}
        total={cases.value.total}
        reload={cases.reload}
      />
      {cases.value.items.length === 0 && (
        <p role="status">{t("Keine Einträge.")}</p>
      )}
      {cases.value.items.map((item) => (
        <CaseRow
          key={item.id + item.updatedAt}
          owner={owner}
          item={item}
          request={request}
        />
      ))}
    </section>
  );
}
