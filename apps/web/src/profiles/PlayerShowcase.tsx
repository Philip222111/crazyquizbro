import { StudyPanel } from "../training/StudyPanel";
import { learningText } from "../i18n/learning";
import { useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { profileAccents, type OwnProfile } from "@mindclash/shared";
import {
  ratingTier,
  categorySampleSize,
  selectedVariant,
  type CoreProgress as Summary,
} from "@mindclash/shared/game";
import {
  Rocket,
  Flame,
  Orbit,
  Trophy,
  Pyramid,
  Lock,
  Star,
  ShieldHalf,
  ChevronRight,
  ChartColumn,
  History,
  Crown,
  Check,
} from "lucide-react";
import { RankEmblem } from "../components/gaming";
import { useI18n } from "../i18n/LanguageProvider";
import { categoryName } from "../i18n/categories";
import { coreApi } from "../app/core-api";
import { useCoreFeatures } from "../app/CoreFeatures";
import { CoreProgress, RankName, QuizshowStats } from "../app/CoreOnlinePages";
import { useRead } from "../app/useRead";
import { useInventory } from "../app/useInventory";
import { Pilot } from "../app/Pilot";
import { ProfileAvatar, ProfileBanner, KnowledgePassport } from "./ProfileArt";
import "./showcase.css";

function badges(value: Summary) {
  const { bestCombo, worlds, pyramid, correct } = value.milestones;
  return [
    [Rocket, "Erster Flug", "Richtige Antworten", correct, 1, "#d99cff"],
    [Flame, "Feuerlauf", "Beste Trefferfolge", bestCombo, 5, "#ff9259"],
    [Orbit, "Weltenreise", "Wissenswelten", worlds, 3, "#60e0ff"],
    [Pyramid, "Gipfelstürmer", "Erreichte Stufe", pyramid, 10, "#a898ff"],
    [Trophy, "Quizchampion", "Siege", value.wins, 10, "#ffcc55"],
  ] as const;
}
function Awards({ value }: { value: Summary }) {
  const { t } = useI18n();
  const [open, expand] = useState(false);
  return (
    <div className="showcase-awards">
      <div className="showcase-label">
        <h2>{t("Erfolge")}</h2>
        <button aria-expanded={open} onClick={() => expand(!open)}>
          {t("Abzeichen ansehen")}
          <ChevronRight size={15} />
        </button>
      </div>
      <ul>
        {badges(value).map(([Icon, name, goal, n, need, color]) => (
          <li
            key={name}
            style={{ "--gem": color } as CSSProperties}
            data-earned={n >= need}
          >
            <div className="gem">
              <svg viewBox="0 0 100 100" aria-hidden>
                <path
                  d="M50 3 86 20 94 57 72 90 50 99 28 90 6 57 14 20Z"
                  fill="currentColor"
                />
                <path
                  d="M50 7 84 23 88 56 69 86 50 94 31 86 12 56 16 23Z"
                  fill="#131435"
                />
                <path
                  d="M50 11 79 27 84 55 67 79 50 89 33 79 16 55 21 27Z"
                  fill="currentColor"
                  opacity=".26"
                />
                <path
                  d="M50 4 14 20 6 57 22 26Z M48 94 12 65 28 90Z M52 94 88 65 72 90Z"
                  fill="white"
                  opacity=".8"
                />
                <path
                  d="M2 37 18 54 29 73 9 63ZM98 37 82 54 71 73 91 63Z"
                  fill="currentColor"
                />
              </svg>
              <Icon aria-hidden strokeWidth={2.4} />
              {n >= need ? (
                <Check aria-label={t("Erreicht")} />
              ) : (
                <Lock aria-label={t("Gesperrt")} />
              )}
            </div>
            <strong>{t(name)}</strong>
            {open && (
              <small>
                {t(goal)}
                <br />
                {Math.min(n, need)} / {need}
              </small>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
function Worlds({ value }: { value: Summary }) {
  const { t, locale } = useI18n();
  const best = value.categories[0];
  const percent = (row: Summary["categories"][number]) =>
    new Intl.NumberFormat(locale, { style: "percent" }).format(
      row.correct / row.total,
    );
  return (
    <section className="profile-worlds">
      <div className="showcase-label">
        <h2>{t("Wissen nach Welt")}</h2>
        <Link to="/universe">
          {t("Wissenswelten")}
          <ChevronRight size={15} aria-hidden />
        </Link>
      </div>
      {best ? (
        <>
          <Link to={"/universe/" + best.slug} className="world-lead">
            <b>{categoryName(best.slug, locale, best.name)}</b>
            <span>
              {percent(best)}
              <small>{t("Beste Wissenswelt")}</small>
            </span>
          </Link>
          {best.total < categorySampleSize && (
            <p>{t("Vorläufig · weniger als 10 Antworten")}</p>
          )}

          {value.categories.slice(0, 3).map((row) => (
            <div key={row.id} className="world-meter">
              <span>{categoryName(row.slug, locale, row.name)}</span>
              <progress
                value={row.correct}
                max={row.total}
                aria-label={categoryName(row.slug, locale, row.name)}
              />
              <b>{percent(row)}</b>
            </div>
          ))}
        </>
      ) : (
        <div className="empty-worlds">
          <p>
            {t(
              "Deine Weltstatistik erscheint nach deinem ersten Match mit Fragen aus einer Wissenswelt.",
            )}
          </p>
          <Link className="ds-button ds-button--outline" to="/universe">
            {t("Wissenswelten entdecken")} <ChevronRight size={15} />
          </Link>
        </div>
      )}
    </section>
  );
}

export function PlayerShowcase({ profile }: { profile: OwnProfile }) {
  const { t, label, locale } = useI18n();
  const { online, training } = useCoreFeatures();
  const account = online || training ? profile.id : "";
  const { shop } = useInventory(account);
  const suit = selectedVariant(shop?.outfit ?? {}, "suit");
  const { value, error, reload } = useRead(
    (signal) => coreApi.progress(account, signal),
    account,
  );
  const rank = value?.rank;
  const stats = value?.milestones;
  const [details, select] = useState<"history" | "stats">();
  const key = "mindclash-title:" + profile.id;
  const [preferred, choose] = useState(() => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  });
  const earned = value
    ? badges(value).filter(([, , , n, goal]) => n >= goal)
    : [];
  const title = earned.find((entry) => entry[1] === preferred) ?? earned.at(-1);
  const number = new Intl.NumberFormat(locale);
  const format = (n: number | undefined) =>
    n === undefined ? "—" : number.format(n);
  return (
    <section
      className="showcase"
      aria-label={t("Spieleridentität")}
      style={
        { "--personal": profileAccents[profile.accent][1] } as CSSProperties
      }
    >
      <div className="star-banner">
        {profile.edit.banner && <ProfileBanner banner={profile.banner} />}
        <div className="portrait" data-suit={suit}>
          {profile.edit.avatar ? (
            <ProfileAvatar avatar={profile.avatar} size={140} />
          ) : (
            <Pilot suit={suit} outfit={shop?.outfit} focus="visor" />
          )}
        </div>
        <div className="tagline">
          <h2>
            <bdi>{profile.displayName}</bdi>
            {title && <small>@{profile.username}</small>}
          </h2>
          <div>
            {title ? (
              <>
                <Crown aria-hidden size={18} />
                {t(title[1])}
              </>
            ) : (
              <>@{profile.username}</>
            )}
          </div>
          {stats ? (
            <div className="xp-wrap">
              <strong>{t("Level {n}", { n: stats.level })}</strong>
              <span>
                {format(stats.xp)} / {format(stats.nextLevel)} {t("XP")}
              </span>
              <progress
                value={stats.xp}
                max={stats.nextLevel}
                aria-label={t("Erfahrung")}
              />
            </div>
          ) : null}
        </div>
        <div className="medallion">
          {rank ? (
            <>
              <RankEmblem rank={ratingTier(rank.value).name} size={100} />
              <strong>
                <small>{t("Rang")}</small>
                <RankName rank={rank} />
              </strong>
            </>
          ) : (
            <>
              <ShieldHalf aria-hidden size={72} />
              <strong>
                {value?.savedRating != null
                  ? t("Privates Profil")
                  : value
                    ? t("Noch ohne Rang")
                    : t("Rang")}
              </strong>
            </>
          )}
        </div>
      </div>
      {profile.edit.bio && <p className="profile-bio">{profile.edit.bio}</p>}
      {error ? (
        <p role="alert">
          {label(error)} <button onClick={reload}>{t("Erneut laden")}</button>
        </p>
      ) : value && !stats ? (
        <CoreProgress supplied={value} />
      ) : !value || !stats ? (
        account ? (
          <p role="status">{t("Wird geladen …")}</p>
        ) : null
      ) : (
        <>
          <dl className="record-line">
            <div>
              <dt>{t("Siege")}</dt>
              <dd>{format(value.wins)}</dd>
            </div>
            <div>
              <dt>{t("Genauigkeit")}</dt>
              <dd>
                {value.accuracy === null
                  ? "—"
                  : new Intl.NumberFormat(locale, { style: "percent" }).format(
                      value.accuracy / 100,
                    )}
              </dd>
            </div>
            <div>
              <dt>{t("Beste Trefferfolge")}</dt>
              <dd>{format(stats.bestCombo)}</dd>
            </div>
            <div>
              <dt>{t("Rating")}</dt>
              <dd>{format(rank?.value ?? value.savedRating ?? undefined)}</dd>
            </div>
          </dl>
          <div className="showcase-grid">
            <section>
              <Awards value={value} />
              <div className="showcase-buttons">
                <button
                  className="ds-button ds-button--outline ds-button--sm"
                  aria-expanded={details === "history"}
                  onClick={() =>
                    select(details === "history" ? undefined : "history")
                  }
                >
                  <History size={18} aria-hidden />
                  {t("Matchhistorie")}
                </button>
                <button
                  className="ds-button ds-button--outline ds-button--sm"
                  aria-expanded={details === "stats"}
                  onClick={() =>
                    select(details === "stats" ? undefined : "stats")
                  }
                >
                  <ChartColumn size={18} aria-hidden />
                  {t("Alle Statistiken")}
                </button>
              </div>
            </section>
            <Worlds value={value} />
          </div>
          {details === "history" && <CoreProgress supplied={value} />}
          {details === "stats" && (
            <section className="more-stats">
              <h2>{t("Alle Statistiken")}</h2>
              <p>
                {t(
                  "10 XP pro richtiger Antwort in abgeschlossenen Spielen. Alle 250 XP steigt dein Level.",
                )}
              </p>
              <p>
                {t(
                  "Die Trefferquote und die Wissenswelten beziehen sich auf abgeschlossene Matches ausserhalb der Quizshow.",
                )}
              </p>
              <p>
                {t("Richtige Antworten")} · {format(stats.correct)}
              </p>
              <QuizshowStats value={value} />
              {(["ranked", "unranked"] as const).map((mode) => (
                <p key={mode}>
                  <b>{t(mode === "ranked" ? "Ranked" : "Unranked")}</b> ·{" "}
                  {value.byMode[mode].matches} {t("Matches")} ·{" "}
                  {value.byMode[mode].wins} {t("Siege")}
                </p>
              ))}
              {value.categories.map((row) => (
                <div key={row.id}>
                  {categoryName(row.slug, locale, row.name)} · {row.correct}/
                  {row.total}
                  {row.total < categorySampleSize && (
                    <> · {t("Vorläufig · weniger als 10 Antworten")}</>
                  )}
                  {training && (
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
                </div>
              ))}
            </section>
          )}
        </>
      )}
      <div className="identity-about">
        <span>
          <Star size={16} aria-hidden />@{profile.username} · {t("Dabei seit")}{" "}
          {new Intl.DateTimeFormat(locale, {
            month: "long",
            year: "numeric",
          }).format(new Date(profile.joinedAt))}
        </span>
        <label>
          {t("Profil-Vollständigkeit")}{" "}
          <progress max={6} value={profile.complete} /> {profile.complete}/6
        </label>
        <Link
          className="ds-button ds-button--outline"
          to="/settings?bereich=Datenschutz"
        >
          {t("Datenschutz")}
        </Link>
      </div>
      {title && (
        <label className="study-title">
          {learningText[locale].title}{" "}
          <select
            value={title[1]}
            onChange={(event) => {
              const name = event.target.value;
              choose(name);
              try {
                localStorage.setItem(key, name);
              } catch {
                /* The choice lasts for this page. */
              }
            }}
          >
            {earned.map(([, name]) => (
              <option key={name} value={name}>
                {t(name)}
              </option>
            ))}
          </select>
        </label>
      )}
      {training && <StudyPanel key={profile.id} position={rank?.position} />}
      {profile.interestTopics.length > 0 && (
        <section className="more-stats">
          <h2>{t("Wissenspass")}</h2>
          <KnowledgePassport topics={profile.interestTopics} />
        </section>
      )}
    </section>
  );
}
