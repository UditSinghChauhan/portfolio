import Link from 'next/link'
import { closesNote, OssStatus } from '@/components/oss-status'
import { displayTitle, ossCheckedAt, ossEntries, ossProjects, starsLabel } from '@/lib/content'
import { formatDay, formatMonth } from '@/lib/format'

// The home page shows merged work only (Phase 0); /oss holds the complete record.
const merged = ossEntries.filter((e) => e.kind === 'pr' && e.status === 'merged')

// The stat strip (DESIGN.md, Components): every figure is counted from the ledger, never typed.
const advisories = ossEntries.filter((e) => e.kind === 'advisory' && e.status === 'published')
const mergedInto = new Set(merged.map((e) => e.project))
const stats = [
  {
    value: merged.length,
    label: merged.length === 1 ? 'Pull request merged' : 'Pull requests merged',
  },
  {
    value: mergedInto.size,
    label: mergedInto.size === 1 ? 'Project with merged PRs' : 'Projects with merged PRs',
  },
  {
    value: advisories.length,
    label: advisories.length === 1 ? 'Credited security advisory' : 'Credited security advisories',
  },
]

export function OssLedger() {
  return (
    <section aria-labelledby="oss-title" className="section-gap">
      <div className="mb-8 flex flex-col gap-2 md:mb-12 md:flex-row md:items-baseline md:justify-between">
        <div>
          <h2 id="oss-title" className="text-h2 font-semibold">
            Open source
          </h2>
          {/* Star counts come from the ledger data (pnpm oss:refresh), with the day they were read. */}
          <p data-oss-context className="mt-3 max-w-[40em] text-ink-2">
            Twenty, the open-source CRM, has{' '}
            <span className="tabular-nums">{starsLabel(ossProjects.Twenty.stars)}</span> GitHub
            stars; Corsair, which connects AI agents to people&rsquo;s apps, has{' '}
            <span className="tabular-nums">{starsLabel(ossProjects.Corsair.stars)}</span>.{' '}
            <span className="text-small text-ink-3">
              Counted <time dateTime={ossCheckedAt}>{formatDay(ossCheckedAt)}</time>.
            </span>
          </p>
        </div>
        <Link
          href="/oss"
          className="hit-44 shrink-0 justify-start self-start text-small text-ink-2 link-quiet md:self-auto"
        >
          Full record, with issues and the advisory
        </Link>
      </div>
      {/* Label first in the DOM (dt, then dd), so the text reads "Pull requests merged 7", never a number
          breaking from its word; the figure is drawn above its label. */}
      <dl data-oss-stats className="mb-10 grid grid-cols-3 gap-3 md:mb-14 md:gap-6">
        {stats.map((s) => (
          <div
            key={s.label}
            className="flex reveal flex-col-reverse justify-end gap-1 rounded-card bg-surface p-4 shadow-[inset_0_0_0_1px_var(--ring)] md:gap-2 md:p-7"
          >
            <dt className="text-small text-ink-2 max-md:text-[0.8125rem] max-md:leading-snug">
              {s.label}
            </dt>
            <dd className="text-h2 font-semibold tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>
      <ol className="border-t border-rule">
        {merged.map((e) => {
          const note = closesNote(e)
          return (
            <li
              key={e.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1 border-b border-rule py-4 md:grid-cols-[6.5rem_9rem_minmax(0,1fr)_11rem] md:items-baseline"
            >
              <time dateTime={e.date} className="text-small text-ink-3 tabular-nums">
                {formatMonth(e.date)}
              </time>
              <span className="text-right text-small text-ink-2 md:text-left">
                {e.project} <span className="tabular-nums">#{e.number}</span>
              </span>
              <span className="col-span-2 md:col-span-1">
                <a href={e.url} className="-my-2.5 inline-block py-2.5 link-quiet">
                  {displayTitle(e.title)}
                </a>
                {note ? <span className="block text-small text-ink-3">{note}</span> : null}
              </span>
              <OssStatus entry={e} className="col-span-2 md:col-span-1 md:text-right" />
            </li>
          )
        })}
      </ol>
    </section>
  )
}
