import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { Locale } from "@mindclash/shared";
import type { PublicShow } from "@mindclash/shared/quizshow";
import { Button, Card } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { errorLabel, uncertain } from "../match/api";
import { LockKeyhole, Globe2, RefreshCw, Users } from "lucide-react";
import { JoinCard, JoinShortcut, LobbyArt } from "../lobby/Entry";
import { ApiClientError } from "../api-client";
import { coreApi } from "../app/core-api";
import {
  QuestionLanguageField,
  useQuestionLanguage,
} from "../app/QuestionLanguage";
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
  const [isPublic, setPublic] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [directory, setDirectory] = useState<{
    rooms: PublicShow[];
    resume: string | null;
  }>();
  const [reload, setReload] = useState(0);
  const pending = useRef<AbortController>(undefined);
  const request = useRef<{ id: string; language: Locale; isPublic: boolean }>(
    undefined,
  );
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
    const requestId =
      request.current?.language === language &&
      request.current.isPublic === isPublic
        ? request.current.id
        : crypto.randomUUID();
    if (!target) request.current = { id: requestId, language, isPublic };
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
            isPublic,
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
    <Card className="core-panel core-setup lobby-entry">
      <div className="core-setup-head">
        <h2>{t("Pyramide")}</h2>
        <p>{t("15 Stufen · 1 bis 10 Spieler")}</p>
      </div>
      <p>
        {t(
          "Beantworte jede Frage für dich. Sichere deine Stufe oder spiele weiter um den Jackpot.",
        )}
      </p>
      {directory?.resume && (
        <Link className="resume-room" to={"/quizshow/" + directory.resume}>
          {t("Zurück zur Lobby")} →
        </Link>
      )}
      <div className="entry-grid" data-invite={!!initialCode}>
        {!initialCode && <JoinShortcut />}
        <section className="entry-tile">
          <LobbyArt mode="pyramid" />
          <h3>{t("Lobby erstellen")}</h3>
          <fieldset className="core-form" disabled={busy}>
            <QuestionLanguageField selection={questions} />
            <div className="entry-visibility">
              <button
                type="button"
                aria-pressed={!isPublic}
                onClick={() => setPublic(false)}
              >
                <LockKeyhole size={17} aria-hidden />
                {t("Privat")}
              </button>
              <button
                type="button"
                aria-pressed={isPublic}
                onClick={() => setPublic(true)}
              >
                <Globe2 size={17} aria-hidden />
                {t("Öffentlich")}
              </button>
            </div>
          </fieldset>
          <Button
            disabled={busy || questions.checking}
            onClick={() => void enter()}
          >
            {t("Lobby erstellen")}
          </Button>
        </section>
        <JoinCard
          mode="pyramid"
          initial={initialCode}
          busy={busy}
          join={(code) => void enter({ code })}
        />
      </div>
      <section className="entry-directory">
        <header>
          <h3>
            <Users size={21} aria-hidden />
            {t("Öffentliche Lobbys")}
          </h3>
          <Button
            variant="ghost"
            onClick={() => {
              setError("");
              setDirectory(undefined);
              setReload((n) => n + 1);
            }}
          >
            <RefreshCw size={17} aria-hidden />
            {t("Erneut laden")}
          </Button>
        </header>
        {!directory && !error && <p role="status">{t("Wird geladen …")}</p>}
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
      </section>
      {error && <p role="alert">{label(error)}</p>}
    </Card>
  );
}
