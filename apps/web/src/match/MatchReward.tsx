import { Coins } from "lucide-react";
import { Link } from "react-router-dom";
import { useI18n } from "../i18n/LanguageProvider";

export function MatchReward({ coins }: { coins?: number }) {
  const { t, locale } = useI18n();
  if (!coins || coins <= 0) return null;
  return (
    <Link className="ds-button ds-button--reward" to="/shop">
      <Coins size={19} aria-hidden />
      +{coins.toLocaleString(locale)} {t("Coins gesammelt")} · {t("Itemshop")}
    </Link>
  );
}
