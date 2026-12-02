import { createRoot } from "react-dom/client";
import { lazy, Suspense } from "react";
import { APPLICATION_VERSION, PROJECT_NAME } from "@mindclash/shared";
import { ConnectionPanel } from "./ConnectionPanel";
import "./style.css";
const Lab =
  import.meta.env.DEV && import.meta.env.VITE_REALTIME_LAB === "true"
    ? lazy(() => import("./realtime/RealtimeLab"))
    : null;
function App() {
  return (
    <div className="shell mx-auto flex min-h-screen flex-col">
      <header>
        <strong>
          <b aria-hidden="true">◈</b> {PROJECT_NAME}
        </strong>
        <span className="mono">BUILD / {APPLICATION_VERSION}</span>
      </header>
      <main className="my-auto">
        <div className="hero">
          <div className="relative z-10">
            <p className="eyebrow">PLATTFORMDIAGNOSE</p>
            <h1>
              System<span>status.</span>
            </h1>
          </div>
          <div className="orbit" aria-hidden="true">
            {Array.from({ length: 13 }, (_, i) => (
              <i key={i} style={{ transform: "rotate(" + i * 13 + "deg)" }} />
            ))}
          </div>
        </div>
        <ConnectionPanel />
        {Lab && (
          <Suspense fallback={null}>
            <Lab />
          </Suspense>
        )}
      </main>
      <footer className="mono">
        {PROJECT_NAME} <span>/</span> DEVELOPMENT CONSOLE
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
