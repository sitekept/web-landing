import "server-only";
import { Resend } from "resend";
import { SITE } from "@/config/site";
import { OFFERS } from "@/content/pricing";
import { ENV } from "@/lib/env";
import type { ValidSubmission } from "./schema";

export type CrmRecord =
  | { recorded: true; id: string }
  | { recorded: false; reason: string };

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatSlot(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone,
    dateStyle: "full",
    timeStyle: "short",
  }).format(new Date(iso));
}

/** Lignes du mail : libellé, valeur, et lien éventuel. */
function buildRows(data: ValidSubmission, crm: CrmRecord) {
  const rows: { label: string; value: string; href?: string }[] = [
    { label: "Prénom", value: data.firstName },
    { label: "Nom", value: data.lastName },
    { label: "Téléphone", value: data.phone, href: `tel:${data.phone}` },
    { label: "WhatsApp", value: "Ouvrir la conversation", href: `https://wa.me/${data.phone.slice(1)}` },
    { label: "Pays du numéro", value: data.phoneCountry },
    { label: "Mail", value: data.email ?? "non renseigné" },
  ];

  if (data.startsAt) {
    rows.push({
      label: "Créneau demandé",
      value: `${formatSlot(data.startsAt, "Europe/Paris")} (heure de Paris)`,
    });
    if (data.timezone && data.timezone !== "Europe/Paris") {
      rows.push({
        label: "Chez le visiteur",
        value: `${formatSlot(data.startsAt, data.timezone)} (${data.timezone})`,
      });
    }
  }

  rows.push(
    {
      label: "Offre",
      value: data.offer ? `${OFFERS[data.offer].label.fr} (${data.offer})` : "non précisée",
    },
    { label: "Page", value: data.page },
    { label: "Bouton d'origine", value: data.cta },
    { label: "Langue du site", value: data.locale === "en" ? "anglais" : "français" },
    {
      label: "CRM",
      value: crm.recorded
        ? `enregistrée dans le CRM (identifiant ${crm.id})`
        : `NON ENREGISTRÉE DANS LE CRM : ${crm.reason}. À saisir à la main.`,
    },
    { label: "Reçue le", value: formatSlot(new Date().toISOString(), "Europe/Paris") }
  );

  return rows;
}

/**
 * Mail à l'agence : copie de chaque demande de rappel, et secours pour un
 * rendez-vous que le CRM n'a pas enregistré (sinon, c'est lui qui prévient).
 * Rend `true` si le mail est parti, ou s'il a été écrit dans le journal faute de
 * clé Resend.
 * Ne lève jamais d'erreur : l'appelant décide quoi faire d'un échec.
 */
export async function notifyAgency(
  kind: "lead" | "appointment",
  data: ValidSubmission,
  crm: CrmRecord
): Promise<boolean> {
  const title = kind === "appointment" ? "Rendez-vous" : "Demande de rappel";
  const rows = buildRows(data, crm);
  const subject = `LEAD SITEKEPT · ${title} · ${data.firstName} ${data.lastName}${
    crm.recorded ? "" : " · non enregistrée dans le CRM"
  }`;
  const message = data.message ?? "(aucun message)";
  const text = [
    title,
    "",
    ...rows.map((row) => `${row.label} : ${row.href && row.label === "WhatsApp" ? row.href : row.value}`),
    "",
    "Message :",
    message,
  ].join("\n");

  const apiKey = ENV.RESEND_API_KEY;
  if (!apiKey) {
    // Sans clé Resend (développement) : la demande est écrite dans le journal.
    console.log(`📧 ${subject}\n${text}\n⚠️  RESEND_API_KEY absente : mail non envoyé.`);
    return true;
  }

  const html = `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#111827;">
<h2 style="color:#1f50f4;border-bottom:2px solid #e5e7eb;padding-bottom:10px;">${title}</h2>
${
  crm.recorded
    ? ""
    : `<p style="background:#fef2f2;border:1px solid #b91c1c;color:#7f1d1d;padding:12px;border-radius:6px;font-weight:bold;">Demande non enregistrée dans le CRM : ${escapeHtml(crm.reason)}. À saisir à la main.</p>`
}
<table style="border-collapse:collapse;width:100%;">
${rows
  .map(
    (row) =>
      `<tr><td style="padding:6px 12px 6px 0;font-weight:bold;vertical-align:top;white-space:nowrap;">${row.label}</td><td style="padding:6px 0;">${
        row.href
          ? `<a href="${escapeHtml(row.href)}">${escapeHtml(row.value)}</a>`
          : escapeHtml(row.value)
      }</td></tr>`
  )
  .join("\n")}
</table>
<h3 style="margin:20px 0 6px;">Message</h3>
<div style="background:#f9fafb;padding:15px;border-radius:6px;">${escapeHtml(message).replace(/\n/g, "<br>")}</div>
</div>`;

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: ENV.FROM_EMAIL || "onboarding@resend.dev",
      to: [ENV.AGENCY_EMAIL || SITE.email],
      subject,
      html,
      text,
      ...(data.email ? { replyTo: data.email } : {}),
    });

    if (error) {
      console.error("Mail à l'agence non envoyé :", error.name, error.message);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Mail à l'agence non envoyé :", error instanceof Error ? error.message : error);
    return false;
  }
}
