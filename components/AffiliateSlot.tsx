export interface AffiliateSlotProps {
  /** 'YYYY-MM-DD' — fills the {start} placeholder in a link template */
  startDate: string;
  /** 'YYYY-MM-DD' — fills the {end} placeholder in a link template */
  endDate: string;
}

/**
 * Travelpayouts affiliate links (SPEC §6.5, milestone M6).
 *
 * Both are tpk.mx short links generated in the Travelpayouts dashboard
 * (account marker 834210): Aviasales for flights, Klook for hotels and
 * activities. These short links do not forward extra query parameters,
 * so the plan's dates cannot be prefilled with this link format —
 * BridgeDayCard renders the date range right above this slot instead.
 *
 * If deep links become available later (e.g. Hotellook's checkIn/checkOut),
 * put {start} / {end} in the URL and buildAffiliateHref will fill them.
 */
const AFFILIATE_LINKS = {
  flights: "https://aviasales.tpk.mx/NJ8PtHO3",
  stays: "https://klook.tpk.mx/14DlR6hv",
} as const;

/** Replaces {start} / {end} placeholders with the slot's date range. */
function buildAffiliateHref(
  template: string,
  startDate: string,
  endDate: string,
): string {
  return template
    .replaceAll("{start}", startDate)
    .replaceAll("{end}", endDate);
}

export function AffiliateSlot({ startDate, endDate }: AffiliateSlotProps) {
  return (
    <div className="space-y-2">
      <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
        Book this break
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        <a
          href={buildAffiliateHref(
            AFFILIATE_LINKS.flights,
            startDate,
            endDate,
          )}
          target="_blank"
          rel="sponsored noopener"
          className="block rounded-xl bg-linear-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm shadow-amber-500/25 transition hover:from-amber-600 hover:to-orange-600"
        >
          ✈️ Search flights
        </a>
        <a
          href={buildAffiliateHref(AFFILIATE_LINKS.stays, startDate, endDate)}
          target="_blank"
          rel="sponsored noopener"
          className="block rounded-xl border border-amber-300/80 bg-white px-4 py-2.5 text-center text-sm font-semibold text-amber-800 transition hover:border-amber-400 hover:bg-amber-50"
        >
          🏨 Hotels &amp; things to do
        </a>
      </div>
    </div>
  );
}
