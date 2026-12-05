import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { PublicCategory } from "@mindclash/shared";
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
}: {
  offline: boolean;
  accountId?: string;
  favorites?: readonly string[];
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [request, setRequest] = useState(0);
  const [result, setResult] = useState<
    WidgetData<PublicCategory> & { preferred?: boolean }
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
    ).then(
      (data) => {
        if (!controller.signal.aborted) setResult({ state: "ready", ...data });
      },
      () => {
        if (!controller.signal.aborted) setResult({ state: "error" });
      },
    );
    return () => controller.abort();
  }, [offline, request, accountId, favorites]);

  return (
    <section
      className="dash-section"
      id="wissenswelten"
      aria-labelledby="worlds-title"
      tabIndex={-1}
    >
      <div className="dash-section-head">
        <h2 id="worlds-title" tabIndex={-1} ref={heading}>
          Wissenswelten entdecken
        </h2>
        <Link to="/universe">
          Zum Wissensuniversum <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
      {offline ? (
        <Card>
          <p role="status">
            Dein Browser ist offline. Die Wissenswelten werden nach der
            Wiederverbindung geladen.
          </p>
        </Card>
      ) : result.state === "loading" ? (
        <div aria-busy="true">
          <p role="status" className="dash-intro">
            Wissenswelten werden geladen …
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
          <p role="alert">Die Wissenswelten konnten nicht geladen werden.</p>
          <Button
            variant="outline"
            onClick={() => {
              heading.current?.focus();
              setRequest((previous) => previous + 1);
            }}
          >
            Wissenswelten erneut laden
          </Button>
        </Card>
      ) : (
        result.state === "ready" &&
        (result.items.length ? (
          <div>
            <p className="dash-intro">
              {result.preferred
                ? "Lokale Favoriten zuerst"
                : "Auswahl aus dem Katalog"}
            </p>
            <div className="dash-worlds">
              {result.items.map(({ id, slug, name, description }) => (
                <Link key={id} to={categoryPath(slug)}>
                  <CategoryCard
                    slug={slug}
                    title={name}
                    description={description}
                  />
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <Card>
            <p role="status">
              Der Katalog enthält aktuell keine aktiven Wissenswelten.
            </p>
          </Card>
        ))
      )}
    </section>
  );
}
