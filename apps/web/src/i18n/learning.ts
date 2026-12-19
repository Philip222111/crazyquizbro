import type { Locale } from "@mindclash/shared";
type LearningText = Record<
  | "goal"
  | "daily"
  | "week"
  | "breadth"
  | "reset"
  | "star"
  | "facts"
  | "known"
  | "criteria"
  | "title"
  | "best"
  | "newBest"
  | "season"
  | "seven"
  | "month"
  | "first"
  | "weak"
  | "practice"
  | "none"
  | "timing"
  | "pace"
  | "median"
  | "perfect"
  | "last"
  | "topics"
  | "sample"
  | "answers"
  | "noRank",
  string
>;
export const learningText = {
  en: {
    goal: "Your next goal",
    daily: "Finish a game today",
    week: "Play on three days",
    breadth: "Explore three worlds this week",
    reset: "Daily at 00:00 UTC · Weekly on Monday · Training and duels",
    star: "Goal star",
    facts: "Distinct facts · Latest result for each · All time",
    known: "Mastered",
    criteria:
      "Mastery requires 80% across at least 10 question families and three games.",
    title: "Title on this device",
    best: "Personal best",
    newBest: "New personal best",
    season: "This season",
    seven: "This week",
    month: "Last 30 days",
    first: "Complete a game to see your progress.",
    weak: "Lowest accuracy among playable worlds with at least ten facts. Adjust topic and length before playing.",
    practice: "Review due questions",
    none: "No questions due in this language.",
    timing:
      "Missed or timed out? Review now, then 1, 3 and 7 days after each success.",
    pace: "Response time",
    median:
      "Median of submitted answers in seconds, measured by the server. Network delays can increase it.",
    perfect: "Perfect round",
    last: "Last played",
    topics: "Topics",
    sample: "Small sample",
    answers: "Answers",
    noRank: "No ranked games in this period",
  },
  de: {
    goal: "Dein nächstes Ziel",
    daily: "Schliesse heute ein Spiel ab",
    week: "An drei Tagen spielen",
    breadth: "Diese Woche drei Welten erkunden",
    reset: "Täglich um 00:00 UTC · Wöchentlich am Montag · Training und Duelle",
    star: "Zielstern",
    facts: "Verschiedene Fakten · Jeweils letzter Versuch · Gesamter Zeitraum",
    known: "Beherrscht",
    criteria:
      "Für «Beherrscht» brauchst du 80 % bei mindestens zehn Fragefamilien und drei Spielen.",
    title: "Titel auf diesem Gerät",
    best: "Persönlicher Rekord",
    newBest: "Neuer persönlicher Rekord",
    season: "Diese Saison",
    seven: "Diese Woche",
    month: "Letzte 30 Tage",
    first: "Schliesse ein Spiel ab, um deinen Fortschritt zu sehen.",
    weak: "Niedrigste Trefferquote unter spielbaren Welten mit mindestens zehn Fakten. Thema und Länge kannst du vor dem Start anpassen.",
    practice: "Fällige Fragen üben",
    none: "Keine fälligen Fragen in dieser Sprache.",
    timing:
      "Falsch oder Zeit abgelaufen? Übe sofort und nach jedem Treffer in 1, 3 und 7 Tagen.",
    pace: "Antworttempo",
    median:
      "Median der abgegebenen Antworten in Sekunden, vom Server gemessen. Netzverzögerungen können die Zeit erhöhen.",
    perfect: "Fehlerfreie Runde",
    last: "Zuletzt gespielt",
    topics: "Themen",
    sample: "Kleine Stichprobe",
    answers: "Antworten",
    noRank: "Keine Rangpartien in diesem Zeitraum",
  },
  fr: {
    goal: "Ton prochain objectif",
    daily: "Termine une partie aujourd’hui",
    week: "Joue trois jours différents",
    breadth: "Explore trois mondes cette semaine",
    reset: "Chaque jour à 00:00 UTC · Chaque lundi · Entraînement et duels",
    star: "Étoile d’objectif",
    facts: "Faits distincts · Dernier essai pour chacun · Depuis le début",
    known: "Maîtrisé",
    criteria:
      "Pour maîtriser un monde, atteins 80 % sur au moins dix familles de questions et trois parties.",
    title: "Titre sur cet appareil",
    best: "Record personnel",
    newBest: "Nouveau record personnel",
    season: "Cette saison",
    seven: "Cette semaine",
    month: "30 derniers jours",
    first: "Termine une partie pour voir ta progression.",
    weak: "Ton taux de réussite le plus bas parmi les mondes jouables avec au moins dix faits. Adapte le thème et la durée avant de jouer.",
    practice: "Réviser les questions du jour",
    none: "Aucune révision prévue dans cette langue.",
    timing:
      "Erreur ou délai dépassé ? Révise maintenant, puis 1, 3 et 7 jours après chaque réussite.",
    pace: "Temps de réponse",
    median:
      "Médiane en secondes des réponses envoyées, mesurée par le serveur. Le réseau peut la rallonger.",
    perfect: "Sans faute",
    last: "Dernière partie",
    topics: "Thèmes",
    sample: "Petit échantillon",
    answers: "Réponses",
    noRank: "Aucune partie classée sur cette période",
  },
  it: {
    goal: "Il tuo prossimo obiettivo",
    daily: "Completa una partita oggi",
    week: "Gioca in tre giorni diversi",
    breadth: "Esplora tre mondi questa settimana",
    reset: "Ogni giorno alle 00:00 UTC · Ogni lunedì · Allenamento e duelli",
    star: "Stella obiettivo",
    facts: "Fatti diversi · Ultimo tentativo per ciascuno · Da sempre",
    known: "Padroneggiato",
    criteria:
      "Per la padronanza serve l’80% con almeno dieci famiglie di domande e tre partite.",
    title: "Titolo su questo dispositivo",
    best: "Record personale",
    newBest: "Nuovo record personale",
    season: "Questa stagione",
    seven: "Questa settimana",
    month: "Ultimi 30 giorni",
    first: "Completa una partita per vedere i progressi.",
    weak: "La percentuale più bassa tra i mondi disponibili con almeno dieci fatti. Puoi cambiare tema e durata prima di giocare.",
    practice: "Ripassa le domande in scadenza",
    none: "Nessuna domanda da ripassare in questa lingua.",
    timing:
      "Errore o tempo scaduto? Ripassa subito, poi 1, 3 e 7 giorni dopo ogni risposta giusta.",
    pace: "Tempo di risposta",
    median:
      "Mediana in secondi delle risposte inviate, misurata dal server. La rete può aumentarla.",
    perfect: "Partita perfetta",
    last: "Ultima partita",
    topics: "Argomenti",
    sample: "Pochi dati",
    answers: "Risposte",
    noRank: "Nessuna partita classificata in questo periodo",
  },
  es: {
    goal: "Tu próximo objetivo",
    daily: "Completa una partida hoy",
    week: "Juega en tres días distintos",
    breadth: "Explora tres mundos esta semana",
    reset: "Cada día a las 00:00 UTC · Cada lunes · Entrenamiento y duelos",
    star: "Estrella de objetivo",
    facts: "Datos distintos · Último intento de cada uno · Desde el inicio",
    known: "Dominado",
    criteria:
      "El dominio exige un 80 % con al menos diez familias de preguntas y tres partidas.",
    title: "Título en este dispositivo",
    best: "Récord personal",
    newBest: "Nuevo récord personal",
    season: "Esta temporada",
    seven: "Esta semana",
    month: "Últimos 30 días",
    first: "Completa una partida para ver tu progreso.",
    weak: "Tu menor acierto en mundos disponibles con al menos diez datos. Puedes cambiar el tema y la duración antes de jugar.",
    practice: "Repasar preguntas pendientes",
    none: "No hay preguntas pendientes en este idioma.",
    timing:
      "¿Error o tiempo agotado? Repasa ahora y luego a los 1, 3 y 7 días de cada acierto.",
    pace: "Tiempo de respuesta",
    median:
      "Mediana en segundos de respuestas enviadas, medida por el servidor. La red puede incrementarla.",
    perfect: "Ronda perfecta",
    last: "Última partida",
    topics: "Temas",
    sample: "Muestra pequeña",
    answers: "Respuestas",
    noRank: "Sin partidas clasificatorias en este periodo",
  },
  pt: {
    goal: "A tua próxima meta",
    daily: "Termina uma partida hoje",
    week: "Joga em três dias diferentes",
    breadth: "Explora três mundos esta semana",
    reset: "Diariamente às 00:00 UTC · À segunda-feira · Treino e duelos",
    star: "Estrela de objetivo",
    facts: "Factos distintos · Última tentativa de cada um · Desde o início",
    known: "Dominado",
    criteria:
      "O domínio exige 80% com pelo menos dez famílias de perguntas e três partidas.",
    title: "Título neste dispositivo",
    best: "Recorde pessoal",
    newBest: "Novo recorde pessoal",
    season: "Esta época",
    seven: "Esta semana",
    month: "Últimos 30 dias",
    first: "Termina uma partida para veres o teu progresso.",
    weak: "A tua taxa de acerto mais baixa nos mundos disponíveis com pelo menos dez factos. Ajusta o tema e a duração antes de jogar.",
    practice: "Rever perguntas pendentes",
    none: "Não há perguntas pendentes neste idioma.",
    timing:
      "Erro ou tempo esgotado? Revê agora e depois 1, 3 e 7 dias após cada acerto.",
    pace: "Tempo de resposta",
    median:
      "Mediana em segundos das respostas enviadas, medida pelo servidor. A rede pode aumentá-la.",
    perfect: "Ronda perfeita",
    last: "Última partida",
    topics: "Temas",
    sample: "Amostra pequena",
    answers: "Respostas",
    noRank: "Sem partidas classificadas neste período",
  },
} satisfies Record<Locale, LearningText>;
