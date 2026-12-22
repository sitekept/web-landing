import type { SiteLocale } from "@/i18n/locale";
import { cn } from "@/lib/utils";
import { CRM_COPY, type RequestStatus } from "./copy";
import { CrmHeading, CrmWindow } from "./window";

/** Pastille de couleur d'un statut : le libellé reste écrit à côté. */
const STATUS_DOT: Record<RequestStatus, string> = {
  new: "bg-electric ring-1 ring-mist",
  quoted: "bg-sky",
  meeting: "ring-2 ring-mist ring-inset",
  confirmed: "bg-white",
};

/**
 * Colonnes du tableau. Fenêtre étroite : la demande et son statut seulement,
 * le numéro et le client passant sous le titre (et le statut dessous quand la
 * place manque). Plus large : numéro et client en colonnes, puis la date de
 * réception. Les largeurs sont fixes pour que les lignes s'alignent.
 */
const ROW =
  "grid items-center gap-x-3 gap-y-1.5 px-3 @[17rem]:grid-cols-[minmax(0,1fr)_auto] @md:px-4 @lg:grid-cols-[2.75rem_minmax(0,1fr)_4.75rem_8rem] @4xl:grid-cols-[2.75rem_minmax(0,1fr)_5.5rem_4.5rem_8rem]";

/** Fenêtre étroite : les premières lignes suffisent, la liste reste courte. */
const NARROW_ROWS = 6;

/** Écran d'exemple n° 2 : la liste des demandes, avec leur statut. */
export function CrmRequests({ locale }: { locale: SiteLocale }) {
  const { requests: copy, statuses } = CRM_COPY[locale];

  return (
    <CrmWindow locale={locale} active="requests">
      <CrmHeading
        title={copy.title}
        aside={<span className="text-xs text-mist">{copy.source}</span>}
      />

      <div className="mt-3 flex flex-wrap gap-1.5">
        {copy.filters.map((filter, index) => (
          <span
            key={filter}
            className={cn(
              "rounded-sm px-2.5 py-1 text-xs",
              index === 0
                ? "bg-electric font-bold text-white"
                : "border border-night-line bg-night-raised text-mist",
              index === 3 && "hidden @md:inline-block"
            )}
          >
            {filter}
          </span>
        ))}
      </div>

      <div className="mt-3 rounded-md border border-night-line bg-night-raised @3xl:mt-4">
        <div
          className={cn(
            ROW,
            "hidden py-2 text-xs font-bold text-mist @lg:grid"
          )}
        >
          <span>{copy.columns.ref}</span>
          <span>{copy.columns.request}</span>
          <span>{copy.columns.client}</span>
          <span className="hidden @4xl:block">{copy.columns.received}</span>
          <span>{copy.columns.status}</span>
        </div>

        <div>
          {copy.rows.map((row, index) => (
            <div
              key={row.ref}
              className={cn(
                ROW,
                "border-t border-night-line py-2.5 first:border-t-0 @lg:first:border-t",
                index >= NARROW_ROWS && "hidden @lg:grid"
              )}
            >
              <span className="hidden text-mist tabular-nums @lg:block">
                {row.ref}
              </span>
              <span className="min-w-0">
                <span className="block font-bold">{row.request}</span>
                <span className="block text-xs text-mist @lg:hidden">
                  {copy.columns.ref} {row.ref} · {row.client}
                </span>
              </span>
              <span className="hidden @lg:block">{row.client}</span>
              <span className="hidden text-mist @4xl:block">
                {row.received}
              </span>
              <span className="flex items-center gap-1.5 justify-self-start rounded-sm bg-night-high px-2 py-1 text-xs font-bold whitespace-nowrap @[17rem]:justify-self-end @lg:justify-self-start">
                <span
                  className={cn(
                    "size-2 shrink-0 rounded-full",
                    STATUS_DOT[row.status]
                  )}
                />
                {statuses[row.status]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </CrmWindow>
  );
}
