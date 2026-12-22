import { useI18n } from "../i18n/LanguageProvider";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui";
import { errorLabel, uncertain } from "../match/api";
import { trainingApi } from "./api";

export function RepeatTraining({
  account,
  matchId,
}: {
  account: string;
  matchId: string;
}) {
  const { label: localizedMessage, t } = useI18n();
  const navigate = useNavigate();
  const request = useRef<string>(undefined);
  const pending = useRef<AbortController>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  useEffect(() => () => pending.current?.abort(), []);
  async function repeat() {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    request.current ??= crypto.randomUUID();
    setBusy(true);
    setError(undefined);
    try {
      const ack = await trainingApi.repeat(
        account,
        matchId,
        request.current,
        controller.signal,
      );
      if (!controller.signal.aborted) void navigate("/match/" + ack.matchId);
    } catch (failure) {
      if (!controller.signal.aborted) {
        setError(errorLabel(failure));
        if (!uncertain(failure)) request.current = undefined;
      }
    } finally {
      pending.current = undefined;
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  return (
    <>
      <Button disabled={busy} data-sound="launch" onClick={() => void repeat()}>
        {t("Noch einmal spielen")}
      </Button>
      {error && <p role="alert">{localizedMessage(error)}</p>}
    </>
  );
}
