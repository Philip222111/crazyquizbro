import { useLayoutEffect, useRef } from "react";
import { Check, Crown, ShieldCheck, Coins, X } from "lucide-react";
import { gameCoins, selectedVariant } from "@mindclash/shared/game";
import {
  safetyLevels,
  showLevels,
  type ShowFrame,
} from "@mindclash/shared/quizshow";
import { useInventory, useShopAccount } from "../app/useInventory";
import { Pilot } from "../app/Pilot";
import { PuzzleText } from "../components/PuzzleText";
import { briefExplanation } from "../match/briefExplanation";
import { useI18n } from "../i18n/LanguageProvider";
import { playPyramid, position, stepWidth, type Motion } from "./pyramidCamera";
import "./ascent.css";
import "./pyramid-camera.css";
import "./pilot-motion.css";

const levels = showLevels.map((_, i) => showLevels.length - i);

export function ShowLadder({ frame }: { frame: ShowFrame }) {
  const { t, locale } = useI18n();
  const solution = frame.question?.options.find(
    (option) => option.id === frame.reveal?.correct,
  );
  const { shop } = useInventory(useShopAccount());
  const outfit = shop?.outfit ?? {};
  const suit = selectedVariant(outfit, "suit");
  const me = frame.players.find((p) => p.id === frame.own);
  const reached = me?.reached ?? 0;
  const lost = me?.status === "OUT";
  const motion: Motion =
    frame.phase !== "REVEAL"
      ? "rest"
      : frame.reveal?.ownCorrect && reached === frame.round
        ? "climb"
        : lost && reached === frame.round - 1
          ? "fall"
          : "rest";
  const scene = useRef<HTMLDivElement>(null);
  const round = frame.round;
  const paused = frame.paused;
  const pausedRound = useRef<number>(undefined);
  useLayoutEffect(() => {
    const node = scene.current;
    if (!node || motion === "rest" || document.hidden) return;
    const ladder = node.closest(".show-ladder");
    if (ladder && window.matchMedia("(max-width:760px)").matches) {
      const box = ladder.getBoundingClientRect();
      if (box.top < 0 || box.bottom > window.innerHeight)
        ladder.scrollIntoView({ block: "start", behavior: "instant" });
    }
    if (paused) pausedRound.current = round;
    if (pausedRound.current !== round)
      return playPyramid(node, motion, reached);
  }, [motion, reached, round, paused]);

  const landing = position(lost ? 0 : reached);
  const outcome =
    motion === "fall"
      ? t("Ausgeschieden")
      : me?.status === "JACKPOT"
        ? t("Jackpot")
        : t("Stufe {level}", { level: reached });
  return (
    <section
      className="show-panel show-ladder"
      data-action={motion}
      aria-label={t("Gewinnstufen")}
    >
      <header>
        <h2>{t("Gewinnstufen")}</h2>
        <span>
          <Coins size={18} aria-hidden /> {gameCoins(reached, 0)} {t("Coins")}
        </span>
      </header>
      <div className="ascent-scene" ref={scene} data-summit={round >= 13}>
        <div className="ascent-caption" aria-hidden>
          <span>
            {lost ? <X /> : <Check />}
            {frame.reveal?.ownCorrect == null
              ? t("Pyramide")
              : t(lost ? "Falsch" : "Richtig")}
          </span>
          <strong>{outcome}</strong>
        </div>
        <div className="ascent">
          <Crown className="ascent-crown" aria-label={t("Jackpot")} />
          <ol reversed>
            {levels.map((level) => {
              const safe =
                frame.settings.safety && safetyLevels.some((v) => v === level);
              return (
                <li
                  key={level}
                  data-safe={safe}
                  data-reached={reached >= level}
                  aria-current={level === round ? "step" : undefined}
                  style={{ width: stepWidth(level) }}
                >
                  <b aria-label={t("Stufe {level}", { level })}>{level}</b>
                  <span>
                    {gameCoins(level, 0)}{" "}
                    <Coins size={13} aria-label={t("Coins")} />
                  </span>
                  {safe ? (
                    <ShieldCheck size={16} aria-label={t("Sicherheitsstufe")} />
                  ) : reached >= level ? (
                    <Check size={14} aria-label={t("Erreicht")} />
                  ) : null}
                </li>
              );
            })}
          </ol>
          {motion !== "rest" && (
            <div
              className="ascent-landing"
              style={{ transform: landing }}
              aria-hidden
            />
          )}
          <div
            className="ascent-track"
            style={{ transform: landing }}
            aria-hidden
          >
            <div className="ascent-pilot" data-suit={suit}>
              <Pilot suit={suit} outfit={outfit} />
            </div>
          </div>
        </div>
        {solution && (
          <div
            className="ascent-solution"
            aria-hidden
            lang={frame.reveal?.language ?? locale}
          >
            <span>{t("Richtige Antwort")}</span>
            <strong>
              <PuzzleText text={solution.text} />
            </strong>
          </div>
        )}
      </div>
      <footer role="status">
        <strong>{outcome}</strong>
        <span>
          <ShieldCheck size={16} aria-hidden />
          {t("Gesichert: {level}", { level: me?.secured ?? 0 })}
        </span>
      </footer>
      {solution && frame.question && frame.reveal && (
        <div className="ascent-answer" lang={frame.reveal.language ?? locale}>
          <strong>
            {t("Richtige Antwort")} · <PuzzleText text={solution.text} />
          </strong>
          <p>
            <PuzzleText
              text={briefExplanation(
                frame.reveal.explanation,
                solution.text,
                frame.reveal.language ?? locale,
                frame.question.text,
              )}
            />
          </p>
        </div>
      )}
    </section>
  );
}
