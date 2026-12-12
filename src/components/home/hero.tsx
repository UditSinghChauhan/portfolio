import { Fragment } from 'react'
import Link from 'next/link'
import { Picture } from '@/components/picture'
import portrait from '@/assets/portrait/hero.png'
import portraitSmall from '@/assets/portrait/hero-small.png'
import { mergedPrCount, site, workPathLive } from '@/lib/content'
import { proofLine } from '@/lib/proof-line'
import { CopyEmail } from '@/components/copy-email'

/**
 * Hero (DESIGN.md): availability first (status pill, ink, with the live dot; location ink-3), then the name
 * (display, ink), positioning (statement, ink), proof (body, ink-2), actions and the contact row. Star counts
 * stay in the Open source section. Every proof link lands on this site; only those sections link out.
 * Nothing here animates on load: the name and the photo are there at first paint.
 *
 * Layout: on desktop the portrait (320 x 400, card radius) spans the right columns. On phones it is a 72 x 90
 * portrait beside the name, from its own 144 x 180 source, so the face is above the fold and the text, not a
 * half-visible photo, is the LCP element.
 */
export function Hero() {
  const merged = mergedPrCount(['Twenty', 'Corsair'])
  const [availability, location] = site.availability
  return (
    <section
      aria-labelledby="hero-name"
      className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 pt-4 md:grid-cols-12 md:gap-x-6 md:pt-10"
    >
      <div
        data-hero-status
        className="col-span-2 row-start-1 mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 md:col-span-8 md:mb-7"
      >
        <p data-availability className="pill text-ink">
          <span className="live-dot" aria-hidden="true" />
          {availability}
        </p>
        {location ? (
          <p data-location className="text-small text-ink-3">
            {location}
          </p>
        ) : null}
      </div>
      <h1
        id="hero-name"
        className="col-start-1 row-start-2 self-center text-display font-semibold md:col-span-8 md:self-start"
      >
        {site.name}
      </h1>
      <figure className="col-start-2 row-start-2 w-[72px] md:col-span-4 md:col-start-9 md:row-span-3 md:row-start-1 md:w-80 md:justify-self-end">
        <Picture
          src={portrait}
          art={{ media: '(max-width: 767px)', src: portraitSmall, sizes: '72px' }}
          alt={`${site.name} in a yellow kurta and a cream scarf, smiling, one hand raised in a peace sign`}
          sizes="320px"
          quality={70}
          preload
          className="aspect-[4/5] h-auto w-full rounded-xl image-edge md:rounded-card"
        />
      </figure>
      <div data-hero-body className="col-span-2 row-start-3 md:col-span-8">
        <p className="mt-4 max-w-[22em] text-statement md:mt-5">{site.positioning}</p>
        <p className="mt-4 max-w-[36em] text-ink-2 md:mt-5">
          {/* A link into a case study that has no page in this build (a draft in production) stays text. */}
          {proofLine(merged).map((part, i) =>
            typeof part === 'string' || !workPathLive(part.href) ? (
              <Fragment key={i}>{typeof part === 'string' ? part : part.text}</Fragment>
            ) : (
              <Link key={i} href={part.href} className="link-quiet">
                {part.text}
              </Link>
            ),
          )}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3 md:mt-8">
          <Link href="/work" className="group btn btn-primary">
            View work
            <svg
              viewBox="0 0 16 16"
              aria-hidden="true"
              className="size-4 transition-transform duration-(--duration-lift) ease-(--ease-spring) group-hover:translate-x-0.5 motion-reduce:transition-none"
            >
              <path
                d="M3 8h9.5M8.5 4l4 4-4 4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
          <Link href="/resume" className="btn btn-secondary">
            Resume
          </Link>
        </div>
        {/* The address stays visible (a recruiter sees what they copy); profiles sit beside it, quietly. */}
        <ul
          data-hero-contact
          className="mt-2 flex flex-wrap items-center gap-x-4 text-small md:mt-3 md:gap-x-5"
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
