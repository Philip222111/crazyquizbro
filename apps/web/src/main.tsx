import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Shell from "./app/Shell";
import { entries } from "./app/catalog";
import "./style.css";
import "./design-system/tokens.css";
import "./design-system/components.css";
import "./app/navigation.css";
const page = async () => ({ Component: (await import("./app/Page")).default });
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
  ...dev,
  {
    Component: Shell,
    errorElement: (
      <main>
        <h1>Anwendungsfehler</h1>
        <a href="/">Zur Startseite</a>
      </main>
    ),
    HydrateFallback: () => <p role="status">Ansicht wird geladen …</p>,
    children: [
      ...entries.map(({ path, title }) => ({
        path,
        handle: title,
        lazy: page,
      })),
      { path: "*", handle: "Seite nicht gefunden", lazy: page },
    ],
  },
]);
createRoot(document.getElementById("root")!).render(
  <RouterProvider router={router} />,
);
