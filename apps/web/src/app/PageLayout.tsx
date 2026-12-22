import { useI18n } from "../i18n/LanguageProvider";
import type { ReactNode } from "react";
import { ResponsiveStack } from "../components/layout";

export type PageVariant =
  | "standard"
  | "dashboard"
  | "full"
  | "detail"
  | "settings"
  | "auth"
  | "profile"
  | "profile-public"
  | "profile-guest"
  | "help"
  | "system"
  | "notice";

export function PageLayout({
  title,
  variant = "standard",
  description,
  actions,
  children,
}: {
  title: string;
  variant?: PageVariant;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { label } = useI18n();
  return (
    <article className="app-page" data-layout={variant}>
      <header>
        <h1>{label(title)}</h1>
        {description && <p>{description}</p>}
        {actions}
      </header>
      <ResponsiveStack>{children}</ResponsiveStack>
    </article>
  );
}
