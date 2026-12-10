/** Lowercase "u" with a square full stop in the accent. Paths only; no font dependency. */
export function Monogram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path
        d="M8 8.5V17a5.5 5.5 0 0 0 11 0M19 8.5V23.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
      />
      <rect x="22.5" y="19.5" width="4" height="4" className="fill-accent" />
    </svg>
  )
}
