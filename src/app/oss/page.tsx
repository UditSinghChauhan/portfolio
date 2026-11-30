import type { Metadata } from 'next'
import { PageHeading } from '@/components/page-heading'
import { displayTitle, ossCheckedAt, ossEntries, type OssEntry } from '@/lib/content'

export const metadata: Metadata = {
  title: 'Open source',
  description:
    'Pull requests, issues and a security advisory in Twenty, Corsair, TraceRoot and nao.',
  alternates: { canonical: '/oss' },
}

const statusLabel: Record<OssEntry['status'], string> = {
  merged: 'Merged',
  open: 'Open',
  reported: 'Reported',
  closed: 'Closed',
  published: 'Published advisory',
}

const month = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' })

function reference(e: OssEntry) {
  if (e.kind === 'advisory') return e.ghsa
  return `${e.kind === 'pr' ? 'PR' : 'Issue'} #${e.number}`
}

// Anchors the hero links to: the first merged PR, and the published advisory.
const firstMergedId = ossEntries.find((e) => e.kind === 'pr' && e.status === 'merged')?.id

function anchorFor(e: OssEntry): string | undefined {
  if (e.kind === 'advisory') return 'security'
  if (e.id === firstMergedId) return 'merged'
  return undefined
}

// Phase 2 skeleton: the complete record, unstyled beyond the base layout. Phase 5 designs this page.
export default function OssPage() {
  return (
    <>
      <PageHeading
        title="Open source"
        lead={`The complete record, checked against GitHub on ${ossCheckedAt}.`}
      />
      <ol className="border-t border-rule">
        {ossEntries.map((e) => {
          const ownFix = e.closes?.find((c) => c.filedByOwner)
          return (
            <li key={e.id} id={anchorFor(e)} className="border-b border-rule py-4">
              <p className="text-small text-ink-3">
                <time dateTime={e.date}>{month.format(new Date(e.date))}</time>, {e.project}{' '}
                {reference(e)}
              </p>
              <p className="mt-1">
                <a href={e.url} className="-my-2.5 inline-block py-2.5 link-quiet">
                  {displayTitle(e.title)}
                </a>
              </p>
              <p className="mt-1 text-small text-ink-2">
                {statusLabel[e.status]}
                {e.credit ? `, ${e.credit}` : null}
                {ownFix ? `. Closes #${ownFix.number}, which I filed` : null}
              </p>
            </li>
          )
        })}
      </ol>
    </>
  )
}
