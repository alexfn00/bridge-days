import type { Metadata } from "next";
import Link from "next/link";
import { COUNTRIES } from "@/lib/countries";
import type { CountryMeta } from "@/lib/countries";
import {
  getHolidays,
  getWorkingWeekends,
  SUPPORTED_YEARS,
} from "@/lib/data";
import { computeBridgePlans } from "@/lib/bridge";
import type { BridgePlan } from "@/lib/bridge";
import { formatShortDate } from "@/components/format";

export const metadata: Metadata = {
  description:
    "Public holidays 2027–2028 for China, the US, the UK, Germany and Japan, plus bridge day plans that turn a few leave days into long consecutive breaks.",
  alternates: { canonical: "/" },
};

/** Best plan + holiday count for one country in one year (build-time). */
function summarize(country: CountryMeta, year: string) {
  const holidays = getHolidays(country.code, year) ?? [];
  const plans = computeBridgePlans(
    holidays,
    {
      weekendDays: country.weekend,
      workingWeekends: getWorkingWeekends(country.code, year),
    },
    { topN: 1 },
  );
  return { holidayCount: holidays.length, best: plans[0] ?? null };
}

/** The single highest-efficiency plan across all countries for a year. */
function bestAcrossCountries(year: string): BridgePlan | null {
  let best: BridgePlan | null = null;
  for (const country of COUNTRIES) {
    const { best: candidate } = summarize(country, year);
    if (candidate && (!best || candidate.efficiency > best.efficiency)) {
      best = candidate;
    }
  }
  return best;
}

const HOW_IT_WORKS = [
  {
    title: "Pick your country calendar",
    body: "Browse every public holiday with exact dates, weekdays and holiday types.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        className="h-5 w-5"
      >
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M8 3v4M16 3v4M3 10h18" />
      </svg>
    ),
  },
  {
    title: "Spot the bridge days",
    body: "We find holidays next to weekends and enumerate leave plans of 1–5 working days.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        className="h-5 w-5"
      >
        <path d="M4 20v-6a8 8 0 0 1 16 0v6" />
        <path d="M2 20h20M4 14h2M18 14h2" />
      </svg>
    ),
  },
  {
    title: "Book the cheapest leave",
    body: "Plans are ranked by efficiency — consecutive days off per day of leave taken.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        className="h-5 w-5"
      >
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 12h18" />
      </svg>
    ),
  },
];

