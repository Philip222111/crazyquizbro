import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  SlidersHorizontal,
  Layers,
  Timer,
  Bot,
} from "lucide-react";
import {
  coreTrainingDifficulties,
  trainingConfigSchema,
} from "@mindclash/shared/training";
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
  const language = openTriviaOnly ? "en" : locale;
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

  async function start() {
    if (player === null) return;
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
      if (!controller.signal.aborted) void navigate("/match/" + match.matchId);
    } catch (error) {
      if (!uncertain(error)) request.current = null;
      throw error;
    }
  }
  return (
    <div className="quick-play">
      <span id="quick-rules">
        <span>
          <Layers />5 {t("Fragen")}
        </span>
        <span>
          <Timer />
          15 {t("s")}
        </span>
        <span>
          <Bot />
          {t("Bot-Duell")}
        </span>
      </span>
      <button
        type="button"
        className="ds-button ds-button--primary"
        aria-describedby="quick-rules"
        disabled={busy || action.pending || player === null}
        onClick={() => void action.run(start)}
      >
        {action.pending ? t("Wird geladen …") : t("Duell starten")}{" "}
        <ArrowRight aria-hidden />
      </button>
      {action.error && <p role="alert">{action.error}</p>}
      <Link to="/play">
        <SlidersHorizontal size={15} aria-hidden="true" />
        {t("Modus wechseln")}
      </Link>
      {(openTriviaOnly || (import.meta.env.VITE_PUBLIC_TRIAL === "true" && language === "en")) && (
        <OpenTriviaCredit language={nativeNames.en} />
      )}
    </div>
  );
}
