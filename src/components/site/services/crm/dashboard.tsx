import { formatEuro } from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { cn } from "@/lib/utils";
import { CRM_COPY } from "./copy";
import { CrmHeading, CrmPanel, CrmWindow } from "./window";

/** Écran d'exemple n° 1 : le tableau de bord de la semaine. */
export function CrmDashboard({ locale }: { locale: SiteLocale }) {
  const copy = CRM_COPY[locale].dashboard;
  const peak = Math.max(...copy.week.map((day) => day.count));

  return (
    <CrmWindow locale={locale} active="dashboard">
      <CrmHeading
        title={copy.title}
        aside={<span className="text-xs text-ink-soft">{copy.period}</span>}
      />

      <div className="mt-3 grid divide-y divide-ice-line rounded-xl border border-ice-line bg-white @[17rem]:grid-cols-[1fr_0.85fr_1.15fr] @[17rem]:divide-x @[17rem]:divide-y-0 @md:grid-cols-3 @3xl:mt-4">
        {copy.stats.map((stat) => (
          <div
            key={stat.label}
            className="min-w-0 px-2 py-2.5 @md:px-4 @md:py-3"
          >
            <div className="text-2xl leading-none font-extrabold tabular-nums @3xl:text-3xl">
              {stat.value}
            </div>
            <div className="mt-1.5 text-xs font-bold">{stat.label}</div>
            <div className="text-xs text-ink-soft">{stat.note}</div>
          </div>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-1 items-start gap-3 @xl:grid-cols-2 @3xl:mt-4 @3xl:gap-4 @5xl:grid-cols-3">
        <CrmPanel title={copy.chartTitle}>
          <div className="mt-2 flex h-24 gap-1.5 @md:gap-2.5">
            {copy.week.map((day, index) => (
              <div
                key={index}
                className="flex flex-1 flex-col items-center justify-end"
              >
                <span className="h-5 text-xs text-ink-soft tabular-nums">
                  {day.count > 0 ? day.count : ""}
                </span>
                <span
                  className={cn(
                    "w-full rounded-t-md",
                    day.count > 0 ? "bg-electric" : "bg-ice-line"
                  )}
                  style={{
                    height:
                      day.count > 0
                        ? `calc((100% - 1.25rem) * ${day.count / peak})`
                        : "2px",
                  }}
                />
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex gap-1.5 @md:gap-2.5">
            {copy.week.map((day, index) => (
              <span
                key={index}
                className="flex-1 text-center text-xs text-ink-soft"
              >
                {day.day}
              </span>
            ))}
          </div>
        </CrmPanel>

        <CrmPanel title={copy.meetingsTitle}>
          <div className="mt-1 divide-y divide-ice-line">
            {copy.meetings.map((meeting) => (
              <div key={meeting.title} className="flex items-center gap-3 py-2">
                <div className="w-11 shrink-0 rounded-lg bg-ice py-1 text-center">
                  <div className="text-xs text-ink-soft">{meeting.weekday}</div>
                  <div className="text-base leading-none font-extrabold tabular-nums">
                    {meeting.date}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="truncate font-bold">{meeting.title}</div>
                  <div className="truncate text-xs text-ink-soft">
                    {meeting.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CrmPanel>
        <CrmPanel
          title={copy.quotesTitle}
          className="hidden @md:block @xl:col-span-2 @5xl:col-span-1"
        >
          <div className="mt-1 divide-y divide-ice-line">
            {copy.quotes.map((quote) => (
              <div
                key={quote.ref}
                className="flex items-center justify-between gap-3 py-2"
              >
                <div className="min-w-0">
                  <div className="truncate font-bold">
                    {quote.ref} · {quote.client}
                  </div>
                  <div className="truncate text-xs text-ink-soft">
                    {quote.note}
                  </div>
                </div>
                <div className="shrink-0 font-bold tabular-nums">
                  {formatEuro(quote.cents, locale)}
                </div>
              </div>
            ))}
          </div>
        </CrmPanel>
      </div>
    </CrmWindow>
  );
}
