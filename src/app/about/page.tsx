import type { Metadata } from 'next'
import { PageHeading } from '@/components/page-heading'
import { mergedPrCount, now } from '@/lib/content'
import { NBSP, countWord } from '@/lib/typography'

export const metadata: Metadata = {
  title: 'About',
  description: 'About Udit Singh.',
  alternates: { canonical: '/about' },
}

const mergedPrsUrl =
  'https://github.com/pulls?q=is%3Apr+author%3AUditSinghChauhan+is%3Amerged+repo%3Atwentyhq%2Ftwenty+repo%3Acorsairdev%2Fcorsair'

const paragraph = 'mt-4 max-w-[41rem]'

// The bio (Phase 4 content). Phase 5 adds education details and the waist-up portrait. The merged-PR count
// comes from the ledger, like the hero's proof line, so it cannot drift from the open-source page.
export default function AboutPage() {
  const merged = countWord(mergedPrCount(['Twenty', 'Corsair']))
  return (
    <>
      {/* The bio reads as one text in ink, so it has no grey lead split off above it. */}
      <PageHeading title="About" />
      <section aria-label="Bio" data-bio>
        <p className="max-w-[41rem]">
          I&apos;m Udit Singh, a final-year IT student at ABES Engineering College (2027), focused
          on backend engineering and AI-agent tooling.
        </p>
        <p className={paragraph}>
          Code is cheap to produce now. What&apos;s still scarce is code someone can vouch for. I
          treat everything I ship as mine to answer for: if I can&apos;t show why it works and what
          happens when it fails, it isn&apos;t done.
        </p>
        <p className={paragraph}>
          You can see that in the work. MarketLab, my stock-exchange simulator, writes every command
          to PostgreSQL before applying it, so its state can be reconstructed through replay after a
          restart. Scout, my research agent, withholds claims it can&apos;t trace to a source.
        </p>
        <p className={paragraph}>
          In open source, I&apos;ve had{' '}
          <a href={mergedPrsUrl} className="link-quiet">
            {merged} pull requests
          </a>{' '}
          merged into Twenty and Corsair, several fixing bugs I found and filed myself. I reproduced
          {` a${NBSP}`}
          <a href="https://github.com/corsairdev/corsair/pull/1993" className="link-quiet">
            Gmail data-loss bug
          </a>{' '}
          with tests that failed on main before fixing it, built{' '}
          <a href="https://github.com/corsairdev/corsair/pull/2240" className="link-quiet">
            Square payment retry handling
          </a>{' '}
          that resends reads but only retries writes carrying an idempotency key (validated in
          Square&apos;s sandbox), and was credited for reporting{' '}
          <a
            href="https://github.com/twentyhq/twenty/security/advisories/GHSA-9pfj-h2fx-29hg"
            className="link-quiet"
          >
            {`a${NBSP}security flaw in Twenty's IMAP/SMTP connections`}
          </a>{' '}
          that skipped TLS certificate verification.
        </p>
      </section>
      <section aria-labelledby="now-title" className="mt-16">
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
