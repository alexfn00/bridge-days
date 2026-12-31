import type { Metadata } from "next";
import Link from "next/link";
import { COUNTRIES } from "@/lib/countries";
import { SUPPORTED_YEARS } from "@/lib/data";

export const metadata: Metadata = {
  title: "About — Data Sources & Methodology",
  description:
    "How Bridge Days sources public holiday data for 2027–2028, how bridge day plans are calculated, and our disclaimers and affiliate disclosure.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const primaryYear = SUPPORTED_YEARS[0];

  return (
    <div className="space-y-12">
      <header className="relative overflow-hidden rounded-3xl border border-amber-200/70 bg-linear-to-br from-amber-50 via-orange-50/60 to-white px-6 py-8 sm:px-10 sm:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-14 h-56 w-56 rounded-full bg-amber-200/50 blur-3xl"
        />
        <div className="relative">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
            About Bridge Days
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-600 sm:text-lg sm:leading-8">
            Bridge Days helps you turn a few days of annual leave into the
            longest possible breaks, using the official public holiday
            calendars of China, the United States, the United Kingdom,
            Germany and Japan for 2027–2028.
          </p>
        </div>
      </header>

      <div className="space-y-10">
        <section aria-labelledby="data-sources-heading">
          <h2
            id="data-sources-heading"
            className="flex items-center gap-2.5 text-xl font-semibold text-zinc-900"
          >
            <span
              aria-hidden="true"
              className="h-6 w-1.5 rounded-full bg-linear-to-b from-amber-400 to-orange-500"
            />
            Data sources
          </h2>
          <p className="mt-3 leading-7 text-zinc-600">
            Holiday dates are compiled from openly licensed datasets (CC BY
            4.0 or comparable terms that permit commercial use) and then
            manually cross-checked against each country&apos;s official
            gazette or government announcements. For China&apos;s 2027
            holidays we follow the notice issued by the State Council
            General Office (国务院办公厅). We deliberately avoid community
            holiday APIs whose terms do not allow running a public holiday
            portal.
          </p>
        </section>

        <section aria-labelledby="method-heading">
          <h2
            id="method-heading"
            className="flex items-center gap-2.5 text-xl font-semibold text-zinc-900"
          >
            <span
              aria-hidden="true"
              className="h-6 w-1.5 rounded-full bg-linear-to-b from-amber-400 to-orange-500"
            />
            How bridge day plans are calculated
          </h2>
          <p className="mt-3 leading-7 text-zinc-600">
            For each public holiday we look at the surrounding weekends and
            enumerate leave plans of 1 to 5 working days. Every plan gets an{" "}
            <strong>efficiency</strong> score — total consecutive days off
            divided by the days of annual leave taken — and plans are ranked
            by that score. A 4x plan means one leave day buys four days off.
          </p>
        </section>

        <section aria-labelledby="limitations-heading">
          <h2
            id="limitations-heading"
            className="flex items-center gap-2.5 text-xl font-semibold text-zinc-900"
          >
            <span
              aria-hidden="true"
              className="h-6 w-1.5 rounded-full bg-linear-to-b from-amber-400 to-orange-500"
            />
            Limitations
          </h2>
          <p className="mt-3 leading-7 text-zinc-600">
            China&apos;s holiday system includes 调休 (tiáoxiū) — shifted
            working weekends that compensate for long holiday clusters.
            These make-up workdays are treated as working days in our
            calculations, so every plan&apos;s day count reflects what you
            would actually get off. Regional and observance holidays may
            not apply nationwide — check the region labels on each holiday
            before you plan around them.
          </p>
        </section>

        <section aria-labelledby="disclaimer-heading">
          <h2
            id="disclaimer-heading"
            className="flex items-center gap-2.5 text-xl font-semibold text-zinc-900"
          >
            <span
              aria-hidden="true"
              className="h-6 w-1.5 rounded-full bg-linear-to-b from-amber-400 to-orange-500"
            />
            Disclaimer
          </h2>
          <p className="mt-3 leading-7 text-zinc-600">
            Holiday schedules can change after publication, and regional
            rules vary. This site is provided in good faith, without
            warranty of any kind. Always confirm dates with official
            sources before booking travel or committing leave.
          </p>
        </section>

        <section aria-labelledby="affiliate-heading">
          <h2
            id="affiliate-heading"
            className="flex items-center gap-2.5 text-xl font-semibold text-zinc-900"
          >
            <span
              aria-hidden="true"
              className="h-6 w-1.5 rounded-full bg-linear-to-b from-amber-400 to-orange-500"
            />
            Affiliate disclosure
          </h2>
          <p className="mt-3 leading-7 text-zinc-600">
            To keep Bridge Days free, we may earn commissions from partner
            travel links (flights, hotels, tours). Where present, partner
            links are marked as sponsored and never affect which plans we
            recommend or how they are ranked. Affiliate placeholders are
            currently inactive.
          </p>
        </section>

        <section aria-labelledby="explore-heading">
          <h2
            id="explore-heading"
            className="flex items-center gap-2.5 text-xl font-semibold text-zinc-900"
          >
            <span
              aria-hidden="true"
              className="h-6 w-1.5 rounded-full bg-linear-to-b from-amber-400 to-orange-500"
            />
            Explore the data
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {COUNTRIES.map((country) => (
              <li key={country.code}>
                <Link
                  href={`/holidays/${country.code}/${primaryYear}`}
                  className="group flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-amber-50 to-orange-100 text-xl"
                  >
                    {country.flag}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-zinc-900 group-hover:text-amber-700">
                      {`${country.name} ${primaryYear}`}
                    </span>
                    <span className="block truncate text-sm text-zinc-500">
                      Public holidays &amp; bridge days
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="ml-auto text-amber-500 opacity-0 transition group-hover:opacity-100"
                  >
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
