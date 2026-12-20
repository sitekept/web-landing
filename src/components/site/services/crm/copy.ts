import type { SiteLocale } from "@/i18n/locale";

/**
 * Textes et données des écrans d'exemple du CRM (page service « CRM /
 * back-office »). Tout est fictif et volontairement générique : « Client A »,
 * numéros ronds, aucune marque, aucun lieu, aucune personne.
 *
 * Les trois écrans racontent la même semaine : le devis n° 208 répond à la
 * demande n° 1042, et son rendez-vous figure au tableau de bord. Les montants
 * sont en centimes et passent par `formatEuro`.
 */

export type CrmModule =
  | "dashboard"
  | "requests"
  | "quotes"
  | "calendar"
  | "contacts"
  | "followUps";

export type RequestStatus = "new" | "quoted" | "meeting" | "confirmed";

export const CRM_MODULES: CrmModule[] = [
  "dashboard",
  "requests",
  "quotes",
  "calendar",
  "contacts",
  "followUps",
];

/** Adresse réservée aux exemples : elle n'appartient à personne. */
export const CRM_ADDRESS = "crm.example.com";

export interface CrmCopy {
  appName: string;
  account: string;
  modules: Record<CrmModule, string>;
  statuses: Record<RequestStatus, string>;
  figures: Record<
    "dashboard" | "requests" | "quote",
    { alt: string; caption: string }
  >;
  dashboard: {
    title: string;
    period: string;
    stats: { value: string; label: string; note: string }[];
    chartTitle: string;
    week: { day: string; count: number }[];
    meetingsTitle: string;
    meetings: {
      weekday: string;
      date: string;
      title: string;
      detail: string;
    }[];
    quotesTitle: string;
    quotes: { ref: string; client: string; cents: number; note: string }[];
  };
  requests: {
    title: string;
    source: string;
    filters: string[];
    columns: {
      ref: string;
      request: string;
      client: string;
      received: string;
      status: string;
    };
    rows: {
      ref: string;
      request: string;
      client: string;
      received: string;
      status: RequestStatus;
    }[];
  };
  quote: {
    title: string;
    status: string;
    context: string;
    linesTitle: string;
    lines: { label: string; cents: number }[];
    total: string;
    totalCents: number;
    trackingTitle: string;
    tracking: { label: string; detail: string; done: boolean }[];
    primaryAction: string;
    secondaryAction: string;
  };
}

const QUOTE_LINES_CENTS = [120000, 40000, 160000, 20000];
const QUOTE_TOTAL_CENTS = QUOTE_LINES_CENTS.reduce(
  (sum, cents) => sum + cents,
  0
);

const WEEK_COUNTS = [3, 4, 3, 2, 0, 0, 0];
const WEEK_TOTAL = WEEK_COUNTS.reduce((sum, count) => sum + count, 0);

