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
    <div className="space-y-10">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
          About Bridge Days
        </h1>
        <p className="mt-3 text-lg leading-8 text-zinc-600">
          Bridge Days helps you turn a few days of annual leave into the
          longest possible breaks, using the official public holiday calendars
          of China, the United States, the United Kingdom, Germany and Japan
          for 2027–2028.
        </p>
      </header>

      <section aria-labelledby="data-sources-heading">
        <h2
          id="data-sources-heading"
          className="text-xl font-semibold text-zinc-900"
        >
          Data sources
        </h2>
        <p className="mt-3 leading-7 text-zinc-600">
          Holiday dates are compiled from openly licensed datasets (CC BY 4.0
          or comparable terms that permit commercial use) and then manually
          cross-checked against each country&apos;s official gazette or
          government announcements. For China&apos;s 2027 holidays we follow
          the notice issued by the State Council General Office (国务院办公厅).
          We deliberately avoid community holiday APIs whose terms do not
          allow running a public holiday portal.
        </p>
      </section>

      <section aria-labelledby="method-heading">
        <h2
          id="method-heading"
          className="text-xl font-semibold text-zinc-900"
        >
          How bridge day plans are calculated
        </h2>
        <p className="mt-3 leading-7 text-zinc-600">
          For each public holiday we look at the surrounding weekends and
          enumerate leave plans of 1 to 5 working days. Every plan gets an{" "}
          <strong>efficiency</strong> score — total consecutive days off
          divided by the days of annual leave taken — and plans are ranked by
          that score. A 4x plan means one leave day buys four days off.
        </p>
      </section>

      <section aria-labelledby="limitations-heading">
        <h2
          id="limitations-heading"
          className="text-xl font-semibold text-zinc-900"
        >
          Limitations
        </h2>
        <p className="mt-3 leading-7 text-zinc-600">
          China&apos;s holiday system includes 调休 (tiáoxiū) — shifted working
          weekends that compensate for long holiday clusters. These make-up
          workdays are not part of the generic efficiency calculation; where
          they apply, the holiday data flags them separately. Regional and
          observance holidays may not apply nationwide — check the region
          labels on each holiday before you plan around them.
        </p>
      </section>

      <section aria-labelledby="disclaimer-heading">
        <h2
          id="disclaimer-heading"
          className="text-xl font-semibold text-zinc-900"
        >
          Disclaimer
        </h2>
        <p className="mt-3 leading-7 text-zinc-600">
          Holiday schedules can change after publication, and regional rules
          vary. This site is provided in good faith, without warranty of any
          kind. Always confirm dates with official sources before booking
          travel or committing leave.
        </p>
      </section>

      <section aria-labelledby="affiliate-heading">
        <h2
          id="affiliate-heading"
          className="text-xl font-semibold text-zinc-900"
        >
          Affiliate disclosure
        </h2>
        <p className="mt-3 leading-7 text-zinc-600">
          To keep Bridge Days free, we may earn commissions from partner
          travel links (flights, hotels, tours). Where present, partner links
          are marked as sponsored and never affect which plans we recommend or
          how they are ranked. Affiliate placeholders are currently inactive.
        </p>
      </section>

      <section aria-labelledby="explore-heading">
        <h2
          id="explore-heading"
          className="text-xl font-semibold text-zinc-900"
        >
          Explore the data
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {COUNTRIES.map((country) => (
            <li key={country.code}>
              <Link
                href={`/holidays/${country.code}/${primaryYear}`}
                className="rounded-full border border-zinc-300 px-3 py-1 text-sm text-zinc-700 hover:border-zinc-500"
              >
                {`${country.name} ${primaryYear}`}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
