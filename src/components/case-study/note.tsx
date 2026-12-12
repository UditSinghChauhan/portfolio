import type { ReactNode } from 'react'

type NoteProps = {
  /** The reference number, unique on the page. */
  n: number
  /** The bold lead phrase. */
  lead: string
  /** Where the claim comes from: an ADR, a file at a commit, or a PR (DESIGN.md: every note ends in one). */
  source: string
  href: string
  children: ReactNode
}

/**
 * A margin note (DESIGN.md, Components). Written inside a paragraph, right after the sentence it qualifies:
 * a superscript reference number, then the note. Below 1280 px the note sits inline as a surface block; from
 * 1280 px it floats into the margin column beside its reference. No JavaScript. Both are phrasing elements,
 * so the paragraph stays valid HTML.
 */
export function Note({ n, lead, source, href, children }: NoteProps) {
  return (
    <>
      <a
        href={`#note-${n}`}
        id={`ref-${n}`}
        aria-describedby={`note-${n}`}
        data-note-ref
        className="ml-[0.1em] align-[0.45em] text-[0.72em] leading-none font-semibold text-ink-2 no-underline"
      >
        {n}
      </a>
      <span
        id={`note-${n}`}
        role="note"
        data-note
        className="my-3 block scroll-mt-24 rounded-2xl bg-surface px-4 py-3 text-small text-ink-2 xl:float-right xl:clear-right xl:mt-[0.15em] xl:-mr-96 xl:mb-4 xl:w-80 xl:bg-transparent xl:p-0"
      >
        <span data-note-num className="mr-[0.35em] font-semibold text-ink-2">
          {n}
        </span>
        <b data-note-lead className="font-semibold text-ink">
          {lead}
        </b>{' '}
        {children}
        <span className="mt-1 block">
          <a
            href={href}
            data-note-source
            className="text-ink-3 link-quiet max-md:inline-flex max-md:min-h-11 max-md:items-center"
          >
            {source}
          </a>
        </span>
      </span>
    </>
  )
}
