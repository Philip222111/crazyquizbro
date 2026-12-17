import { Link } from "react-router-dom";
import type { QueueState } from "@mindclash/shared/game";
import { useI18n } from "../i18n/LanguageProvider";
import { useAuthAction } from "../auth/AuthFields";
import { Button } from "../components/ui";
import { coreApi } from "./core-api";
import { QueueClock } from "./QueueClock";
import { useRead } from "./useRead";
import "./play-status.css";

export const queueInterval = (queue?: QueueState) =>
  queue?.status === "waiting" ? 2200 : 15000;

export function QueueNotice({
  account,
  queue,
  reload,
}: {
  account: string;
  queue?: QueueState;
  reload: () => void;
}) {
  const { t } = useI18n();
  const action = useAuthAction();
  if (!queue || queue.status === "idle") return null;
  if (queue.status === "matched")
    return (
      <aside className="play-status" role="status">
        <Link to={"/match/" + queue.matchId}>{t("Zur laufenden Partie")}</Link>
      </aside>
    );
  return (
    <aside className="play-status">
      <Link to={"/play?modus=" + queue.mode.toLowerCase()}>
        {t("Zur Suche")} ·{" "}
        {queue.mode === "RANKED" ? t("Ranked") : t("Unranked")}
      </Link>
      <QueueClock key={queue.expiresAt} expiresAt={queue.expiresAt} />
      <Button
        disabled={action.pending}
        variant="outline"
        onClick={() =>
          void action.run(async () => {
            await coreApi.cancel(account, new AbortController().signal);
            reload();
          })
        }
      >
        {t("Suche abbrechen")}
      </Button>
      {action.error && <span role="alert">{action.error}</span>}
    </aside>
  );
}
export function PlayStatus({
  account,
  duel,
}: {
  account: string;
  duel: boolean;
}) {
  const { t } = useI18n();
  const queue = useRead(
    (signal) => coreApi.queue(account, signal),
    duel ? "" : account,
    queueInterval,
  );
  const invites = useRead(
    (signal) => coreApi.invitationCount(account, signal),
    account,
    15000,
  );
  return (
    <>
      <QueueNotice
        account={account}
        queue={queue.value}
        reload={queue.reload}
      />
      {!!invites.value?.count && !invites.error && (
        <aside className="play-status">
          <Link to="/friends?tab=invites">
            {t("Einladungen · {count}", { count: invites.value.count })}
          </Link>
        </aside>
      )}
    </>
  );
}
