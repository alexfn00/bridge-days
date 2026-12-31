import type { Holiday } from "@/lib/bridge";
import { formatShortDate } from "./format";

export interface HolidayListProps {
  holidays: Holiday[];
}

const TYPE_STYLES: Record<Holiday["type"], string> = {
  public: "bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-600/15",
  regional: "bg-sky-50 text-sky-800 ring-1 ring-inset ring-sky-600/15",
  observance: "bg-zinc-100 text-zinc-600 ring-1 ring-inset ring-zinc-500/15",
};

const TYPE_LABELS: Record<Holiday["type"], string> = {
  public: "Public",
  regional: "Regional",
  observance: "Observance",
};

function isWeekend(date: string): boolean {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return day === 0 || day === 6;
}

export function HolidayList({ holidays }: HolidayListProps) {
  if (holidays.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-zinc-300 bg-white px-4 py-6 text-center text-zinc-500">
        No public holidays are recorded for this year.
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs">
      <ul className="divide-y divide-zinc-100">
        {holidays.map((holiday) => (
          <li
            key={`${holiday.date}-${holiday.name}`}
            className="flex flex-col gap-1.5 px-4 py-3.5 transition hover:bg-amber-50/40 sm:flex-row sm:gap-5 sm:px-5"
          >
            <span
              className={`inline-flex w-fit shrink-0 items-center rounded-lg px-2.5 py-1 text-sm font-medium tabular-nums sm:w-32 sm:justify-center ${
                isWeekend(holiday.date)
                  ? "bg-amber-100/80 text-amber-900"
                  : "bg-zinc-100 text-zinc-600"
              }`}
            >
              {formatShortDate(holiday.date)}
            </span>
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-medium text-zinc-900">
                  {holiday.name}
                </span>
                {holiday.nameLocal ? (
                  <span className="text-sm text-zinc-500">
                    {holiday.nameLocal}
                  </span>
                ) : null}
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${TYPE_STYLES[holiday.type]}`}
                >
                  {TYPE_LABELS[holiday.type]}
                </span>
              </p>
              {holiday.regions?.length ? (
                <p className="text-xs text-zinc-500">
                  Observed in {holiday.regions.join(", ")}
                </p>
              ) : null}
              {holiday.note ? (
                <p className="text-xs text-zinc-500">{holiday.note}</p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
