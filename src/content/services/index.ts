import type { ServiceId } from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { getContent as crmBackOffice } from "./crm-back-office";
import { getContent as iaAutomatisation } from "./ia-automatisation";
import { getContent as reseauxSociauxPublicite } from "./reseaux-sociaux-publicite";
import { getContent as siteInternet } from "./site-internet";
import type { GetServiceContent, ServiceContent } from "./types";

export type { ServiceContent, ServiceFaqItem, ServiceSection } from "./types";

/** Un fichier de contenu par service : ajouter un service = ajouter une ligne. */
const CONTENT: Record<ServiceId, GetServiceContent> = {
  "site-internet": siteInternet,
  "crm-back-office": crmBackOffice,
  "ia-automatisation": iaAutomatisation,
  "reseaux-sociaux-publicite": reseauxSociauxPublicite,
};

export function getServiceContent(id: ServiceId, locale: SiteLocale): ServiceContent {
  return CONTENT[id](locale);
}
