import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Play, Gamepad2, Shield, Timer, Bot } from "lucide-react";
import {
  coreTrainingDifficulties,
  trainingConfigSchema,
} from "@mindclash/shared/training";
import { ApiClientError } from "../api-client";
import { useTrainingAvailability } from "./useTrainingAvailability";
import { trainingConfig, trainingSelection } from "./trainingSelection";
import { useAuth } from "../auth/AuthProvider";
import { useAuthAction } from "../auth/AuthFields";
import { authApi } from "../auth/auth-api";
import { useI18n } from "../i18n/LanguageProvider";
import { trainingApi } from "../training/api";
import { uncertain } from "../match/api";
import { nativeNames } from "../i18n/messages";
import { OpenTriviaCredit } from "./QuestionLanguage";

const openTriviaOnly = import.meta.env.VITE_OPENTDB_ONLY === "true";

export function QuickPlay() {
  const { state, authenticated } = useAuth();
  const { locale, t, busy } = useI18n();
  const language = locale;
  const navigate = useNavigate();
  const action = useAuthAction();
  const active = useRef<AbortController | null>(null);
  const request = useRef<{ key: string; id: string } | null>(null);
  useEffect(() => () => active.current?.abort(), []);
  const player =
    state.status === "authenticated"
      ? state.user
      : state.status === "guest"
        ? state.trainingPlayer
        : null;

  const [firstVisit] = useState(() => {
    try {
      return localStorage.getItem("mindclash.playedQuick") !== "1";
    } catch {
      return true;
    }
  });
  const [insufficient, setInsufficient] = useState<string>();
  const needsAlternative =
    !!player && insufficient === player.id + "/" + language;
  const fallback = useTrainingAvailability(
    player?.id ?? "",
    needsAlternative
      ? trainingConfig(
          trainingSelection(undefined, {
            topic: null,
            opponent: null,
            mastery: false,
            quickFallback: true,
          }),
          "bots",
          language,
        )
      : undefined,
  );

  async function start() {
    if (player === null) return;
    setInsufficient(undefined);
    const controller = new AbortController();
    active.current = controller;
    const user = player ?? (await authApi.guest());
    if (!player) authenticated(user);
    if (controller.signal.aborted) return;
    const key = user.id + "/" + language;
    if (request.current?.key !== key)
      request.current = { key, id: crypto.randomUUID() };
    try {
      const match = await trainingApi.start(
        user.id,
        trainingConfigSchema.parse({
          autoStart: true,
          trainingMode: "BOT_DUEL",
          questionCount: 5,
          language,
          answerMs: 15000,
          difficulties: coreTrainingDifficulties.normal,
          bots: [{ personality: null, difficulty: "ROOKIE" }],
        }),
        request.current.id,
        controller.signal,
      );
      if (!controller.signal.aborted) {
        try {
          localStorage.setItem("mindclash.playedQuick", "1");
        } catch {
          /* Keep showing full rules. */
        }
        void navigate("/match/" + match.matchId);
      }
    } catch (error) {
      if (!uncertain(error)) request.current = null;
      if (
        !controller.signal.aborted &&
        error instanceof ApiClientError &&
        error.code === "GAME_POOL_INSUFFICIENT"
      )
        setInsufficient(key);
      throw error;
    }
  }
  return (
    <div className="quick-play">
      <span id="quick-rules">
        <span>
          <Bot aria-hidden />
          {firstVisit
            ? t("5 Quizfragen gegen einen Bot")
            : "5 " + t("Fragen") + " · " + t("Bot-Duell")}
        </span>
        <span>
          <Timer aria-hidden />
          {t("15 s pro Frage")}
        </span>
        <span>
          <Shield aria-hidden />
          {t("Ohne Rangpunkte")}
        </span>
      </span>
      <button
        type="button"
        className="ds-button ds-button--primary ds-button--lg"
        aria-describedby="quick-rules"
        disabled={busy || action.pending || player === null}
        data-sound="launch"
        onClick={() => void action.run(start)}
      >
        <Play aria-hidden size={21} />
        {action.pending ? t("Wird geladen …") : t("Duell starten")}{" "}
        <ArrowRight aria-hidden />
      </button>
      {action.error && <p role="alert">{action.error}</p>}
      {needsAlternative && (fallback.available ?? 0) >= 5 && (
        <Link
          className="ds-button ds-button--outline"
          to="/play?modus=training&goal=quick"
        >
          {t("5 Fragen · Alle Stufen")}
        </Link>
      )}
      <Link className="ds-button ds-button--outline" to="/play">
        <Gamepad2 size={19} aria-hidden="true" />
        {t("Modus wechseln")}
      </Link>
      {(openTriviaOnly || import.meta.env.VITE_PUBLIC_TRIAL === "true") && (
        <div className="quick-credit">
          {language === "en" && <OpenTriviaCredit language={nativeNames.en} />}
        </div>
      )}
    </div>
  );
}
