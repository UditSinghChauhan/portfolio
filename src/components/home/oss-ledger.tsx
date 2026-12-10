import Link from 'next/link'
import { closesNote, OssStatus } from '@/components/oss-status'
import { displayTitle, ossCheckedAt, ossEntries, ossProjects, starsLabel } from '@/lib/content'
import { formatDay, formatMonth } from '@/lib/format'

// The home page shows merged work only (Phase 0); /oss holds the complete record.
const merged = ossEntries.filter((e) => e.kind === 'pr' && e.status === 'merged')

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
