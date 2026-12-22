/** Textes de la prise de rendez-vous. `{…}` : valeurs remplacées à l'affichage. */
export interface BookingCopy {
  loading: string;
  dayLegend: string;
  timeLegend: string;
  detailsTitle: string;
  duration: string;
  zoneNote: string;
  /** À la place de `zoneNote`, quand le visiteur n'est pas à l'heure de Paris. */
  zoneWarning: string;
  parisTime: string;
  selected: string;
  noneSelected: string;
  submit: string;
  submitting: string;
  slotTaken: string;
  callbackTitle: string;
  callbackLead: string;
  emptyLead: string;
  confirmedTitle: string;
  confirmedWhen: string;
  confirmedCall: string;
  confirmedMail: string;
  /** Rendez-vous pris plus de 24 h à l'avance : rappel la veille et 1 h avant. */
  remindersBoth: string;
  /** Rendez-vous pris entre 1 h et 24 h à l'avance : rappel 1 h avant seulement. */
  remindersHour: string;
  pendingTitle: string;
  pendingText: string;
  workLink: string;
  workHref: string;
}

/** Créneaux d'un jour, à l'heure de Paris. */
export interface SlotDay {
  /** `YYYY-MM-DD` à Paris. */
  key: string;
  /** Débuts de créneau, ISO UTC, tels que le CRM les donne. */
  slots: string[];
}

export interface SlotsData {
  days: SlotDay[];
  slotMinutes: number;
}
