import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BridgeDayCard } from "@/components/BridgeDayCard";
import { YearSwitcher } from "@/components/YearSwitcher";
import { computeBridgePlans } from "@/lib/bridge";
import { getCountry } from "@/lib/countries";
import {
  getHolidays,
  getWorkingWeekends,
  SUPPORTED_COUNTRIES,
  SUPPORTED_YEARS,
} from "@/lib/data";

interface RouteParams {
  country: string;
  year: string;
}

// Exhaustive country × year enumeration (SPEC §6.4). The parameter domain
// lives in lib/data so pages and sitemap share a single source of truth.
export function generateStaticParams() {
  return SUPPORTED_COUNTRIES.flatMap((country) =>
    SUPPORTED_YEARS.map((year) => ({ country, year })),
  );
}

// generateStaticParams only emits valid combinations; this guard is the
// defensive second line (docs/04 路由参数校验), covering dynamic access
// during local development. Invalid params render the 404 page.
function loadCountryYear({ country, year }: RouteParams) {
  const countryMeta = getCountry(country);
  if (!countryMeta) return null;

  const holidays = getHolidays(country, year);
  if (!holidays) return null;

  const weekendRule = {
    weekendDays: countryMeta.weekend,
    workingWeekends: getWorkingWeekends(country, year),
  };
  return { countryMeta, holidays, weekendRule };
}

function leaveLabel(count: number): string {
  return `${count} ${count === 1 ? "day" : "days"}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const { country, year } = await params;
  const data = loadCountryYear({ country, year });
  if (!data) return {};

  const { countryMeta, holidays, weekendRule } = data;
  const plans = computeBridgePlans(holidays, weekendRule, { topN: 5 });
  const best = plans[0];

  return {
    // absolute: keeps the ~60-char SEO title free of the layout template
    // suffix (the layout's "%s | Bridge Days" would push it past 60 chars).
    title: {
      absolute: `Bridge Days ${countryMeta.name} ${year} — Maximize Your Annual Leave`,
    },
    description: best
      ? `Top ${plans.length} bridge day plans for ${countryMeta.name} ${year}: ` +
        `take as few as ${leaveLabel(best.leaveDays)} of leave for ${best.totalDaysOff} days off in a row. ` +
        `Dates, efficiency and tips.`
      : `Bridge day plans for ${countryMeta.name} ${year}: see which days of ` +
        `annual leave buy the longest consecutive breaks.`,
    alternates: { canonical: `/bridge-days/${country}/${year}` },
  };
}

export default async function CountryYearBridgeDaysPage({
  params,
}: {
  params: Promise<RouteParams>;
}) {
  const { country, year } = await params;
  const data = loadCountryYear({ country, year });
  if (!data) notFound();

  const { countryMeta, holidays, weekendRule } = data;
  const plans = computeBridgePlans(holidays, weekendRule, { topN: 5 });
  const best = plans[0];
  const holidaysPath = `/holidays/${country}/${year}`;

  return (
    <div className="space-y-12">
      <header className="relative overflow-hidden rounded-3xl border border-amber-200/70 bg-linear-to-br from-amber-50 via-orange-50/60 to-white px-6 py-8 sm:px-10 sm:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-14 h-56 w-56 rounded-full bg-amber-200/50 blur-3xl"
        />
        <div className="relative">
          <p className="flex items-center gap-2.5 text-sm font-medium text-zinc-500">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/80 text-xl shadow-xs"
            >
              {countryMeta.flag}
            </span>
            Annual leave planner
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
            {`Bridge Days ${countryMeta.name} ${year}`}
          </h1>
          <p className="mt-1 text-lg text-zinc-500">Maximize your annual leave</p>

          <div className="mt-4">
            <YearSwitcher
              basePath={`/bridge-days/${country}`}
              years={SUPPORTED_YEARS}
              currentYear={year}
            />
          </div>

          {best ? (
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-amber-200/80 bg-white/70 px-4 py-3 backdrop-blur-sm sm:inline-flex">
              <p className="text-sm text-zinc-600">
                <span className="font-semibold text-zinc-900">
                  {`Take ${leaveLabel(best.leaveDays)} off`}
                </span>{" "}
                →{" "}
                <span className="font-semibold text-zinc-900">
                  {`${best.totalDaysOff} days in a row`}
                </span>
              </p>
              <span className="rounded-full bg-linear-to-r from-amber-500 to-orange-500 px-3 py-1 text-sm font-bold text-white shadow-sm shadow-amber-500/30">
                {`${best.efficiency.toFixed(1)}x`}
              </span>
            </div>
          ) : null}

          {best ? (
            <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-600 sm:text-lg sm:leading-8">
              {`The best-value break in ${countryMeta.name} in ${year}: take ${leaveLabel(best.leaveDays)} off and get ${best.totalDaysOff} days off in a row — every day of leave buys ${best.efficiency.toFixed(1)} days off. Below are the top ${plans.length} plans, ranked by efficiency.`}
            </p>
          ) : (
            <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-600 sm:text-lg sm:leading-8">
              {`No bridge day plans were found for ${countryMeta.name} ${year}. Check the full holiday list instead.`}
            </p>
          )}
        </div>
      </header>

      <section aria-labelledby="plans-heading">
        <h2
          id="plans-heading"
          className="text-xl font-semibold text-zinc-900"
        >
          {plans.length > 0
            ? `Top ${plans.length} bridge day plans`
            : "Bridge day plans"}
        </h2>
        {plans.length > 0 ? (
          <div className="mt-5 space-y-5">
            {plans.map((plan, index) => (
              <BridgeDayCard
                key={`${plan.startDate}-${plan.endDate}-${plan.leaveDays}`}
                plan={plan}
                rank={index + 1}
                isBest={index === 0}
              />
            ))}
          </div>
        ) : (
          <p className="mt-3 text-zinc-600">
            {`Nothing to show yet for ${countryMeta.name} ${year}.`}
          </p>
        )}
      </section>

      <section
        aria-labelledby="method-heading"
        className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs"
      >
        <h2 id="method-heading" className="text-xl font-semibold text-zinc-900">
          How these plans are ranked
        </h2>
        <p className="mt-3 leading-7 text-zinc-600">
          Each plan is scored by <strong>efficiency</strong>: the number of
          consecutive days off divided by the number of annual leave days it
          costs. A 3x plan means every day of leave buys three days off —
          weekends and public holidays fill in the rest, so you only spend
          leave on working days.{" "}
          <Link
            href="/about"
            className="font-medium text-zinc-900 underline decoration-amber-400 decoration-2 underline-offset-2 transition hover:text-amber-700"
          >
            See the full methodology
          </Link>
          .
        </p>
      </section>

      <section
        aria-labelledby="calendar-heading"
        className="rounded-2xl bg-zinc-900 p-6"
      >
        <h2 id="calendar-heading" className="text-xl font-semibold text-white">
          Full holiday calendar
        </h2>
        <p className="mt-3">
          <Link
            href={holidaysPath}
            className="inline-block rounded-full bg-linear-to-r from-amber-400 to-orange-500 px-5 py-2.5 text-sm font-semibold text-zinc-900 transition hover:from-amber-300 hover:to-orange-400"
          >
            {`View all ${countryMeta.name} public holidays ${year} →`}
          </Link>
        </p>
      </section>
    </div>
  );
}
