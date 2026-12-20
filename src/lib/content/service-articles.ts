import "server-only";
import { SERVICE_LIST } from "@/content/services";
import type { ServiceId } from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { getArticleByKey, getArticles, type Article } from "@/lib/content/blog";

/**
 * Articles du bloc « À lire aussi » d'un service, dans la langue demandée.
 *
 * Une clé du registre (`src/content/services.ts`) qui ne correspond à aucun
 * fichier de `content/blog/fr/` lève une erreur : le build s'arrête avec le nom
 * du service et de la clé, plutôt que de publier un bloc incomplet.
 */
function resolve(serviceId: ServiceId, key: string, locale: SiteLocale): Article {
  const article = getArticleByKey(key, locale);

  if (!article) {
    throw new Error(
      `src/content/services.ts : l'article « ${key} » du service « ${serviceId} » n'existe pas dans content/blog/${locale}/.`
    );
  }

  return article;
}

export function getServiceArticles(
  serviceId: ServiceId,
  locale: SiteLocale
): Article[] {
  // Tout le registre est contrôlé à chaque appel, dans les deux langues : une
  // seule page service construite suffit à arrêter le build.
  for (const service of SERVICE_LIST) {
    for (const key of service.articles) {
      resolve(service.id, key, "fr");
      resolve(service.id, key, "en");
    }
  }

  const service = SERVICE_LIST.find((item) => item.id === serviceId)!;
  const chosen = service.articles.map((key) => resolve(serviceId, key, locale));

  // Les articles classés dans ce service (champ `service`) passent devant :
  // d'abord ceux du registre, dans son ordre, puis les autres, du plus récent
  // au plus ancien. La liste du registre complète le bloc : les services qui
  // n'ont pas encore d'article à eux (CRM, IA, réseaux) gardent leur sélection.
  const dedicated = [
    ...chosen.filter((article) => article.service === serviceId),
    ...getArticles(locale).filter(
      (article) =>
        article.service === serviceId &&
        !chosen.some((other) => other.key === article.key)
    ),
  ];
  const others = chosen.filter((article) => article.service !== serviceId);

  return [...dedicated, ...others].slice(0, chosen.length);
}
