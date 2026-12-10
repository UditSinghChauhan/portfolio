import { Children, isValidElement, type ComponentProps, type ReactNode } from 'react'
import { Figure } from './figure'
import { Note } from './note'

/** The plain text of heading children, for its id: "Durable by replay" -> "durable-by-replay". */
function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((c) =>
      typeof c === 'string' || typeof c === 'number'
        ? String(c)
        : isValidElement<{ children?: ReactNode }>(c)
          ? textOf(c.props.children)
          : '',
    )
    .join('')
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\s ]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

// The text measure (DESIGN.md: text column <= 41 rem). Figures may be wider; see Figure.
const measure = 'max-w-[41rem]'

/**
 * Element styles for case-study MDX. Section headings are h2 at statement size (the page's h1 uses the h2
 * step); subsections are h3 in the body size, semibold. Headings take an id from their text, so a section
 * can be linked (the home page's proof line lands on #durable-by-replay).
 */
export const proseComponents = {
  h2: ({ children }: ComponentProps<'h2'>) => (
    <h2
      id={slugify(textOf(children))}
      className={`${measure} mt-16 mb-4 scroll-mt-8 text-statement font-semibold first:mt-0`}
    >
      {children}
    </h2>
  ),
  h3: ({ children }: ComponentProps<'h3'>) => (
    <h3
      id={slugify(textOf(children))}
      className={`${measure} mt-10 mb-3 scroll-mt-8 font-semibold`}
    >
      {children}
    </h3>
  ),
  p: (props: ComponentProps<'p'>) => <p {...props} className={`${measure} mt-4`} />,
  ul: (props: ComponentProps<'ul'>) => (
    <ul {...props} className={`${measure} mt-4 list-disc space-y-2 pl-5 marker:text-ink-3`} />
  ),
  ol: (props: ComponentProps<'ol'>) => (
    <ol {...props} className={`${measure} mt-4 list-decimal space-y-2 pl-5 marker:text-ink-3`} />
  ),
  a: (props: ComponentProps<'a'>) => <a {...props} className="link-quiet" />,
  code: (props: ComponentProps<'code'>) => (
    <code {...props} className="rounded-[3px] bg-surface px-[0.3em] py-[0.1em] text-[0.875em]" />
  ),
  Note,
  Figure,
  DataTable,
}

/**
 * A table written as JSX in MDX (<DataTable><caption>…</caption><thead>…</thead><tbody>…</tbody></DataTable>).
 * MDX passes literal JSX tags through unmapped, so the styles sit on this wrapper; the caption and cells stay
 * JSX children, so their text still gets the typography rules. Rules between rows: tabular content only.
 * Tabular figures are opt-in, for a first column of times only (<DataTable timeColumn>): the face's tnum
 * gives commas and full stops a figure's width, so in prose cells "1.17" and "alone," read as spaced.
 * A link alone in a cell (a source) is a standalone control: 44 px tall, with negative margin so rows keep
 * their height.
 */
function DataTable({
  children,
  timeColumn = false,
}: {
  children: ReactNode
  timeColumn?: boolean
}) {
  return (
    <div className={`${measure} mt-6`}>
      <table
        className={`w-full border-collapse text-left text-small [&_caption]:mb-2 [&_caption]:text-left [&_caption]:text-ink-3 [&_td]:border-b [&_td]:border-rule [&_td]:py-2 [&_td]:pr-4 [&_td]:align-top [&_td]:text-ink-2 [&_td:last-child]:pr-0 [&_td>a:only-child]:-my-3 [&_td>a:only-child]:inline-flex [&_td>a:only-child]:min-h-11 [&_td>a:only-child]:items-center [&_th]:border-b [&_th]:border-rule [&_th]:py-2 [&_th]:pr-4 [&_th]:align-bottom [&_th]:font-semibold [&_th:last-child]:pr-0 ${timeColumn ? '[&_td:first-child]:tabular-nums' : ''}`}
      >
        {children}
      </table>
    </div>
  )
}
