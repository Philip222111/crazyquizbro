import { useEffect, useRef } from "react";
import { Radio } from "lucide-react";
import type { ShowFrame } from "@mindclash/shared/quizshow";
import { useI18n } from "../i18n/LanguageProvider";
import { readAudio } from "../audio/audio-settings";
import { showAudio } from "./show-audio";

export function ShowConnection({ online }: { online: boolean }) {
  const { t } = useI18n();
  return (
    <span role="status">
      <Radio size={16} aria-hidden="true" />{" "}
      {t(online ? "Verbunden" : "Verbinden")}
    </span>
  );
}

export function ShowArenaAudio({
  frame,
  sound,
  seconds,
}: {
  frame: ShowFrame;
  sound: boolean;
  seconds: number;
}) {
  const cue = useRef("");
  useEffect(() => {
    const settings = readAudio();
    showAudio.configure({
      ...settings,
      enabled: sound,
      muted: false,
      music: frame.settings.music ? settings.music : 0,
      effects: frame.settings.effects ? settings.effects : 0,
    });
    showAudio.setScene(
      sound && frame.phase === "QUESTION" && !frame.paused ? "match" : "lobby",
    );
    return () => showAudio.setScene("menu");
  }, [
    sound,
    frame.phase,
    frame.paused,
    frame.settings.music,
    frame.settings.effects,
  ]);
  useEffect(() => {
    const key = `${frame.phase}:${frame.round}:${frame.reveal?.ownCorrect}`;
    if (cue.current === key) return;
    cue.current = key;
    if (!sound || !frame.settings.effects) return;
    if (frame.phase === "REVEAL" && frame.reveal?.ownCorrect !== null)
      void showAudio.play(frame.reveal?.ownCorrect ? "correct" : "incorrect");
    else if (frame.phase === "RESULTS")
      void showAudio.play(
        frame.players.some(({ status }) => status === "JACKPOT")
          ? "victory"
          : "matchEnd",
      );
    else if (frame.phase === "QUESTION") void showAudio.play("roundStart");
  }, [frame, sound]);
  useEffect(() => {
    if (
      sound &&
      frame.settings.effects &&
      !frame.paused &&
      !frame.submitted &&
      frame.phase === "QUESTION" &&
      seconds === 5
    )
      void showAudio.play("timeWarning");
  }, [seconds, frame.phase, frame.paused, frame.submitted, frame.settings.effects, sound]);
  return null;
}
