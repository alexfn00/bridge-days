import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HolidayList } from "@/components/HolidayList";
import { YearSwitcher } from "@/components/YearSwitcher";
import { formatShortDate } from "@/components/format";
import { computeBridgePlans } from "@/lib/bridge";
import { COUNTRIES, getCountry } from "@/lib/countries";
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

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const { country, year } = await params;
  const data = loadCountryYear({ country, year });
  if (!data) return {};

  const { countryMeta } = data;
  return {
    // absolute: keeps the ~60-char SEO title free of the layout template
    // suffix (the layout's "%s | Bridge Days" would push it past 60 chars).
    title: {
      absolute: `${countryMeta.name} Public Holidays ${year} — Full List & Bridge Days`,
    },
    description:
      `All ${countryMeta.name} public holidays ${year} with exact dates and types, ` +
      `plus the best bridge days to turn them into long weekends.`,
    alternates: { canonical: `/holidays/${country}/${year}` },
  };
}

export default async function CountryYearHolidaysPage({
  params,
}: {
  params: Promise<RouteParams>;
}) {
  const { country, year } = await params;
  const data = loadCountryYear({ country, year });
  if (!data) notFound();

  const { countryMeta, holidays, weekendRule } = data;
  const plans = computeBridgePlans(holidays, weekendRule, { topN: 3 });
  const bridgePath = `/bridge-days/${country}/${year}`;
  const otherYears = SUPPORTED_YEARS.filter((candidate) => candidate !== year);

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
            Public holiday calendar
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
            {`${countryMeta.name} Public Holidays ${year}`}
          </h1>

          <div className="mt-4">
            <YearSwitcher
              basePath={`/holidays/${country}`}
              years={SUPPORTED_YEARS}
              currentYear={year}
            />
          </div>

          <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-600 sm:text-lg sm:leading-8">
            {`Every public holiday in ${countryMeta.name} in ${year} — ${holidays.length} in total, with weekdays, local names and holiday types. Holidays that fall next to a weekend can be stretched into much longer breaks with just a day or two of annual leave.`}
          </p>
        </div>
      </header>

      <section aria-labelledby="holiday-list-heading">
        <h2
          id="holiday-list-heading"
          className="text-xl font-semibold text-zinc-900"
        >
          {`Full holiday list ${year}`}
        </h2>
        <div className="mt-3">
          <HolidayList holidays={holidays} />
        </div>
      </section>

      <section aria-labelledby="bridge-summary-heading">
        <h2
          id="bridge-summary-heading"
          className="text-xl font-semibold text-zinc-900"
        >
          {`Best bridge days in ${countryMeta.name} ${year}`}
        </h2>
        {plans.length > 0 ? (
          <>
            <ul className="mt-4 grid gap-3 sm:grid-cols-3">
              {plans.map((plan) => (
                <li key={`${plan.startDate}-${plan.endDate}-${plan.leaveDays}`}>
                  <Link
                    href={bridgePath}
                    className="group flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md"
                  >
                    <span className="flex items-baseline gap-1.5 font-semibold text-zinc-900">
                      <span className="text-xl tabular-nums">{`${plan.leaveDays}d`}</span>
                      <span
                        aria-hidden="true"
                        className="text-amber-500"
                      >
                        →
                      </span>
                      <span className="text-xl tabular-nums">{`${plan.totalDaysOff}d`}</span>
                      <span className="ml-auto rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-700">
                        {`${plan.efficiency.toFixed(1)}x`}
                      </span>
                    </span>
                    <span className="mt-1.5 text-sm tabular-nums text-zinc-600">
                      {`from ${formatShortDate(plan.startDate)}`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-5">
              <Link
                href={bridgePath}
                className="inline-block rounded-full bg-linear-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-amber-500/25 transition hover:from-amber-600 hover:to-orange-600"
              >
                {`View full bridge day plans for ${countryMeta.name} ${year} →`}
              </Link>
            </p>
          </>
        ) : (
          <p className="mt-3 text-zinc-600">
            {`No bridge day plans were found for ${countryMeta.name} ${year}.`}
          </p>
        )}

        <ul className="mt-5 flex flex-wrap gap-2">
          {otherYears.map((candidate) => (
            <li key={candidate}>
              <Link
                href={`/bridge-days/${country}/${candidate}`}
                className="rounded-full border border-zinc-300 bg-white px-3 py-1 text-sm text-zinc-700 transition hover:border-amber-400 hover:text-amber-700"
              >
                {`Bridge days ${countryMeta.name} ${candidate}`}
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-4 text-sm text-zinc-500">
          Plans are ranked by efficiency — consecutive days off per day of
          leave.{" "}
          <Link
            href="/about"
            className="font-medium text-zinc-900 underline decoration-amber-400 decoration-2 underline-offset-2 transition hover:text-amber-700"
          >
            See how we calculate them
          </Link>
          .
        </p>
      </section>

      <section aria-labelledby="other-countries-heading">
        <h2
          id="other-countries-heading"
          className="text-xl font-semibold text-zinc-900"
        >
          {`Public holidays ${year} in other countries`}
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {COUNTRIES.map((candidate) =>
            candidate.code === country ? null : (
              <li key={candidate.code}>
                <Link
                  href={`/holidays/${candidate.code}/${year}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3 py-1 text-sm text-zinc-700 transition hover:border-amber-400 hover:text-amber-700"
                >
                  <span aria-hidden="true">{candidate.flag}</span>
                  {candidate.name}
                </Link>
              </li>
            ),
          )}
        </ul>
      </section>
    </div>
  );
}
