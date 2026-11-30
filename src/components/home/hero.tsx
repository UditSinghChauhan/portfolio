import Link from 'next/link'
import { Picture } from '@/components/picture'
import portrait from '@/assets/portrait/hero.png'
import { mergedPrCount, site } from '@/lib/content'
import { CopyEmail } from './copy-email'

/**
 * Hero (DESIGN.md): name (display, ink), positioning (statement, ink), proof (body, ink-2),
 * availability (small, ink-3), actions. Every proof link lands on this site; only those sections link out.
 *
 * Layout: on desktop the portrait (320 x 400) spans the right columns. On phones it is a 72 px portrait
 * beside the name, so the face is above the fold and the text, not a half-visible photo, is the LCP element.
 */
export function Hero() {
  const merged = mergedPrCount(['Twenty', 'Corsair'])
  return (
    <section
      aria-labelledby="hero-name"
      className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 pt-3 md:grid-cols-12 md:gap-x-6 md:pt-12"
    >
      <h1
        id="hero-name"
        className="col-start-1 row-start-1 self-center text-display font-semibold md:col-span-8 md:self-start"
      >
        {site.name}
      </h1>
      <figure className="col-start-2 row-start-1 w-[72px] md:col-span-4 md:col-start-9 md:row-span-2 md:w-80 md:justify-self-end">
        <Picture
          src={portrait}
          alt={`${site.name} in a yellow kurta and a cream scarf, smiling, one hand raised in a peace sign`}
          sizes="(min-width: 768px) 320px, 72px"
          quality={70}
          preload
          className="h-auto w-full image-edge"
        />
      </figure>
      <div data-hero-body className="col-span-2 row-start-2 md:col-span-8">
        <p className="mt-3 max-w-[24em] text-statement md:mt-6">{site.positioning}</p>
        <p className="mt-4 max-w-[34em] text-ink-2 md:mt-8">
          MarketLab rebuilds its exact state by{' '}
          <Link href="/work/marketlab#durable-by-replay" className="link-quiet">
            replaying its command log
          </Link>
          . Scout{' '}
          <Link href="/work/scout#results" className="link-quiet">
            publishes only claims that cite what it retrieved
          </Link>
          .{' '}
          <Link href="/oss#merged" className="link-quiet">
            <span className="tabular-nums">{merged}</span> PRs merged
          </Link>{' '}
          into Twenty and Corsair, and{' '}
          <Link href="/oss#security" className="link-quiet">
            a credited security advisory in Twenty
          </Link>
          .
        </p>
        <p className="mt-3 text-small text-ink-3 md:mt-6">
          {site.availability.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 md:mt-8 md:gap-x-6">
          <Link href="/work" className="btn btn-primary">
            View work
          </Link>
          <Link href="/resume" className="btn btn-secondary">
            Resume
          </Link>
        </div>
        {/* The address itself stays visible: a recruiter should see what they are copying. */}
        <div className="mt-1 flex flex-wrap items-center gap-x-4 text-small">
          <a href={`mailto:${site.email}`} className="hit-44 justify-start text-ink-2 link-quiet">
            {site.email}
          </a>
          <CopyEmail email={site.email} />
        </div>
      </div>
    </section>
  )
}
