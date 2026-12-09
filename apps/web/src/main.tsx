import { GuestLanguageProvider, MessageText } from "./i18n/LanguageProvider";
import { createRoot } from "react-dom/client";
import { preload } from "react-dom";
import { createBrowserRouter, Outlet, RouterProvider } from "react-router-dom";
import Shell from "./app/Shell";
import { entries } from "./app/catalog";
import "./style.css";
import "./design-system/tokens.css";
import "./design-system/components.css";
import "./app/navigation.css";
import "./design-system/motion.css";
import { PageLoading } from "./design-system/PageLoading";
const page = async () => ({ Component: (await import("./app/Page")).default });
const dashboard = async () => {
  preload("/branding/dashboard-arena.svg", {
    as: "image",
    fetchPriority: "high",
  });
  return { Component: (await import("./dashboard/DashboardPage")).default };
};
const universe = async () => ({
  Component: (await import("./universe/UniversePage")).default,
});
const training = async () => ({
  Component: (await import("./training/TrainingPage")).default,
});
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
const router = createBrowserRouter([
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
    path: "/admin/*",
    HydrateFallback: PageLoading,
    lazy: async () => ({ Component: (await import("./admin/Admin")).default }),
  },
  {
    Component: Shell,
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
      ...entries.map(({ path, title }) => ({
        path: path === "/universe" ? "/universe/*" : path,
        handle: title,
        lazy:
          path === "/"
            ? dashboard
            : path === "/universe"
              ? universe
              : path === "/training" || path === "/play/bots"
                ? training
                : authRoutes.has(path)
                  ? authentication
                  : path === "/profile" || path === "/profile/:username"
                    ? playerProfile
                    : page,
      })),
      ...(import.meta.env.DEV
        ? [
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
createRoot(document.getElementById("root")!).render(
  <RouterProvider router={router} />,
);
