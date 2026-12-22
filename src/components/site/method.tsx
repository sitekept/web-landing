import { Section } from "@/components/site/section";
import { method } from "@/content/accueil";
import { getLocalizedText, type SiteLocale } from "@/i18n/locale";

/**
 * « Comment on travaille », sous les réalisations. Trois étapes, dans l'ordre :
 * la numérotation dit vraiment quelque chose. Plafonds de taille dans `site.css`.
 */
export function Method({ locale }: { locale: SiteLocale }) {
  return (
    <Section id="methode" aria-labelledby="methode-titre" className="method-section">
      <h2 id="methode-titre" className="reveal text-hero">
        {getLocalizedText(method.title, locale)}
      </h2>
      <ol className="mt-12 lg:mt-16">
        {method.steps.map((step, index) => (
          <li
            key={step.title.fr}
            className="reveal grid gap-x-10 gap-y-3 border-t-2 border-night-line py-9 sm:grid-cols-[6rem_minmax(0,1fr)] lg:grid-cols-[6rem_minmax(0,1fr)_minmax(0,1.1fr)] lg:py-12"
          >
            <span
              aria-hidden="true"
              className="flex size-16 items-center justify-center rounded-md bg-electric text-3xl font-extrabold"
            >
              {index + 1}
            </span>
            <h3 className="text-title">{getLocalizedText(step.title, locale)}</h3>
            <p className="max-w-[46ch] text-lead text-mist sm:col-start-2 lg:col-start-3">
              {getLocalizedText(step.text, locale)}
            </p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