export const CRM_COPY: Record<SiteLocale, CrmCopy> = {
  fr: {
    appName: "Back-office",
    account: "Compte 1 sur 3",
    modules: {
      dashboard: "Tableau de bord",
      requests: "Demandes",
      quotes: "Devis",
      calendar: "Agenda",
      contacts: "Contacts",
      followUps: "Relances",
    },
    statuses: {
      new: "Nouvelle",
      quoted: "Devis envoyé",
      meeting: "Rendez-vous pris",
      confirmed: "Confirmée",
    },
    figures: {
      dashboard: {
        alt: `Écran d'exemple : le tableau de bord d'un CRM, avec ${WEEK_TOTAL} demandes cette semaine, 3 devis en attente, 3 rendez-vous à venir et un graphique des demandes par jour.`,
        caption:
          "Exemple de tableau de bord : demandes de la semaine, devis en attente, rendez-vous à venir. Données fictives.",
      },
      requests: {
        alt: "Écran d'exemple : la liste des demandes d'un CRM, avec pour chacune son numéro, son client et son statut (nouvelle, devis envoyé, rendez-vous pris, confirmée).",
        caption:
          "Exemple de liste de demandes, chacune avec son statut. Données fictives.",
      },
      quote: {
        alt: "Écran d'exemple : un devis dans un CRM, avec ses lignes, son total, son statut en attente de réponse et la relance par mail prévue.",
        caption:
          "Exemple de devis, avec son suivi et sa relance par mail. Données fictives.",
      },
    },
    dashboard: {
      title: "Tableau de bord",
      period: "Semaine du 9 au 15 juin",
      stats: [
        { value: String(WEEK_TOTAL), label: "Demandes", note: "cette semaine" },
        { value: "3", label: "Devis", note: "en attente" },
        { value: "3", label: "Rendez-vous", note: "à venir" },
      ],
      chartTitle: "Demandes par jour",
      week: ["L", "M", "M", "J", "V", "S", "D"].map((day, index) => ({
        day,
        count: WEEK_COUNTS[index],
      })),
      meetingsTitle: "Rendez-vous à venir",
      meetings: [
        {
          weekday: "ven.",
          date: "13",
          title: "Visite des lieux",
          detail: "10 h · Client\u00a0A",
        },
        {
          weekday: "ven.",
          date: "13",
          title: "Appel de préparation",
          detail: "15 h · Client\u00a0C",
        },
        {
          weekday: "lun.",
          date: "16",
          title: "Remise des clés",
          detail: "9 h · Client\u00a0D",
        },
      ],
      quotesTitle: "Devis en attente",
      quotes: [
        {
          ref: "N° 208",
          client: "Client\u00a0A",
          cents: QUOTE_TOTAL_CENTS,
          note: "Relance le 16 juin",
        },
        {
          ref: "N° 207",
          client: "Client\u00a0B",
          cents: 180000,
          note: "Relance le 16 juin",
        },
        {
          ref: "N° 204",
          client: "Client\u00a0G",
          cents: 90000,
          note: "Relancé le 10 juin",
        },
      ],
    },
    requests: {
      title: "Demandes",
      source: "Reçues par le formulaire du site",
      filters: ["Toutes", "Nouvelles · 2", "Devis envoyés", "Confirmées"],
      columns: {
        ref: "N°",
        request: "Demande",
        client: "Client",
        received: "Reçue le",
        status: "Statut",
      },
      rows: [
        {
          ref: "1044",
          request: "Cocktail 60 personnes",
          client: "Client\u00a0F",
          received: "12 juin",
          status: "new",
        },
        {
          ref: "1043",
          request: "Location week-end, 8 personnes",
          client: "Client\u00a0E",
          received: "12 juin",
          status: "new",
        },
        {
          ref: "1042",
          request: "Séminaire 40 personnes",
          client: "Client\u00a0A",
          received: "11 juin",
          status: "quoted",
        },
        {
          ref: "1041",
          request: "Anniversaire 25 personnes",
          client: "Client\u00a0B",
          received: "11 juin",
          status: "quoted",
        },
        {
          ref: "1040",
          request: "Réunion d'équipe, 12 personnes",
          client: "Client\u00a0C",
          received: "11 juin",
          status: "meeting",
        },
        {
          ref: "1039",
          request: "Séjour 3 nuits, 4 personnes",
          client: "Client\u00a0D",
          received: "10 juin",
          status: "confirmed",
        },
        {
          ref: "1038",
          request: "Séminaire 20 personnes",
          client: "Client\u00a0H",
          received: "10 juin",
          status: "quoted",
        },
        {
          ref: "1037",
          request: "Location 2 nuits, 6 personnes",
          client: "Client\u00a0I",
          received: "10 juin",
          status: "confirmed",
        },
      ],
    },
    quote: {
      title: "Devis n° 208",
      status: "En attente de réponse",
      context: "Demande n° 1042 · Client\u00a0A · Séminaire 40 personnes",
      linesTitle: "Prestations",
      lines: [
        "Location de la salle, 1 journée",
        "Accueil café, 40 personnes",
        "Déjeuner, 40 personnes",
        "Matériel de projection",
      ].map((label, index) => ({ label, cents: QUOTE_LINES_CENTS[index] })),
      total: "Total",
      totalCents: QUOTE_TOTAL_CENTS,
      trackingTitle: "Suivi",
      tracking: [
        { label: "Devis envoyé", detail: "11 juin", done: true },
        {
          label: "Visite des lieux",
          detail: "ven. 13 juin, 10 h",
          done: false,
        },
        { label: "Relance par mail", detail: "prévue le 16 juin", done: false },
      ],
      primaryAction: "Relancer par mail",
      secondaryAction: "Modifier",
    },
  },
  en: {
    appName: "Back office",
    account: "Account 1 of 3",
    modules: {
      dashboard: "Dashboard",
      requests: "Requests",
      quotes: "Quotes",
      calendar: "Calendar",
      contacts: "Contacts",
      followUps: "Follow-ups",
    },
    statuses: {
      new: "New",
      quoted: "Quote sent",
      meeting: "Appointment set",
      confirmed: "Confirmed",
    },
    figures: {
      dashboard: {
        alt: `Example screen: a CRM dashboard, with ${WEEK_TOTAL} requests this week, 3 pending quotes, 3 upcoming appointments and a chart of requests per day.`,
        caption:
          "Example dashboard: requests this week, pending quotes, upcoming appointments. Fictional data.",
      },
      requests: {
        alt: "Example screen: the request list of a CRM, each request with its number, its customer and its status (new, quote sent, appointment set, confirmed).",
        caption:
          "Example request list, each request with its status. Fictional data.",
      },
      quote: {
        alt: "Example screen: a quote in a CRM, with its lines, its total, its status awaiting a reply and the planned email follow-up.",
        caption:
          "Example quote, with its tracking and its email follow-up. Fictional data.",
      },
    },
    dashboard: {
      title: "Dashboard",
      period: "Week of 9 to 15 June",
      stats: [
        { value: String(WEEK_TOTAL), label: "Requests", note: "this week" },
        { value: "3", label: "Quotes", note: "pending" },
        { value: "3", label: "Appointments", note: "upcoming" },
      ],
      chartTitle: "Requests per day",
      week: ["M", "T", "W", "T", "F", "S", "S"].map((day, index) => ({
        day,
        count: WEEK_COUNTS[index],
      })),
      meetingsTitle: "Upcoming appointments",
      meetings: [
        {
          weekday: "Fri",
          date: "13",
          title: "Venue visit",
          detail: "10 am · Customer\u00a0A",
        },
        {
          weekday: "Fri",
          date: "13",
          title: "Preparation call",
          detail: "3 pm · Customer\u00a0C",
        },
        {
          weekday: "Mon",
          date: "16",
          title: "Key handover",
          detail: "9 am · Customer\u00a0D",
        },
      ],
      quotesTitle: "Pending quotes",
      quotes: [
        {
          ref: "No. 208",
          client: "Customer\u00a0A",
          cents: QUOTE_TOTAL_CENTS,
          note: "Follow-up on 16 June",
        },
        {
          ref: "No. 207",
          client: "Customer\u00a0B",
          cents: 180000,
          note: "Follow-up on 16 June",
        },
        {
          ref: "No. 204",
          client: "Customer\u00a0G",
          cents: 90000,
          note: "Followed up on 10 June",
        },
      ],
    },
    requests: {
      title: "Requests",
      source: "Received through the website form",
      filters: ["All", "New · 2", "Quotes sent", "Confirmed"],
      columns: {
        ref: "No.",
        request: "Request",
        client: "Customer",
        received: "Received",
        status: "Status",
      },
      rows: [
        {
          ref: "1044",
          request: "Cocktail reception, 60 guests",
          client: "Customer\u00a0F",
          received: "12 June",
          status: "new",
        },
        {
          ref: "1043",
          request: "Weekend rental, 8 guests",
          client: "Customer\u00a0E",
          received: "12 June",
          status: "new",
        },
        {
          ref: "1042",
          request: "Seminar, 40 people",
          client: "Customer\u00a0A",
          received: "11 June",
          status: "quoted",
        },
        {
          ref: "1041",
          request: "Birthday party, 25 guests",
          client: "Customer\u00a0B",
          received: "11 June",
          status: "quoted",
        },
        {
          ref: "1040",
          request: "Team meeting, 12 people",
          client: "Customer\u00a0C",
          received: "11 June",
          status: "meeting",
        },
        {
          ref: "1039",
          request: "3-night stay, 4 guests",
          client: "Customer\u00a0D",
          received: "10 June",
          status: "confirmed",
        },
        {
          ref: "1038",
          request: "Seminar, 20 people",
          client: "Customer\u00a0H",
          received: "10 June",
          status: "quoted",
        },
        {
          ref: "1037",
          request: "2-night rental, 6 guests",
          client: "Customer\u00a0I",
          received: "10 June",
          status: "confirmed",
        },
      ],
    },
    quote: {
      title: "Quote no. 208",
      status: "Awaiting reply",
      context: "Request no. 1042 · Customer\u00a0A · Seminar, 40 people",
      linesTitle: "Services",
      lines: [
        "Venue hire, 1 day",
        "Welcome coffee, 40 people",
        "Lunch, 40 people",
        "Projection equipment",
      ].map((label, index) => ({ label, cents: QUOTE_LINES_CENTS[index] })),
      total: "Total",
      totalCents: QUOTE_TOTAL_CENTS,
      trackingTitle: "Tracking",
      tracking: [
        { label: "Quote sent", detail: "11 June", done: true },
        { label: "Venue visit", detail: "Fri 13 June, 10 am", done: false },
        {
          label: "Email follow-up",
          detail: "planned for 16 June",
          done: false,
        },
      ],
      primaryAction: "Send a follow-up",
      secondaryAction: "Edit",
    },
  },
};
