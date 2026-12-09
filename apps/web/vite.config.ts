import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";

const envDir = fileURLToPath(new URL("../../", import.meta.url));

export default defineConfig(({ command, mode }) => {
  if (command === "build" && process.env.VERCEL === "1") {
    const { VITE_API_URL } = loadEnv(mode, envDir, "VITE_");
    const api =
      VITE_API_URL && URL.canParse(VITE_API_URL)
        ? new URL(VITE_API_URL)
        : undefined;
    if (
      api?.protocol !== "https:" ||
      api.username ||
      api.password ||
      api.href !== api.origin + "/" ||
      /^(localhost|127\.|0\.|\[)/i.test(api.hostname)
    ) {
      throw new Error(
        "Set VITE_API_URL to the public HTTPS origin of the MINDCLASH API.",
      );
    }
  }

  return {
    envDir,
    plugins: [react(), tailwind()],
    server: {
      fs: {
        // Extend Vite's default deny list with the local editorial checkout.
        deny: [
          ".env",
          ".env.*",
          "*.{crt,pem}",
          "**/.git/**",
          "**/content/questions/**",
        ],
      },
    },
  };
});
