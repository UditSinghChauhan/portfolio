import Link from 'next/link'
import { Picture } from '@/components/picture'
import portrait from '@/assets/portrait/hero.png'
import portraitSmall from '@/assets/portrait/hero-small.png'
import { mergedPrCount, ossProjects, site, starsLabel } from '@/lib/content'
import { CopyEmail } from '@/components/copy-email'

/**
 * Hero (DESIGN.md): name (display, ink), positioning (statement, ink), proof (body, ink-2),
 * availability (small, ink-2), actions, then the contact row. Star counts come from the ledger data.
 * Every proof link lands on this site; only those sections link out.
 *
 * Layout: on desktop the portrait (320 x 400) spans the right columns. On phones it is a 72 x 90 portrait
 * beside the name, from its own 144 x 180 source, so the face is above the fold and the text, not a
 * half-visible photo, is the LCP element.
 */
export function Hero() {
  const merged = mergedPrCount(['Twenty', 'Corsair'])
  return (
    <section
      aria-labelledby="hero-name"
      className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 pt-3 md:grid-cols-12 md:gap-x-6 md:pt-4"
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
          art={{ media: '(max-width: 767px)', src: portraitSmall, sizes: '72px' }}
          alt={`${site.name} in a yellow kurta and a cream scarf, smiling, one hand raised in a peace sign`}
          sizes="320px"
          quality={70}
          preload
          className="aspect-[4/5] h-auto w-full image-edge"
        />
      </figure>
      <div data-hero-body className="col-span-2 row-start-2 md:col-span-8">
        <p className="mt-3 max-w-[24em] text-statement">{site.positioning}</p>
        <p className="mt-4 max-w-[36em] text-ink-2">
          MarketLab, my stock-exchange simulator, rebuilds its exact state after a restart by{' '}
          <Link href="/work/marketlab#durable-by-replay" className="link-quiet">
            replaying its command log
          </Link>
          . Scout, my research agent,{' '}
          <Link href="/work/scout#results" className="link-quiet">
            publishes only claims that cite what it retrieved
          </Link>
          .{' '}
          <Link href="/oss#merged" className="link-quiet">
            <span className="tabular-nums">{merged}</span> PRs merged
          </Link>{' '}
          into Twenty and Corsair, open-source projects with{' '}
          <span className="tabular-nums">{starsLabel(ossProjects.Twenty.stars)}</span> and{' '}
          <span className="tabular-nums">{starsLabel(ossProjects.Corsair.stars)}</span> GitHub
          stars, and{' '}
          <Link href="/oss#security" className="link-quiet">
            a credited security advisory in Twenty
          </Link>
          .
        </p>
        <p className="mt-3 text-small text-ink-2 md:mt-4">
          {site.availability.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 md:gap-x-6">
          <Link href="/work" className="btn btn-primary">
            View work
          </Link>
          <Link href="/resume" className="btn btn-secondary">
            Resume
          </Link>
        </div>
        {/* The address stays visible (a recruiter sees what they copy); profiles sit beside it, quietly. */}
        <ul
          data-hero-contact
          className="mt-1 flex flex-wrap items-center gap-x-4 text-small md:gap-x-5"
        >
          <li>
            <a href={`mailto:${site.email}`} className="hit-44 justify-start text-ink-2 link-quiet">
              {site.email}
            </a>
          </li>
          <li>
            <CopyEmail email={site.email} />
          </li>
          <li>
            <a
              href={site.links.github}
              rel="me"
              className="hit-44 text-ink-2 link-quiet md:min-w-0"
            >
              GitHub
            </a>
          </li>
          <li>
            <a
              href={site.links.linkedin}
              rel="me"
              className="hit-44 text-ink-2 link-quiet md:min-w-0"
            >
              LinkedIn
            </a>
          </li>
        </ul>
      </div>
    </section>
  )
}
