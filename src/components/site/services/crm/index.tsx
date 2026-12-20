import type { ReactNode } from "react";
import type { SiteLocale } from "@/i18n/locale";
import { cn } from "@/lib/utils";
import { CRM_COPY } from "./copy";
import { CrmDashboard } from "./dashboard";
import { CrmQuote } from "./quote";
import { CrmRequests } from "./requests";

/**
 * Preuve visuelle de la page « CRM / back-office » : trois écrans d'exemple
 * d'un CRM de location courte durée et d'événementiel, dessinés en HTML et
 * CSS. Composants serveur : aucune image, aucun JavaScript côté navigateur.
 *
 * Chaque écran est un `figure`. Son contenu est décoratif (`aria-hidden`) :
 * les lecteurs d'écran reçoivent le texte de remplacement (`role="img"` et
 * `aria-label`), puis la légende, qui dit que les données sont fictives.
 *
 * Largeur : la vue borne la preuve à 62 caractères. À partir de `lg`, la
 * grille dépasse cette colonne pour occuper le panneau (84rem de feuille moins
 * 10rem de marges, soit 74rem, et jamais plus que l'écran moins 12rem). Sous
 * `lg`, elle suit la colonne de texte.
 */
export function CrmCaptures({ locale }: { locale: SiteLocale }) {
  const { figures } = CRM_COPY[locale];

  return (
    <div className="mt-8 grid gap-x-6 gap-y-8 lg:w-[min(calc(100vw-12rem),74rem)] xl:grid-cols-2">
      <Capture {...figures.dashboard} className="xl:col-span-2">
        <CrmDashboard locale={locale} />
      </Capture>
      <Capture {...figures.requests}>
        <CrmRequests locale={locale} />
      </Capture>
      <Capture {...figures.quote}>
        <CrmQuote locale={locale} />
      </Capture>
    </div>
  );
}

function Capture({
  alt,
  caption,
  className,
  children,
}: {
  alt: string;
  caption: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <figure className={cn("@container flex min-w-0 flex-col", className)}>
      <div role="img" aria-label={alt} className="flex-1">
        <div aria-hidden="true" data-nosnippet className="h-full select-none">
          {children}
        </div>
      </div>
      <figcaption className="mt-3 text-[0.9375rem] leading-snug text-ink-soft">
        {caption}
      </figcaption>
    </figure>
  );
}
