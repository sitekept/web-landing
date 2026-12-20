import "server-only";
import { Children, isValidElement, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import * as runtime from "react/jsx-runtime";
import { evaluate } from "@mdx-js/mdx";
import type { SiteLocale } from "@/i18n/locale";
import { slugifyHeading } from "@/lib/content/headings";
import { linkLocalizer } from "@/lib/localized-routes";

function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) =>
      typeof child === "string" || typeof child === "number"
        ? String(child)
        : isValidElement<{ children?: ReactNode }>(child)
          ? textOf(child.props.children)
          : ""
    )
    .join("");
}

interface ArticleImageProps {
  src: string;
  alt: string;
  largeur: number;
  hauteur: number;
}

/**
 * Corps d'un article, compilé au build : le lecteur reçoit du HTML, aucun
 * JavaScript. Dans un fichier `.mdx` :
 *  - les liens internes s'écrivent avec le chemin français, `[tarifs](/tarifs)` ;
 *  - `<Photo src="/blog/x.webp" alt="…" largeur={1200} hauteur={800} />`.
 */
export async function ArticleBody({
  source,
  locale,
}: {
  source: string;
  locale: SiteLocale;
}) {
  const href = linkLocalizer(locale);
  const { default: Content } = await evaluate(source, {
    Fragment: runtime.Fragment,
    jsx: runtime.jsx,
    jsxs: runtime.jsxs,
  });

  return (
    <div className="prose-article">
      <Content
        components={{
          h2: ({ children }: { children?: ReactNode }) => (
            <h2 id={slugifyHeading(textOf(children))}>{children}</h2>
          ),
          a: ({ href: target = "", children }: { href?: string; children?: ReactNode }) =>
            target.startsWith("/") ? (
              <Link href={href(target)}>{children}</Link>
            ) : (
              <a href={target} target="_blank" rel="noopener">
                {children}
              </a>
            ),
          Photo: ({ src, alt, largeur, hauteur }: ArticleImageProps) => (
            <Image
              src={src}
              alt={alt}
              width={largeur}
              height={hauteur}
              sizes="(min-width: 768px) 672px, 92vw"
              className="h-auto w-full rounded-inset"
            />
          ),
        }}
      />
    </div>
  );
}
