import { webHeaders } from "./apps/web/hosting.ts";

// Keep the API on the web origin so host-only session cookies work on the
// free provider domains. Configure only after Render assigns our hostname.
const backend = process.env.MINDCLASH_RENDER_ORIGIN;
if (backend && !/^https:\/\/[a-z0-9-]+\.onrender\.com$/.test(backend)) {
  throw new Error("Expected an HTTPS Render origin without a path.");
}

export const config = {
  framework: "vite",
  installCommand: "pnpm install --frozen-lockfile",
  buildCommand: "pnpm run build:web-release",
  outputDirectory: "apps/web/dist",
  headers: [
    {
      source: "/(.*)",
      headers: webHeaders(process.env.VITE_API_URL ?? "same-origin"),
    },
  ],
  rewrites: [
    ...(backend
      ? [
          { source: "/api/:path*", destination: backend + "/api/:path*" },
          // Socket.IO uses its own transport path outside the API namespace.
          {
            source: "/realtime/socket.io/:path*",
            destination: backend + "/realtime/socket.io/:path*",
          },
        ]
      : []),
    { source: "/((?!api/).*)", destination: "/index.html" },
  ],
};
