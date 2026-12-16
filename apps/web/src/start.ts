import "./style.css";
import "./design-system/tokens.css";
import "./design-system/components.css";
import "./app/navigation.css";
import "./design-system/motion.css";

// Keep recovery independent of React and the lazy language chunks.
const retryCopy = {
  en: "Reload game",
  de: "Spiel neu laden",
  fr: "Recharger le jeu",
  it: "Ricarica il gioco",
  es: "Volver a cargar el juego",
  pt: "Recarregar o jogo",
};
void import("./main").catch(() => {
  let locale = "en";
  try {
    locale = localStorage.getItem("mindclash.locale") ?? "en";
  } catch {
    // Storage is optional.
  }
  if (!Object.hasOwn(retryCopy, locale)) locale = "en";
  document.documentElement.lang = locale;
  const retry = document.createElement("button");
  retry.className = "ds-button ds-button--primary";
  retry.textContent = retryCopy[locale as keyof typeof retryCopy];
  retry.addEventListener("click", () => location.reload());
  document.getElementById("root")!.replaceChildren(retry);
  retry.focus();
});
