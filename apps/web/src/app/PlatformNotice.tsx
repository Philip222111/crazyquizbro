import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, object } from "../api-client";
interface Platform {
  maintenance: boolean;
  message?: string;
  until?: string;
  announcements: { id: string; title: string; message: string }[];
}
export function usePlatform(path: string) {
  const [value, setValue] = useState<Platform>();
  useEffect(() => {
    const controller = new AbortController();
    const refresh = () => {
      void api
        .get("/api/v1/platform", (body) => object(body).data as Platform, {
          signal: controller.signal,
          retry: false,
        })
        .then(
          (next) => {
            if (!controller.signal.aborted) setValue(next);
          },
          () => {},
        );
    };
    refresh();
    const timer = window.setInterval(refresh, 30000);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [path]);
  return value;
}
export function PlatformNotice({ platform }: { platform: Platform }) {
  if (platform.maintenance)
    return (
      <section role="status" className="ds-card">
        <h1>Wartungsarbeiten</h1>
        <p>{platform.message}</p>
        {platform.until && (
          <p>
            Angekündigtes Ende{" "}
            <time dateTime={platform.until}>
              {new Date(platform.until).toLocaleString("de-CH")}
            </time>
          </p>
        )}
        <Link to="/system">Systemstatus</Link>
      </section>
    );
  return (
    <aside aria-label="Plattformankündigungen">
      {platform.announcements.map((item) => (
        <section key={item.id} className="ds-card">
          <h2>{item.title}</h2>
          <p>{item.message}</p>
        </section>
      ))}
    </aside>
  );
}
