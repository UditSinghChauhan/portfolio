import type { ReactNode } from 'react'
import { typeset } from '@/lib/typography'

/**
 * A figure wider than the text column: it spans the column and the margin (65 rem) on wide screens. Diagrams
 * keep a minimum width so their labels stay legible, so on phones they scroll inside a focusable region
 * (DESIGN.md, Diagram language: "Phones get a focusable scroll region").
 */
export function Figure({
  label,
  caption,
  scroll = false,
  children,
}: {
  /** Names the scroll region for assistive technology. */
  label: string
  caption: ReactNode
  scroll?: boolean
  children: ReactNode
}) {
  return (
    <figure className="clear-both my-12 max-w-[65rem]">
      {scroll ? (
        <div
          role="region"
          aria-label={`${label}, scrollable`}
          tabIndex={0}
          data-scroll-x
          className="overflow-x-auto"
        >
          {children}
        </div>
      ) : (
        children
      )}
      {/* A string caption comes from a prop, outside the MDX pass, so it gets the display rules here. */}
      <figcaption className="mt-3 max-w-[41rem] text-small text-ink-3">
        {typeof caption === 'string' ? typeset(caption) : caption}
      </figcaption>
    </figure>
  )
}
