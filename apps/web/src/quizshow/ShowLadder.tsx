import { useEffect, useRef } from "react";
import { Check, Crown, ShieldCheck, Coins } from "lucide-react";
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
import "./ascent.css";

type Motion = "climb" | "fall" | "rest";
const levels = showLevels.map((_, i) => showLevels.length - i);
// The moving wrapper has the same dimensions as the staircase. Travel stays
// aligned to its left edge even when the browser resizes mid-animation.
function position(step: number, offset = 0, lift = 0) {
  return (
    "translate(" +
    (10 + step * 2.14 + offset) +
    "%," +
    (100 - (step * 100) / levels.length - lift) +
    "%)"
  );
}

function journey(motion: Motion, reached: number) {
  if (motion === "climb")
    return [
      position(reached - 1),
      position(reached - 1, 0, -0.6),
      position(reached - 0.52, -1.4, 6.4),
      position(reached),
      position(reached, 0, 0.8),
      position(reached),
    ];
  // On the very first miss the pilot slips while attempting step one.
  const from = Math.max(1, reached);
  const path = [position(reached), position(from, -1, 3)];
  for (let step = from; step > 0; step--) {
    path.push(position(step - 0.5, -2.7, 2.2), position(step - 1));
  }
  return [...path, position(0, 1, 1.8), position(0)];
}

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
  const pilot = useRef<HTMLDivElement>(null);
  const podium = useRef<HTMLElement>(null);
  const round = frame.round;
  useEffect(() => {
    const node = pilot.current;
    if (!node || motion === "rest" || document.hidden) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (window.matchMedia("(max-width:760px)").matches)
      podium.current?.scrollIntoView({ block: "nearest" });
    if (
      reduced.matches ||
      !node.closest('[data-motion="full"]') ||
      !node.animate
    )
      return;
    const climbing = motion === "climb";
    const duration = climbing ? 960 : Math.min(2240, 810 + reached * 105);
    const move = node.animate(
      journey(motion, reached).map((transform) => ({ transform })),
      { duration, easing: "ease-in-out" },
    );
    const spin = node.firstElementChild?.animate(
      {
        transform: climbing
          ? ["rotate(0deg)", "rotate(12deg)", "rotate(-9deg)", "rotate(0deg)"]
          : [
              "rotate(0deg)",
              "rotate(-" + 360 * Math.max(1, Math.ceil(reached / 4)) + "deg)",
            ],
      },
      { duration, easing: "ease-in-out" },
    );
    const stop = () => {
      move.cancel();
      spin?.cancel();
    };
    const visibility = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", visibility);
    reduced.addEventListener("change", stop);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", visibility);
      reduced.removeEventListener("change", stop);
    };
  }, [motion, reached, round]);
  return (
    <section
      ref={podium}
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
                style={{ width: 102 - 4.28 * level + "%" }}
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
        <div
          className="ascent-track"
          ref={pilot}
          style={{ transform: position(lost ? 0 : reached) }}
          aria-hidden
        >
          <div className="ascent-pilot" data-suit={suit}>
            <Pilot suit={suit} outfit={outfit} />
          </div>
        </div>
      </div>
      <footer role="status">
        <strong>
          {motion === "fall"
            ? t("Ausgeschieden")
            : me?.status === "JACKPOT"
              ? t("Jackpot")
              : t("Stufe {level}", { level: reached })}
        </strong>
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
