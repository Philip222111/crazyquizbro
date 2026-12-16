import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { Locale } from "@mindclash/shared";
import type { PublicShow } from "@mindclash/shared/quizshow";
import { Button, Card } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { errorLabel, uncertain } from "../match/api";
import { ApiClientError } from "../api-client";
import { coreApi } from "../app/core-api";
import { QuestionLanguageField, useQuestionLanguage } from "../app/QuestionLanguage";
import { showApi } from "./api";

export function PyramidEntry({
  account,
  initialCode,
}: {
  account: string;
  initialCode: string | null;
}) {
  const { t, label } = useI18n();
  const questions = useQuestionLanguage(account, "pyramid");
  const { language } = questions;
  const navigate = useNavigate();
  const [code, setCode] = useState(initialCode ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [directory, setDirectory] = useState<{
    rooms: PublicShow[];
    resume: string | null;
  }>();
  const [reload, setReload] = useState(0);
  const pending = useRef<AbortController>(undefined);
  const request = useRef<{ id: string; language: Locale }>(undefined);
  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => {
    const controller = new AbortController();
    void showApi
      .list(account, controller.signal)
      .then(setDirectory, (failure: unknown) => {
        if (!controller.signal.aborted) setError(errorLabel(failure));
      });
    return () => controller.abort();
  }, [account, reload]);
  async function enter(target?: { code: string } | { id: string }) {
    if (pending.current) return;
    const requestId = request.current?.language === language
      ? request.current.id
      : crypto.randomUUID();
    if (!target) request.current = { id: requestId, language };
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError("");
    try {
      const room = target
        ? await showApi.join(account, target, controller.signal)
        : await showApi.create(
            account,
            requestId,
            controller.signal,
            language,
          );
      if (!controller.signal.aborted) void navigate("/quizshow/" + room.roomId);
    } catch (failure) {
      if (!uncertain(failure)) request.current = undefined;
      if (controller.signal.aborted) return;
      if (
        target &&
        "code" in target &&
        failure instanceof ApiClientError &&
        failure.status === 404
      ) {
        try {
          const legacy = await coreApi.join(
            account,
            target.code,
            controller.signal,
          );
          if (!controller.signal.aborted)
            void navigate("/match/" + legacy.matchId);
          return;
        } catch (legacyError) {
          if (!controller.signal.aborted) setError(errorLabel(legacyError));
        }
      } else setError(errorLabel(failure));
    } finally {
      pending.current = undefined;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return (
    <Card className="core-panel core-setup">
      <div className="core-setup-head">
        <h2>{t("Pyramide")}</h2>
        <p>{t("15 Stufen · 1 bis 10 Spieler")}</p>
      </div>
      <p>
        {t(
          "Beantworte jede Frage für dich. Sichere deine Stufe oder spiele weiter um den Jackpot.",
        )}
      </p>
      <fieldset className="core-form" disabled={busy}>
        <QuestionLanguageField selection={questions} />
      </fieldset>
      <div className="ds-actions">
        <Button disabled={busy || questions.checking} onClick={() => void enter()}>
          {t("Lobby erstellen")}
        </Button>
        {directory?.resume && (
          <Link
            className="ds-button ds-button--outline"
            to={"/quizshow/" + directory.resume}
          >
            {t("Zurück zur Lobby")}
          </Link>
        )}
      </div>
      <form
        className="core-filter"
        onSubmit={(event) => {
          event.preventDefault();
          void enter({ code });
        }}
      >
        <label>
          {t("Lobby-Code")}
          <input
            required
            value={code}
            maxLength={10}
            pattern="[A-F0-9]{10}"
            autoComplete="off"
            onChange={(event) => setCode(event.target.value.toUpperCase())}
          />
        </label>
        <Button type="submit" variant="outline" disabled={busy}>
          {t("Lobby beitreten")}
        </Button>
      </form>
      <div className="ds-actions">
        <h3>{t("Öffentliche Lobbys")}</h3>
        <Button
          variant="ghost"
          onClick={() => {
            setError("");
            setReload(reload + 1);
          }}
        >
          {t("Erneut laden")}
        </Button>
      </div>
      {directory &&
        (directory.rooms.length ? (
          <ul className="show-directory">
            {directory.rooms.map((room) => (
              <li key={room.id}>
                <span>
                  {room.host} · {room.players}/{room.capacity} ·{" "}
                  {room.language.toUpperCase()}
                </span>
                <Button
                  variant="outline"
                  disabled={busy || room.players >= room.capacity}
                  onClick={() => void enter({ id: room.id })}
                >
                  {t("Lobby beitreten")}
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p>{t("Keine offenen Lobbys.")}</p>
        ))}
      {error && <p role="alert">{label(error)}</p>}
    </Card>
  );
}
