import { LoadingState, Skeleton } from "../components/ui";

export function PageLoading() {
  return (
    <div className="route-loading">
      <LoadingState title="Ansicht wird geladen">
        Die Seite wird geöffnet.
      </LoadingState>
      <div className="route-loading-grid" aria-hidden="true">
        <Skeleton />
        <Skeleton />
        <Skeleton />
      </div>
    </div>
  );
}
