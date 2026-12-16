import { ArrowLeft, LockKeyhole, Swords } from "lucide-react";
import type { GameSnapshot } from "@mindclash/shared/game";
import { Button } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { Room } from "../lobby/Room";
import { LobbyControls } from "./LobbyControls";
import {
  Participants,
  PreparationRules,
  PreparationAction,
  phases,
} from "./MatchPanels";
import type { MatchSession } from "./useMatch";

export function TeamRoom({
  account,
  matchId,
  snapshot,
  session,
  leave,
}: {
  account: string;
  matchId: string;
  snapshot: GameSnapshot;
  session: MatchSession;
  leave: () => void;
}) {
  const { t, label } = useI18n();
  const { lobby, mode, teamSize, participants, ownParticipantId } =
    snapshot.presentation;
  const format = teamSize ? teamSize + "v" + teamSize : "";
  const count = snapshot.participantCount;
  const title =
    mode === "RANKED"
      ? t("Ranked")
      : mode === "PYRAMID"
        ? t("Pyramide")
        : t("Unranked");
  return (
    <Room
      mode={
        mode === "RANKED"
          ? "ranked"
          : mode === "PYRAMID"
            ? "pyramid"
            : "unranked"
      }
      title={title}
      own={ownParticipantId}
      count={count}
      invite={lobby?.host ? { account, id: matchId, kind: "match" } : undefined}
      capacity={lobby?.capacity ?? (teamSize ? teamSize * 2 : count)}
      seats={participants.map((p) => ({
        ...p,
        state: label(phases[p.phase]),
        active: p.phase === "READY",
      }))}
      rules={
        <>
          {lobby ? (
            <h2 className="room-access">
              <LockKeyhole aria-hidden size={20} />
              {t("Private Lobby")}
            </h2>
          ) : (
            <p className="room-access">
              <Swords aria-hidden size={20} />
              {format}
            </p>
          )}
          {lobby && format && <strong>{format}</strong>}
          <PreparationRules snapshot={snapshot} />
        </>
      }
      tools={
        lobby?.host ? (
          <LobbyControls
            account={account}
            matchId={matchId}
            pyramid={mode === "PYRAMID"}
          />
        ) : (
          <Participants snapshot={snapshot} showScores={false} />
        )
      }
      roster={<Participants snapshot={snapshot} showScores={false} />}
      action={<PreparationAction snapshot={snapshot} session={session} />}
      back={
        <Button variant="danger" onClick={leave}>
          <ArrowLeft size={18} aria-hidden />
          {t("Match verlassen")}
        </Button>
      }
    />
  );
}
