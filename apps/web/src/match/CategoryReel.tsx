import {
  useLayoutEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { CircleHelp } from "lucide-react";
import { showPreparationMs } from "@mindclash/shared/quizshow";
import { useI18n } from "../i18n/LanguageProvider";
import { MatchClock } from "./MatchClock";
import { reelTopic, reelTopics, type ReelTopic } from "./reelTopics";
import { remaining, type ClockSample } from "./state";
import "./category-reel.css";

type Topic = { rootSlug?: string; name?: string };
type Props = {
  round: number;
  total: number;
  category?: Topic | null;
  pool?: Topic[];
  clock: ClockSample;
  deadline: string;
  motion: boolean;
  paused?: boolean;
  sound?: boolean;
  onExpired?: () => void;
  pilot?: ReactNode;
};

const travel = 11;
const overscan = 5;

// Only the order of the passing cards is decorative. The winning slot always
// comes from this round's server snapshot, including after a reconnect.
function cards(topics: ReelTopic[], selected: ReelTopic, round: number) {
  const ring = ["sport", "geografie", "weltraum", "musik", "natur-tiere"];
  const order = (topic: ReelTopic) => {
    const position = ring.indexOf(topic.slug);
    return position === -1 ? ring.length : position;
  };
  const sequence = [
    ...topics.filter((topic) => topic.slug !== selected.slug),
    selected,
  ].sort((a, b) => order(a) - order(b));
  const winner = sequence.indexOf(selected);
  const at = (offset: number) =>
    sequence[
      (winner + (offset % sequence.length) + sequence.length) % sequence.length
    ]!;
  const neighbours = new Set(Array.from({ length: 5 }, (_, i) => at(i - 2)));
  const runup = sequence.filter((topic) => !neighbours.has(topic));
  const center = overscan + travel;
  return Array.from({ length: center + overscan + 1 }, (_, i) => {
    const offset = i - center;
    const topic =
      Math.abs(offset) > 2 && runup.length > overscan
        ? runup[(round * 7 + i) % runup.length]!
        : at(offset);
    return { offset, topic };
  });
}

function TopicArt({ topic }: { topic: ReelTopic }) {
  if (topic.slug === "weltraum")
    return (
      <svg
        viewBox="0 0 100 78"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      >
        <circle cx="50" cy="39" r="26" />
        <ellipse
          cx="50"
          cy="39"
          rx="46"
          ry="10"
          transform="rotate(-27 50 39)"
          strokeDasharray="125 42 40"
        />
        <path d="M13 9v12m-6-6h12m64 31v9m-4-4h8" strokeWidth="3" />
      </svg>
    );
  return <topic.icon strokeWidth={1.85} />;
}

export function CategoryReel({
  round,
  total,
  category,
  pool,
  clock,
  deadline,
  motion,
  paused = false,
  sound,
  onExpired,
  pilot,
}: Props) {
  const { t, locale } = useI18n();
  const stage = useRef<HTMLElement>(null);
  // A legacy countdown can identify a fixed world from its filters, but
  // a mixed pool must wait for the actual release instead of guessing.
  const single =
    pool?.length && pool.every((entry) => entry.rootSlug === pool[0]?.rootSlug)
      ? pool[0]
      : undefined;
  const slug = category?.rootSlug ?? single?.rootSlug;
  const name = category?.name ?? single?.name;
  const selected = useMemo(
    () =>
      slug
        ? reelTopic(slug, locale, name)
        : {
            slug: "",
            name: t("Kategorie wird gewählt"),
            icon: CircleHelp,
            color: "#cdc4ff",
          },
    [slug, locale, name, t],
  );
  const strip = useMemo(() => {
    const eligible = new Set(pool?.map((entry) => entry.rootSlug));
    const all = reelTopics(locale);
    const filtered = all.filter((topic) => eligible.has(topic.slug));
    return cards(filtered.length ? filtered : all, selected, round);
  }, [pool, locale, selected, round]);

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    // CSS handles the whole flight on the compositor. Seek once per server
    // sample instead of starting a new three-second timer on every refresh.
    const sync = () => {
      const left = remaining(
        clock,
        deadline,
        paused ? clock.measuredAt : performance.now(),
      );
      const elapsed = Math.max(0, showPreparationMs - left);
      for (const animation of el.getAnimations({ subtree: true })) {
        if (
          typeof CSSAnimation === "undefined" ||
          !(animation instanceof CSSAnimation) ||
          !animation.animationName.startsWith("reel-")
        )
          continue;
        animation.currentTime = elapsed;
        if (paused || document.hidden) animation.pause();
        else if (animation.playState === "paused") animation.play();
      }
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [clock, deadline, motion, paused, slug]);

  return (
    <section
      className="category-reel"
      ref={stage}
      data-moving={motion}
      data-ready={!!slug}
      data-paused={paused}
      style={
        {
          "--reel-time": showPreparationMs + "ms",
          "--travel": travel * 100 + "%",
        } as CSSProperties
      }
    >
      <div className="reel-heading">
        <p>{t("Frage {number} von {total}", { number: round, total })}</p>
        <h1>{t("Nächste Kategorie")}</h1>
      </div>
      <div className="reel-window" aria-hidden>
        <div className="reel-ruler" />
        <div className="reel-track">
          {strip.map(({ topic, offset }) => (
            <div
              key={offset}
              className="reel-card"
              data-slot={offset}
              data-side={Math.sign(offset)}
              data-topic={topic.slug}
              style={
                {
                  left: offset * 100 + "%",
                  "--topic": topic.color,
                } as CSSProperties
              }
            >
              <div className="reel-art">
                <TopicArt topic={topic} />
              </div>
              <strong data-long={topic.name.length > 13}>{topic.name}</strong>
            </div>
          ))}
        </div>
        <div className="reel-marker" />
      </div>
      <div className="reel-start">
        <span className="match-sr" role="status">
          {selected.name}
        </span>
        <MatchClock
          countdown
          sound={sound}
          clock={clock}
          deadline={deadline}
          duration={showPreparationMs}
          paused={paused}
          onExpired={onExpired}
        />
        <span>{paused ? t("Spiel pausiert") : t("Frage startet gleich")}</span>
        {pilot}
      </div>
    </section>
  );
}
