import type { Locale } from "@mindclash/shared";

type Notice = {
  scope: string;
  privacy: string[];
  terms: string[];
  contact: string[];
  issues: string;
};
export const operatorText = {
  en: {
    scope: "MINDCLASH · Invitation test in Switzerland · Ages 18 and up",
    privacy: [
      "The MINDCLASH project team coordinates this test. We use your email for sign-in, verification and recovery. Session cookies, authentication factors and security logs protect access.",
      "The server stores profiles, preferences, contacts, reports, answers, scores and purchases to run games, track progress and handle disputes. This browser also stores language, appearance and training preferences. The guest result link is local to this tab.",
      "Other players see your game identity. An exact username can find even a private profile. Ranked requires a public profile. Hosting and email services process technical data. Closing an account anonymises historical game records.",
      "You can download your data and close your account in privacy settings. For corrections or information about processing, contact the test team privately. The legal identity, processing locations and retention periods still need confirmation before a public release.",
    ],
    terms: [
      "Only invited adults in Switzerland may take part in this test. Use one personal test account. Keep credentials and recovery codes private. Do not enter sensitive information in your name or profile.",
      "Play fairly. Do not automate answers, manipulate scores, harass others or share protected questions. Report issues from the review or friends page. Coins unlock cosmetic items and have no cash value.",
      "Features may change during testing. A test result does not guarantee a permanent rank or availability.",
    ],
    contact: [
      "The MINDCLASH project team handles test enquiries. For account or privacy matters, reply privately to the person who invited you. Never send passwords, verification codes or recovery codes.",
      "For technical faults only, you can use the public GitHub issue tracker. Anyone can read it. Leave out personal data, screenshots of accounts and quiz content.",
    ],
    issues: "Public technical issues on GitHub",
  },
  de: {
    scope: "MINDCLASH · Einladungstest in der Schweiz · Ab 18 Jahren",
    privacy: [
      "Die MINDCLASH-Projektleitung koordiniert diesen Test. Wir verwenden deine E-Mail-Adresse für Anmeldung, Bestätigung und Wiederherstellung. Sitzungscookies, Anmeldefaktoren und Sicherheitsprotokolle schützen den Zugang.",
      "Der Server speichert Profil, Einstellungen, Kontakte, Meldungen, Antworten, Ergebnisse und Käufe für den Spielablauf, deine Statistik und die Klärung von Vorfällen. Der Browser behält Sprache, Darstellung und Trainingsauswahl. Der Link zur letzten Gastrunde gehört zu diesem Tab.",
      "Andere Spieler sehen deine Spielidentität. Auch ein privates Profil ist über den genauen Benutzernamen auffindbar. Ranked erfordert ein öffentliches Profil. Hosting- und Maildienste verarbeiten technische Daten. Bei der Kontolöschung werden historische Spielbezüge anonymisiert.",
      "Unter Datenschutz kannst du deine Daten herunterladen und dein Konto löschen. Wende dich für Berichtigungen oder Auskunft zur Verarbeitung vertraulich an die Testleitung. Rechtliche Identität, Verarbeitungsorte und Aufbewahrungsfristen sind vor der öffentlichen Freigabe noch zu bestätigen.",
    ],
    terms: [
      "Am Test nehmen eingeladene Erwachsene in der Schweiz teil. Verwende ein eigenes Testkonto. Bewahre Zugangsdaten und Ersatzcodes vertraulich auf. Verzichte in Namen und Profil auf sensible Informationen.",
      "Spiele fair. Automatisierte Antworten, manipulierte Ergebnisse, Belästigungen und das Weitergeben geschützter Fragen sind untersagt. Melde Vorfälle im Rückblick oder auf der Freundeseite. Coins schalten kosmetische Artikel frei und haben keinen Geldwert.",
      "Während des Tests können sich Funktionen ändern. Testergebnisse garantieren keinen dauerhaften Rang oder eine dauerhafte Verfügbarkeit.",
    ],
    contact: [
      "Die MINDCLASH-Projektleitung bearbeitet Testanfragen. Antworte bei Konto- und Datenschutzanliegen der Person, die dich eingeladen hat, über denselben privaten Kanal. Sende niemals Passwörter, Bestätigungs- oder Ersatzcodes.",
      "Für technische Fehler steht die öffentliche Fehlerliste auf GitHub zur Verfügung. Alle können mitlesen. Lass persönliche Daten, Bildschirmfotos von Konten und Frageninhalte weg.",
    ],
    issues: "Öffentliche Fehlerliste auf GitHub",
  },
  fr: {
    scope: "MINDCLASH · Test sur invitation en Suisse · Dès 18 ans",
    privacy: [
      "L’équipe MINDCLASH coordonne le test. Ton adresse sert à la connexion, à la vérification et à la récupération du compte. Les cookies de session, les facteurs de connexion et les journaux de sécurité protègent l’accès.",
      "Le serveur enregistre profil, réglages, contacts, signalements, réponses, résultats et achats pour gérer le jeu, les statistiques et les incidents. Le navigateur garde la langue, l’affichage et les choix d’entraînement. Le lien de la partie en invité reste dans cet onglet.",
      "Les autres voient ton identité de jeu. Le nom exact permet de trouver même un profil privé. Le mode classé exige un profil public. Les services d’hébergement et de messagerie traitent des données techniques. Les parties passées sont anonymisées à la suppression du compte.",
      "Les réglages de confidentialité permettent de télécharger tes données et de supprimer le compte. Pour toute rectification ou question, écris en privé à l’équipe. L’identité juridique, les lieux de traitement et les durées de conservation restent à confirmer avant l’ouverture au public.",
    ],
    terms: [
      "Le test est réservé aux adultes invités en Suisse. Utilise ton propre compte de test. Garde tes accès et codes de secours secrets. Évite les informations sensibles dans ton nom et ton profil.",
      "Joue loyalement. N’automatise pas les réponses, ne manipule pas les scores, ne harcèle personne et ne diffuse pas de questions protégées. Signale les incidents dans le bilan ou la liste d’amis. Les pièces servent à la personnalisation et n’ont aucune valeur monétaire.",
      "Des fonctions peuvent changer pendant le test. Les résultats ne garantissent ni classement permanent ni disponibilité continue.",
    ],
    contact: [
      "L’équipe MINDCLASH traite les demandes. Pour le compte ou la confidentialité, réponds en privé à la personne qui t’a invité. Ne transmets aucun mot de passe, code de vérification ou code de secours.",
      "Le suivi public sur GitHub est réservé aux problèmes techniques. Tout le monde peut le lire. N’y inclus ni données personnelles, ni captures de comptes, ni questions du jeu.",
    ],
    issues: "Suivi public des problèmes sur GitHub",
  },
  it: {
    scope: "MINDCLASH · Test su invito in Svizzera · Dai 18 anni",
    privacy: [
      "Il team MINDCLASH coordina il test. Usiamo l’email per accesso, verifica e recupero. Cookie di sessione, fattori di autenticazione e registri di sicurezza proteggono l’accesso.",
      "Il server conserva profilo, preferenze, contatti, segnalazioni, risposte, risultati e acquisti per gestire partite, statistiche e incidenti. Il browser ricorda lingua, aspetto e allenamento. Il link alla partita ospite resta in questa scheda.",
      "Gli altri vedono la tua identità di gioco. Anche i profili privati si trovano con il nome utente esatto. Le partite classificate richiedono un profilo pubblico. I servizi di hosting e posta trattano dati tecnici. Eliminando l’account, i riferimenti alle partite passate vengono anonimizzati.",
      "Nelle impostazioni della privacy puoi scaricare i dati ed eliminare l’account. Per rettifiche o informazioni scrivi in privato al team. Identità giuridica, luoghi del trattamento e tempi di conservazione sono da confermare prima del lancio pubblico.",
    ],
    terms: [
      "Il test è riservato agli adulti invitati in Svizzera. Usa un account di prova personale e proteggi le credenziali e i codici di recupero. Evita dati sensibili nel nome e nel profilo.",
      "Gioca lealmente. Non automatizzare le risposte, alterare i punteggi, molestare gli altri o diffondere domande protette. Segnala gli incidenti nel riepilogo o nella pagina amici. Le monete sbloccano elementi estetici e non hanno valore monetario.",
      "Le funzioni possono cambiare durante il test. I risultati non garantiscono una posizione permanente o la disponibilità continua.",
    ],
    contact: [
      "Il team MINDCLASH gestisce le richieste. Per account e privacy rispondi in privato a chi ti ha invitato. Non inviare password, codici di verifica o di recupero.",
      "Per i soli problemi tecnici puoi usare il registro pubblico su GitHub. Chiunque può leggerlo. Ometti dati personali, schermate degli account e contenuti delle domande.",
    ],
    issues: "Registro pubblico dei problemi su GitHub",
  },
  es: {
    scope: "MINDCLASH · Prueba por invitación en Suiza · A partir de 18 años",
    privacy: [
      "El equipo de MINDCLASH coordina la prueba. Usamos el correo para iniciar sesión, verificar y recuperar la cuenta. Las cookies de sesión, los factores de autenticación y los registros de seguridad protegen el acceso.",
      "El servidor guarda el perfil, los ajustes, contactos, informes, respuestas, resultados y compras para gestionar partidas, estadísticas e incidentes. El navegador recuerda el idioma, el aspecto y el entrenamiento. El enlace a la partida de invitado queda en esta pestaña.",
      "Los demás ven tu identidad de juego. El nombre exacto permite encontrar incluso un perfil privado. El modo clasificatorio requiere un perfil público. Los servicios de alojamiento y correo tratan datos técnicos. Al eliminar la cuenta se anonimizan las referencias a partidas anteriores.",
      "En privacidad puedes descargar tus datos y eliminar la cuenta. Para corregir datos o pedir información, contacta en privado con el equipo. Falta confirmar la identidad legal, los lugares de tratamiento y los plazos de conservación antes del lanzamiento público.",
    ],
    terms: [
      "La prueba es para adultos invitados en Suiza. Usa tu propia cuenta de prueba. Protege tus credenciales y códigos de recuperación. Evita datos sensibles en tu nombre y perfil.",
      "Juega limpio. No automatices respuestas, manipules puntos, acoses a otros ni compartas preguntas protegidas. Informa de problemas en el resumen o en la página de amigos. Las monedas desbloquean artículos estéticos y carecen de valor monetario.",
      "Las funciones pueden cambiar durante la prueba. Los resultados no garantizan una posición permanente ni la disponibilidad continua.",
    ],
    contact: [
      "El equipo de MINDCLASH atiende las consultas. Para temas de cuenta o privacidad, responde en privado a quien te invitó. No envíes contraseñas ni códigos de verificación o recuperación.",
      "Usa el registro público de GitHub solo para problemas técnicos. Cualquiera puede leerlo. Omite los datos personales, las capturas de cuentas y las preguntas del juego.",
    ],
    issues: "Registro público de incidencias en GitHub",
  },
  pt: {
    scope: "MINDCLASH · Teste por convite na Suíça · A partir dos 18 anos",
    privacy: [
      "A equipa MINDCLASH coordena o teste. Usamos o email para iniciar sessão, verificar e recuperar a conta. Os cookies de sessão, os fatores de autenticação e os registos de segurança protegem o acesso.",
      "O servidor guarda o perfil, preferências, contactos, denúncias, respostas, resultados e compras para gerir jogos, estatísticas e incidentes. O navegador guarda o idioma, a apresentação e as escolhas de treino. A ligação à partida de convidado fica neste separador.",
      "Os outros veem a tua identidade de jogo. É possível encontrar um perfil privado pelo nome de utilizador exato. O modo competitivo exige um perfil público. Os serviços de alojamento e correio tratam dados técnicos. Ao eliminar a conta, as referências a partidas anteriores são anonimizadas.",
      "Nas definições de privacidade podes descarregar os dados e eliminar a conta. Para correções ou informações, escreve em privado à equipa. Falta confirmar a identidade jurídica, os locais de tratamento e os prazos de conservação antes do lançamento público.",
    ],
    terms: [
      "O teste destina-se a adultos convidados na Suíça. Usa a tua própria conta de teste. Protege as credenciais e os códigos de recuperação. Evita informações sensíveis no nome e no perfil.",
      "Joga de forma leal. Não automatizes respostas, manipules resultados, assedies outras pessoas nem partilhes perguntas protegidas. Comunica problemas na revisão ou na página de amigos. As moedas desbloqueiam itens cosméticos e não têm valor monetário.",
      "As funções podem mudar durante o teste. Os resultados não garantem uma classificação permanente nem a disponibilidade contínua.",
    ],
    contact: [
      "A equipa MINDCLASH trata dos pedidos. Para assuntos de conta ou privacidade, responde em privado a quem te convidou. Nunca envies palavras-passe, códigos de verificação ou de recuperação.",
      "Usa o registo público no GitHub apenas para problemas técnicos. Qualquer pessoa o pode ler. Omite dados pessoais, capturas de contas e perguntas do jogo.",
    ],
    issues: "Registo público de problemas no GitHub",
  },
} satisfies Record<Locale, Notice>;
