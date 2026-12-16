export const modeNames = {
  pyramid: "Pyramide",
  training: "Training",
  unranked: "Unranked",
  ranked: "Ranked",
} as const;
export type Mode = keyof typeof modeNames;

// The live play panel, page title and environment share these URL rules.
export function playMode(
  params: URLSearchParams,
  guestTraining: boolean,
): Mode | undefined {
  const mode = params.get("modus");
  if (mode === "solo") return params.get("welt") ? "training" : "pyramid";
  if (mode && Object.hasOwn(modeNames, mode)) return mode as Mode;
  return guestTraining ? "training" : undefined;
}
