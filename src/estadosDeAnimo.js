// Cada estado de ánimo se traduce a una combinación de subjects de Open
// Library. Son combinaciones editoriales (a ojo), no una clasificación
// oficial: la idea es dar un punto de partida agradable, no una ciencia exacta.
export const ESTADOS_DE_ANIMO = [
  {
    id: 'liviano',
    emoji: '☁️',
    es: 'Quiero algo liviano',
    en: 'Something light',
    query: 'subject:humor OR subject:"romantic comedy" OR subject:"light fiction"',
  },
  {
    id: 'llorar',
    emoji: '😢',
    es: 'Quiero llorar',
    en: 'Something to cry to',
    query: 'subject:"family saga" OR subject:grief OR subject:"tearjerker" OR subject:romance',
  },
  {
    id: 'pensar',
    emoji: '🧠',
    es: 'Quiero pensar',
    en: 'Something to think about',
    query: 'subject:philosophy OR subject:"literary fiction" OR subject:dystopia',
  },
  {
    id: 'evadirme',
    emoji: '🌌',
    es: 'Quiero evadirme',
    en: 'Something to escape into',
    query: 'subject:fantasy OR subject:"science fiction" OR subject:adventure',
  },
  {
    id: 'miedo',
    emoji: '🕯️',
    es: 'Quiero pasar miedo',
    en: 'Something scary',
    query: 'subject:horror OR subject:thriller OR subject:"gothic fiction"',
  },
  {
    id: 'aprender',
    emoji: '📚',
    es: 'Quiero aprender',
    en: 'Something to learn from',
    query: 'subject:nonfiction OR subject:history OR subject:science',
  },
];
