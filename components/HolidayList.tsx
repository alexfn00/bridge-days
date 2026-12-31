import type { Holiday } from "@/lib/bridge";
import { formatShortDate } from "./format";

export interface HolidayListProps {
  holidays: Holiday[];
}

const TYPE_STYLES: Record<Holiday["type"], string> = {
  public: "bg-emerald-100 text-emerald-800",
  regional: "bg-sky-100 text-sky-800",
  observance: "bg-zinc-200 text-zinc-600",
};

const TYPE_LABELS: Record<Holiday["type"], string> = {
  public: "Public",
  regional: "Regional",
  observance: "Observance",
};

export function HolidayList({ holidays }: HolidayListProps) {
  if (holidays.length === 0) {
    return (
      <p className="text-zinc-500">
        No public holidays are recorded for this year.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-zinc-200">
      {holidays.map((holiday) => (
        <li
          key={`${holiday.date}-${holiday.name}`}
          className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-6"
        >
          <span className="w-32 shrink-0 text-sm font-medium tabular-nums text-zinc-600">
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
  );
}
