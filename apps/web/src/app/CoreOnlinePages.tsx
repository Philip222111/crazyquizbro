import { useEffect, useEffectEvent, useState, type ReactNode } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  ratingTier,
  type CoreProgress as Summary,
  type CoreLeaderboard,
  type CorePlayer,
  type CoreRank,
  type CoreSocial,
} from "@mindclash/shared/game";
import { ShieldHalf, Swords } from "lucide-react";
import { RankEmblem } from "../components/gaming";
import { useAuth } from "../auth/AuthProvider";
import { useAuthAction } from "../auth/AuthFields";
import { Button, Card } from "../components/ui";
import { categoryName } from "../i18n/categories";
import { useI18n } from "../i18n/LanguageProvider";
import { errorLabel, matchApi } from "../match/api";
import { ReportProfile } from "../profiles/ReportProfile";
import { useCoreFeatures } from "./CoreFeatures";
import { coreApi } from "./core-api";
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
          <Metric title={t("Rating")}>{format.format(rank.value)}</Metric>
        )}
        {rank && rankOnly && (
          <Metric title={t("Platz")}>{format.format(rank.position)}</Metric>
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
  const [season, setSeason] = useState(false);
  const result = useRead<{start?: string; end?: string; rows: CoreLeaderboard}>(
    async signal => season ? coreApi.season(signal) : {rows: await coreApi.leaderboard(signal)},
    features.online ? (season ? "season" : "leaderboard") : "",
  );
  const dates = new Intl.DateTimeFormat(locale, {dateStyle: "medium", timeZone: "UTC"});
  const format = new Intl.NumberFormat(locale);
  if (features.checking) return <p role="status">{t("Wird geladen …")}</p>;
  if (!features.online) return <Navigate replace to="/play" />;
  return (
    <article className="core-page core-standings">
      <h1>{t("Rangliste")}</h1>
      <div className="ds-actions">
        <Button variant={season ? "outline" : "primary"} aria-pressed={!season} onClick={() => setSeason(false)}>
          {t("Globale Rangliste")}
        </Button>
        <Button variant={season ? "primary" : "outline"} aria-pressed={season} onClick={() => setSeason(true)}>
          {t("Quartalssaison")}
        </Button>
      </div>
      {!season && <CoreProgress rankOnly />}
      <Card className="core-table">
        <h2>{season ? t("Quartalssaison") : t("Globale Rangliste")}</h2>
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
          <p>
            {t("Für die öffentliche Rangliste gibt es noch keine Einträge.")}
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>{t("Platz")}</th>
                <th>{t("Spieler")}</th>
                <th>{t("Rang")}</th>
                <th>{t("Rating")}</th>
                <th>{t("Matches")}</th>
              </tr>
            </thead>
            <tbody>
              {result.value.rows.map((row) => (
                <tr key={row.id}>
                  <td>{format.format(row.position)}</td>
                  <td>
                    <Link to={"/profile/" + encodeURIComponent(row.username)}>
                      {row.displayName} @{row.username}
                    </Link>
                  </td>
                  <td>
                    <RankName rank={row} />
                  </td>
                  <td>{format.format(row.value)}</td>
                  <td>{format.format(row.matches)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </article>
  );
}

function SocialList({
  title,
  entries,
  actions,
}: {
  title: string;
  entries: CorePlayer[];
  actions: (player: CorePlayer) => ReactNode;
}) {
  const { t } = useI18n();
  return (
    <section>
      <h2>{title}</h2>
      {entries.length ? (
        <ul className="core-player-list">
          {entries.map((item) => (
            <li key={item.id}>
              <strong>{item.displayName}</strong> @{item.username}
              <div>{actions(item)}</div>
            </li>
          ))}
        </ul>
      ) : (
        <p>{t("Keine Einträge.")}</p>
      )}
    </section>
  );
}

function Friends({ account }: { account: string }) {
  const { t, label } = useI18n();
  const navigate = useNavigate();
  const action = useAuthAction();
  const [term, setTerm] = useState("");
  const [query, setQuery] = useState("");
  const queue = useRead((signal) => coreApi.queue(account, signal), account, 15_000);
  const active = !queue.error && queue.value?.status === "matched" ? queue.value.matchId : undefined;
  const result = useRead<CoreSocial>(
    (signal) => coreApi.friends(account, signal),
    account,
    8_000,
  );
  const search = useRead(
    (signal) => coreApi.search(account, query, signal),
    query && account + ":" + query,
  );
  function change(
    other: CorePlayer,
    kind: Parameters<typeof coreApi.social>[2],
  ) {
    void action.run(async () => {
      await coreApi.social(
        account,
        other.id,
        kind,
        new AbortController().signal,
      );
      result.reload();
      if (query && kind === "block") search.reload();
    });
  }
  const social = result.value;
  const known = new Set(
    social
      ? [
          ...social.incoming,
          ...social.outgoing,
          ...social.friends,
          ...social.blocked,
        ].map(({ id }) => id)
      : [],
  );
  const button = (
    item: CorePlayer,
    kind: Parameters<typeof change>[1],
    name: Parameters<typeof t>[0],
  ) => (
    <Button
      variant="outline"
      disabled={action.pending}
      onClick={() => change(item, kind)}
    >
      {t(name)}
    </Button>
  );
  return (
    <>
      <div className="ds-actions">
        <Link className="ds-button ds-button--primary" to={active ? "/match/" + active : "/play?modus=unranked"}>
          {active ? t("Zur laufenden Partie") : t("Mit Freunden spielen")}
        </Link>
      </div>
      {action.error && <p role="alert">{label(action.error)}</p>}
      {result.error && (
        <p role="alert">
          {label(result.error)}{" "}
          <Button onClick={result.reload}>{t("Erneut laden")}</Button>
        </p>
      )}
      <Card className="core-panel">
        <form
          className="core-filter"
          onSubmit={(event) => {
            event.preventDefault();
            if (term.trim().length < 2) return;
            if (term.trim() === query) search.reload();
            else setQuery(term.trim());
          }}
        >
          <label>
            {t("Spieler suchen")}
            <input
              type="search"
              minLength={2}
              maxLength={80}
              required
              value={term}
              onChange={(event) => setTerm(event.target.value)}
            />
          </label>
          <Button type="submit">{t("Suchen")}</Button>
        </form>
        {search.error && <p role="alert">{label(search.error)}</p>}
        {query && !search.value && !search.error && (
          <p role="status">{t("Wird geladen …")}</p>
        )}
        {search.value && (
          <SocialList
            title={t("Suchresultate")}
            entries={search.value}
            actions={(item) => (
              <>
                {!known.has(item.id) &&
                  button(item, "request", "Freundschaft anfragen")}
                {button(item, "block", "Blockieren")}
                <ReportProfile id={item.id} />
              </>
            )}
          />
        )}
      </Card>
      {social ? (
        <Card className="core-panel core-social-lists">
          <section>
            <h2>{t("Spieleinladungen")}</h2>
            {social.invitations.length ? (
              <ul className="core-player-list">
                {social.invitations.map(({ matchId, host }) => (
                  <li key={matchId}>
                    {t("Einladung von {name}", { name: host })}{" "}
                    <Button
                      variant="outline"
                      disabled={action.pending}
                      onClick={() =>
                        void action.run(async () => {
                          await coreApi.accept(
                            account,
                            matchId,
                            new AbortController().signal,
                          );
                          void navigate("/match/" + matchId);
                        })
                      }
                    >
                      {t("Lobby beitreten")}
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p>{t("Keine Einträge.")}</p>
            )}
          </section>
          <SocialList
            title={t("Freunde")}
            entries={social.friends}
            actions={(item) => (
              <>
                {button(item, "remove", "Freundschaft entfernen")}
                {button(item, "block", "Blockieren")}
                <ReportProfile id={item.id} />
              </>
            )}
          />
          <SocialList
            title={t("Eingehende Anfragen")}
            entries={social.incoming}
            actions={(item) => (
              <>
                {button(item, "accept", "Annehmen")}
                {button(item, "remove", "Ablehnen")}
                {button(item, "block", "Blockieren")}
              </>
            )}
          />
          <SocialList
            title={t("Gesendete Anfragen")}
            entries={social.outgoing}
            actions={(item) => button(item, "remove", "Zurückziehen")}
          />
          <SocialList
            title={t("Blockierte Spieler")}
            entries={social.blocked}
            actions={(item) => button(item, "unblock", "Blockierung aufheben")}
          />
        </Card>
      ) : (
        !result.error && <p role="status">{t("Wird geladen …")}</p>
      )}
    </>
  );
}

export function CoreFriends() {
  const { t } = useI18n();
  const { state } = useAuth();
  const features = useCoreFeatures();
  if (features.checking || state.status === "initializing")
    return <p role="status">{t("Wird geladen …")}</p>;
  if (!features.online) return <Navigate replace to="/play" />;
  return (
    <article className="core-page core-friends">
      <h1>{t("Freunde")}</h1>
      {state.status === "authenticated" ? (
        <Friends key={state.user.id} account={state.user.id} />
      ) : (
        <Card>
          <p>{t("Melde dich an, um Freunde zu finden.")}</p>
          <Link
            className="ds-button ds-button--primary"
            to="/login?weiter=%2Ffriends"
          >
            {t("Anmelden")}
          </Link>
        </Card>
      )}
    </article>
  );
}
