import {
  GuestLanguageProvider,
  initialLanguageReady,
  MessageText,
} from "./i18n/LanguageProvider";
import { createRoot } from "react-dom/client";
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
  useLocation,
} from "react-router-dom";
import { entries } from "./app/catalog";
import { PageLoading } from "./design-system/PageLoading";
import { readDisplay } from "./settings/display";

document.documentElement.dataset.colorScheme = readDisplay().theme;
const page = async () => ({ Component: (await import("./app/Page")).default });
const dashboard = async () => ({
  Component: (await import("./app/CoreHome")).default,
});
const universe = async () => ({
  Component: (await import("./app/CoreWorlds")).default,
});
const play = async () => ({
  Component: (await import("./app/CorePlay")).default,
});
function LegacyPlay() {
  const { pathname, search } = useLocation();
  const params = new URLSearchParams(search);
  if (pathname.endsWith("/bots")) params.set("modus", "training");
  else if (pathname.endsWith("/duel")) params.set("modus", "ranked");
  else if (["/play/private", "/play/casual"].includes(pathname))
    params.set("modus", "unranked");
  else if (pathname === "/training") params.set("modus", "training");
  return <Navigate replace to={params.size ? "/play?" + params : "/play"} />;
}
const authentication = async () => ({
  Component: (await import("./auth/AuthPage")).default,
});
const playerProfile = async () => ({
  Component: (await import("./profiles/ProfilePage")).default,
});
const authRoutes = new Set([
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
]);
const dev = import.meta.env.DEV
  ? [
      {
        path: "/dev/design-system",
        lazy: async () => ({
          Component: (await import("./dev/Showcase")).default,
        }),
      },
      ...(import.meta.env.VITE_REALTIME_LAB === "true"
        ? [
            {
              path: "/dev/realtime",
              lazy: async () => ({
                Component: (await import("./realtime/RealtimeLab")).default,
              }),
            },
          ]
        : []),
    ]
  : [];
function GameRecovery() {
  return (
    <GuestLanguageProvider>
      <main className="app-page">
        <h1>
          <MessageText id="Anwendungsfehler" />
        </h1>
        <div className="ds-actions">
          <button
            type="button"
            className="ds-button ds-button--primary"
            onClick={() => location.reload()}
          >
            <MessageText id="Erneut laden" />
          </button>
          <a className="ds-button ds-button--outline" href="/play">
            <MessageText id="Spielmodi" />
          </a>
        </div>
      </main>
    </GuestLanguageProvider>
  );
}

const router = createBrowserRouter([
  {
    path: "/quizshow/:roomId",
    errorElement: <GameRecovery />,
    HydrateFallback: PageLoading,
    lazy: async () => ({
      Component: (await import("./quizshow/QuizshowPage")).default,
    }),
  },
  ...(dev.length
    ? [
        {
          element: (
            <GuestLanguageProvider>
              <Outlet />
            </GuestLanguageProvider>
          ),
          children: dev,
        },
      ]
    : []),
  {
    path: "/match/:matchId",
    errorElement: <GameRecovery />,
    HydrateFallback: PageLoading,
    lazy: async () => ({
      Component: (await import("./match/MatchPage")).default,
    }),
  },
  ...(import.meta.env.DEV || import.meta.env.MODE === "test"
    ? [
        {
          path: "/dev/match-ui",
          HydrateFallback: PageLoading,
          lazy: async () => ({
            Component: (await import("./match/MatchLab")).default,
          }),
        },
      ]
    : []),
  {
    lazy: async () => ({ Component: (await import("./app/Shell")).default }),
    errorElement: (
      <main>
        <h1>
          <MessageText id="Anwendungsfehler" />
        </h1>
        <a href="/">
          <MessageText id="Zur Startseite" />
        </a>
      </main>
    ),
    HydrateFallback: PageLoading,
    children: [
      {
        path: "/help/:section?",
        handle: "Hilfe und Datenschutz",
        lazy: async () => ({ Component: (await import("./app/Help")).default }),
      },
      {
        path: "/shop",
        handle: "Kosmetischer Shop",
        lazy: async () => ({ Component: (await import("./app/Shop")).default }),
      },
      ...entries.map(({ path, title }) => ({
        path: path === "/universe" ? "/universe/*" : path,
        handle: title,
        lazy:
          path === "/"
            ? dashboard
            : path === "/universe"
              ? universe
              : path === "/play"
                ? play
                : path === "/friends"
                  ? async () => ({
                      Component: (await import("./app/Friends")).default,
                    })
                  : path === "/leaderboards"
                    ? async () => ({
                        Component: (await import("./app/CoreOnlinePages"))
                          .CoreRanking,
                      })
                    : authRoutes.has(path)
                      ? authentication
                      : path === "/profile" || path === "/profile/:username"
                        ? playerProfile
                        : page,
      })),
      { path: "/training", handle: "Spielen", Component: LegacyPlay },
      { path: "/play/*", handle: "Spielen", Component: LegacyPlay },
      ...(import.meta.env.DEV
        ? [
            {
              path: "/dev/training",
              handle: "Trainingszentrum",
              lazy: async () => ({
                Component: (await import("./training/TrainingPage")).default,
              }),
            },
            {
              path: "/dev/training/bots",
              handle: "Trainingszentrum",
              lazy: async () => ({
                Component: (await import("./training/TrainingPage")).default,
              }),
            },
            {
              path: "/dev/dashboard",
              handle: "Dashboard-Vorschau",
              lazy: async () => ({
                Component: (await import("./dev/DashboardPreview")).default,
              }),
            },
            {
              path: "/dev/motion-audio",
              handle: "Entwicklungsvorschau · Animation und Audio",
              lazy: async () => ({
                Component: (await import("./dev/MotionAudioLab")).default,
              }),
            },
          ]
        : []),
      { path: "*", handle: "Seite nicht gefunden", lazy: page },
    ],
  },
]);
void initialLanguageReady.then(() => {
  createRoot(document.getElementById("root")!).render(
    <RouterProvider router={router} />,
  );
});
