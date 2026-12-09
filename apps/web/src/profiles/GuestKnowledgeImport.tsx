import { useI18n } from "../i18n/LanguageProvider";
import { useState } from "react";
import {
  playerLimits,
  type CategoryNode,
  type OwnProfile,
} from "@mindclash/shared";
import { useAuthAction } from "../auth/AuthFields";
import { getCategoryTree } from "../system-data";
import {
  clearLocalSelection,
  readLocalSelection,
} from "../universe/preferences";
import { usePlayer } from "./PlayerProvider";

function categoryIds(roots: CategoryNode[]) {
  const all = new Set<string>();
  function add(node: CategoryNode) {
    all.add(node.id);
    node.children.forEach(add);
  }
  roots.forEach(add);
  return all;
}

export function GuestKnowledgeImport() {
  const { profile } = usePlayer();
  if (!profile) return null;
  return (
    <>
      <ImportOptions key={profile.id + "-guest"} profile={profile} />
      <ImportOptions
        key={profile.id + "-legacy"}
        profile={profile}
        accountId={profile.id}
      />
    </>
  );
}

function ImportOptions({
  profile,
  accountId,
}: {
  profile: OwnProfile;
  accountId?: string;
}) {
  const { label: localizedMessage, t, label: localized } = useI18n();
  const store = usePlayer();
  const [snapshot, setSnapshot] = useState(() => readLocalSelection(accountId));
  const [dismissed, setDismissed] = useState(false);
  const [feedback, setFeedback] = useState("");
  const action = useAuthAction();
  if (dismissed || (!snapshot.favorites.length && !snapshot.loadout.length))
    return feedback ? <p role="status">{localized(feedback)}</p> : null;

  function save(mode: "replace" | "merge") {
    void action.run(async () => {
      const controller = new AbortController();
      const available = categoryIds(
        await getCategoryTree(controller.signal, false),
      );
      const sources = Object.entries(snapshot) as [
        keyof typeof snapshot,
        string[],
      ][];
      const knowledge: Partial<typeof snapshot> = {};
      let skipped = 0;
      for (const [key, local] of sources) {
        const valid = local.filter((id) => available.has(id));
        const merged = [
          ...new Set([
            ...(mode === "merge" ? profile.knowledge[key] : []),
            ...valid,
          ]),
        ];
        knowledge[key] = merged.slice(0, playerLimits[key]);
        skipped +=
          local.length -
          valid.length +
          Math.max(0, merged.length - playerLimits[key]);
      }
      await store.save({ revision: profile.revision, knowledge });
      clearLocalSelection(accountId);
      setSnapshot({ favorites: [], loadout: [] });
      setFeedback(
        skipped
          ? `Auswahl gespeichert. ${skipped} ungültige oder überzählige Einträge wurden ausgelassen.`
          : "Die Auswahl wurde für dein Konto gespeichert.",
      );
    });
  }

  return (
    <section className="profile-guest-integration">
      <h3>
        {accountId ? t("Frühere lokale Kontoauswahl") : t("Lokale Gastauswahl")}
      </h3>
      <p>
        {snapshot.favorites.length} {t("Favoriten und")}{" "}
        {snapshot.loadout.length} {t("Themen auf diesem Gerät.")}
      </p>
      <div className="ds-actions">
        <button
          type="button"
          className="ds-button ds-button--primary"
          disabled={action.pending || store.busy}
          onClick={() => save("replace")}
        >
          {t("Lokale Auswahl übernehmen")}
        </button>
        <button
          type="button"
          className="ds-button ds-button--outline"
          disabled={action.pending || store.busy}
          onClick={() => save("merge")}
        >
          {t("Auswahlen zusammenführen")}
        </button>
        <button
          type="button"
          className="ds-button ds-button--outline"
          disabled={action.pending}
          onClick={() => setDismissed(true)}
        >
          {t("Kontoauswahl behalten")}
        </button>
        <button
          type="button"
          className="ds-button ds-button--outline"
          disabled={action.pending}
          onClick={() => {
            clearLocalSelection(accountId);
            setSnapshot({ favorites: [], loadout: [] });
            setFeedback("Die lokale Auswahl wurde verworfen.");
          }}
        >
          {t("Lokale Auswahl verwerfen")}
        </button>
      </div>
      {action.error && <p role="alert">{localizedMessage(action.error)}</p>}
    </section>
  );
}
