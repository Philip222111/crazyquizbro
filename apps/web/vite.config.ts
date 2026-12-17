import { checkPublicAssets } from "./public-assets";
import { hostedApiOrigin } from "../../vercel";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";

const envDir = fileURLToPath(new URL("../../", import.meta.url));

// Each browser fixture injects its own API origin into optimized modules.
function isolateTestServer(): Plugin {
  return {
    name: "mindclash-browser-test",
    config(config) {
      let cacheDir = config.cacheDir;
      if (!cacheDir) {
        const directory = mkdtempSync(join(tmpdir(), "mindclash-vite-"));
        process.once("exit", () =>
          rmSync(directory, { recursive: true, force: true }),
        );
        cacheDir = directory;
      }
      // Vite skips null values when merging returned plugin settings.
      config.server ??= {};
      config.server.watch = null;
      return {
        cacheDir,
        server: { hmr: false },
        optimizeDeps: config.server?.middlewareMode
          ? undefined
          : {
              include: [
                "react-dom/client",
                "react-router-dom",
                "lucide-react",
                "socket.io-client",
              ],
            },
      };
    },
  };
}

export default defineConfig(({ command, mode, isPreview }) => {
  const browserTest =
    command === "serve" && !isPreview && !!process.env.NODE_TEST_CONTEXT;
  if (command === "build" && process.env.VERCEL === "1") {
    const { VITE_API_URL } = loadEnv(mode, envDir, "VITE_");
    hostedApiOrigin(VITE_API_URL);
  }

  return {
    envDir,
    plugins: [
      {
        name: "mindclash-public-assets",
        configResolved(config) {
          if (config.publicDir && !isPreview) checkPublicAssets(config.publicDir);
        },
      },
      react(),
      tailwind(),
      browserTest && isolateTestServer(),
    ],
    server: {
      fs: {
        // Extend Vite's default deny list with the local editorial checkout.
        deny: [
          ".env",
          ".env.*",
          ".npmrc",
          ".netrc",
          "*.{crt,pem,key,p12,pfx}",
          "**/.ssh/**",
          "**/.aws/**",
          "**/.git/**",
          "**/content/questions/**",
        ],
      },
    },
  };
});
