import { Fragment } from "react";

/**
 * Texte découpé mot à mot pour l'animation. Les lecteurs d'écran lisent la
 * phrase entière, le découpage leur est caché.
 */
export function Words({ text }: { text: string }) {
  return (
    <>
      <span className="sr-text">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, index) => (
          <Fragment key={index}>
            {index > 0 ? " " : null}
            <span data-word>{word}</span>
          </Fragment>
        ))}
      </span>
    </>
  );
}
