// Shared by the play panel and its background, including old training links.
export function playMode(params: URLSearchParams, guestTraining: boolean) {
  const mode = params.get("modus");
  if (mode === "solo") return params.get("welt") ? "training" : "pyramid";
  switch (mode) {
    case "training":
    case "unranked":
    case "ranked":
    case "pyramid":
      return mode;
    default:
      return guestTraining ? "training" : undefined;
  }
}
