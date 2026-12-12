import { lazy, Suspense } from "react";
import {
  Link,
  useLocation,
  useMatches,
  useSearchParams,
} from "react-router-dom";
import { PageLayout } from "../app/PageLayout";
import { useAuth } from "../auth/AuthProvider";
import { useI18n } from "../i18n/LanguageProvider";
import "./training.css";

const TrainingCenter = lazy(() => import("./TrainingCenter"));

export default function TrainingPage() {
  const { state } = useAuth();
  const { t, label } = useI18n();
  const title = label(
    String(useMatches().at(-1)?.handle ?? "Trainingszentrum"),
  );
  const [params] = useSearchParams();
  const topicId = params.get("welt");
  const { pathname } = useLocation();
  const botLane = pathname.endsWith("/bots");
  return (
    <PageLayout title={title} variant="full">
      {state.status === "authenticated" ? (
        <Suspense fallback={<p role="status">{t("Wird geladen …")}</p>}>
          <TrainingCenter
            key={state.user.id + pathname + (topicId ?? "")}
            account={state.user.id}
            botLane={botLane}
            topicId={topicId}
          />
        </Suspense>
      ) : (
        <section className="training-hero">
          <div>
            <p>
              {state.status === "initializing"
                ? t("Sitzung wird geprüft.")
                : t(
                    "Melde dich an, um Trainingsmatches und persönliche Ergebnisse zu nutzen.",
                  )}
            </p>
            {state.status !== "initializing" && (
              <Link
                className="ds-button ds-button--primary"
                to="/login?weiter=%2Ftraining"
              >
                {t("Anmelden")}
              </Link>
            )}
          </div>
        </section>
      )}
    </PageLayout>
  );
}
