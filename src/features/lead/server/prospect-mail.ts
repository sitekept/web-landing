import "server-only";
import { Resend } from "resend";
import { SITE } from "@/config/site";
import { buildConfirmationEmail } from "@/features/contact-form/confirmation-email";
import type { SiteLocale } from "@/i18n/locale";
import { ENV } from "@/lib/env";
import { allowRequest } from "./guard";

const WINDOW_MS = 60 * 60 * 1000;

/**
 * Accusé de réception d'une demande de rappel, envoyé au visiteur qui a laissé
 * un mail. Jamais pour un rendez-vous : le CRM envoie alors sa confirmation, le
 * fichier d'agenda et les rappels. Sans `CONFIRMATION_FROM_EMAIL` ou sans clé
 * Resend, rien n'est envoyé. Ne fait jamais échouer la demande.
 */
export async function sendLeadReceipt(email: string, ip: string, locale: SiteLocale) {
  const from = ENV.CONFIRMATION_FROM_EMAIL;
  const apiKey = ENV.RESEND_API_KEY;
  if (!from || !apiKey) return;

  // Un mail par adresse et trois par source à l'heure : le formulaire est
  // public, il ne doit pas servir à inonder une boîte tierce.
  if (
    !allowRequest("receipt-ip", ip, 3, WINDOW_MS) ||
    !allowRequest("receipt-mail", email.toLowerCase(), 1, WINDOW_MS)
  ) {
    return;
  }

  try {
    const replyTo = ENV.AGENCY_EMAIL || SITE.email;
    const { subject, html, text } = buildConfirmationEmail(replyTo, locale);
    const { error } = await new Resend(apiKey).emails.send({
      from,
      to: [email],
      subject,
      html,
      text,
      replyTo,
    });
    if (error) console.error("Accusé de réception non envoyé :", error.name);
  } catch (error) {
    console.error("Accusé de réception non envoyé :", error instanceof Error ? error.message : error);
  }
}
