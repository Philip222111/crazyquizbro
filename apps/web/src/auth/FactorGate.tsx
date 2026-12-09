import { useI18n } from "../i18n/LanguageProvider";
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { api, object } from "../api-client";

const path = "/api/v1/auth/factor";
type Action = "setup" | "confirm" | "verify" | "renew";
type Status = { enrolled: boolean; verified: boolean };
const payload = (value: unknown) => object(object(value).data);
export function FactorGate({
  owner,
  children,
}: {
  owner: string;
  children: ReactNode;
}) {
  const { label: localizedMessage, t } = useI18n();
  const [status, setStatus] = useState<Status>();
  const [manage, setManage] = useState(false);
  const [action, setAction] = useState<Action>("verify");
  const [secret, setSecret] = useState("");
  const [codes, setCodes] = useState<string[]>([]);
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const read = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const data = await api.get(path, payload, {
          authenticated: true,
          expectedAccount: owner,
          retry: false,
          signal,
        });
        if (signal?.aborted) return;
        if (
          typeof data.enrolled !== "boolean" ||
          typeof data.verified !== "boolean"
        )
          throw new Error("Ungültiger Sicherheitsstatus.");
        setStatus({ enrolled: data.enrolled, verified: data.verified });
        setAction(data.enrolled ? "verify" : "setup");
        setError("");
      } catch (e) {
        if (!signal?.aborted)
          setError(
            e instanceof Error
              ? e.message
              : "Status konnte nicht geladen werden.",
          );
      }
    },
    [owner],
  );
  useEffect(() => {
    const controller = new AbortController();
    void read(controller.signal);
    return () => controller.abort();
  }, [read]);
  function select(next: Action) {
    setAction(next);
    setPassword("");
    setCode("");
    setSecret("");
    setError("");
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await api.post(
        path,
        {
          action,
          ...(password ? { password } : {}),
          ...(code ? { code: code.trim() } : {}),
        },
        payload,
        { authenticated: true, retry: false, expectedAccount: owner },
      );
      setPassword("");
      setCode("");
      if (action === "setup") {
        if (typeof result.secret !== "string")
          throw new Error("Einrichtung erneut starten.");
        setSecret(result.secret);
        setAction("confirm");
      } else {
        setSecret("");
        if (
          Array.isArray(result.recoveryCodes) &&
          result.recoveryCodes.every((x) => typeof x === "string")
        )
          setCodes(result.recoveryCodes);
        await read();
        setManage(false);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Bestätigung fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  }
  if (codes.length)
    return (
      <main className="admin-content factor-panel">
        <h1>{t("Wiederherstellungscodes sichern")}</h1>
        <p>
          {t(
            "Bewahre diese zehn Einmalcodes getrennt vom Authenticator auf. Nach dem Schliessen kannst du sie nicht erneut anzeigen.",
          )}
        </p>
        <ul>
          {codes.map((c) => (
            <li key={c}>
              <code>{c}</code>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setCodes([])}>
          {t("Codes gesichert")}
        </button>
      </main>
    );
  if (status?.verified && !manage)
    return (
      <>
        <button
          className="factor-manage"
          onClick={() => {
            select("renew");
            setManage(true);
          }}
        >
          {t("Zwei-Faktor-Sicherheit verwalten")}
        </button>
        {children}
      </>
    );
  return (
    <main className="admin-content factor-panel">
      <h1>{t("Zwei-Faktor-Sicherheit")}</h1>
      {!status ? (
        <>
          {error ? (
            <button onClick={() => void read()}>{t("Erneut laden")}</button>
          ) : (
            <p role="status">{t("Sicherheitsstatus wird geladen …")}</p>
          )}
        </>
      ) : (
        <>
          {status.enrolled && action !== "confirm" && (
            <nav aria-label={t("Sicherheitsaktion")}>
              {!status.verified && (
                <button onClick={() => select("verify")}>
                  {t("Anmeldung bestätigen")}
                </button>
              )}
              {status.verified && (
                <button onClick={() => select("renew")}>
                  {t("Wiederherstellungscodes erneuern")}
                </button>
              )}
              <button onClick={() => select("setup")}>
                {t("Authenticator ersetzen")}
              </button>
            </nav>
          )}
          <form onSubmit={submit}>
            <h2>
              {action === "setup"
                ? t("Authenticator einrichten")
                : action === "confirm"
                  ? t("Einrichtung bestätigen")
                  : action === "renew"
                    ? t("Neue Wiederherstellungscodes")
                    : t("Zweiten Faktor bestätigen")}
            </h2>
            {secret && (
              <>
                <p>
                  {t(
                    "Im Authenticator ein zeitbasiertes Konto für MINDCLASH hinzufügen. SHA-1, sechs Ziffern, 30 Sekunden.",
                  )}
                </p>
                <p>
                  {t("Einrichtungsschlüssel:")}{" "}
                  <code data-factor-secret>{secret}</code>
                </p>
              </>
            )}
            {(action === "setup" || action === "renew") && (
              <label>
                {t("Aktuelles Passwort")}
                <input
                  autoComplete="current-password"
                  type="password"
                  value={password}
                  required
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
            )}
            {(action !== "setup" || status.enrolled) && (
              <label>
                {action === "confirm"
                  ? t("Erster Authenticator-Code")
                  : t("Authenticator- oder Wiederherstellungscode")}
                <input
                  autoComplete="one-time-code"
                  spellCheck={false}
                  maxLength={32}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </label>
            )}
            {action === "setup" && status.enrolled && (
              <p>
                {t(
                  "Zum Gerätewechsel einen frischen Code des bisherigen Geräts oder einen unbenutzten Wiederherstellungscode eingeben.",
                )}
              </p>
            )}
            <button disabled={busy}>
              {busy
                ? t("Wird geprüft …")
                : action === "setup"
                  ? t("Einrichtung starten")
                  : t("Bestätigen")}
            </button>
          </form>
          {status.verified && (
            <button
              disabled={busy}
              onClick={() => {
                select("verify");
                setManage(false);
              }}
            >
              {t("Zur Verwaltung")}
            </button>
          )}
        </>
      )}
      {error && <p role="alert">{localizedMessage(error)}</p>}
    </main>
  );
}
