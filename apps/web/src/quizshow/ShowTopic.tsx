import { useRead } from "../app/useRead";
import { useI18n } from "../i18n/LanguageProvider";
import { reelTopic, reelTopics } from "../match/reelTopics";
import { getCategoryRoots } from "../system-data";
import { indexCatalog } from "../universe/catalog";

// A late join or an older server may go straight to an active question.
// Keep the prompt, clock and controls visible throughout this short draw.
export function ShowTopic({
  categoryId,
  paused,
}: {
  categoryId: string;
  paused: boolean;
}) {
  const { locale } = useI18n();
  const { value } = useRead(getCategoryRoots, "public-show-topics");
  const entry = value && indexCatalog(value, locale).byId.get(categoryId);
  if (!entry) return null;
  const topic = reelTopic(entry.rootSlug, locale, entry.node.name);
  const others = reelTopics(locale)
    .filter((item) => item.slug !== topic.slug)
    .slice(0, 6);
  return (
    <div className="show-topic" data-paused={paused}>
      <span aria-hidden>
        <span>
          {[...others, topic].map((item) => (
            <item.icon key={item.slug} color={item.color} />
          ))}
        </span>
      </span>
      <strong>{topic.name}</strong>
    </div>
  );
}
