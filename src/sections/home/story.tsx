import { Fragment, type CSSProperties } from "react";
import { OVERLAP, SCROLL_SCREENS } from "@/components/scene/home/timeline";
import { LogoNeon } from "@/components/site/logo-neon";
import { heroScroll, heroTagline, story } from "@/content/accueil";
import { getLocalizedText, type SiteLocale } from "@/i18n/locale";
import { StoryStill } from "./story-still";
import "./home.css";

/**
 * L'histoire racontée au défilement : le S du logo, puis quatre scènes. Les
 * textes sont rendus ici, en HTML ; la scène 3D se place derrière et lit leur
 * position (`data-…`, voir `components/scene/home/dom.ts`).
 *
 * Deux mises en page, choisies par `home.css` : épinglée à l'écran pendant que
 * la scène avance, ou à la suite, sans animation.
 */
export function HomeStory({
  locale,
  animated,
}: {
  locale: SiteLocale;
  animated: boolean;
}) {
  return (
    <section
      aria-labelledby="accueil-titre"
      className="story"
      data-story={animated ? "live" : "static"}
      style={
        {
          "--story-screens": SCROLL_SCREENS,
          "--story-overlap": OVERLAP,
        } as CSSProperties
      }
    >
      <div className="story-stage" data-story-stage>
        <div className="story-hero">
          <div data-story-headline>
            <h1 id="accueil-titre" className="story-tagline">
              {getLocalizedText(heroTagline, locale)
                .split(" ")
                .map((word, index) => (
                  <Fragment key={index}>
                    {index > 0 ? " " : null}
                    <span
                      className="tagline-word"
                      style={{ "--word": index } as CSSProperties}
                    >
                      {word}
                    </span>
                  </Fragment>
                ))}
            </h1>
          </div>
          <div className="story-letter" data-scene-letter>
            <LogoNeon id="s-accueil" />
          </div>
          <a
            href="#histoire-sphere"
            className="story-arrow"
            data-story-arrow
            aria-label={getLocalizedText(heroScroll, locale)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4v15m-6.5-6.5L12 19l6.5-6.5" />
            </svg>
          </a>
        </div>

        {story.map(({ id, title, text }) => (
          <div
            key={id}
            id={`histoire-${id}`}
            className="story-panel"
            data-story-panel={id}
          >
            <div className="story-caption">
              <h2>{getLocalizedText(title, locale)}</h2>
              <p>{getLocalizedText(text, locale)}</p>
            </div>
            <StoryStill scene={id} locale={locale} />
          </div>
        ))}
        <div className="story-panel story-network">
          <StoryStill scene="wave" locale={locale} />
        </div>
      </div>
    </section>
  );
}
