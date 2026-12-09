import { useEffect, useState } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useMatches,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { validUsername } from "@mindclash/shared";
import { PageLayout } from "../app/PageLayout";
import { Card } from "../components/ui";
import { useAuth } from "./AuthProvider";
import { authApi } from "./auth-api";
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

function AuthForm({ title, path }: { title: string; path: string }) {
  const [params] = useSearchParams();
  const locationState = useLocation().state as {
    passwordChanged?: boolean;
  } | null;
  const auth = useAuth();
  const navigate = useNavigate();
  const action = useAuthAction();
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
  const wantsEmail = register || forgot || (!login && !verify && !reset);
  const pendingEmail = params.get("bestaetigung") === "1";
  const destination = params.get("weiter");
  const next =
    destination === account ||
    destination === "/profile" ||
    destination === "/admin" ||
    destination === "/dev/match-ui" ||
    destination === "/training" ||
    (destination !== null &&
      /^\/match\/[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(destination))
      ? destination
      : "/";
  useEffect(() => {
    if (token)
      history.replaceState(
        history.state,
        "",
        location.pathname + location.search,
      );
  }, [token]);
  if (login && auth.state.status === "authenticated")
    return <Navigate replace to={next} />;

  return (
    <PageLayout title={title} variant="auth">
      <Card className="auth-card">
        <img
          className="auth-brand"
          src="/branding/mindclash-horizontal.svg"
          alt="MINDCLASH"
        />
        {login && locationState?.passwordChanged && (
          <p role="status">
            Dein Passwort wurde geändert. Melde dich erneut an.
          </p>
        )}
        {pendingEmail && (
          <p role="status">
            Wenn die Registrierung möglich war, wurde die Bestätigung per E-Mail
            angefordert.
          </p>
        )}
        {finished ? (
          <div role="status">
            <p>{finished}</p>
            <Link to="/login">Zur Anmeldung</Link>
          </div>
        ) : reset && !token ? (
          <p role="alert">
            Dieser Link enthält keinen Wiederherstellungscode.{" "}
            <Link to="/forgot-password">Neuen Link anfordern</Link>
          </p>
        ) : (
          <form
            className="auth-fields"
            onSubmit={(event) => {
              const get = formValues(event);
              void action.run(async () => {
                if (login) {
                  const user = await authApi.login({
                    identity: get("identity"),
                    password: get("password"),
                    remember: get("remember") === "on",
                  });
                  auth.authenticated(user);
                  void navigate(next, { replace: true });
                } else if (register) {
                  if (!validUsername(name))
                    throw new Error(
                      "Wähle einen Benutzernamen mit 3 bis 24 gültigen Zeichen.",
                    );
                  await authApi.action("register", {
                    username: name,
                    email: get("email"),
                    ...checkPassword(get),
                  });
                  void navigate("/verify-email?bestaetigung=1", {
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
                  await authApi.action(
                    forgot ? "forgot-password" : "resend-verification",
                    { email: get("email") },
                  );
                  setFinished(
                    "Falls für diese E-Mail-Adresse eine Anfrage möglich ist, erhältst du weitere Anweisungen.",
                  );
                }
              });
            }}
          >
            {login && (
              <label>
                Benutzername oder E-Mail-Adresse
                <input
                  name="identity"
                  autoComplete="username"
                  maxLength={254}
                  required
                />
              </label>
            )}
            {register && (
              <div className="auth-fields">
                <label htmlFor="registration-username">Benutzername</label>
                <input
                  id="registration-username"
                  name="username"
                  autoComplete="username"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  aria-describedby="username-rule"
                  maxLength={24}
                  required
                />
                <small id="username-rule">
                  {name && !validUsername(name)
                    ? "Dieser Benutzername entspricht den Regeln noch nicht."
                    : "3–24 Buchstaben, Zahlen, Bindestriche oder Unterstriche."}
                </small>
              </div>
            )}
            {wantsEmail && (
              <label>
                E-Mail-Adresse
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  required
                />
              </label>
            )}
            {(login || register || reset) && (
              <PasswordFields current={login} confirmation={!login} />
            )}
            {login && (
              <label className="auth-remember">
                <input type="checkbox" name="remember" /> Angemeldet bleiben
              </label>
            )}
            {register && (
              <p>
                Wir verwenden deine E-Mail-Adresse zur Kontoverifizierung und
                Wiederherstellung.
              </p>
            )}
            {action.error && <p role="alert">{action.error}</p>}
            <button
              className="ds-button ds-button--primary"
              disabled={action.pending}
            >
              {action.pending
                ? "Wird verarbeitet …"
                : login
                  ? "Anmelden"
                  : register
                    ? "Konto erstellen"
                    : reset
                      ? "Passwort speichern"
                      : verify
                        ? "E-Mail-Adresse bestätigen"
                        : "Link anfordern"}
            </button>
          </form>
        )}
        <nav aria-label="Kontoaktionen" className="auth-links">
          {!login && !finished && <Link to="/login">Zur Anmeldung</Link>}
          {login && (
            <>
              <Link to="/register">Registrieren</Link>
              <Link to="/forgot-password">Passwort vergessen</Link>
            </>
          )}
          {(login || verify) && (
            <Link to={verificationRequest}>
              Bestätigungslink erneut anfordern
            </Link>
          )}
        </nav>
      </Card>
    </PageLayout>
  );
}
