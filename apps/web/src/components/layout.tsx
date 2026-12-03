import type { ReactNode } from "react";

type Children = { children: ReactNode };
export function PageContainer({ children }: Children) {
  return <div className="ds-container">{children}</div>;
}
export function ContentSection({
  id,
  title,
  children,
}: Children & { id: string; title: string }) {
  return (
    <section id={id} className="ds-section" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`}>{title}</h2>
      {children}
    </section>
  );
}
export function ResponsiveGrid({
  children,
  compact = false,
}: Children & { compact?: boolean }) {
  return (
    <div className={`ds-grid ${compact ? "ds-grid--compact" : ""}`}>
      {children}
    </div>
  );
}
export function FlexLayout({ children }: Children) {
  return <div className="ds-actions">{children}</div>;
}
export function GamingPanel({ children }: Children) {
  return <div className="ds-card ds-card--gaming ds-stack">{children}</div>;
}
export function ScrollContainer({
  children,
  label,
}: Children & { label: string }) {
  return (
    <div className="ds-scroll" tabIndex={0} role="region" aria-label={label}>
      {children}
    </div>
  );
}
export function ResponsiveStack({ children }: Children) {
  return <div className="ds-stack">{children}</div>;
}
