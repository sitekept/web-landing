import { formatEuro } from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { cn } from "@/lib/utils";
import { CRM_COPY } from "./copy";
import { CrmHeading, CrmPanel, CrmWindow } from "./window";

/** Écran d'exemple n° 3 : un devis, son total et son suivi. */
export function CrmQuote({ locale }: { locale: SiteLocale }) {
  const copy = CRM_COPY[locale].quote;

  return (
    <CrmWindow locale={locale} active="quotes">
      <CrmHeading
        title={copy.title}
        aside={
          <span className="flex items-center gap-1.5 rounded-sm bg-night-raised px-2.5 py-1 text-xs font-bold ring-1 ring-night-line">
            <span className="size-2 rounded-full bg-sky" />
            {copy.status}
          </span>
        }
      />
      <div className="mt-1.5 text-xs text-mist">{copy.context}</div>

      <div className="mt-3 grid gap-3 @3xl:mt-4 @3xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] @3xl:gap-4">
        <CrmPanel title={copy.linesTitle}>
          <div className="mt-1 divide-y divide-night-line">
            {copy.lines.map((line) => (
              <div
                key={line.label}
                className="flex items-baseline justify-between gap-3 py-2"
              >
                <span className="min-w-0">{line.label}</span>
                <span className="shrink-0 tabular-nums">
                  {formatEuro(line.cents, locale)}
                </span>
              </div>
            ))}
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t-2 border-mist pt-2.5 text-base font-extrabold">
            <span>{copy.total}</span>
            <span className="tabular-nums">
              {formatEuro(copy.totalCents, locale)}
            </span>
          </div>
        </CrmPanel>

        <CrmPanel title={copy.trackingTitle} className="self-start">
          <div className="mt-2 grid gap-2.5 @lg:grid-cols-3 @3xl:grid-cols-1">
            {copy.tracking.map((step) => (
              <div key={step.label} className="flex items-start gap-2.5">
                <span
                  className={cn(
                    "mt-1 size-2.5 shrink-0 rounded-full",
                    step.done
                      ? "bg-sky"
                      : "ring-2 ring-haze ring-inset"
                  )}
                />
                <span className="min-w-0">
                  <span className="block font-bold">{step.label}</span>
                  <span className="block text-xs text-mist">
                    {step.detail}
                  </span>
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
            <span className="rounded-md bg-white px-3 py-1.5 text-night">
              {copy.primaryAction}
            </span>
            <span className="rounded-md px-3 py-1.5 ring-1 ring-mist ring-inset">
              {copy.secondaryAction}
            </span>
          </div>
        </CrmPanel>
      </div>
    </CrmWindow>
  );
}
