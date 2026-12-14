import { supportedLocales, type CategoryNode } from "@mindclash/shared";
import { nativeNames } from "../i18n/messages";

export function topicLanguages(node: CategoryNode) {
  const counts = node.trainingCounts;
  return counts && supportedLocales.filter((code) => (counts[code] ?? 0) >= 5);
}

export function topicSummary(node: CategoryNode, empty: string) {
  const languages = topicLanguages(node);
  if (!languages) return undefined;
  return languages.map((code) => nativeNames[code] + "\u00a0·\u00a0" + node.trainingCounts?.[code]).join("  /  ") || empty;
}
