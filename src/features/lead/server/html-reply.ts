import "server-only";
import { ROUTES, SITE } from "@/config/site";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { getMessage } from "@/lib/site-messages";

/**
 * Réponse au formulaire envoyé sans JavaScript : une page HTML autonome, dans
 * les couleurs du site, puisque le navigateur affiche la réponse telle quelle.
 */
export function htmlReply(status: number, locale: SiteLocale): Response {
  const t = (key: string) => getMessage(locale, `contactForm.${key}`);
  const ok = status === 200;
  const title = ok ? t("successTitle") : t("noScriptTitle");
  const text = ok
    ? t("successText")
    : status === 422
      ? t("noScriptInvalid")
      : `${status === 429 ? t("rate") : t("generic")} ${SITE.email}, ${SITE.phone.display}`;
  const back = ok
    ? { href: linkLocalizer(locale)(ROUTES.home), label: getMessage(locale, "navigation.home") }
    : { href: linkLocalizer(locale)(ROUTES.book), label: t("noScriptBack") };

  const html = `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title} | ${SITE.name}</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#13234d;color:#fff;font:1.125rem/1.6 system-ui,sans-serif}
main{margin:1rem;max-width:34rem;padding:2rem;border-radius:1rem;background:#1b3166}
h1{margin:0 0 .75rem;font-size:1.75rem;line-height:1.15}
p{margin:0 0 1.5rem}
a{display:inline-block;padding:.9rem 1.5rem;border-radius:.5rem;background:#fff;color:#13234d;font-weight:700;text-decoration:none}
a:hover{background:#a9c4ff}
a:focus-visible{outline:3px solid #fff;outline-offset:3px}
</style>
</head>
<body>
<main>
<h1>${title}</h1>
<p>${text}</p>
<a href="${back.href}">${back.label}</a>
</main>
</body>
</html>`;

  return new Response(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}
