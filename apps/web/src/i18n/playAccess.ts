import type { Locale } from "@mindclash/shared";

export const playAccess = {
  en: {
    parent: "Switch to the full world",
    guest:
      "Closing this tab can remove the link to your last guest round. Account stats start when you sign in.",
    online: "Confirm your email before playing online.",
    lastRound:
      "The link to your last guest round survives a reload in this tab. A new or restored tab may lose it. Account stats start when you sign in.",
  },
  de: {
    parent: "Zur ganzen Wissenswelt wechseln",
    guest:
      "Beim Schliessen dieses Tabs kann der Link zur letzten Gastrunde verloren gehen. Deine Kontostatistik beginnt mit der Anmeldung.",
    online: "Bestätige deine E-Mail-Adresse, bevor du online spielst.",
    lastRound:
      "Der Link zur letzten Gastrunde bleibt beim Neuladen in diesem Tab erhalten. In einem neuen oder wiederhergestellten Tab kann er fehlen. Deine Kontostatistik beginnt mit der Anmeldung.",
  },
  fr: {
    parent: "Passer au monde entier",
    guest:
      "En fermant cet onglet, tu risques de perdre le lien vers ta dernière partie en invité. Tes statistiques commencent à la connexion.",
    online: "Confirme ton adresse e-mail avant de jouer en ligne.",
    lastRound:
      "Le lien de ta dernière partie en invité reste disponible après actualisation dans cet onglet. Il peut disparaître dans un onglet nouveau ou restauré. Tes statistiques commencent à la connexion.",
  },
  it: {
    parent: "Passa al mondo intero",
    guest:
      "Chiudendo questa scheda potresti perdere il link alla tua ultima partita come ospite. Le statistiche del tuo account iniziano quando accedi.",
    online: "Conferma il tuo indirizzo e-mail prima di giocare online.",
    lastRound:
      "Il link all’ultima partita come ospite rimane se ricarichi questa scheda. Potrebbe mancare in una scheda nuova o ripristinata. Le statistiche del tuo account iniziano quando accedi.",
  },
  es: {
    parent: "Cambiar al mundo completo",
    guest:
      "Al cerrar esta pestaña puedes perder el enlace a tu última partida como invitado. Las estadísticas de tu cuenta empiezan al iniciar sesión.",
    online: "Confirma tu correo electrónico antes de jugar en línea.",
    lastRound:
      "El enlace a tu última partida como invitado se conserva al recargar esta pestaña. Puede faltar en una pestaña nueva o restaurada. Tus estadísticas empiezan al iniciar sesión.",
  },
  pt: {
    parent: "Mudar para o mundo completo",
    guest:
      "Ao fechares este separador, podes perder o link da última partida como convidado. As estatísticas da conta começam quando inicias sessão.",
    online: "Confirma o teu endereço de e-mail antes de jogar online.",
    lastRound:
      "O link da última partida como convidado mantém-se ao recarregares este separador. Pode desaparecer num separador novo ou restaurado. As estatísticas da conta começam quando inicias sessão.",
  },
} satisfies Record<
  Locale,
  { guest: string; online: string; lastRound: string; parent: string }
>;
