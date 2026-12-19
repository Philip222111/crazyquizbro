import type { Locale } from "@mindclash/shared";

export const playAccess = {
  en: {
    guest:
      "Closing this tab can remove the link to your last guest round. Account stats start when you sign in.",
    online: "Confirm your email before playing online.",
  },
  de: {
    guest:
      "Beim Schliessen dieses Tabs kann der Link zur letzten Gastrunde verloren gehen. Deine Kontostatistik beginnt mit der Anmeldung.",
    online: "Bestätige deine E-Mail-Adresse, bevor du online spielst.",
  },
  fr: {
    guest:
      "En fermant cet onglet, tu risques de perdre le lien vers ta dernière partie en invité. Tes statistiques commencent à la connexion.",
    online: "Confirme ton adresse e-mail avant de jouer en ligne.",
  },
  it: {
    guest:
      "Chiudendo questa scheda potresti perdere il link alla tua ultima partita come ospite. Le statistiche del tuo account iniziano quando accedi.",
    online: "Conferma il tuo indirizzo e-mail prima di giocare online.",
  },
  es: {
    guest:
      "Al cerrar esta pestaña puedes perder el enlace a tu última partida como invitado. Las estadísticas de tu cuenta empiezan al iniciar sesión.",
    online: "Confirma tu correo electrónico antes de jugar en línea.",
  },
  pt: {
    guest:
      "Ao fechares este separador, podes perder o link da última partida como convidado. As estatísticas da conta começam quando inicias sessão.",
    online: "Confirma o teu endereço de e-mail antes de jogar online.",
  },
} satisfies Record<Locale, { guest: string; online: string }>;
