import type { Metadata } from "next";
import Link from "next/link";
import { COUNTRIES } from "@/lib/countries";
import { SUPPORTED_YEARS } from "@/lib/data";

export const metadata: Metadata = {
  description:
    "Public holidays 2027–2028 for China, the US, the UK, Germany and Japan, plus bridge day plans that turn a few leave days into long consecutive breaks.",
  alternates: { canonical: "/" },
};

export default async function Home() {
  return (
    <div className="space-y-12">
      <section>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
          Turn a few days of annual leave into long consecutive breaks
        </h1>
        <p className="mt-4 text-lg leading-8 text-zinc-600">
          A <strong>bridge day</strong> is a working day between a public
          holiday and a weekend — take it off, and a single holiday stretches
          into a long weekend. We compute the best leave plan for every public
          holiday in {SUPPORTED_YEARS.join(" and ")}, ranked by how many
          consecutive days off each leave day buys you.
        </p>
        <p className="mt-3 text-zinc-600">
          Curious how the ranking works?{" "}
          <Link
            href="/about"
            className="font-medium text-blue-700 hover:underline"
          >
            Read about our data sources and calculation method
          </Link>
          .
        </p>
      </section>

      <section aria-labelledby="countries-heading">
        <h2
          id="countries-heading"
          className="text-xl font-semibold text-zinc-900"
        >
          Public holidays by country
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Five countries, two years — pick a calendar to see every holiday and
          its best bridge days.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COUNTRIES.map((country) => (
            <article
              key={country.code}
              className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
            >
              <h3 className="text-lg font-semibold text-zinc-900">
                {country.name}
              </h3>
              <p className="text-sm text-zinc-500">{country.nameLocal}</p>
              <ul className="mt-3 space-y-1 text-sm">
                {SUPPORTED_YEARS.map((year) => (
                  <li key={year}>
                    <Link
                      href={`/holidays/${country.code}/${year}`}
                      className="font-medium text-blue-700 hover:underline"
                    >
                      Public holidays {country.name} {year}
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
