import type { ReactNode } from "react";
import type { SiteLocale } from "@/i18n/locale";
import { cn } from "@/lib/utils";
import { CRM_ADDRESS, CRM_COPY, CRM_MODULES, type CrmModule } from "./copy";

/**
 * Fenêtre d'application dessinée en HTML et CSS : barre de navigateur, menu
 * des 6 modules, puis l'écran. Composant serveur, sans image ni JavaScript.
 *
 * La mise en page suit la largeur de la fenêtre elle-même (requêtes de
 * conteneur, le `figure` parent porte `@container`) : menu latéral quand elle
 * est large, simple bandeau quand elle est étroite.
 */
export function CrmWindow({
  locale,
  active,
  children,
}: {
  locale: SiteLocale;
  active: CrmModule;
  children: ReactNode;
}) {
  const copy = CRM_COPY[locale];

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg bg-night text-[0.8125rem] leading-snug @3xl:text-sm">
      <div className="flex items-center gap-3 border-b border-night-line bg-night-raised px-4 py-2.5">
        <span className="flex shrink-0 gap-1.5">
          <span className="size-2.5 rounded-full bg-electric" />
          <span className="size-2.5 rounded-full bg-sky" />
          <span className="size-2.5 rounded-full bg-mist" />
        </span>
        <span className="mx-auto min-w-0 truncate rounded-sm bg-night px-4 py-1 text-xs text-mist">
          {CRM_ADDRESS}
        </span>
        <span className="hidden w-10 shrink-0 @[17rem]:block" />
      </div>

      <div className="flex min-h-0 flex-1">
        <div className="hidden w-44 shrink-0 flex-col border-r border-night-line bg-night-raised p-3 @3xl:flex">
          <div className="flex items-center gap-2 px-2 pb-3 font-extrabold">
            <AppMark />
            {copy.appName}
          </div>
          {CRM_MODULES.map((module) => (
            <div
              key={module}
              className={cn(
                "rounded-md px-2 py-1.5",
                module === active
                  ? "bg-electric font-bold text-white"
                  : "text-mist"
              )}
            >
              {copy.modules[module]}
            </div>
          ))}
          <div className="mt-auto flex items-center gap-2 px-2 pt-4 text-xs text-mist">
            <span className="size-5 rounded-full bg-sky" />
            {copy.account}
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-night-line bg-night-raised px-3 py-2 @md:px-4 @3xl:hidden">
            <span className="flex min-w-0 items-center gap-2 font-extrabold">
              <AppMark />
              <span className="truncate">{copy.modules[active]}</span>
            </span>
            <span className="size-5 shrink-0 rounded-full bg-sky" />
          </div>
          <div className="flex-1 p-3 @md:p-4 @3xl:p-5">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** Pictogramme neutre de l'application : deux barres, aucun logo. */
function AppMark() {
  return (
    <span className="grid size-5 shrink-0 place-content-center gap-0.5 rounded-sm bg-electric">
      <span className="h-0.5 w-2.5 rounded-full bg-white" />
      <span className="h-0.5 w-1.5 rounded-full bg-white" />
    </span>
  );
}

/** Bloc d'un écran : un titre court, puis son contenu. */
export function CrmPanel({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-md border border-night-line bg-night-raised p-3 @md:p-4",
        className
      )}
    >
      <div className="text-xs font-bold text-mist">{title}</div>
      {children}
    </div>
  );
}

/** Titre d'un écran, avec une ligne d'appoint à droite ou dessous. */
export function CrmHeading({
  title,
  aside,
}: {
  title: string;
  aside?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
      <div className="text-base font-extrabold tracking-tight @3xl:text-xl">
        {title}
      </div>
      {aside}
    </div>
  );
}