export default async function Home() {
  const primaryYear = SUPPORTED_YEARS[0];
  const summaries = COUNTRIES.map((country) => ({
    country,
    ...summarize(country, primaryYear),
  }));
  const totalHolidays = COUNTRIES.reduce(
    (sum, country) =>
      sum +
      SUPPORTED_YEARS.reduce(
        (yearSum, year) =>
          yearSum + (getHolidays(country.code, year)?.length ?? 0),
        0,
      ),
    0,
  );
  const overallBest = bestAcrossCountries(primaryYear);

  return (
    <div className="space-y-14">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-amber-200/70 bg-linear-to-b from-amber-50 via-orange-50/70 to-white px-6 py-10 sm:px-10 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-amber-200/50 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-orange-200/40 blur-3xl"
        />
        <div className="relative">
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white/70 px-3 py-1 text-xs font-semibold tracking-wide text-amber-800">
            <span aria-hidden="true">📅</span>
            {`${SUPPORTED_YEARS.join(" & ")} · ${COUNTRIES.length} countries`}
          </p>
          <h1 className="mt-4 max-w-2xl text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl sm:leading-[1.15]">
            Turn a few days of annual leave into{" "}
            <span className="bg-linear-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">
              long consecutive breaks
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-zinc-600">
            A <strong>bridge day</strong> is a working day between a public
            holiday and a weekend — take it off, and a single holiday
            stretches into a long weekend. We compute the best leave plan
            for every public holiday in {SUPPORTED_YEARS.join(" and ")},
            ranked by how many consecutive days off each leave day buys you.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="#countries"
              className="inline-flex items-center gap-1.5 rounded-full bg-linear-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-amber-500/25 transition hover:from-amber-600 hover:to-orange-600"
            >
              Browse country calendars
              <span aria-hidden="true">↓</span>
            </Link>
            <Link
              href="#how-it-works"
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-700 transition hover:border-amber-400 hover:text-amber-700"
            >
              How it works
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <dl className="mt-9 grid grid-cols-2 gap-4 border-t border-amber-200/70 pt-6 sm:grid-cols-4">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                Countries
              </dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums text-zinc-900">
                {COUNTRIES.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                Years covered
              </dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums text-zinc-900">
                {SUPPORTED_YEARS.join("–")}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                Holidays listed
              </dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums text-zinc-900">
                {totalHolidays}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                Best efficiency {primaryYear}
              </dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums text-zinc-900">
                {overallBest ? `${overallBest.efficiency.toFixed(1)}x` : "—"}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* How it works */}
      <section aria-labelledby="how-it-works-heading" id="how-it-works">
        <h2
          id="how-it-works-heading"
          className="text-xl font-semibold text-zinc-900"
        >
          How bridge days work
        </h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          {HOW_IT_WORKS.map((step, index) => (
            <li
              key={step.title}
              className="relative rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs transition hover:border-amber-300 hover:shadow-md"
            >
              <span
                aria-hidden="true"
                className="absolute right-4 top-4 text-sm font-bold text-zinc-200"
              >
                {`0${index + 1}`}
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-amber-100 to-orange-100 text-amber-700">
                {step.icon}
              </span>
              <h3 className="mt-3 font-semibold text-zinc-900">{step.title}</h3>
              <p className="mt-1 text-sm leading-6 text-zinc-600">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Country cards */}
      <section aria-labelledby="countries-heading" id="countries">
        <h2
          id="countries-heading"
          className="text-xl font-semibold text-zinc-900"
        >
          Public holidays by country
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Five countries, two years — pick a calendar to see every holiday
          and its best bridge days.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {summaries.map(({ country, holidayCount, best }) => (
            <article
              key={country.code}
              className="group flex flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs transition hover:-translate-y-1 hover:border-amber-300 hover:shadow-lg hover:shadow-amber-100"
            >
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-amber-50 to-orange-100 text-2xl"
                >
                  {country.flag}
                </span>
                <div className="min-w-0">
                  <h3 className="truncate text-lg font-semibold text-zinc-900">
                    {country.name}
                  </h3>
                  <p className="truncate text-sm text-zinc-500">
                    {country.nameLocal} · {holidayCount} holidays{" "}
                    {primaryYear}
                  </p>
                </div>
              </div>

              {best ? (
                <p className="mt-4 rounded-xl border border-amber-200/70 bg-linear-to-br from-amber-50 to-orange-50 px-3 py-2.5 text-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-700/80">
                    {`Best ${primaryYear} plan`}
                  </span>
                  <span className="mt-0.5 flex items-baseline gap-2 font-semibold text-zinc-900">
                    {`Take ${best.leaveDays}d → ${best.totalDaysOff}d off`}
                    <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-700">
                      {`${best.efficiency.toFixed(1)}x`}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-xs text-zinc-500">
                    {`from ${formatShortDate(best.startDate)}`}
                  </span>
                </p>
              ) : null}

              <ul className="mt-4 space-y-2">
                {SUPPORTED_YEARS.map((year) => (
                  <li
                    key={year}
                    className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm"
                  >
                    <Link
                      href={`/holidays/${country.code}/${year}`}
                      className="font-medium text-zinc-800 transition hover:text-amber-700"
                    >
                      {`Public holidays ${year}`}
                    </Link>
                    <Link
                      href={`/bridge-days/${country.code}/${year}`}
                      className="shrink-0 font-medium text-amber-700 transition hover:text-amber-800"
                    >
                      {`Bridge days ${year}`}
                      <span aria-hidden="true" className="ml-0.5">
                        →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Methodology CTA */}
      <section className="relative overflow-hidden rounded-3xl bg-zinc-900 px-6 py-8 sm:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-10 h-56 w-56 rounded-full bg-amber-500/20 blur-3xl"
        />
        <div className="relative flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Curious how the ranking works?
            </h2>
            <p className="mt-1 text-sm leading-6 text-zinc-400">
              Every plan is scored by efficiency — days off per day of leave —
              computed from official holiday calendars.
            </p>
          </div>
          <Link
            href="/about"
            className="shrink-0 rounded-full bg-linear-to-r from-amber-400 to-orange-500 px-5 py-2.5 text-sm font-semibold text-zinc-900 transition hover:from-amber-300 hover:to-orange-400"
          >
            Data sources &amp; methodology →
          </Link>
        </div>
      </section>
    </div>
  );
}
