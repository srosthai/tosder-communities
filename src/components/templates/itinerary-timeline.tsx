import {
  BedDouble,
  Car,
  Coffee,
  Compass,
  Landmark,
  MapPin,
  ShoppingBag,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import type { ActivityType } from "@/lib/types";
import { formatCurrency, formatTime } from "@/lib/utils";
import type { TemplateDetailData } from "@/db/queries";

const icons: Record<ActivityType, LucideIcon> = {
  Attraction: Landmark,
  Food: Utensils,
  Transportation: Car,
  Accommodation: BedDouble,
  Shopping: ShoppingBag,
  Rest: Coffee,
  Adventure: Compass,
  Other: MapPin,
};

export function ItineraryTimeline({
  days,
}: {
  days: TemplateDetailData["days"];
}) {
  return (
    <div className="space-y-6">
      {days.map((day) => (
        <section
          key={day.id}
          aria-labelledby={`day-${day.dayNumber}`}
          className="rounded-[1.75rem] border border-border bg-white p-5 sm:p-7"
        >
          <div className="flex items-start gap-4">
            <span className="display flex size-14 shrink-0 items-center justify-center rounded-2xl bg-forest text-xl text-lime">
              {String(day.dayNumber).padStart(2, "0")}
            </span>
            <div className="min-w-0 pt-0.5">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-travel-deep">
                Day {day.dayNumber}
              </p>
              <h2
                id={`day-${day.dayNumber}`}
                className="mt-1 font-heading text-xl font-semibold leading-tight tracking-[-0.035em] text-forest"
              >
                {day.title}
              </h2>
            </div>
          </div>
          {day.description && (
            <p className="mt-3 max-w-2xl pl-[4.5rem] text-sm leading-6 text-muted-foreground">
              {day.description}
            </p>
          )}

          <div className="relative mt-6 pl-5 sm:ml-7 sm:pl-7">
            <span
              aria-hidden
              className="absolute bottom-5 left-0 top-3 w-px border-l border-dashed border-forest/20"
            />
            <div className="space-y-3">
              {day.activities.map((activity) => {
                const Icon = icons[activity.activityType];
                return (
                  <article
                    key={activity.id}
                    className="relative rounded-2xl border border-border bg-cream/60 p-4 transition-colors hover:border-forest/20 hover:bg-cream sm:p-5"
                  >
                    <span
                      aria-hidden
                      className="absolute -left-[25px] top-6 size-2.5 rounded-full border-2 border-white bg-forest ring-2 ring-lime sm:-left-[33px]"
                    />
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-white text-forest">
                          <Icon className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="nums rounded-full bg-forest px-2.5 py-1 text-[0.62rem] font-semibold text-cream">
                              {formatTime(activity.startTime)} –{" "}
                              {formatTime(activity.endTime)}
                            </span>
                            <span className="rounded-full border border-forest/10 bg-white px-2.5 py-1 text-[0.62rem] font-medium text-muted-foreground">
                              {activity.activityType}
                            </span>
                          </div>
                          <h3 className="mt-2 font-heading text-base font-semibold leading-snug text-forest">
                            {activity.title}
                          </h3>
                          <p className="mt-1 flex items-start gap-1.5 text-xs leading-5 text-muted-foreground">
                            <MapPin className="mt-0.5 size-3 shrink-0 text-travel-deep" />
                            <span>
                              {activity.location}
                              {activity.destinationName &&
                              activity.destinationName !== activity.location
                                ? ` · ${activity.destinationName}`
                                : ""}
                            </span>
                          </p>
                        </div>
                      </div>
                      <span className="nums shrink-0 self-start rounded-full bg-lime px-3 py-1.5 text-xs font-bold text-forest sm:ml-4">
                        {activity.estimatedCost > 0
                          ? formatCurrency(activity.estimatedCost)
                          : "Free"}
                      </span>
                    </div>
                    {activity.description && (
                      <p className="mt-3 text-sm leading-6 text-muted-foreground sm:pl-[3.25rem]">
                        {activity.description}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
