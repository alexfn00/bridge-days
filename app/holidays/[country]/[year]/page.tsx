import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HolidayList } from "@/components/HolidayList";
import { formatShortDate } from "@/components/format";
import { computeBridgePlans } from "@/lib/bridge";
import { COUNTRIES, getCountry } from "@/lib/countries";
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

  const { countryMeta, holidays } = data;
  const plans = computeBridgePlans(
    holidays,
    { weekendDays: countryMeta.weekend },
    { topN: 3 },
  );
  const bridgePath = `/bridge-days/${country}/${year}`;
  const otherYears = SUPPORTED_YEARS.filter((candidate) => candidate !== year);

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
          {`${countryMeta.name} Public Holidays ${year}`}
        </h1>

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
                href={`/holidays/${country}/${candidate}`}
                className="rounded-full border border-zinc-300 px-3 py-1 text-sm font-medium text-zinc-700 hover:border-zinc-500"
              >
                {candidate}
              </Link>
            ),
          )}
        </nav>

        <p className="mt-4 text-lg leading-8 text-zinc-600">
          {`Every public holiday in ${countryMeta.name} in ${year} — ${holidays.length} in total, with weekdays, local names and holiday types. Holidays that fall next to a weekend can be stretched into much longer breaks with just a day or two of annual leave.`}
        </p>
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
            <ul className="mt-3 space-y-2 text-zinc-700">
              {plans.map((plan) => (
                <li
                  key={`${plan.startDate}-${plan.endDate}-${plan.leaveDays}`}
                >
                  <Link
                    href={bridgePath}
                    className="font-medium text-blue-700 hover:underline"
                  >
                    {`Take ${plan.leaveDays} ${plan.leaveDays === 1 ? "day" : "days"} off, get ${plan.totalDaysOff} days off starting ${formatShortDate(plan.startDate)}`}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4">
              <Link
                href={bridgePath}
                className="inline-block rounded-full bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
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

        <ul className="mt-4 flex flex-wrap gap-2">
          {otherYears.map((candidate) => (
            <li key={candidate}>
              <Link
                href={`/bridge-days/${country}/${candidate}`}
                className="rounded-full border border-zinc-300 px-3 py-1 text-sm text-zinc-700 hover:border-zinc-500"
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
            className="font-medium text-blue-700 hover:underline"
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
                  className="rounded-full border border-zinc-300 px-3 py-1 text-sm text-zinc-700 hover:border-zinc-500"
                >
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
