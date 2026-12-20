import { type Locale, type CategoryNode } from "@mindclash/shared";
import { nativeNames, translate } from "../i18n/messages";

export function topicPlayable(node: CategoryNode, locale: Locale) {
  if (!node.trainingCounts) return undefined;
  return (node.trainingCounts[locale] ?? 0) >= 5;
}

export function topicSummary(
  node: CategoryNode,
  empty: string,
  preferred: Locale,
) {
  if (!node.trainingCounts) return undefined;
  const count = node.trainingCounts[preferred] ?? 0;
  return topicPlayable(node, preferred)
    ? nativeNames[preferred] + " · " + count
    : nativeNames[preferred] +
        " · " +
        count +
        "/5 " +
        translate(preferred, "Fragen") +
        " · " +
        empty;
}
