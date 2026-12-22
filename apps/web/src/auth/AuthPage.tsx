import { useI18n } from "../i18n/LanguageProvider";
import { useEffect, useState } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useMatches,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import type { AuthUser } from "@mindclash/shared";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  MailCheck,
  KeyRound,
  Link2Off,
  LockKeyhole,
  LogIn,
  MailWarning,
  RefreshCw,
  UserRound,
  ShieldCheck,
  Send,
  Check,
} from "lucide-react";

import { Card } from "../components/ui";
import { useAuth } from "./AuthProvider";
import { LoginFactor } from "./LoginFactor";
import { SavedCodes } from "./ProofFields";
import { EmailVerification } from "./EmailVerification";
import { type Challenge, authApi } from "./auth-api";
import {
  checkPassword,
  formValues,
  PasswordFields,
  useAuthAction,
} from "./AuthFields";
import "./auth.css";

const account = "/settings?bereich=Konto";
const verificationRequest = "/verify-email?erneut=1";
export default function AuthPage() {
  const { pathname, key } = useLocation();
  const title = String(useMatches().at(-1)?.handle);
  return <AuthForm key={key} title={title} path={pathname} />;
}

function AuthSteps({ confirmed }: { confirmed: boolean }) {
  const { t } = useI18n();
  return (
    <div className="auth-steps">
      <span aria-current={!confirmed ? "step" : undefined}>
        <b>{confirmed ? <Check size={17} aria-hidden /> : 1}</b>
        {t("Zugangsdaten")}
      </span>
      <span aria-current={confirmed ? "step" : undefined}>
        <b>2</b>
        {t("Bestätigung")}
      </span>
    </div>
  );
}

