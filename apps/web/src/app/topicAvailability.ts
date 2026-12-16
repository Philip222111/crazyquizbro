import { type Locale, type CategoryNode } from "@mindclash/shared";
import { nativeNames } from "../i18n/messages";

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
  return topicPlayable(node, preferred)
    ? nativeNames[preferred] + " · " + node.trainingCounts[preferred]
    : empty;
}
