import { SceneAnchor } from "@/components/scene";
import { BookButton } from "@/components/site/book-button";
import { LogoNeon } from "@/components/site/logo-neon";
import { WhatsappGlyph } from "@/components/site/whatsapp-glyph";
import { SITE } from "@/config/site";
import { finale } from "@/content/accueil";
import { getLocalizedText, type SiteLocale } from "@/i18n/locale";

/**
 * Fin de l'accueil : la sphère se déroule et redevient le S du logo, au-dessus
 * des deux façons de nous joindre.
 */
export function HomeFinale({
  locale,
  animated,
}: {
  locale: SiteLocale;
  animated: boolean;
}) {
  return (
    <section
      id="contact"
      aria-labelledby="contact-titre"
      className="finale"
      data-finale={animated ? "live" : "static"}
    >
      <SceneAnchor id="contact" />
      <div className="finale-stage" data-finale-stage>
        <div className="finale-letter" data-scene-letter>
          <LogoNeon id="s-final" />
        </div>
        <h2 id="contact-titre" className="text-hero">
          {getLocalizedText(finale.title, locale)}
        </h2>
        <div className="finale-actions">
          <BookButton locale={locale} large />
          <a
            href={`https://wa.me/${SITE.phone.e164.replace("+", "")}`}
            target="_blank"
            rel="noopener"
            className="btn btn-lg btn-secondary"
          >
            <WhatsappGlyph className="size-[1.3em] shrink-0" />
            {getLocalizedText(finale.whatsapp, locale)}
          </a>
        </div>
      </div>
    </section>
  );
}
