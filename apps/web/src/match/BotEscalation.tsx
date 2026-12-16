import { Link } from "react-router-dom";
import type { GameResult, GameSnapshot } from "@mindclash/shared/game";
import { useI18n } from "../i18n/LanguageProvider";

export function BotEscalation({
  snapshot,
  result,
}: {
  snapshot: GameSnapshot;
  result: GameResult;
}) {
  const { t } = useI18n();
  const { presentation, totalRounds } = snapshot;
  const opponent = presentation.participants.find((player) => player.bot)?.bot;
  if (
    presentation.trainingMode !== "BOT_DUEL" ||
    totalRounds !== 5 ||
    !opponent ||
    result.own.correct < 4 ||
    result.scoring?.winnerParticipantId !== presentation.ownParticipantId
  )
    return null;
  const next =
    opponent.difficulty === "ROOKIE"
      ? "CASUAL"
      : opponent.difficulty === "CASUAL"
        ? "EXPERT"
        : null;
  if (!next) return null;
  return (
    <Link
      className="ds-button ds-button--outline"
      to={"/play?modus=training&bot=" + next}
    >
      {t("Stärkeren Bot herausfordern")} ·{" "}
      {next === "CASUAL" ? t("Normal") : t("Schwierig")}
    </Link>
  );
}
