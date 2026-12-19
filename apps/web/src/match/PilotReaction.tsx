import { selectedVariant, type Outfit } from "@mindclash/shared/game";
import {
  Crown,
  Handshake,
  Heart,
  LockKeyhole,
  Rocket,
  Trophy,
} from "lucide-react";
import { Pilot } from "../app/Pilot";
import "./reaction.css";

const motifs = {
  start: Rocket,
  locked: LockKeyhole,
  WON: Trophy,
  LOST: Heart,
  DRAW: Handshake,
  record: Crown,
};

// Every reaction accompanies a textual status and is never a scoring signal.
export function PilotReaction({
  mood,
  outfit = {},
}: {
  mood: keyof typeof motifs;
  outfit?: Outfit;
}) {
  const Mark = motifs[mood];
  const suit = selectedVariant(outfit, "suit");
  return (
    <span
      className="pilot-reaction"
      data-reaction={mood}
      data-suit={suit}
      aria-hidden="true"
    >
      <Pilot
        suit={suit}
        outfit={outfit}
        greeting={mood === "WON" || mood === "record" || mood === "start"}
      />
      <Mark className="reaction-mark" strokeWidth={2.5} />
    </span>
  );
}
