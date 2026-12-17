import { useEffect, useRef, useState } from "react";
import { Flag } from "lucide-react";
import {
  reportReasonSchema,
  type ReviewEntry,
  type ReportTicket,
  type ReportReason,
} from "@mindclash/shared/game";
import { Button } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { nativeNames } from "../i18n/messages";
import { matchApi } from "./api";

const reasons = {
  SOLUTION: "Falsche Lösung",
  WORDING: "Unklare Frage",
  TRANSLATION: "Übersetzungsfehler",
  EXPLANATION: "Fehler in der Erklärung",
} as const;

export function ReportQuestion({
  account,
  matchId,
  item,
  ticket,
  onReport,
}: {
  account: string;
  matchId: string;
  item: ReviewEntry;
  ticket: ReportTicket | null;
  onReport: (ticket: ReportTicket) => void;
}) {
  const { t } = useI18n();
  const [open, toggle] = useState(false);
  const [reason, select] = useState<ReportReason>("SOLUTION");
  const [state, set] = useState<"idle" | "sending" | "error">("idle");
  const pending = useRef<AbortController>(undefined);
  const confirmation = useRef<HTMLElement>(null);
  useEffect(() => () => pending.current?.abort(), []);
  async function send() {
    if (pending.current || ticket) return;
    const controller = new AbortController();
    pending.current = controller;
    set("sending");
    try {
      const receipt = await matchApi.report(
        account,
        matchId,
        item.number,
        reason,
        controller.signal,
      );
      if (!controller.signal.aborted) {
        onReport(receipt);
        requestAnimationFrame(() => confirmation.current?.focus());
      }
    } catch {
      if (!controller.signal.aborted) set("error");
    } finally {
      pending.current = undefined;
    }
  }
  const revision = (
    <span>
      {nativeNames[item.language]} {t("· Revision")} {item.revision}
    </span>
  );
  if (ticket)
    return (
      <footer
        ref={confirmation}
        tabIndex={-1}
        role="status"
        className="review-report"
      >
        {ticket.status === "OPEN"
          ? t("Meldung eingegangen")
          : t("Prüfung abgeschlossen")}{" "}
        · {revision}
      </footer>
    );
  return (
    <footer className="review-report">
      <Button
        variant="outline"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        <Flag aria-hidden size={16} />
        {t("Frage melden")}
      </Button>
      {open && (
        <div>
          {revision}
          <label>
            {t("Meldegrund")}
            <select
              disabled={state === "sending"}
              value={reason}
              onChange={(e) => select(reportReasonSchema.parse(e.target.value))}
            >
              {reportReasonSchema.options.map((code) => (
                <option key={code} value={code}>
                  {t(reasons[code])}
                </option>
              ))}
            </select>
          </label>
          <Button
            variant="outline"
            disabled={state === "sending"}
            onClick={() => void send()}
          >
            {t("Meldung senden")}
          </Button>
          {state === "error" && (
            <span role="alert">
              {t("Die Meldung konnte nicht gespeichert werden.")}
            </span>
          )}
        </div>
      )}
    </footer>
  );
}
