import { categoryName } from "../i18n/categories";
import { useI18n } from "../i18n/LanguageProvider";
import { useId, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import {
  profileAccents,
  profileCatalog,
  profileDefaults,
  type PlayerIdentity,
  type ProfileTopic,
} from "@mindclash/shared";
import { worldStyle, worldTheme } from "../design-system/themes";

const entries = new Map(
  profileCatalog.map((item, index) => [item[0] as string, { item, index }]),
);
const hulls = [
  "M12 22 34 9h44l22 13v60L78 103H34L12 82Z",
  "M56 7 99 28l-4 54-39 23L17 82l-4-54Z",
  "M23 12h66l14 25-14 64H23L9 37Z",
  "M56 5 105 56 56 107 7 56Z",
];

export function ProfileAvatar({
  avatar,
  size = 52,
}: {
  avatar: string;
  size?: number;
}) {
  const { item, index } =
    entries.get(avatar) ?? entries.get(profileDefaults.avatar)!;
  const theme = worldTheme(item[0]);
  const Sigil = theme.icon;
  const gradient = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 112 112"
      className="profile-avatar"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradient} x2="1" y2="1">
          <stop stopColor={theme.primary} />
          <stop offset="1" stopColor="#121722" />
        </linearGradient>
      </defs>
      <path
        d={hulls[index % hulls.length]}
        fill={`url(#${gradient})`}
        stroke={theme.accent}
        strokeWidth="2"
      />
      <circle
        cx="56"
        cy="53"
        r="30"
        fill="#111723"
        fillOpacity=".55"
        stroke={theme.accent}
        strokeDasharray="2 4"
      />
      <path
        d="M36 87 43 78H69L76 87 56 96Z"
        fill={theme.accent}
        fillOpacity=".55"
      />
      <path
        d="M27 37h-7m72 0h-7M20 69h7m58 0h7"
        stroke={theme.accent}
        strokeWidth="2"
      />
      <Sigil
        x={37}
        y={34}
        width={38}
        height={38}
        color={theme.accent}
        strokeWidth={1.55}
      />
    </svg>
  );
}

export function ProfileBanner({ banner }: { banner: string }) {
  const { item, index } =
    entries.get(banner) ?? entries.get(profileDefaults.banner)!;
  const theme = worldTheme(item[0]);
  const Glyph = theme.icon;
  const gradient = useId();
  return (
    <svg
      className="profile-banner"
      viewBox="0 0 840 220"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradient} x2="1" y2="1">
          <stop stopColor="#101522" />
          <stop offset=".6" stopColor={theme.primary} />
          <stop offset="1" stopColor="#1b1628" />
        </linearGradient>
      </defs>
      <rect width="840" height="220" fill={`url(#${gradient})`} />
      <g fill="none" stroke={theme.accent} strokeOpacity=".35">
        {Array.from({ length: 8 }, (_, line) => {
          const y = 20 + line * 24;
          const bend = 75 + index * 5 + line * 7;
          return index % 2 === 0 ? (
            <path
              key={line}
              d={`M0 ${y}H${bend}L${bend + 105} ${y - 44}H540l125 55h175`}
            />
          ) : (
            <path
              key={line}
              d={`M0 ${y}C${bend} ${y + 110}, ${480 - bend / 5} ${y - 90}, 550 ${y}S770 ${y + 26},840 ${y - 28}`}
            />
          );
        })}
        <circle cx="630" cy="110" r="81" strokeDasharray="2 5" />
        <circle cx="630" cy="110" r="71" />
        <path d="M550 110 630 30 710 110 630 190Z" />
      </g>
      <Glyph
        x={583}
        y={63}
        width={94}
        height={94}
        color={theme.accent}
        strokeWidth={1.05}
      />
    </svg>
  );
}

export function PlayerIdentityCard({
  player,
  linked = false,
  title,
  rank,
  status,
  level,
}: {
  player: Pick<
    PlayerIdentity,
    "username" | "displayName" | "avatar" | "accent"
  >;
  linked?: boolean;
  title?: string;
  rank?: string;
  status?: string;
  level?: number;
}) {
  const { t, label } = useI18n();
  return (
    <div
      className="player-identity"
      style={
        {
          "--profile-accent": profileAccents[player.accent][1],
        } as CSSProperties
      }
    >
      <ProfileAvatar avatar={player.avatar} />
      <div>
        <strong>
          {linked ? (
            <Link to="/profile">{player.displayName}</Link>
          ) : (
            player.displayName
          )}
        </strong>
        <span>@{player.username}</span>
        {(title || rank || status || level !== undefined) && (
          <small>
            {[
              title && label(title),
              rank && label(rank),
              status && label(status),
              level !== undefined ? t("Level {n}", { n: level }) : undefined,
            ]
              .filter(Boolean)
              .join(" · ")}
          </small>
        )}
      </div>
    </div>
  );
}

export function KnowledgePassport({
  topics,
}: {
  topics: readonly ProfileTopic[];
}) {
  const { t, locale } = useI18n();
  return (
    <ul
      className="knowledge-passport"
      aria-label={t("Persönliche Wissensinteressen")}
    >
      {topics.map((topic) => {
        const Icon = worldTheme(topic.slug).icon;
        return (
          <li key={topic.id} style={worldStyle(topic.slug)}>
            <Icon size={18} aria-hidden="true" />
            <Link to={`/universe/${topic.slug}`}>
              {categoryName(topic.slug, locale, topic.name)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function KnowledgeSignature({
  topics,
}: {
  topics: readonly ProfileTopic[];
}) {
  const { t, locale } = useI18n();
  if (!topics.length) return null;
  const points = topics.map((topic, index) => ({
    ...topic,
    x: 34 + index * 50,
    y:
      37 +
      ([...topic.slug].reduce((value, char) => value + char.charCodeAt(0), 0) %
        62),
  }));
  return (
    <figure className="knowledge-signature">
      <svg viewBox="0 0 320 128" aria-hidden="true">
        <path
          d="M0 32H320M0 64H320M0 96H320M40 0V128M80 0V128M120 0V128M160 0V128M200 0V128M240 0V128M280 0V128"
          stroke="#53627b"
          opacity=".24"
        />
        <polyline
          points={points.map(({ x, y }) => `${x},${y}`).join(" ")}
          fill="none"
          stroke="#aebee1"
          strokeDasharray="3 4"
        />
        {points.map(({ id, slug, x, y }) => (
          <g key={id}>
            <circle
              cx={x}
              cy={y}
              r="9"
              stroke={worldTheme(slug).primary}
              fill="#111d2e"
            />
            <circle cx={x} cy={y} r="3.5" fill={worldTheme(slug).accent} />
          </g>
        ))}
      </svg>
      <figcaption>
        {t("Wissenssignatur meiner Interessen ·")}{" "}
        {topics
          .map((topic) => categoryName(topic.slug, locale, topic.name))
          .join(" · ")}
      </figcaption>
    </figure>
  );
}
