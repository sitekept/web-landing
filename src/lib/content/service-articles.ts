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

  // Seulement des articles classés dans ce service (champ `service`) : d'abord
  // ceux du registre, dans son ordre, puis les autres, du plus récent au plus
  // ancien. Autant d'articles que le registre en nomme (deux ou trois).
  const dedicated = [
    ...chosen.filter((article) => article.service === serviceId),
    ...getArticles(locale).filter(
      (article) =>
        article.service === serviceId &&
        !chosen.some((other) => other.key === article.key)
    ),
  ];
  return dedicated.slice(0, chosen.length);
}
