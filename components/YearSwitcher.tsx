import Link from "next/link";

export interface YearSwitcherProps {
  /** Base path without the year segment, e.g. `/holidays/cn` */
  basePath: string;
  years: readonly string[];
  currentYear: string;
}

/**
 * Pill-style year navigation. The active year is a filled amber-gradient pill
 * (matches the LogoMark brand color); other years are quiet outline pills.
 */
export function YearSwitcher({
  basePath,
  years,
  currentYear,
}: YearSwitcherProps) {
  return (
    <nav aria-label="Other years" className="flex flex-wrap gap-2">
      {years.map((candidate) =>
        candidate === currentYear ? (
          <span
            key={candidate}
            aria-current="page"
            className="rounded-full bg-linear-to-r from-amber-500 to-orange-500 px-3.5 py-1 text-sm font-semibold text-white shadow-sm shadow-amber-500/30"
          >
            {candidate}
          </span>
        ) : (
          <Link
            key={candidate}
            href={`${basePath}/${candidate}`}
            className="rounded-full border border-zinc-300 bg-white px-3.5 py-1 text-sm font-medium text-zinc-700 transition hover:border-amber-400 hover:text-amber-700"
          >
            {candidate}
          </Link>
        ),
      )}
    </nav>
  );
}
