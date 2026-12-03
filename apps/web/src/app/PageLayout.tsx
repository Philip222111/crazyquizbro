import type { ReactNode } from "react";
import { ResponsiveStack } from "../components/layout";

export type PageVariant =
  "standard" | "dashboard" | "full" | "detail" | "settings" | "auth";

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
  return (
    <article className="app-page" data-layout={variant}>
      <header>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {actions}
      </header>
      <ResponsiveStack>{children}</ResponsiveStack>
    </article>
  );
}
