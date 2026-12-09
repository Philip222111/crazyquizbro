import { useI18n } from "../i18n/LanguageProvider";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ScoringStrategyId } from "@mindclash/shared/scoring";
import { Button } from "../components/ui";
import { errorLabel, matchApi, uncertain } from "./api";
import { MatchAuth } from "./MatchPage";

export default function MatchLab() {
  return (
    <MatchAuth>
      {(account) => <ReferenceForm key={account} account={account} />}
    </MatchAuth>
  );
}
function ReferenceForm({ account }: { account: string }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState(3);
  const [strategy, setStrategy] = useState<ScoringStrategyId>("STANDARD");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>();
  const [retry, setRetry] = useState(false);
  const request = useRef(crypto.randomUUID());
  const abort = useRef<AbortController>(undefined);
  useEffect(() => () => abort.current?.abort(), []);
  async function create() {
    if (abort.current) return;
    const controller = new AbortController();
    abort.current = controller;
    setBusy(true);
    setMessage(undefined);
    try {
      const match = await matchApi.create(
        account,
        { questionCount: questions, scoringStrategy: strategy },
        request.current,
        controller.signal,
      );
      if (!controller.signal.aborted) void navigate("/match/" + match.matchId);
    } catch (failure) {
      if (!controller.signal.aborted) {
        setMessage(errorLabel(failure));
        setRetry(uncertain(failure));
        if (!uncertain(failure)) request.current = crypto.randomUUID();
      }
    } finally {
      abort.current = undefined;
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  return (
    <main className="match-shell">
      <section className="match-stage match-standalone">
        <img
          className="match-brand"
          src="/branding/mindclash-horizontal.svg"
          alt="MINDCLASH"
        />
        <h1>Match-Testlabor</h1>
        <p>
          Startet einen Einzelspieler-Referenzmatch mit freigegebenen Fragen der
          lokalen Game Engine.
        </p>
        <form
          className="match-lab"
          onSubmit={(event) => {
            event.preventDefault();
            void create();
          }}
        >
          <label>
            {t("Fragen")}{" "}
            <input
              type="number"
              min="1"
              max="30"
              required
              value={questions}
              disabled={busy || retry}
              onChange={(event) => setQuestions(event.target.valueAsNumber)}
            />
          </label>
          <label>
            {t("Bewertung")}{" "}
            <select
              value={strategy}
              disabled={busy || retry}
              onChange={(event) =>
                setStrategy(
                  event.target.value === "PURE_ACCURACY"
                    ? "PURE_ACCURACY"
                    : "STANDARD",
                )
              }
            >
              <option value="STANDARD">{t("Standard")}</option>
              <option value="PURE_ACCURACY">{t("Pure Accuracy")}</option>
            </select>
          </label>
          <Button type="submit" disabled={busy}>
            {retry
              ? t("Dieselbe Anfrage wiederholen")
              : "Referenzmatch erstellen"}
          </Button>
        </form>
        {message && <p role="alert">{message}</p>}
        <Link to="/">{t("Zur Übersicht")}</Link>
      </section>
    </main>
  );
}
