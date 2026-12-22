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
import {
  ArrowLeft,
  Eye,
  LogIn,
  Pencil,
  ShieldCheck,
  UserRound,
  UserRoundX,
  Users,
} from "lucide-react";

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
      <Card className="profile-missing">
        <UserRoundX className="profile-glyph" aria-hidden />
        <h2>{t("Profil nicht verfügbar")}</h2>
        <p>
          {username
            ? t("Dieses Spielerprofil ist öffentlich nicht verfügbar.")
            : t(
                "Dein Profil ist privat. Besuchende sehen zurzeit keine Profildaten.",
              )}
        </p>
        <Link
          className="ds-button ds-button--primary"
          to={username ? "/friends" : "/settings?bereich=Datenschutz"}
        >
          {username ? t("Freunde") : t("Datenschutz")}
        </Link>
      </Card>
    );
  return (
    <Card className="profile-public-card">
      <ProfileHero player={result.profile} />
      {username && (
        <ReportProfile
          key={result.profile.id}
          id={result.profile.id}
          avatar={result.profile.avatar}
        />
      )}
      {owner && (
        <Link
          className="ds-button ds-button--outline ds-button--sm"
          to="/settings?bereich=Datenschutz"
        >
          <ShieldCheck size={18} aria-hidden />
          {t("Datenschutz")}
        </Link>
      )}
      {owner ? (
        <p>{t("So sehen andere Spieler dein Profil.")}</p>
      ) : (
        !result.profile.bio &&
        !result.profile.joinedAt &&
        !result.profile.interests?.length &&
        !result.profile.signature?.length && (
          <p>{t("Keine weiteren öffentlichen Angaben.")}</p>
        )
      )}
    </Card>
  );
}

export default function ProfilePage() {
  const { t } = useI18n();
  const { username } = useParams();
  if (username)
    return (
      <PageLayout
        title={t("Öffentliches Profil")}
        variant="profile-public"
        actions={
          <Link to="/friends" className="ds-button ds-button--outline">
            <Users size={18} aria-hidden />
            {t("Freunde")}
          </Link>
        }
      >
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
      title={
        profile && preview
          ? t("Öffentliche Vorschau")
          : profile && editing
            ? t("Profil bearbeiten")
            : state.status === "guest"
              ? t("Dein Spielerprofil")
              : t("Mein Profil")
      }
      variant={
        state.status === "guest"
          ? "profile-guest"
          : preview
            ? "profile-public"
            : "profile"
      }
      actions={
        profile &&
        (preview ? (
          <button
            className="ds-button ds-button--outline"
            onClick={() => setParams({})}
          >
            <ArrowLeft size={18} aria-hidden />
            {t("Zurück zum eigenen Profil")}
          </button>
        ) : editing ? (
          <Link
            className="ds-button ds-button--outline"
            to="/settings?bereich=Datenschutz"
          >
            <ShieldCheck size={18} aria-hidden />
            {t("Datenschutz")}
          </Link>
        ) : (
          <div className="ds-actions">
            <button
              className="ds-button ds-button--outline"
              onClick={() => setParams({ vorschau: "1" })}
            >
              <Eye size={18} aria-hidden />
              {t("Öffentliche Vorschau")}
            </button>
            <button
              className="ds-button ds-button--primary"
              onClick={() => setParams({ bearbeiten: "1" })}
            >
              <Pencil size={17} aria-hidden />
              {t("Profil bearbeiten")}
            </button>
          </div>
        ))
      }
    >
      {state.status === "guest" ? (
        <Card>
          <UserRound className="profile-glyph" aria-hidden />
          <p>{t("Melde dich an, um dein Spielerprofil zu öffnen.")}</p>
          <div className="ds-actions">
            <Link
              className="ds-button ds-button--primary"
              to={"/login?weiter=" + encodeURIComponent("/profile")}
            >
              <LogIn size={18} aria-hidden />
              {t("Anmelden")}
            </Link>
            <Link className="ds-button ds-button--outline" to="/register">
              {t("Konto erstellen")}
            </Link>
          </div>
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
        <PublicView key={profile.id + profile.revision} owner={profile.id} />
      ) : editing ? (
        <>
          <ProfileEditor
            key={profile.id}
            profile={profile}
            close={() => setParams({})}
          />
          <details className="saved-profile">
            <summary>{t("Profil")}</summary>
            <ProfileHero player={{ ...profile, bio: profile.edit.bio }} />
          </details>
        </>
      ) : (
        <PlayerShowcase key={profile.id} profile={profile} />
      )}
    </PageLayout>
  );
}
