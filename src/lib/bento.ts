export type CardSpan = 'wide' | 'narrow' | 'full'

/**
 * Bento placement for a list of cards (DESIGN.md): 7 + 5 columns, then 5 + 7, alternating by row, so the
 * grid never reads as a uniform table; an odd card out spans the full width.
 */
export function bentoSpan(index: number, count: number): CardSpan {
  if (index === count - 1 && count % 2 === 1) return 'full'
  const row = Math.floor(index / 2)
  const first = index % 2 === 0
  return (row % 2 === 0) === first ? 'wide' : 'narrow'
}
