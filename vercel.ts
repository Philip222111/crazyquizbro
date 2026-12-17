// The provider must be able to evaluate this file before installing the workspace.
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
  // Only evaluate the hosted policy when reading the deployment config.
  // Local Vite servers use HTTP and import the validation helper below.
  get headers() {
    return [
      {
        source: "/(.*)",
        headers: webHeaders(process.env.VITE_API_URL ?? "same-origin"),
      },
    ];
  },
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

// Keep Vite's build validation and the hosted browser policy in sync.
export function hostedApiOrigin(value: string | undefined) {
  if (value === "same-origin") return null;
  const api = value && URL.canParse(value) ? new URL(value) : undefined;
  if (
    api?.protocol !== "https:" ||
    api.username ||
    api.password ||
    api.href !== api.origin + "/" ||
    !/^[a-z0-9.-]+$/i.test(api.hostname) ||
    /^(localhost|127\.|0\.)/i.test(api.hostname)
  ) {
    throw new Error(
      "Set VITE_API_URL to the public HTTPS origin of the MINDCLASH API.",
    );
  }
  return api;
}

export function webHeaders(value: string) {
  const api = hostedApiOrigin(value);
  const connections = api
    ? ["'self'", api.origin, "wss://" + api.host]
    : ["'self'"];
  const policy = [
    "default-src 'none'",
    "base-uri 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "media-src 'self' blob:",
    "manifest-src 'self'",
    "connect-src " + connections.join(" "),
  ];
  return [
    { key: "Content-Security-Policy", value: policy.join("; ") },
    { key: "Referrer-Policy", value: "no-referrer" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    },
  ];
}
