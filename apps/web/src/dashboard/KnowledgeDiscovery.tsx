import { useI18n } from "../i18n/LanguageProvider";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { CategoryNode } from "@mindclash/shared";
import { topicSummary } from "../app/topicAvailability";
import { CategoryCard } from "../components/gaming";
import { Button, Card, Skeleton } from "../components/ui";
import { getFeaturedCategories } from "../system-data";
import type { WidgetData } from "./contracts";
import { categoryPath } from "../universe/catalog";
import { readFavoriteIds } from "../universe/preferences";

export function KnowledgeDiscovery({
  offline,
  accountId,
  favorites,
  compact = false,
}: {
  offline: boolean;
  accountId?: string;
  favorites?: readonly string[];
  compact?: boolean;
}) {
  const { t, locale } = useI18n();
  const heading = useRef<HTMLHeadingElement>(null);
  const [request, setRequest] = useState(0);
  const [result, setResult] = useState<
    WidgetData<CategoryNode> & { preferred?: boolean }
  >({
    state: "loading",
  });
  useEffect(() => {
    if (offline) return;
    const controller = new AbortController();
    setResult({ state: "loading" });
    void getFeaturedCategories(
      controller.signal,
      accountId ? (favorites ?? []) : readFavoriteIds(),
      locale,
    ).then(
      (data) => {
        if (!controller.signal.aborted) setResult({ state: "ready", ...data });
      },
      () => {
        if (!controller.signal.aborted) setResult({ state: "error" });
      },
    );
    return () => controller.abort();
  }, [offline, request, accountId, favorites, locale]);

  return (
    <section
      className="dash-section"
      id="wissenswelten"
      aria-labelledby="worlds-title"
      tabIndex={-1}
    >
      <div className="dash-section-head">
        <h2 id="worlds-title" tabIndex={-1} ref={heading}>
          {t(compact ? "Wissenswelten" : "Wissenswelten entdecken")}
        </h2>
        <Link to="/universe">
          {t(compact ? "Alle Wissenswelten" : "Zum Wissensuniversum")}{" "}
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
      {offline ? (
        <Card>
          <p role="status">
            {t(
              "Dein Browser ist offline. Die Wissenswelten werden nach der Wiederverbindung geladen.",
            )}
          </p>
        </Card>
      ) : result.state === "loading" ? (
        <div aria-busy="true">
          <p role="status" className="dash-intro">
            {t("Wissenswelten werden geladen …")}
          </p>
          <div className="dash-worlds" aria-hidden="true">
            {[0, 1, 2].map((key) => (
              <Card key={key}>
                <Skeleton />
              </Card>
            ))}
          </div>
        </div>
      ) : result.state === "error" ? (
        <Card>
          <p role="alert">
            {t("Die Wissenswelten konnten nicht geladen werden.")}
          </p>
          <Button
            variant="outline"
            onClick={() => {
              heading.current?.focus();
              setRequest((previous) => previous + 1);
            }}
          >
            {t("Wissenswelten erneut laden")}
          </Button>
        </Card>
      ) : (
        result.state === "ready" &&
        (result.items.length ? (
          <div>
            {!compact && (
              <p className="dash-intro">
                {result.preferred
                  ? t("Lokale Favoriten zuerst")
                  : t("Auswahl aus dem Katalog")}
              </p>
            )}
            <div className="dash-worlds">
              {result.items.map((node) => (
                <Link key={node.id} to={categoryPath(node.slug)}>
                  <CategoryCard
                    slug={node.slug}
                    title={node.name}
                    description={compact ? topicSummary(node, t("In Vorbereitung"), locale) : node.description}
                  />
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <Card>
            <p role="status">
              {t("Der Katalog enthält aktuell keine aktiven Wissenswelten.")}
            </p>
          </Card>
        ))
      )}
    </section>
  );
}
