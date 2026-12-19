import { pathToFileURL } from "node:url";

export function operatorPages(env) {
  const keys = ["VITE_PRIVACY_URL", "VITE_TERMS_URL", "VITE_CONTACT_URL"];
  return keys.filter((key) => {
    const value = env[key];
    if (!value || !URL.canParse(value)) return true;
    const url = new URL(value);
    return url.protocol !== "https:" || !!url.username || !!url.password;
  });
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const missing = operatorPages(process.env);
  if (missing.length) {
    console.error(
      "Betreiberfreigabe offen. Fehlende oder ungültige Ziele",
      missing.join(", "),
    );
    process.exitCode = 1;
  } else
    console.log(
      "HTTPS-Ziele vorhanden. Inhalte, Kontakt und Zuständigkeit separat bestätigen.",
    );
}