function AuthForm({ title, path }: { title: string; path: string }) {
  const { t, label, locale } = useI18n();
  const [params] = useSearchParams();
  const locationState = useLocation().state as {
    passwordChanged?: boolean;
    verified?: boolean;
  } | null;
  const auth = useAuth();
  const navigate = useNavigate();
  const action = useAuthAction();
  const [hint] = useState(() => auth.emailHint.current);
  useEffect(() => {
    auth.emailHint.current = "";
  }, [auth.emailHint]);
  const [challenge, setChallenge] = useState<Challenge>();
  const [saved, setSaved] = useState<{ user: AuthUser; codes: string[] }>();
  const [finished, setFinished] = useState("");
  const [name, setName] = useState("");
  const [token] = useState(
    () => new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "",
  );
  const login = path === "/login";
  const register = path === "/register";
  const reset = path === "/reset-password";
  const verify = path === "/verify-email" && !!token;
  const forgot = path === "/forgot-password";
  const wantsEmail = register || forgot;
  const pendingEmail = params.get("bestaetigung") === "1";
  const [mail, setMail] = useState<
    "loading" | "ready" | "unavailable" | "offline"
  >("loading");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!wantsEmail) return;
    const controller = new AbortController();
    void authApi.mailAvailable(controller.signal).then(
      (ready) => {
        if (!controller.signal.aborted)
          setMail(ready ? "ready" : "unavailable");
      },
      () => {
        if (!controller.signal.aborted) setMail("offline");
      },
    );
    return () => controller.abort();
  }, [wantsEmail, attempt]);
  const destination = params.get("weiter");
  const next =
    destination === account ||
    destination === "/profile" ||
    destination === "/dev/match-ui" ||
    destination === "/training" ||
    destination === "/friends" ||
    destination === "/play" ||
    (destination !== null && destination.startsWith("/play?")) ||
    (destination !== null &&
      /^\/match\/[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(destination))
      ? destination
      : "/";
  function continueTo(path: string) {
    if (next === "/") return path;
    return (
      path +
      (path.includes("?") ? "&" : "?") +
      "weiter=" +
      encodeURIComponent(next)
    );
  }
  useEffect(() => {
    if (token)
      history.replaceState(
        history.state,
        "",
        location.pathname + location.search,
      );
  }, [token]);
  function finish(user: AuthUser, codes?: string[]) {
    setChallenge(undefined);
    if (codes) {
      setSaved({ user, codes });
      return;
    }
    auth.authenticated(user);
    void navigate(next, { replace: true });
  }
  if (saved || challenge)
    return (
      <article className="app-page" data-layout="auth">
        <Card className="auth-card">
          <h1>
            <ShieldCheck aria-hidden />
            {challenge && challenge.step !== "setup"
              ? t("Anmeldung bestätigen")
              : label(title)}
          </h1>
          {saved ? (
            <SavedCodes codes={saved.codes} done={() => finish(saved.user)} />
          ) : (
            challenge && (
              <LoginFactor
                step={challenge}
                back={() => setChallenge(undefined)}
                success={finish}
              />
            )
          )}
        </Card>
      </article>
    );
  if ((login || register) && auth.state.status === "initializing")
    return <p role="status">{t("Wird geladen …")}</p>;
  if ((login || register) && auth.state.status === "authenticated")
    return <Navigate replace to={next} />;

  const Icon = login
    ? LogIn
    : forgot
      ? KeyRound
      : reset
        ? token
          ? LockKeyhole
          : Link2Off
        : MailCheck;
  return (
    <article className="app-page" data-layout="auth" data-route={path}>
      <Card className="auth-card">
        {register || pendingEmail ? (
          <AuthSteps confirmed={pendingEmail} />
        ) : null}
        <h1>
          {!register && !pendingEmail && <Icon aria-hidden />}
          {reset
            ? token
              ? t("Neues Passwort")
              : t("Link unvollständig")
            : label(title)}
        </h1>
        {login && locationState?.verified && (
          <p role="status">{t("Deine E-Mail-Adresse wurde bestätigt.")}</p>
        )}
        {login && locationState?.passwordChanged && (
          <p role="status">
            {t("Dein Passwort wurde geändert. Melde dich erneut an.")}
          </p>
        )}
        {pendingEmail && (
          <p role="status">
            {t(
              "Wenn die Registrierung möglich war, wurde die Bestätigung per E-Mail angefordert.",
            )}
          </p>
        )}
        {path === "/verify-email" && !verify ? (
          <EmailVerification
            initial={hint}
            sent={pendingEmail && !!hint}
            loginPath={continueTo("/login")}
          />
        ) : wantsEmail && mail !== "ready" ? (
          mail === "loading" ? (
            <p role="status">{t("Wird geladen …")}</p>
          ) : (
            <div className="auth-fields">
              <p role="alert" className="auth-mail-notice">
                <MailWarning aria-hidden="true" />
                {mail === "unavailable"
                  ? t(
                      "Der E-Mail-Versand ist gerade nicht verfügbar. Bitte versuche es später erneut.",
                    )
                  : t(
                      "Die Verbindung zum Server ist fehlgeschlagen. Prüfe deine Internetverbindung.",
                    )}
              </p>
              <button
                type="button"
                className="ds-button ds-button--primary"
                onClick={() => {
                  setMail("loading");
                  retry((previous) => previous + 1);
                }}
              >
                <RefreshCw aria-hidden="true" />
                {t("Erneut prüfen")}
              </button>
              {register && auth.state.status === "guest" && (
                <Link
                  className="ds-button ds-button--outline"
                  to="/play?modus=training"
                >
                  {t("Als Gast spielen")}
                </Link>
              )}
            </div>
          )
        ) : finished ? (
          <div role="status">
            <p>{label(finished)}</p>
            <Link to={continueTo("/login")}>{t("Zur Anmeldung")}</Link>
          </div>
        ) : reset && !token ? (
          <p role="alert">
            {t("Dieser Link enthält keinen Wiederherstellungscode.")}{" "}
            <Link
              className="ds-button ds-button--primary auth-reset"
              to="/forgot-password"
            >
              <Mail size={18} aria-hidden />
              {t("Neuen Link anfordern")}
            </Link>
          </p>
        ) : (
          <form
            className="auth-fields"
            aria-busy={action.pending}
            onSubmit={(event) => {
              const get = formValues(event);
              void action.run(async () => {
                if (login) {
                  const step = await authApi.login({
                    identity: get("identity"),
                    password: get("password"),
                    remember: get("remember") === "on",
                  });
                  if (step.step === "email") {
                    auth.emailHint.current = step.email;
                    void navigate(continueTo("/verify-email"), {
                      replace: true,
                    });
                  } else setChallenge(step);
                } else if (register) {
                  await authApi.action("register", {
                    username: name,
                    language: locale,
                    email: get("email"),
                    ...checkPassword(get),
                  });
                  auth.emailHint.current = get("email");
                  void navigate(continueTo("/verify-email?bestaetigung=1"), {
                    replace: true,
                  });
                } else if (reset) {
                  await authApi.action("reset-password", {
                    token,
                    ...checkPassword(get),
                  });
                  auth.signedOut();
                  setFinished(
                    "Dein Passwort wurde geändert. Melde dich mit dem neuen Passwort an.",
                  );
                } else if (verify) {
                  const change = params.get("wechsel") === "1";
                  await authApi.action(
                    change ? "confirm-email-change" : "verify-email",
                    { token },
                  );
                  if (change) await auth.refresh();
                  setFinished("Deine E-Mail-Adresse wurde bestätigt.");
                } else {
                  await authApi.action("forgot-password", {
                    email: get("email"),
                  });
                  setFinished(
                    "Falls für diese E-Mail-Adresse eine Anfrage möglich ist, erhältst du weitere Anweisungen.",
                  );
                }
              });
            }}
          >
            {forgot && (
              <p>
                {t(
                  "Gib deine E-Mail-Adresse ein. Wenn ein Konto dazu existiert, erhältst du einen Link für ein neues Passwort.",
                )}
              </p>
            )}
            {verify && (
              <p>{t("Bestätige deine E-Mail-Adresse über diesen Link.")}</p>
            )}
            {login && (
              <label>
                {t("Benutzername oder E-Mail-Adresse")}
                <span className="auth-entry">
                  <UserRound size={19} aria-hidden />
                  <input
                    name="identity"
                    defaultValue={hint}
                    autoFocus={!hint}
                    autoComplete="username"
                    maxLength={254}
                    required
                    placeholder={t("Benutzername")}
                  />
                </span>
              </label>
            )}
            {register && (
              <div className="auth-fields">
                <label htmlFor="registration-username">
                  {t("Benutzername")}
                </label>
                <span className="auth-entry">
                  <UserRound size={19} aria-hidden />
                  <input
                    id="registration-username"
                    placeholder={t("Benutzername")}
                    autoFocus
                    name="username"
                    autoComplete="username"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    aria-describedby="username-rule"
                    maxLength={24}
                    required
                  />
                </span>
                <small id="username-rule">
                  {t(
                    "3–24 Buchstaben, Zahlen, Bindestriche oder Unterstriche.",
                  )}
                </small>
              </div>
            )}
            {wantsEmail && (
              <label>
                {t("E-Mail-Adresse")}
                <span className="auth-entry">
                  <Mail size={19} aria-hidden />
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                    placeholder={t("E-Mail-Adresse")}
                  />
                </span>
              </label>
            )}
            {(login || register || reset) && (
              <PasswordFields
                current={login}
                confirmation={!login}
                login={login}
              />
            )}
            {login && (
              <label className="auth-remember">
                <input type="checkbox" name="remember" />{" "}
                {t("Angemeldet bleiben")}
              </label>
            )}
            {register && (
              <p>
                {t(
                  "Wir verwenden deine E-Mail-Adresse zur Kontoverifizierung und Wiederherstellung.",
                )}{" "}
                <Link to="/help" target="_blank" rel="noopener noreferrer">
                  {t("Hilfe und Datenschutz")}
                </Link>
              </p>
            )}
            {action.error && <p role="alert">{label(action.error)}</p>}
            <button
              className="ds-button ds-button--primary"
              disabled={action.pending}
            >
              {!action.pending && (verify || reset) && (
                <Check size={20} aria-hidden />
              )}
              {!action.pending && forgot && <Send size={20} aria-hidden />}
              {action.pending
                ? t("Wird verarbeitet …")
                : login
                  ? t("Anmelden")
                  : register
                    ? t("Konto erstellen")
                    : reset
                      ? t("Passwort speichern")
                      : verify
                        ? t("E-Mail-Adresse bestätigen")
                        : t("Link anfordern")}
              {!action.pending && (login || register) && (
                <ArrowRight size={20} aria-hidden />
              )}
            </button>
          </form>
        )}
        <nav aria-label={t("Kontoaktionen")} className="auth-links">
          {!login && path !== "/verify-email" && !finished && (
            <div className="auth-foot">
              {register && <span>{t("Du hast schon ein Konto?")}</span>}
              <Link to={continueTo("/login")}>
                {!register && <ArrowLeft size={18} aria-hidden />}
                {t("Zur Anmeldung")}
              </Link>
            </div>
          )}
          {(login || verify) && (
            <Link to={continueTo(verificationRequest)}>
              <Mail aria-hidden size={18} />
              {t("E-Mail-Code anfordern")}
            </Link>
          )}
          {login && (
            <div className="auth-foot">
              <span>{t("Noch kein Konto?")}</span>
              <Link to={continueTo("/register")}>{t("Registrieren")}</Link>
            </div>
          )}
        </nav>
      </Card>
    </article>
  );
}
