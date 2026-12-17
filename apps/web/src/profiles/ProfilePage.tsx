import { useI18n } from "../i18n/LanguageProvider";
import { useEffect, useState, type CSSProperties } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { profileAccents, type PublicPlayer } from "@mindclash/shared";
import { ApiClientError } from "../api-client";
import { PageLayout } from "../app/PageLayout";
import { useAuth } from "../auth/AuthProvider";
import { Card } from "../components/ui";
import { profileApi } from "./profile-api";
import { PlayerIdentityCard, ProfileBanner } from "./ProfileArt";
import { ProfileEditor } from "./ProfileEditor";
import { usePlayer } from "./PlayerProvider";
import "./profiles.css";
import { ReportProfile } from "./ReportProfile";
import { PlayerShowcase } from "./PlayerShowcase";
import { Pencil } from "lucide-react";

function ProfileHero({ player }: { player: PublicPlayer }) {
  const { t, locale } = useI18n();
  return (
    <section
      className="profile-hero"
      aria-label={t("Spieleridentität")}
      style={
        {
          "--profile-accent": profileAccents[player.accent][1],
        } as CSSProperties
      }
    >
      <ProfileBanner banner={player.banner} />
      <div className="profile-hero-body">
        <PlayerIdentityCard player={player} />
        {player.joinedAt && (
          <p>
            {t("Dabei seit")}{" "}
            {new Intl.DateTimeFormat(locale, {
              month: "long",
              year: "numeric",
            }).format(new Date(player.joinedAt))}
          </p>
        )}
        {player.bio && <p className="profile-bio">{player.bio}</p>}
      </div>
    </section>
  );
}

type PublicResult =
  | { kind: "loading" }
  | { kind: "ready"; profile: PublicPlayer | null }
  | { kind: "error"; message: string };
function PublicView({
  username,
  owner,
}: { username: string; owner?: never } | { username?: never; owner: string }) {
  const { t, label: localized } = useI18n();
  const [attempt, retry] = useState(0);
  const [result, setResult] = useState<PublicResult>({ kind: "loading" });
  useEffect(() => {
    const controller = new AbortController();
    const loading =
      username !== undefined
        ? profileApi.public(username, controller.signal)
        : profileApi.preview(owner, controller.signal);
    void loading.then(
      (profile) => {
        if (!controller.signal.aborted) setResult({ kind: "ready", profile });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        if (
          error instanceof ApiClientError &&
          (error.status === 404 || error.status === 400)
        ) {
          setResult({ kind: "ready", profile: null });
        } else
          setResult({
            kind: "error",
            message:
              error instanceof Error
                ? error.message
                : "Profil nicht erreichbar.",
          });
      },
    );
    return () => controller.abort();
  }, [username, owner, attempt]);
  useEffect(() => {
    if (owner) return; // Private previews follow the profile revision.
    const refresh = () => {
      if (!document.hidden) retry((previous) => previous + 1);
    };
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [owner]);
  if (result.kind === "loading")
    return (
      <Card>
        <p role="status">{t("Profil wird geladen …")}</p>
      </Card>
    );
  if (result.kind === "error")
    return (
      <Card>
        <p role="alert">{localized(result.message)}</p>
        <button
          type="button"
          className="ds-button ds-button--outline"
          onClick={() => {
            setResult({ kind: "loading" });
            retry(attempt + 1);
          }}
        >
          {t("Erneut laden")}
        </button>
      </Card>
    );
  if (!result.profile)
    return (
      <Card>
        <p>
          {username
            ? t("Dieses Spielerprofil ist öffentlich nicht verfügbar.")
            : t(
                "Dein Profil ist privat. Besuchende sehen zurzeit keine Profildaten.",
              )}
        </p>
      </Card>
    );
  return (
    <>
      <ProfileHero player={result.profile} />
      {username && (
        <ReportProfile key={result.profile.id} id={result.profile.id} />
      )}
    </>
  );
}

export default function ProfilePage() {
  const { t } = useI18n();
  const { username } = useParams();
  if (username)
    return (
      <PageLayout title={t("Öffentliches Profil")} variant="detail">
        <PublicView key={username} username={username} />
      </PageLayout>
    );
  return <OwnProfileView />;
}

function OwnProfileView() {
  const { t, label } = useI18n();
  const { state } = useAuth();
  const player = usePlayer();
  const [params, setParams] = useSearchParams();
  const editing = params.get("bearbeiten") === "1";
  const preview = params.get("vorschau") === "1";
  const profile = player.profile;
  return (
    <PageLayout
      title={t("Profil")}
      variant={profile && !editing && !preview ? "standard" : "detail"}
      actions={
        profile && !editing && !preview ? (
          <button
            className="ds-button ds-button--outline"
            onClick={() => setParams({ bearbeiten: "1" })}
          >
            <Pencil size={17} aria-hidden />
            {t("Profil bearbeiten")}
          </button>
        ) : undefined
      }
    >
      {state.status === "guest" ? (
        <Card>
          <p>{t("Melde dich an, um dein Spielerprofil zu öffnen.")}</p>
          <Link className="ds-button ds-button--primary" to={"/login?weiter=" + encodeURIComponent("/profile")}>
            {t("Anmelden")}
          </Link>
        </Card>
      ) : !profile ? (
        <Card>
          <p
            role={player.error || state.status === "error" ? "alert" : "status"}
          >
            {player.error
              ? label(player.error)
              : state.status === "error"
                ? t("Deine Sitzung konnte nicht geprüft werden.")
                : t("Spielerprofil wird geladen …")}
          </p>
          {player.error && (
            <button onClick={player.reload}>{t("Erneut laden")}</button>
          )}
        </Card>
      ) : preview ? (
        <>
          <div className="ds-actions">
            <button
              className="ds-button ds-button--outline"
              onClick={() => setParams({})}
            >
              {t("Zurück zum eigenen Profil")}
            </button>
          </div>
          <PublicView key={profile.id + profile.revision} owner={profile.id} />
        </>
      ) : (
        <>
          {editing ? (
            <ProfileHero player={{ ...profile, bio: profile.edit.bio }} />
          ) : (
            <PlayerShowcase key={profile.id} profile={profile} />
          )}
          <div className="ds-actions">
            {!editing && (
              <button
                className="ds-button ds-button--outline"
                onClick={() => setParams({ vorschau: "1" })}
              >
                {t("Öffentliche Vorschau")}
              </button>
            )}
            <Link
              className="ds-button ds-button--outline"
              to="/settings?bereich=Datenschutz"
            >
              {t("Datenschutz")}
            </Link>
          </div>
          {editing && (
            <ProfileEditor
              key={profile.id}
              profile={profile}
              close={() => setParams({})}
            />
          )}
        </>
      )}
    </PageLayout>
  );
}
