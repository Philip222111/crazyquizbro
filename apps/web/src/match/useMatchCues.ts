import { useEffect, useRef } from "react";
import type { GameSnapshot } from "@mindclash/shared/game";
import { audio } from "../audio/AudioService";
import { useGameAudio } from "../audio/useGameAudio";
import type { AudioCue } from "../audio/cues";

export function useMatchCues(
  snapshot: GameSnapshot | undefined,
  audible: boolean,
  connected: boolean,
  acknowledgedRound?: string,
) {
  const shouldSignal = useGameAudio(audio, connected, audible);
  const previous = useRef<GameSnapshot>(undefined);
  const lockedRound = useRef<string>(undefined);
  useEffect(() => {
    if (!snapshot) return;
    const signal = shouldSignal();
    const round = snapshot.round;
    // ACK and live updates may arrive in either order. Both refer to the same lock.
    const newlyLocked =
      round &&
      round.phase === "QUESTION_ACTIVE" &&
      (round.submitted || acknowledgedRound === round.id) &&
      lockedRound.current !== round.id;
    if (newlyLocked) lockedRound.current = round.id;
    if (!newlyLocked && snapshot.version === previous.current?.version) return;
    const before = previous.current;
    previous.current = snapshot;
    if (!before || !signal) return;
    let cue: AudioCue | undefined;
    let pointsEarned = false;
    if (snapshot.phase === "COMPLETED") {
      if (before.phase !== "COMPLETED") cue = "matchEnd";
    } else if (newlyLocked) cue = "answerLocked";
    else if (snapshot.phase === "STARTING" && before.phase !== "STARTING")
      cue = "matchFound";
    else if (
      snapshot.round?.phase === "PREPARING" &&
      snapshot.round.id !== before.round?.id
    )
      cue = "roundEnd";
    else if (
      snapshot.round?.phase === "QUESTION_ACTIVE" &&
      (before.round?.id !== snapshot.round.id ||
        before.round.phase !== "QUESTION_ACTIVE")
    )
      cue = "roundStart";
    else if (
      snapshot.round?.resolution &&
      (before.round?.id !== snapshot.round.id || !before.round.resolution)
    ) {
      const pyramid = snapshot.presentation.pyramid;
      if (pyramid) cue = pyramid.roundCleared ? "correct" : "incorrect";
      else {
        const score = snapshot.scoring?.round;
        pointsEarned = Boolean(score?.total && !score?.milestone);
        cue = score?.milestone
          ? "streak"
          : snapshot.round.resolution.outcome === "CORRECT"
            ? "correct"
            : snapshot.round.resolution.outcome === "INCORRECT"
              ? "incorrect"
              : "timerExpired";
      }
    }
    if (cue) void audio.play(cue);
    if (pointsEarned) {
      const timer = window.setTimeout(audio.cueForCurrentView("points"), 310);
      return () => window.clearTimeout(timer);
    }
  }, [snapshot, audible, connected, acknowledgedRound]);
}
