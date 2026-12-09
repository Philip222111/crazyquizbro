import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  envDir: "../..",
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
});
