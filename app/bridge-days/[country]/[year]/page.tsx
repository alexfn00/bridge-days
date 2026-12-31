import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BridgeDayCard } from "@/components/BridgeDayCard";
import { computeBridgePlans } from "@/lib/bridge";
import { getCountry } from "@/lib/countries";
import {
  getHolidays,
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

  return { countryMeta, holidays };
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

  const { countryMeta, holidays } = data;
  const plans = computeBridgePlans(
    holidays,
    { weekendDays: countryMeta.weekend },
    { topN: 5 },
  );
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

  const { countryMeta, holidays } = data;
  const plans = computeBridgePlans(
    holidays,
    { weekendDays: countryMeta.weekend },
    { topN: 5 },
  );
  const best = plans[0];
  const holidaysPath = `/holidays/${country}/${year}`;

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
          {`Bridge Days ${countryMeta.name} ${year}`}
        </h1>
        <p className="mt-1 text-lg text-zinc-500">
          Maximize your annual leave
        </p>

        <nav aria-label="Other years" className="mt-4 flex flex-wrap gap-2">
          {SUPPORTED_YEARS.map((candidate) =>
            candidate === year ? (
              <span
                key={candidate}
                aria-current="page"
                className="rounded-full bg-zinc-900 px-3 py-1 text-sm font-medium text-white"
              >
                {candidate}
              </span>
            ) : (
              <Link
                key={candidate}
                href={`/bridge-days/${country}/${candidate}`}
                className="rounded-full border border-zinc-300 px-3 py-1 text-sm font-medium text-zinc-700 hover:border-zinc-500"
              >
                {candidate}
              </Link>
            ),
          )}
        </nav>

        {best ? (
          <p className="mt-4 text-lg leading-8 text-zinc-600">
            {`The best-value break in ${countryMeta.name} in ${year}: take ${leaveLabel(best.leaveDays)} off and get ${best.totalDaysOff} days off in a row — every day of leave buys ${best.efficiency.toFixed(1)} days off. Below are the top ${plans.length} plans, ranked by efficiency.`}
          </p>
        ) : (
          <p className="mt-4 text-lg leading-8 text-zinc-600">
            {`No bridge day plans were found for ${countryMeta.name} ${year}. Check the full holiday list instead.`}
          </p>
        )}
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
          <div className="mt-4 space-y-4">
            {plans.map((plan) => (
              <BridgeDayCard
                key={`${plan.startDate}-${plan.endDate}-${plan.leaveDays}`}
                plan={plan}
              />
            ))}
          </div>
        ) : (
          <p className="mt-3 text-zinc-600">
            {`Nothing to show yet for ${countryMeta.name} ${year}.`}
          </p>
        )}
      </section>

      <section aria-labelledby="method-heading">
        <h2
          id="method-heading"
          className="text-xl font-semibold text-zinc-900"
        >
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
            className="font-medium text-blue-700 hover:underline"
          >
            See the full methodology
          </Link>
          .
        </p>
      </section>

      <section aria-labelledby="calendar-heading">
        <h2
          id="calendar-heading"
          className="text-xl font-semibold text-zinc-900"
        >
          Full holiday calendar
        </h2>
        <p className="mt-3">
          <Link
            href={holidaysPath}
            className="font-medium text-blue-700 hover:underline"
          >
            {`View all ${countryMeta.name} public holidays ${year} →`}
          </Link>
        </p>
      </section>
    </div>
  );
}
