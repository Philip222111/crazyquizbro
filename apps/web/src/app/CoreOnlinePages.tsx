import { useState, type ReactNode } from "react";
import { usePanelFade } from "../design-system/usePageFeedback";
import { Link, Navigate } from "react-router-dom";
import {
  ratingTier,
  categorySampleSize,
  type ProgressSummary,
  type CoreProgress as Summary,
  type CoreLeaderboard,
  type CoreRank,
} from "@mindclash/shared/game";
import {
  CalendarDays,
  ChevronRight,
  Crown,
  Globe2,
  ListOrdered,
  Percent,
  ShieldHalf,
  Swords,
  Trophy,
} from "lucide-react";
import { RankEmblem } from "../components/gaming";
import { useAuth } from "../auth/AuthProvider";
import { Button, Card } from "../components/ui";
import { categoryName } from "../i18n/categories";
import { useI18n } from "../i18n/LanguageProvider";
import { matchApi } from "../match/api";
import { playAccess } from "../i18n/playAccess";
import { useCoreFeatures } from "./CoreFeatures";
import { coreApi } from "./core-api";
import { ProfileAvatar } from "../profiles/ProfileArt";
import { usePlayer } from "../profiles/PlayerProvider";
import { RankingVisibility } from "./RankingVisibility";
import { useRead } from "./useRead";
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
  const { t, label, locale } = useI18n();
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
  const result = useRead(
    (signal) => matchApi.result(account, id, signal),
    id ? account + ":" + id : "",
  );
  if (!id) return <span>{t("Melde dich für deine Spielstatistik an.")}</span>;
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
      <p>{playAccess[locale].lastRound}</p>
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
  const result = useRead((signal) => coreApi.summary(account, signal), account);
  const rank = result.value?.rank;
  const stats = result.value?.byMode?.[mode];
  const numbers = new Intl.NumberFormat(locale);
  const percent = new Intl.NumberFormat(locale, { style: "percent" });
  return (
    <div className="mode-summary" data-mode={mode}>
      {mode === "ranked" &&
        (rank ? (
          <RankEmblem rank={ratingTier(rank.value).name} size={88} />
        ) : (
          <ShieldHalf size={62} aria-hidden="true" />
        ))}
      {account && (
        <strong>
          {mode === "unranked" ? (
            t("Zufälliger Gegner")
          ) : rank ? (
            <>
              <RankName rank={rank} />
              <span>
                {numbers.format(rank.value)} {t("Rangpunkte")}
              </span>
            </>
          ) : account && result.value ? (
            result.value.savedRating != null ? (
              t("Privates Profil")
            ) : (
              t("Noch ohne Rang")
            )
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
          <Button variant="outline" onClick={result.reload}>
            {t("Erneut laden")}
          </Button>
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
  return new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 1,
  });
}

function hasDetails(value: ProgressSummary): value is Summary {
  return "history" in value && "categories" in value;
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
  const short = compact || rankOnly;
  const result = useRead<Summary | ProgressSummary>(
    (signal) =>
      short
        ? coreApi.summary(account, signal)
        : coreApi.progress(account, signal),
    !supplied && account && (features.online || features.training)
      ? account + ":" + short
      : "",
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
            {rank ? (
              <RankName rank={rank} />
            ) : value.savedRating != null ? (
              t("Privates Profil")
            ) : value.byMode?.ranked?.matches ? (
              t("Aktuell nicht platziert")
            ) : (
              t("Noch ohne Rang")
            )}
          </Metric>
        )}
        {rank && !compact && (
          <Metric title={rankOnly ? t("Ranked-Punkte") : t("Rating")}>
            {format.format(rank.value)}
          </Metric>
        )}
        {rank && rankOnly && (
          <>
            <Metric title={t("Platz")}>{format.format(rank.position)}</Metric>
            <Metric title={t("Siegquote")}>
              {value.byMode.ranked.matches
                ? winRateFormatter(locale).format(
                    value.byMode.ranked.wins / value.byMode.ranked.matches,
                  )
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
      {!rank && value.savedRating != null && !compact && (
        <p>
          {t(
            "Dein Profil ist privat. Deine Ranked-Punkte bleiben gespeichert.",
          )}{" "}
          {format.format(value.savedRating)} {t("Ranked-Punkte")}
        </p>
      )}
      {!rankOnly && !compact && hasDetails(value) && (
        <>
          <QuizshowStats value={value} />
          {!!value.categories.length && (
            <>
              <h3>{t("Beste Kategorien")}</h3>
              <ul>
                {value.categories.map((row) => (
                  <li key={row.id}>
                    {categoryName(row.slug, locale, row.name)} ·{" "}
                    {format.format(row.correct)}/{format.format(row.total)}
                    {row.total < categorySampleSize && (
                      <> · {t("Vorläufig · weniger als 10 Antworten")}</>
                    )}
                    {features.training && (
                      <>
                        {" "}
                        ·{" "}
                        <Link
                          to={
                            "/play?modus=training&welt=" +
                            encodeURIComponent(row.id)
                          }
                        >
                          {t("Training öffnen")}
                        </Link>
                      </>
                    )}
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

export function QuizshowStats({ value }: { value: Summary }) {
  const { t, locale } = useI18n();
  const show = value.quizshow;
  if (!show?.matches) return null;
  const format = new Intl.NumberFormat(locale);
  return (
    <section>
      <h3>{t("Pyramiden-Quizshow")}</h3>
      <dl className="core-progress">
        <Metric title={t("Matches")}>{format.format(show.matches)}</Metric>
        <Metric title={t("Richtige Antworten")}>
          {format.format(show.correct)}
        </Metric>
        <Metric title={t("XP")}>{format.format(show.correct * 10)}</Metric>
        <Metric title={t("Höchste Stufe")}>
          {format.format(show.reached)}
        </Metric>
        <Metric title={t("Gesicherte Stufe")}>
          {format.format(show.secured)}
        </Metric>
      </dl>
      <p>
        {t(
          "Die beste Trefferfolge zählt richtige Antworten in Folge ausserhalb der Quizshow.",
        )}
      </p>
    </section>
  );
}

function PersonalSeason({ row }: { row: CoreLeaderboard[number] | null }) {
  const { t, locale } = useI18n();
  const format = new Intl.NumberFormat(locale);
  return (
    <Card className="core-panel">
      <h2>{t("Deine Platzierung")}</h2>
      {row ? (
        <dl className="core-progress">
          <Metric title={t("Rang")}>
            <RankName rank={row} />
          </Metric>
          <Metric title={t("Ranked-Punkte")}>{format.format(row.value)}</Metric>
          <Metric title={t("Platz")}>{format.format(row.position)}</Metric>
          <Metric title={t("Matches")}>{format.format(row.matches)}</Metric>
          <Metric title={t("Siegquote")}>
            {row.winRate === null
              ? "—"
              : winRateFormatter(locale).format(row.winRate)}
          </Metric>
        </dl>
      ) : (
        <p>
          {t("In dieser Saison hast du noch kein Ranked-Match abgeschlossen.")}
        </p>
      )}
    </Card>
  );
}

export function CoreRanking() {
  const { t, label, locale } = useI18n();
  const features = useCoreFeatures();
  const { profile } = usePlayer();
  const [season, setSeason] = useState(false);
  const fadePanel = usePanelFade(season);
  const viewer =
    profile?.emailVerified && profile.privacy.publicProfile
      ? profile.id
      : undefined;
  const result = useRead<{
    start?: string;
    end?: string;
    rows: CoreLeaderboard;
    own?: CoreLeaderboard[number] | null;
  }>(
    async (signal) =>
      season
        ? coreApi.season(signal, viewer)
        : { rows: await coreApi.leaderboard(signal) },
    features.online
      ? [
          season,
          profile?.id,
          profile?.privacy.publicProfile,
          profile?.displayName,
          profile?.username,
        ].join(":")
      : "",
    // The personal season endpoint touches session activity. Only poll public boards.
    season && viewer ? 0 : 60_000,
  );
  const dates = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const format = new Intl.NumberFormat(locale);
  const winRate = winRateFormatter(locale);
  if (features.checking) return <p role="status">{t("Wird geladen …")}</p>;
  if (!features.online) return <Navigate replace to="/play" />;
  return (
    <article className="core-page core-standings">
      <div className="rank-heading">
        <h1>{t("Rangliste")}</h1>
        {profile?.emailVerified && (
          <RankingVisibility key={profile.id} profile={profile} />
        )}
      </div>
      <div className="ds-segments" role="group" aria-label={t("Rangliste")}>
        <button
          type="button"
          aria-pressed={!season}
          onClick={() => setSeason(false)}
        >
          <Globe2 size={18} aria-hidden />
          {t("Globale Rangliste")}
        </button>
        <button
          type="button"
          aria-pressed={season}
          onClick={() => setSeason(true)}
        >
          <CalendarDays size={18} aria-hidden />
          {t("Quartalssaison")}
        </button>
      </div>
      {season && result.value?.start && result.value.end && (
        <p className="season-dates" role="status">
          {dates.formatRange(
            new Date(result.value.start),
            new Date(Date.parse(result.value.end) - 1),
          )}{" "}
          {t("UTC")}
        </p>
      )}
      {!season && profile?.emailVerified && (
        <CoreProgress key={String(profile.privacy.publicProfile)} rankOnly />
      )}
      {season && viewer && result.value?.own !== undefined && (
        <PersonalSeason row={result.value.own} />
      )}
      {season && profile?.emailVerified && !viewer && (
        <p>
          {t(
            "Dein Profil ist privat. Deine Ranked-Punkte bleiben gespeichert.",
          )}
        </p>
      )}
      <Card ref={fadePanel} className="core-table">
        <h2>{season ? t("Quartalssaison") : t("Globale Rangliste")}</h2>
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
            <Link
              className="ds-button ds-button--outline"
              to="/play?modus=ranked"
            >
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
                  <td className="ranking-place">
                    {row.position === 1 && <Crown size={22} aria-hidden />}
                    {format.format(row.position)}
                  </td>
                  <td>
                    <Link
                      className="ranking-player"
                      to={"/profile/" + encodeURIComponent(row.username)}
                    >
                      {profile?.id === row.id && (
                        <ProfileAvatar avatar={profile.avatar} size={48} />
                      )}
                      <span>
                        <bdi>{row.displayName}</bdi>
                        {profile?.id === row.id && (
                          <span className="ranking-self"> ({t("Du")})</span>
                        )}
                        <small>@{row.username}</small>
                      </span>
                      <ChevronRight size={18} aria-label={t("Profil öffnen")} />
                    </Link>
                  </td>
                  <td>
                    <span className="ranking-tier">
                      <span aria-hidden>
                        <RankEmblem
                          rank={ratingTier(row.value).name}
                          size={35}
                        />
                      </span>
                      <RankName rank={row} />
                    </span>
                  </td>
                  <td
                    className="ranking-points"
                    data-label={t("Ranked-Punkte")}
                  >
                    {format.format(row.value)}
                  </td>
                  <td className="ranking-matches" data-label={t("Matches")}>
                    {row.outcomes ? (
                      <details>
                        <summary
                          aria-label={
                            t("Matches") +
                            " · " +
                            format.format(row.matches) +
                            " · @" +
                            row.username
                          }
                        >
                          {format.format(row.matches)}
                        </summary>
                        <div>
                          {t("Siege")} · {format.format(row.outcomes.wins)}
                        </div>
                        <div>
                          {t("Unentschieden")} ·{" "}
                          {format.format(row.outcomes.draws)}
                        </div>
                        <div>
                          {t("Niederlagen")} ·{" "}
                          {format.format(row.outcomes.losses)}
                        </div>
                      </details>
                    ) : (
                      format.format(row.matches)
                    )}
                  </td>
                  <td className="ranking-rate" data-label={t("Siegquote")}>
                    {row.winRate == null ? "—" : winRate.format(row.winRate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="rank-explanation">
          <section>
            <h3>
              <Trophy size={18} aria-hidden />
              {t("Ranked-Punkte")}
            </h3>
            <p>
              {t(
                "Nur öffentliche Profile mit abgeschlossenen Ranked-Matches zählen. Spielpunkte und XP ändern deinen Rang nicht.",
              )}
            </p>
            {season && result.value?.start && result.value.end && (
              <p>
                {t(
                  "Start bei 1’000 plus alle Rangänderungen im Quartal. Deine Gesamtwertung bleibt bestehen.",
                )}
              </p>
            )}
          </section>
          <section>
            <h3>
              <ListOrdered size={18} aria-hidden />
              {t("Platz")}
            </h3>
            <p>
              {t(
                "Wir zeigen bis zu 100 Profile. Bei gleicher Punktzahl teilen sich Spieler den Platz. Die feste Reihenfolge der Konto-IDs entscheidet, wer an der Grenze angezeigt wird.",
              )}
            </p>
          </section>
          <section>
            <h3>
              <Percent size={18} aria-hidden />
              {t("Siegquote")}
            </h3>
            <p>
              {t(
                "Die Siegquote teilt die Siege durch alle abgeschlossenen Ranked-Matches. Unentschieden zählen mit.",
              )}
            </p>
          </section>
        </div>
      </Card>
    </article>
  );
}
