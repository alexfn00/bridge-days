import type { BridgePlan } from "@/lib/bridge";
import { AffiliateSlot } from "./AffiliateSlot";
import { formatDateRange } from "./format";

export interface BridgeDayCardProps {
  plan: BridgePlan;
  /** 1-based rank within the page's plan list */
  rank?: number;
  /** Highlight the top plan */
  isBest?: boolean;
}

function daysLabel(count: number): string {
  return `${count} ${count === 1 ? "day" : "days"}`;
}

function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

/**
 * Multi-day holidays are stored as one record per day (e.g. China's
 * National Day Oct 1–7) sharing a `group` label; collapse them here so the
 * card says "Built around National Day" instead of listing every day.
 * Ungrouped holidays fall back to their own name.
 */
function involvedLabels(holidays: BridgePlan["holidaysInvolved"]): string[] {
  const labels: string[] = [];
  for (const holiday of holidays) {
    const label = holiday.group ?? holiday.name;
    if (!labels.includes(label)) labels.push(label);
  }
  return labels;
}

export function BridgeDayCard({ plan, rank, isBest = false }: BridgeDayCardProps) {
  const efficiency = `${plan.efficiency.toFixed(1)}x`;
  const holidayNames = joinNames(involvedLabels(plan.holidaysInvolved));

  return (
    <article
      className={`relative rounded-2xl border p-6 transition hover:-translate-y-0.5 hover:shadow-lg ${
        isBest
          ? "border-amber-300 bg-linear-to-br from-amber-50/90 via-white to-white shadow-md shadow-amber-100/80 ring-2 ring-amber-400/30 hover:shadow-amber-100"
          : "border-zinc-200 bg-white shadow-xs hover:border-amber-200"
      }`}
    >
      {isBest ? (
        <span className="absolute -top-2.5 left-5 rounded-full bg-linear-to-r from-amber-500 to-orange-500 px-2.5 py-0.5 text-xs font-bold text-white shadow-sm">
          Best value
        </span>
      ) : null}
      {rank && !isBest ? (
        <span
          aria-hidden="true"
          className="absolute right-5 top-5 text-xs font-bold text-zinc-300"
        >
          {`#${rank}`}
        </span>
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-lg font-semibold text-zinc-900">
          {`Take ${daysLabel(plan.leaveDays)} off → ${daysLabel(plan.totalDaysOff)} off`}
        </h3>
        <span
          className={`rounded-full px-3 py-1 text-sm font-bold ${
            isBest
              ? "bg-linear-to-r from-amber-500 to-orange-500 text-white shadow-sm shadow-amber-500/30"
              : "bg-amber-500/15 text-amber-700 ring-1 ring-inset ring-amber-500/25"
          }`}
        >
          {efficiency}
        </span>
      </div>

      <div className="mt-4 flex items-center gap-4">
        <div className="text-center">
          <p className="text-2xl font-bold tabular-nums text-zinc-900">
            {`${plan.leaveDays}d`}
          </p>
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            of leave
          </p>
        </div>
        <span aria-hidden="true" className="text-lg text-amber-500">
          →
        </span>
        <div className="text-center">
          <p className="text-2xl font-bold tabular-nums text-zinc-900">
            {`${plan.totalDaysOff}d`}
          </p>
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            off in a row
          </p>
        </div>
      </div>

      <p className="mt-3 font-medium tabular-nums text-zinc-800">
        {formatDateRange(plan.startDate, plan.endDate)}
      </p>

      <p className="mt-2 text-sm text-zinc-600">
        {plan.holidaysInvolved.length > 0
          ? `Built around ${holidayNames}. `
          : ""}
        {`Every day of leave buys ${plan.efficiency.toFixed(1)} days off — a ${efficiency} return on your annual leave.`}
      </p>

      <div className="mt-4">
        <AffiliateSlot startDate={plan.startDate} endDate={plan.endDate} />
      </div>
    </article>
  );
}
