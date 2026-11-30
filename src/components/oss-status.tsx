import { contributionMark, type OssEntry } from '@/lib/content'

const statusLabel: Record<OssEntry['status'], string> = {
  merged: 'Merged',
  open: 'Open',
  reported: 'Reported',
  closed: 'Closed',
  published: 'Published advisory',
}

/** Status words, then the owner's contribution mark and its issue note. Status is never colour alone. */
export function OssStatus({ entry, className = '' }: { entry: OssEntry; className?: string }) {
  const mark = contributionMark(entry)
  return (
    <span className={`text-small ${className}`}>
      <span className={entry.status === 'reported' ? 'text-ink-3' : 'text-ink-2'}>
        {statusLabel[entry.status]}
      </span>
      {mark ? (
        <span
          data-mark={mark.label}
          className={`block font-semibold ${mark.tone === 'accent' ? 'text-accent' : 'text-ink-2'}`}
        >
          {mark.label}
        </span>
      ) : null}
      {entry.credit ? <span className="block text-ink-3">{capitalise(entry.credit)}</span> : null}
    </span>
  )
}

/** The note under a title: which issue the owner's PR closed. */
export function closesNote(entry: OssEntry): string | null {
  const mark = contributionMark(entry)
  return mark ? `Closes #${mark.issue}, which I filed` : null
}

function capitalise(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
