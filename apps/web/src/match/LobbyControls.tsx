import { ShareCode } from "../lobby/Room";
import { useRead } from "../app/useRead";
import { useNavigate } from "react-router-dom";
import { useAuthAction } from "../auth/AuthFields";
import { coreApi } from "../app/core-api";
import { Button } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";

export function LobbyControls({
  account,
  matchId,
  pyramid,
}: {
  account: string;
  matchId: string;
  pyramid: boolean;
}) {
  const { t, label } = useI18n();
  const lobby = useRead(
    (signal) => coreApi.lobby(account, matchId, signal),
    account + matchId,
  );
  if (lobby.error)
    return (
      <p role="alert">
        {label(lobby.error)}{" "}
        <Button onClick={lobby.reload}>{t("Erneut laden")}</Button>
      </p>
    );
  if (!lobby.value) return <p role="status">{t("Wird geladen …")}</p>;
  return (
    <ShareCode
      code={lobby.value.code}
      mode={pyramid ? "pyramid" : "unranked"}
    />
  );
}

export function Rematch({
  account,
  matchId,
  ranked = false,
}: {
  account: string;
  matchId: string;
  ranked?: boolean;
}) {
  const { t, label } = useI18n();
  const navigate = useNavigate();
  const action = useAuthAction();
  return (
    <>
      <Button
        data-sound="launch"
        variant={ranked ? "outline" : "primary"}
        disabled={action.pending}
        onClick={() =>
          void action.run(async () => {
            const next = await coreApi.rematch(
              account,
              matchId,
              new AbortController().signal,
            );
            void navigate("/match/" + next.matchId);
          })
        }
      >
        {t(ranked ? "Rückkampf ohne Wertung" : "Rückkampf")}
      </Button>
      {action.error && <p role="alert">{label(action.error)}</p>}
    </>
  );
}
