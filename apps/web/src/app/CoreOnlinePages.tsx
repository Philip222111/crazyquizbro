import { useEffect, useEffectEvent, useState, type ReactNode } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  ratingTier,
  type CoreProgress as Summary,
  type CoreLeaderboard,
  type CoreRank,
} from "@mindclash/shared/game";
import { ChevronRight, ShieldHalf, Swords, Trophy } from "lucide-react";
import { RankEmblem } from "../components/gaming";
import { useAuth } from "../auth/AuthProvider";
import { Button, Card } from "../components/ui";
import { categoryName } from "../i18n/categories";
import { useI18n } from "../i18n/LanguageProvider";
import { errorLabel, matchApi } from "../match/api";
import { useCoreFeatures } from "./CoreFeatures";
import { coreApi } from "./core-api";
import { usePlayer } from "../profiles/PlayerProvider";
import { RankingVisibility } from "./RankingVisibility";
import "./core.css";

const outcome = {
  SOLO: "Solo",
  WON: "Sieg",
  LOST: "Niederlage",
  DRAW: "Unentschieden",
} as const;
const gameLabel = {
  SOLO: "Solo",
  PYRAMID: "Pyramide",
  TRAINING: "Training",
  RANKED: "Ranked",
  UNRANKED: "Unranked",
} as const;
export function useRead<T>(
  read: (signal: AbortSignal) => Promise<T>,
  key: string,
  poll = 0,
) {
  const fetchData = useEffectEvent(read);
  const [state, setState] = useState<{
    key: string;
    value?: T;
    error?: string;
  }>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        const value = await fetchData(controller.signal);
        if (!controller.signal.aborted) setState({ key, value });
      } catch (error) {
        if (!controller.signal.aborted)
          setState((previous) => ({
            key,
            value: previous?.key === key ? previous.value : undefined,
            error: errorLabel(error),
          }));
      } finally {
        if (poll && !controller.signal.aborted)
          timer = setTimeout(() => void refresh(), poll);
      }
    }
    void refresh();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [key, attempt, poll]);
  return {
    ...(state?.key === key ? state : undefined),
    reload: () => retry((value) => value + 1),
  };
}

export function RankName({ rank }: { rank: CoreRank }) {
  const { label } = useI18n();
  const tier = ratingTier(rank.value);
  return (
    <>
      {label(tier.name)}
      {tier.division && " " + tier.division}
    </>
  );
}
function Metric({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <dt>{title}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function GuestResult({ account }: { account: string }) {
  const { t, label } = useI18n();
  const [id] = useState(() => {
    try {
      return (
        (account &&
          sessionStorage.getItem("mindclash.guestResult." + account)) ||
        ""
      );
    } catch {
      return "";
    }
  });
  const result = useRead((signal) => matchApi.result(account, id, signal), id);
  if (!id)
    return (
      <Link className="flight-login" to="/login">
        {t("Melde dich für deine Spielstatistik an.")}
      </Link>
    );
  if (result.error)
    return (
      <div role="alert">
        {label(result.error)}{" "}
        <Button onClick={result.reload}>{t("Erneut laden")}</Button>
      </div>
    );
  const own = result.value?.own;
  if (!own) return <p role="status">{t("Wird geladen …")}</p>;
  return (
    <div>
      <Link className="flight-login" to={"/match/" + id}>
        {t("Letzte Runde")}
      </Link>
      <dl className="core-progress">
        <Metric title={t("Richtig")}>{own.correct}</Metric>
        <Metric title={t("Falsch")}>{own.incorrect}</Metric>
        <Metric title={t("Timeout")}>{own.timeout}</Metric>
      </dl>
    </div>
  );
}

export function ModeSummary({ mode }: { mode: "ranked" | "unranked" }) {
  const { state } = useAuth();
  const { t, locale, label } = useI18n();
  const account = state.status === "authenticated" ? state.user.id : "";
  const result = useRead(
    (signal) => coreApi.progress(account, signal),
    account,
  );
  const rank = result.value?.rank;
  const stats = result.value?.byMode?.[mode];
  const numbers = new Intl.NumberFormat(locale);
  const percent = new Intl.NumberFormat(locale, { style: "percent" });
  return (
    <div className="mode-summary" data-mode={mode}>
      {mode === "ranked" ? (
        rank ? (
          <RankEmblem rank={ratingTier(rank.value).name} size={88} />
        ) : (
          <ShieldHalf size={62} aria-hidden="true" />
        )
      ) : (
        <Swords size={54} aria-hidden="true" />
      )}
      {account && (
        <strong>
          {mode === "unranked" ? (
            t("Unranked")
          ) : rank ? (
            <>
              <RankName rank={rank} /> · {numbers.format(rank.value)}
            </>
          ) : account && result.value ? (
            t("Noch ohne Rang")
          ) : (
            t("Ranked")
          )}
        </strong>
      )}
      {!account ? (
        <span>{t("Melde dich für deine Spielstatistik an.")}</span>
      ) : result.error ? (
        <div role="alert">
          {label(result.error)}{" "}
          <Button onClick={result.reload}>{t("Erneut laden")}</Button>
        </div>
      ) : !result.value ? (
        <span role="status">{t("Wird geladen …")}</span>
      ) : (
        stats && (
          <dl>
            <Metric title={t("Matches")}>
              {numbers.format(stats.matches)}
            </Metric>
            <Metric title={t("Siege")}>{numbers.format(stats.wins)}</Metric>
            <Metric title={t("Genauigkeit")}>
              {stats.accuracy === null
                ? "–"
                : percent.format(stats.accuracy / 100)}
            </Metric>
          </dl>
        )
      )}
    </div>
  );
}

function winRateFormatter(locale: string) {
  return new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });
}

