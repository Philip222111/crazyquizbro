const configuredOrigin = import.meta.env.VITE_API_URL;
export const apiOrigin = configuredOrigin === "same-origin"
  ? window.location.origin
  : configuredOrigin ?? "http://localhost:3000";
const timeout = Number(import.meta.env.VITE_API_TIMEOUT_MS ?? 5000);
export const apiTimeoutMs =
  Number.isInteger(timeout) && timeout >= 100 && timeout <= 60000
    ? timeout
    : 5000;
