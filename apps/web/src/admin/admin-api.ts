import { useCallback, useEffect, useState } from "react";
import { api, object } from "../api-client";

export function readData<T>(value: unknown): T {
  const envelope = object(value);
  if (envelope.success !== true) throw new Error("Ungültige Serverantwort.");
  return envelope.data as T;
}
const prefix = "/api/v1/admin/";
export function useAdminQuery<T>(path: string, owner: string) {
  const [result, setResult] = useState<{
    key: string;
    data?: T;
    error?: string;
  }>();
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const key = owner + ":" + path;
  useEffect(() => {
    const controller = new AbortController();
    void api
      .get(prefix + path, readData<T>, {
        authenticated: true,
        expectedAccount: owner,
        signal: controller.signal,
        retry: false,
      })
      .then(
        (data) => setResult({ key, data }),
        (error) => {
          if (!controller.signal.aborted)
            setResult({
              key,
              error:
                error instanceof Error
                  ? error.message
                  : "Daten konnten nicht geladen werden.",
            });
        },
      );
    return () => controller.abort();
  }, [owner, path, key, version]);
  return { ...(result?.key === key ? result : undefined), reload };
}
export function changeAdmin(
  path: string,
  owner: string,
  body: unknown,
  method: "post" | "patch" = "post",
) {
  return api[method](prefix + path, body, readData, {
    authenticated: true,
    expectedAccount: owner,
    retry: false,
  });
}
