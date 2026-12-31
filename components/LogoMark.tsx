/**
 * Bridge Days logo mark — an amber arch bridging two rest blocks.
 * Geometry mirrors scripts/generate-icons.mjs (viewBox 0 0 64 64); keep in sync.
 */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className="shrink-0"
    >
      <rect width="64" height="64" rx="14" fill="#f59e0b" />
      <rect x="10" y="35" width="12" height="14" rx="3" fill="#18181b" />
      <rect x="42" y="35" width="12" height="14" rx="3" fill="#18181b" />
      <path
        d="M16 35A16 16 0 0 1 48 35"
        fill="none"
        stroke="#18181b"
        strokeWidth="7"
        strokeLinecap="round"
      />
    </svg>
  );
}
