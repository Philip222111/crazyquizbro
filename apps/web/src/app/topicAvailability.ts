import {
  supportedLocales,
  type Locale,
  type CategoryNode,
} from "@mindclash/shared";
import { nativeNames } from "../i18n/messages";

export function topicLanguages(node: CategoryNode) {
  const counts = node.trainingCounts;
  return counts && supportedLocales.filter((code) => (counts[code] ?? 0) >= 5);
}

export function topicSummary(
  node: CategoryNode,
  empty: string,
  preferred: Locale,
) {
  const languages = topicLanguages(node);
  if (!languages) return undefined;
  const current = languages.includes(preferred) ? preferred : languages[0];
  return current
    ? nativeNames[current] + " · " + node.trainingCounts?.[current]
    : empty;
}
