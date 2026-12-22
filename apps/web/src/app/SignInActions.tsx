import { LogIn } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../i18n/LanguageProvider";

export function SignInActions({
  returnTo,
  guestFirst = false,
  large = false,
  message,
  children,
}: {
  returnTo: string;
  guestFirst?: boolean;
  large?: boolean;
  message?: string;
  children?: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <div className="sign-in-actions">
      {message && <p>{message}</p>}
      <div className="ds-actions">
        {guestFirst && children}
        <Link
          className={`ds-button ds-button--${guestFirst ? "outline" : "primary"}${large ? " ds-button--lg" : ""}`}
          to={"/login?weiter=" + encodeURIComponent(returnTo)}
        >
          <LogIn size={18} aria-hidden />
          {t("Anmelden")}
        </Link>
        {!guestFirst && children}
      </div>
    </div>
  );
}
