import { formatDateRange } from "./format";

export interface AffiliateSlotProps {
  /** 'YYYY-MM-DD' — fills the {start} placeholder in the link template */
  startDate: string;
  /** 'YYYY-MM-DD' — fills the {end} placeholder in the link template */
  endDate: string;
}

/**
 * Travelpayouts is not registered yet, so the template is unset and a neutral
 * placeholder is rendered — no real outbound links in this phase (SPEC §6.5).
 *
 * Once registered, set AFFILIATE_LINK_TEMPLATE to the partner URL. The
 * `{start}` and `{end}` placeholders below are replaced with this slot's
 * date range, then the site is rebuilt.
 */
const AFFILIATE_LINK_TEMPLATE: string | null = null;
// Example after registration:
// const AFFILIATE_LINK_TEMPLATE =
//   "https://tp.media/r?marker=XXXX&campaign_id=YYYY&depart_date={start}&return_date={end}";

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
  if (AFFILIATE_LINK_TEMPLATE) {
    const href = buildAffiliateHref(
      AFFILIATE_LINK_TEMPLATE,
      startDate,
      endDate,
    );
    return (
      <a
        href={href}
        target="_blank"
        rel="sponsored noopener"
        className="block rounded-xl bg-linear-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm shadow-amber-500/25 transition hover:from-amber-600 hover:to-orange-600"
      >
        Search flights &amp; hotels for {formatDateRange(startDate, endDate)} →
      </a>
    );
  }

  return (
    <p className="rounded-xl border border-dashed border-amber-300/70 bg-amber-50/60 px-4 py-3 text-sm text-zinc-600">
      ✈️ Flights &amp; hotels for {formatDateRange(startDate, endDate)} —
      partner links coming soon.
    </p>
  );
}
