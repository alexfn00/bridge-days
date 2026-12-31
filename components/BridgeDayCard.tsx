import type { BridgePlan } from "@/lib/bridge";
import { AffiliateSlot } from "./AffiliateSlot";
import { formatDateRange } from "./format";

export interface BridgeDayCardProps {
  plan: BridgePlan;
}

function daysLabel(count: number): string {
  return `${count} ${count === 1 ? "day" : "days"}`;
}

function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

export function BridgeDayCard({ plan }: BridgeDayCardProps) {
  const efficiency = `${plan.efficiency.toFixed(1)}x`;
  const holidayNames = joinNames(
    plan.holidaysInvolved.map((holiday) => holiday.name),
  );

  return (
    <article className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-lg font-semibold text-zinc-900">
          {`Take ${daysLabel(plan.leaveDays)} off → ${daysLabel(plan.totalDaysOff)} off`}
        </h3>
        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-sm font-semibold text-amber-800">
          {efficiency}
        </span>
      </div>

      <p className="mt-2 text-zinc-700">
        {`${formatDateRange(plan.startDate, plan.endDate)} — ${plan.totalDaysOff} consecutive days off for ${daysLabel(plan.leaveDays)} of annual leave.`}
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
