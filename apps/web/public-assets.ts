import { lstatSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Vite copies publicDir verbatim, independently of the dev server's fs.deny.
// Only static game media, fonts and their licences belong here.
const media =
  /\.(?:avif|gif|ico|jpe?g|png|svg|webp|woff2?|mp3|ogg|wav|webm|mp4)$/i;
const license = /^OFL-[a-z0-9-]+\.txt$/i;

export function checkPublicAssets(directory: string) {
  function visit(path: string, name: string) {
    const entry = lstatSync(path);
    if (!name.startsWith(".") && !entry.isSymbolicLink()) {
      if (entry.isDirectory()) {
        for (const child of readdirSync(path)) visit(join(path, child), child);
        return;
      }
      if (entry.isFile() && (media.test(name) || license.test(name))) return;
    }
    throw new Error(
      "Unexpected public asset. Keep hidden files, links and private data outside the web public directory.",
    );
  }
  visit(directory, "public");
}
