import { useI18n } from "../i18n/LanguageProvider";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, object } from "../api-client";
import { Button } from "../components/ui";
import "./auth.css";

const path = "/api/v1/auth/factor";
type Action = "setup" | "confirm" | "verify" | "renew";
type Status = { enrolled: boolean; verified: boolean };
const payload = (value: unknown) => object(object(value).data);
export function FactorSettings({ owner }: { owner: string }) {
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
      <section className="factor-panel">
        <h3>{t("Wiederherstellungscodes sichern")}</h3>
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
        <Button onClick={() => setCodes([])}>{t("Codes gesichert")}</Button>
      </section>
    );
  if (status?.verified && !manage)
    return (
      <div className="ds-actions">
        <Button
          variant="outline"
          onClick={() => {
            select("renew");
            setManage(true);
          }}
        >
          {t("Wiederherstellungscodes erneuern")}
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            select("setup");
            setManage(true);
          }}
        >
          {t("Authenticator ersetzen")}
        </Button>
      </div>
    );
  return (
    <section className="factor-panel">
      {!status ? (
        <>
          {error ? (
            <Button variant="outline" onClick={() => void read()}>
              {t("Erneut laden")}
            </Button>
          ) : (
            <p role="status">{t("Sicherheitsstatus wird geladen …")}</p>
          )}
        </>
      ) : (
        <>
          {status.enrolled && action !== "confirm" && (
            <div
              aria-label={t("Sicherheitsaktion")}
              className="ds-actions"
              role="group"
            >
              {!status.verified && (
                <Button variant="outline" onClick={() => select("verify")}>
                  {t("Anmeldung bestätigen")}
                </Button>
              )}
              {status.verified && (
                <Button variant="outline" onClick={() => select("renew")}>
                  {t("Wiederherstellungscodes erneuern")}
                </Button>
              )}
              <Button variant="outline" onClick={() => select("setup")}>
                {t("Authenticator ersetzen")}
              </Button>
            </div>
          )}
          <form className="auth-fields" onSubmit={submit}>
            <h3>
              {action === "setup"
                ? t("Authenticator einrichten")
                : action === "confirm"
                  ? t("Einrichtung bestätigen")
                  : action === "renew"
                    ? t("Neue Wiederherstellungscodes")
                    : t("Zweiten Faktor bestätigen")}
            </h3>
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
            <Button type="submit" disabled={busy}>
              {busy
                ? t("Wird geprüft …")
                : action === "setup"
                  ? t("Einrichtung starten")
                  : t("Bestätigen")}
            </Button>
          </form>
          {status.verified && (
            <Button
              variant="ghost"
              disabled={busy}
              onClick={() => {
                select("verify");
                setManage(false);
              }}
            >
              {t("Abbrechen")}
            </Button>
          )}
        </>
      )}
      {error && <p role="alert">{localizedMessage(error)}</p>}
    </section>
  );
}
