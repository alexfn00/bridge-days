/**
 * Date formatting helpers shared by pages and components.
 *
 * Holiday dates are plain `YYYY-MM-DD` strings, which `new Date()` parses as
 * UTC midnight. Every formatter pins `timeZone: 'UTC'` so a rendered date can
 * never shift by one day, regardless of the build machine's timezone.
 */

const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const yearFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  timeZone: "UTC",
});

/** e.g. "Fri, Mar 26" */
export function formatShortDate(date: string): string {
  return shortDateFormatter.format(new Date(date));
}

function formatYear(date: string): string {
  return yearFormatter.format(new Date(date));
}

/** e.g. "Fri, Mar 26 – Mon, Apr 5, 2027" (both years if it spans New Year) */
export function formatDateRange(
  startDate: string,
  endDate: string,
): string {
  const start = formatShortDate(startDate);
  const end = formatShortDate(endDate);
  const startYear = formatYear(startDate);
  const endYear = formatYear(endDate);

  if (startYear !== endYear) {
    return `${start}, ${startYear} – ${end}, ${endYear}`;
  }
  return `${start} – ${end}, ${endYear}`;
}
