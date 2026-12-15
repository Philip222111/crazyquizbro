// Share one public discovery read while pending. Authorization and live match
// availability must always use the current database state.
export function discoveryCache<T>(
  load: () => Promise<T>,
  ttl: number,
  now = Date.now,
) {
  let pending: Promise<T> | undefined;
  let expires = 0;
  return () => {
    if (pending && now() < expires) return pending;
    expires = Infinity;
    pending = load().then(
      (value) => {
        expires = now() + ttl;
        return value;
      },
      (error: unknown) => {
        pending = undefined;
        throw error;
      },
    );
    return pending;
  };
}
