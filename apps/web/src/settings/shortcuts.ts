const key = "mindclash.game.shortcuts";
export function readShortcuts() {
  try {
    return localStorage.getItem(key) !== "false";
  } catch {
    return true;
  }
}
export function saveShortcuts(enabled: boolean) {
  try {
    localStorage.setItem(key, String(enabled));
  } catch {
    /* The setting applies for this visit. */
  }
}