export function CoreProgress({
  compact = false,
  rankOnly = false,
  supplied,
}: {
  compact?: boolean;
  rankOnly?: boolean;
  supplied?: Summary;
}) {
  const { state } = useAuth();
  const { t, label, locale } = useI18n();
  const features = useCoreFeatures();
  const account = state.status === "authenticated" ? state.user.id : "";
  const result = useRead(
    (signal) => coreApi.progress(account, signal),
    !supplied && (features.online || features.training) ? account : "",
  );
  const value = supplied ?? result.value;
  if (!account || !(features.online || features.training)) return null;
  if (result.error)
    return (
      <Card>
        <p role="alert">{label(result.error)}</p>
        <Button onClick={result.reload}>{t("Erneut laden")}</Button>
      </Card>
    );
  if (!value)
    return compact ? <p role="status">{t("Wird geladen …")}</p> : null;
  const format = new Intl.NumberFormat(locale);
  const percent = new Intl.NumberFormat(locale, { style: "percent" });
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
  const rank = value.rank;
  return (
    <Card className={"core-panel" + (compact ? " core-progress-card" : "")}>
      <h2>{rankOnly ? t("Deine Platzierung") : t("Spielfortschritt")}</h2>
      <dl className="core-progress">
        {features.online && (
          <Metric title={t("Rang")}>
            {rank ? <RankName rank={rank} /> : t("Noch ohne Rang")}
          </Metric>
        )}
        {rank && !compact && (
          <Metric title={rankOnly ? t("Ranked-Punkte") : t("Rating")}>{format.format(rank.value)}</Metric>
        )}
        {rank && rankOnly && (
          <>
            <Metric title={t("Platz")}>{format.format(rank.position)}</Metric>
            <Metric title={t("Siegquote")}>
              {value.byMode.ranked.matches
                ? winRateFormatter(locale).format(value.byMode.ranked.wins / value.byMode.ranked.matches)
                : "—"}
            </Metric>
          </>
        )}
        {!rankOnly && (
          <>
            <Metric title={t("Matches")}>{format.format(value.matches)}</Metric>
            {value.accuracy !== null && (
              <Metric title={t("Genauigkeit")}>
                {percent.format(value.accuracy / 100)}
              </Metric>
            )}
            {compact && (
              <Metric title={t("Siege")}>{format.format(value.wins)}</Metric>
            )}
            {!compact && (
              <>
                <Metric title={t("Siege")}>{format.format(value.wins)}</Metric>
                <Metric title={t("Niederlagen")}>
                  {format.format(value.losses)}
                </Metric>
              </>
            )}
          </>
        )}
      </dl>
      {!rankOnly && !compact && (
        <>
          {!!value.categories.length && (
            <>
              <h3>{t("Beste Kategorien")}</h3>
              <ul>
                {value.categories.map((row) => (
                  <li key={row.id}>
                    {categoryName(row.slug, locale, row.name)} ·{" "}
                    {format.format(row.correct)}/{format.format(row.total)}
                  </li>
                ))}
              </ul>
            </>
          )}
          <h3>{t("Matchhistorie")}</h3>
          {value.history.length ? (
            <ul className="core-player-list">
              {value.history.map((row) => (
                <li key={row.matchId}>
                  <Link to={"/match/" + row.matchId}>
                    {label(gameLabel[row.mode])} · {label(outcome[row.outcome])}
                  </Link>
                  {" · "}
                  {date.format(new Date(row.endedAt))} ·{" "}
                  {format.format(row.total)} {t("Punkte")}
                  {row.ratingDelta !== null && (
                    <>
                      {" "}
                      · {t("Rating")}{" "}
                      {new Intl.NumberFormat(locale, {
                        signDisplay: "always",
                      }).format(row.ratingDelta)}
                    </>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p>{t("Du hast noch keine Spiele abgeschlossen.")}</p>
          )}
        </>
      )}
    </Card>
  );
}

export function CoreRanking() {
  const { t, label, locale } = useI18n();
  const features = useCoreFeatures();
  const { profile } = usePlayer();
  const [season, setSeason] = useState(false);
  const result = useRead<{start?: string; end?: string; rows: CoreLeaderboard}>(
    async signal => season ? coreApi.season(signal) : {rows: await coreApi.leaderboard(signal)},
    features.online ? [season, profile?.id, profile?.privacy.publicProfile].join(":") : "",
  );
  const dates = new Intl.DateTimeFormat(locale, {dateStyle: "medium", timeZone: "UTC"});
  const format = new Intl.NumberFormat(locale);
  const winRate = winRateFormatter(locale);
  if (features.checking) return <p role="status">{t("Wird geladen …")}</p>;
  if (!features.online) return <Navigate replace to="/play" />;
  return (
    <article className="core-page core-standings">
      <div className="rank-heading">
        <h1>{t("Rangliste")}</h1>
        {profile?.emailVerified && <RankingVisibility key={profile.id} profile={profile} />}
      </div>
      <div className="ds-segments" role="group" aria-label={t("Rangliste")}>
        <button type="button" aria-pressed={!season} onClick={() => setSeason(false)}>
          {t("Globale Rangliste")}
        </button>
        <button type="button" aria-pressed={season} onClick={() => setSeason(true)}>
          {t("Quartalssaison")}
        </button>
      </div>
      {!season && profile?.privacy.publicProfile && <CoreProgress rankOnly />}
      <Card className="core-table">
        <h2>{season ? t("Quartalssaison") : t("Globale Rangliste")}</h2>
        <p className="rank-explanation">{t("Nur öffentliche Profile mit abgeschlossenen Ranked-Matches zählen. Spielpunkte und XP ändern deinen Rang nicht.")}</p>
        {season && result.value?.start && result.value.end && (
          <p className="season-dates" role="status">
            <strong>{dates.formatRange(new Date(result.value.start), new Date(Date.parse(result.value.end) - 1))} {t("UTC")}</strong>
            {" · "}{t("Start bei 1’000 plus alle Rangänderungen im Quartal. Deine Gesamtwertung bleibt bestehen.")}
          </p>
        )}
        {result.error ? (
          <p role="alert">
            {label(result.error)}{" "}
            <Button onClick={result.reload}>{t("Erneut laden")}</Button>
          </p>
        ) : !result.value ? (
          <p role="status">{t("Wird geladen …")}</p>
        ) : !result.value.rows.length ? (
          <div className="standings-empty">
            <Trophy size={36} aria-hidden />
            <p>{t("Noch keine öffentlichen Ranked-Wertungen.")}</p>
            <Link className="ds-button ds-button--outline" to="/play?modus=ranked">
              <Swords size={18} aria-hidden /> {t("Ranked")}
            </Link>
          </div>
        ) : (
          <table className="ranking-table">
            <thead>
              <tr>
                <th>{t("Platz")}</th>
                <th>{t("Spieler")}</th>
                <th>{t("Rang")}</th>
                <th>{t("Ranked-Punkte")}</th>
                <th>{t("Matches")}</th>
                <th>{t("Siegquote")}</th>
              </tr>
            </thead>
            <tbody>
              {result.value.rows.map((row) => (
                <tr key={row.id} data-place={row.position}>
                  <td className="ranking-place">{format.format(row.position)}</td>
                  <td>
                    <Link className="ranking-player" to={"/profile/" + encodeURIComponent(row.username)}>
                      <span>
                        <bdi>{row.displayName}</bdi>
                        <small>@{row.username}</small>
                      </span>
                      <ChevronRight size={18} aria-label={t("Profil öffnen")} />
                    </Link>
                  </td>
                  <td>
                    <span className="ranking-tier">
                      <span aria-hidden><RankEmblem rank={ratingTier(row.value).name} size={35} /></span>
                      <RankName rank={row} />
                    </span>
                  </td>
                  <td className="ranking-points" data-label={t("Ranked-Punkte")}>{format.format(row.value)}</td>
                  <td className="ranking-matches" data-label={t("Matches")}>{format.format(row.matches)}</td>
                  <td className="ranking-rate" data-label={t("Siegquote")}>
                    {row.winRate == null ? "—" : winRate.format(row.winRate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </article>
  );
}
