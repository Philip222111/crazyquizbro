import { API_ERROR_MESSAGES, type ApiErrorCode } from "@mindclash/shared";
import { apiOrigin, apiTimeoutMs } from "./config";

export type Decode<T> = (value: unknown) => T;
type Method = "GET" | "POST" | "PATCH" | "DELETE";
type RequestOptions = {
  signal?: AbortSignal;
  accept?: readonly number[];
  retry?: boolean;
  authenticated?: boolean;
  expectedAccount?: string;
};
const transient = new Set([502, 503, 504]);

export class ApiClientError extends Error {
  get isTransient(): boolean {
    return (
      this.kind === "network" ||
      this.kind === "timeout" ||
      (this.kind === "response" &&
        this.status !== undefined &&
        transient.has(this.status))
    );
  }

  constructor(
    readonly kind: "timeout" | "network" | "response" | "invalid",
    readonly status?: number,
    readonly code?: ApiErrorCode,
    readonly retryAfterMs?: number,
  ) {
    super(
      kind === "timeout"
        ? "Die Anfrage hat zu lange gedauert."
        : kind === "network"
          ? "Das Backend ist nicht erreichbar."
          : code
            ? API_ERROR_MESSAGES[code]
            : "Das Backend hat keine gültige Antwort gesendet.",
    );
  }
}

export function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new ApiClientError("invalid");
  return value as Record<string, unknown>;
}

function errorCode(value: unknown): ApiErrorCode | undefined {
  if (
    !value ||
    typeof value !== "object" ||
    !("error" in value) ||
    !value.error ||
    typeof value.error !== "object" ||
    !("code" in value.error)
  )
    return undefined;
  const code = value.error.code;
  return typeof code === "string" && Object.hasOwn(API_ERROR_MESSAGES, code)
    ? (code as ApiErrorCode)
    : undefined;
}

function pause(signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    signal.throwIfAborted();
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", abort);
      resolve();
    }, 200);
    function abort() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal.addEventListener("abort", abort, { once: true });
  });
}

async function request<T>(
  method: Method,
  path: string,
  decode: Decode<T>,
  options: RequestOptions = {},
  body?: unknown,
): Promise<T> {
  const base = new URL(apiOrigin);
  const url = new URL(path, base);
  if (
    url.origin !== base.origin ||
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password
  ) {
    throw new ApiClientError("invalid");
  }
  const timeout = AbortSignal.timeout(apiTimeoutMs);
  const signal = options.signal
    ? AbortSignal.any([timeout, options.signal])
    : timeout;
  const retry = method === "GET" && options.retry !== false;
  try {
    for (let attempt = 0; ; attempt++) {
      let response: Response;
      try {
        response = await fetch(url, {
          method,
          signal,
          cache: "no-store",
          // Protected previews require the host cookie even on public reads.
          credentials: options.authenticated ? "include" : "same-origin",
          redirect: "error",
          headers: {
            ...(options.expectedAccount
              ? { "X-Mindclash-Account": options.expectedAccount }
              : {}),
            Accept: "application/json",
            ...(body === undefined
              ? {}
              : { "Content-Type": "application/json" }),
            ...(options.authenticated && method !== "GET"
              ? { "X-Mindclash-Auth": "1" }
              : {}),
          },
          body: body === undefined ? undefined : JSON.stringify(body),
        });
      } catch {
        if (signal.aborted) throw signal.reason;
        if (!retry || attempt > 0) throw new ApiClientError("network");
        await pause(signal);
        continue;
      }
      if (response.ok || options.accept?.includes(response.status)) {
        return decode(
          response.status === 204 ? undefined : await response.json(),
        );
      }
      if (retry && attempt === 0 && transient.has(response.status)) {
        void response.body?.cancel().catch(() => {});
        await pause(signal);
        continue;
      }
      const payload: unknown = await response.json().catch(() => undefined);
      const header =
        response.status === 429 ? response.headers.get("retry-after") : null;
      const wait =
        header && /^\d+$/.test(header)
          ? Number(header) * 1000
          : header
            ? Date.parse(header) - Date.now()
            : NaN;
      throw new ApiClientError(
        "response",
        response.status,
        errorCode(payload),
        Number.isFinite(wait) && wait > 0 ? wait : undefined,
      );
    }
  } catch (error) {
    if (options.signal?.aborted) throw options.signal.reason;
    if (timeout.aborted) throw new ApiClientError("timeout");
    if (error instanceof ApiClientError) throw error;
    throw new ApiClientError("invalid");
  }
}

export const api = {
  get: <T>(path: string, decode: Decode<T>, options?: RequestOptions) =>
    request("GET", path, decode, options),
  post: <T>(
    path: string,
    body: unknown,
    decode: Decode<T>,
    options?: RequestOptions,
  ) => request("POST", path, decode, options, body),
  patch: <T>(
    path: string,
    body: unknown,
    decode: Decode<T>,
    options?: RequestOptions,
  ) => request("PATCH", path, decode, options, body),
  delete: <T>(path: string, decode: Decode<T>, options?: RequestOptions) =>
    request("DELETE", path, decode, options),
};
