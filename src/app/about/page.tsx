import type { Metadata } from 'next'
import { PageHeading } from '@/components/page-heading'
import { now } from '@/lib/content'

export const metadata: Metadata = {
  title: 'About',
  description: 'About Udit Singh.',
  alternates: { canonical: '/about' },
}

// Phase 2 skeleton. Phase 5 adds the bio, education and the waist-up portrait.
export default function AboutPage() {
  return (
    <>
      <PageHeading title="About" lead="TODO(content): short bio and education wording." />
      <section aria-labelledby="now-title">
        <h2 id="now-title" className="text-statement font-semibold">
          Now
        </h2>
        <ul className="mt-4 max-w-[41rem] space-y-2">
          {now.lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="mt-4 text-small text-ink-3">
          Updated <time dateTime={now.updated}>{now.updated}</time>
        </p>
      </section>
    </>
  )
}
