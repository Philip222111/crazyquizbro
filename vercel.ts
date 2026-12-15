// Keep the API on the web origin so host-only session cookies work on the
// free provider domains. Configure only after Render assigns our hostname.
const backend = process.env.MINDCLASH_RENDER_ORIGIN;
if (backend && !/^https:\/\/[a-z0-9-]+\.onrender\.com$/.test(backend)) {
  throw new Error("Expected an HTTPS Render origin without a path.");
}

export const config = {
  framework: "vite",
  installCommand: "pnpm install --frozen-lockfile",
  buildCommand: "pnpm --filter @mindclash/web build",
  outputDirectory: "apps/web/dist",
  rewrites: [
    ...(backend
      ? [{ source: "/api/:path*", destination: backend + "/api/:path*" }]
      : []),
    { source: "/((?!api/).*)", destination: "/index.html" },
  ],
};
