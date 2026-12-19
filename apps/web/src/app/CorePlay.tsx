import { SignInActions } from "./SignInActions";
import { usePanelFade } from "../design-system/usePageFeedback";
import { ModeSummary } from "./CoreOnlinePages";
import { playMode } from "./playMode";
import { useEffect, useRef, useState } from "react";
import { LocalPlay } from "./LocalPlay";
import { ModeGallery, ModeHeading, ModeTip, modes } from "./ModeGallery";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { useAuthAction } from "../auth/AuthFields";
import { authApi } from "../auth/auth-api";
import { Button, Card } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { playAccess } from "../i18n/playAccess";
import { useCoreFeatures } from "./CoreFeatures";
import { OnlinePlay } from "./OnlinePlay";
import { PyramidEntry } from "../quizshow/PyramidEntry";
import "../dashboard/dashboard.css";
import "../dashboard/modes.css";
import "./core.css";
import "./play-art.css";

export default function CorePlay() {
  const { t, label, locale } = useI18n();
  const [params] = useSearchParams();
  const features = useCoreFeatures();
  const { state, authenticated, refresh } = useAuth();
  const guestStart = useAuthAction();
  const [returning] = useState(() => {
    try {
      return localStorage.getItem("mindclash.hasAccount") === "1";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    if (state.status === "authenticated") {
      try {
        localStorage.setItem("mindclash.hasAccount", "1");
      } catch {
        /* No persistent sign-in preference. */
      }
    }
  }, [state.status]);
  const guest = state.status === "guest" ? state.trainingPlayer : undefined;
  const topic = params.get("welt");
  const request = {
    topic,
    mastery: params.get("goal") === "bonus",
    quickFallback: params.get("goal") === "quick",
    botsOnly: params.get("goal") === "bots",
    opponent: params.get("bot"),
  };
  const mode = playMode(
    params,
    state.status === "guest" && features.training && !features.online,
  );
  const code = params.get("code");
  const format = params.get("format");
  const next = new URLSearchParams();
  if (mode) next.set("modus", mode);
  if (request.quickFallback) next.set("goal", "quick");
  if (request.botsOnly) next.set("goal", "bots");
  if (request.mastery) next.set("goal", "bonus");
  if (request.opponent) next.set("bot", request.opponent);
  if (topic) next.set("welt", topic);
  if (code) next.set("code", code);
  if (format) next.set("format", format);
  const online = mode !== "training";
  const usable = mode && (online ? features.online : features.training);
  const fadePanel = usePanelFade(mode);
  const trainingPlayer = state.status === "authenticated" ? state.user : guest;
  const trainingReady = mode === "training" && !!trainingPlayer;
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (mode && usable) panel.current?.focus();
  }, [mode, usable, trainingReady]);
  return (
    <article className="core-page core-play" data-overview={!usable}>
      <ModeHeading key={mode} selected={usable ? mode : undefined} />
      <div
        ref={fadePanel}
        className="core-play-layout"
        data-configured={Boolean(usable)}
      >
        {(features.online || features.training) && (
          <ModeGallery selected={usable ? mode : undefined} />
        )}
        {features.checking && <p role="status">{t("Wird geladen …")}</p>}
        {features.failed && (
          <p role="alert">
            {t("Die Spielmodi konnten nicht geladen werden.")}{" "}
            {usable && t("Letzter bestätigter Stand.")}{" "}
            <Button
              variant="outline"
              disabled={features.checking}
              onClick={features.reload}
            >
              {t("Erneut laden")}
            </Button>
          </p>
        )}
        {!features.checking &&
          !features.failed &&
          !features.training &&
          !features.online && (
            <p role="status">
              {t("Derzeit sind keine Spielmodi freigeschaltet.")}
            </p>
          )}
        {usable && (
          <div
            className="core-configuration"
            data-game={mode}
            tabIndex={-1}
            ref={panel}
          >
            {state.status === "initializing" ? (
              <p role="status">{t("Sitzung wird geprüft.")}</p>
            ) : mode === "training" && trainingPlayer ? (
              <LocalPlay
                key={trainingPlayer.id + JSON.stringify(request)}
                account={trainingPlayer.id}
                request={request}
              />
            ) : state.status !== "authenticated" ? (
              <Card className="core-panel core-setup mode-entry">
                {(mode === "ranked" || mode === "unranked") && (
                  <ModeSummary mode={mode} />
                )}
                <h2>
                  {label(modes.find(([id]) => id === mode)?.[1] ?? "Spielen")}
                </h2>
                <p>
                  {label(modes.find(([id]) => id === mode)?.[2] ?? "Spielen")}
                </p>
                {state.status === "error" ? (
                  <>
                    <p role="alert">
                      {t("Die Sitzung konnte nicht geprüft werden.")}
                    </p>
                    <Button onClick={() => void refresh()}>
                      {t("Erneut prüfen")}
                    </Button>
                  </>
                ) : (
                  <SignInActions
                    guestFirst={mode === "training" && !returning}
                    returnTo={"/play?" + next}
                    message={
                      online ? t("Melde dich an, um zu spielen.") : undefined
                    }
                  >
                    {mode === "training" && (
                      <Button
                        variant={returning ? "outline" : "primary"}
                        loading={guestStart.pending}
                        onClick={() =>
                          void guestStart.run(async () => {
                            authenticated(await authApi.guest());
                          })
                        }
                      >
                        {guestStart.pending
                          ? t("Wird geladen …")
                          : t("Als Gast spielen")}
                      </Button>
                    )}
                  </SignInActions>
                )}
                {guestStart.error && mode === "training" && (
                  <p role="alert">{guestStart.error}</p>
                )}
                {state.status === "guest" && (
                  <p className="mode-requirements">
                    {online
                      ? playAccess[locale].online
                      : playAccess[locale].guest}
                    {mode === "ranked" &&
                      " " +
                        t("Für Ranked brauchst du ein öffentliches Profil.")}
                  </p>
                )}
              </Card>
            ) : mode === "pyramid" ? (
              <PyramidEntry
                key={state.user.id + (code ?? "")}
                account={state.user.id}
                initialCode={code}
              />
            ) : online ? (
              <OnlinePlay
                key={state.user.id + mode + (code ?? "") + (format ?? "")}
                account={state.user.id}
                mode={mode}
                code={code}
                format={format}
              />
            ) : null}
          </div>
        )}
      </div>
      {!usable && features.online && <ModeTip />}
    </article>
  );
}
