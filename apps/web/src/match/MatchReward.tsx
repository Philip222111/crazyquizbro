import { Coins } from "lucide-react";
import { Link } from "react-router-dom";
import { useShopAccount } from "../app/useInventory";
import { useAuth } from "../auth/AuthProvider";
import { previewItem } from "../app/shopPreview";
import { useI18n } from "../i18n/LanguageProvider";

export function MatchReward({ coins }: { coins?: number }) {
  const { t, locale } = useI18n();
  const { state } = useAuth();
  const preview = previewItem(useShopAccount(), state.status === "guest");
  if (!coins || coins <= 0) return null;
  return (
    <Link className="ds-button ds-button--reward" to="/shop">
      <Coins size={19} aria-hidden />+{coins.toLocaleString(locale)}{" "}
      {t("Coins gesammelt")} · {t("Itemshop")}
      {preview && " · " + preview.name}
    </Link>
  );
}
