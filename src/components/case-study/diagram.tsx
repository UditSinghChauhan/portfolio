import { useId, type ReactNode } from 'react'

/*
 * Diagram language (DESIGN.md): 1.25 px currentColor strokes in ink-2, labels in the interface face, one key
 * node with a 2 px accent stroke, and a <title> that states the whole path. Classes, never inline styles: the
 * CSP (default-src 'self') blocks style attributes.
 */

type BoxProps = {
  x: number
  y: number
  w: number
  h: number
  title: string
  lines?: string[]
  /** The one key node (accent stroke), DESIGN.md accent use 7. */
  keyNode?: boolean
}

export function Box({ x, y, w, h, title, lines = [], keyNode = false }: BoxProps) {
  return (
    <g>
      <rect
        x={x + 0.625}
        y={y + 0.625}
        width={w - 1.25}
        height={h - 1.25}
        fill="none"
        {...(keyNode
          ? { strokeWidth: 2, className: 'stroke-accent', 'data-diagram-key': '' }
          : { strokeWidth: 1.25, stroke: 'currentColor' })}
      />
      <text x={x + 14} y={y + 27} fontSize="15" className="fill-ink font-semibold">
        {title}
      </text>
      {lines.map((line, i) => (
        <text key={line} x={x + 14} y={y + 49 + i * 18} fontSize="13" className="fill-ink-3">
          {line}
        </text>
      ))}
    </g>
  )
}

/** A connector with an arrowhead; `d` is an SVG path. */
export function Arrow({ d, marker }: { d: string; marker: string }) {
  return (
    <path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      markerEnd={`url(#${marker})`}
    />
  )
}

/** A label beside a connector. */
export function Label({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text x={x} y={y} fontSize="13" className="fill-ink-3">
      {children}
    </text>
  )
}

/**
 * The SVG frame: viewBox, the title, and an arrowhead marker with a per-diagram id. `minWidth` keeps labels
 * legible; below it the figure scrolls (see Figure).
 */
export function Diagram({
  width,
  height,
  title,
  minWidthClass,
  children,
}: {
  width: number
  height: number
  title: string
  /** A Tailwind min-width class, e.g. "min-w-[720px]". */
  minWidthClass: string
  children: (marker: string) => ReactNode
}) {
  const id = useId().replace(/:/g, '')
  const marker = `ah-${id}`
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-labelledby={`dt-${id}`}
      data-diagram
      className={`block h-auto w-full text-ink-2 ${minWidthClass}`}
    >
      <title id={`dt-${id}`}>{title}</title>
      <defs>
        <marker
          id={marker}
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="8"
          markerHeight="8"
          orient="auto-start-reverse"
        >
          <path d="M0 0L8 4L0 8z" fill="currentColor" />
        </marker>
      </defs>
      {children(marker)}
    </svg>
  )
}
