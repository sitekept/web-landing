import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";

/**
 * Robots d'IA légitimes, autorisés par choix : être cité dans une réponse
 * générée amène des visiteurs. Ils suivraient déjà la règle `*` ; les nommer
 * rend la décision explicite et évite qu'un blocage général les emporte.
 */
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "MistralAI-User",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: AI_CRAWLERS, allow: "/" },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
