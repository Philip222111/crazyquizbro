import { spawnSync } from "node:child_process";

export const catalogBranch = "feat/world-question-bank";
export function catalogStatus({ branch, head, remote, dirty }) {
  if (branch !== catalogBranch)
    throw new Error(
      "Privaten Katalog auf Branch " + catalogBranch + " prüfen.",
    );
  const warnings = [];
  if (dirty)
    warnings.push(
      "Lokale Änderungen im Katalog bleiben erhalten. Vor einer Aktualisierung separat sichern.",
    );
  if (!remote)
    warnings.push(
      "Katalog offline oder nicht erreichbar. Die lokale Revision wurde nicht abgeglichen.",
    );
  else if (remote !== head)
    warnings.push(
      "Katalog lokal " +
        head.slice(0, 12) +
        ", auf GitHub " +
        remote.slice(0, 12) +
        ". Revisionen vor dem Abnahmelauf abgleichen. Kein automatisches Update.",
    );
  return warnings;
}

export function inspectCatalog(content, run) {
  const git = (...args) => run("git", ["-C", content, ...args], true);
  const branch = git("branch", "--show-current");
  const head = git("rev-parse", "HEAD");
  const dirty = !!git("status", "--porcelain");
  const result = spawnSync(
    "git",
    ["-C", content, "ls-remote", "origin", "refs/heads/" + catalogBranch],
    {
      timeout: 6000,
      encoding: "utf8",
      env: {
        ...process.env,
        GIT_TERMINAL_PROMPT: "0",
        GCM_INTERACTIVE: "never",
      },
      stdio: ["ignore", "pipe", "ignore"],
    },
  );
  const remote =
    result.status === 0
      ? result.stdout.match(/^[a-f0-9]{40}(?=\s)/)?.[0]
      : null;
  return catalogStatus({ branch, head, dirty, remote });
}
