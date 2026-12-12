import type { StaticImageData } from 'next/image'
import Link from 'next/link'
import { Picture } from '@/components/picture'
import bridge from '@/assets/work/bridge.png'
import careerradar from '@/assets/work/careerradar.png'
import marketlab from '@/assets/work/marketlab.png'
import scoutDark from '@/assets/work/scout-dark.png'
import scoutLight from '@/assets/work/scout-light.png'
import { ProjectLinks, projectMeta } from '@/components/project-links'
import type { CardSpan } from '@/lib/bento'
import { hasPage, type Project } from '@/lib/content'

type Shot = { light: StaticImageData; dark?: StaticImageData }

// Real screenshots from each project's repository (demo data only). Dark variants where the product has one.
const shots: Record<string, Shot> = {
  marketlab: { light: marketlab },
  scout: { light: scoutLight, dark: scoutDark },
  careerradar: { light: careerradar },
  bridge: { light: bridge },
}

const spanClass: Record<CardSpan, string> = {
  wide: 'md:col-span-7',
  narrow: 'md:col-span-5',
  full: 'md:col-span-12',
}
// On a phone the frame is the card minus its 32 px left inset, bleeding to the right edge: about 86vw.
const shotSizes: Record<CardSpan, string> = {
  wide: '(min-width: 1296px) 660px, (min-width: 768px) 54vw, 86vw',
  narrow: '(min-width: 1296px) 460px, (min-width: 768px) 38vw, 86vw',
  full: '(min-width: 1296px) 1140px, 86vw',
}

/**
 * One project as a card: the name (statement, ink), the summary (ink-2), the stack or status (ink-3), then
 * the product screenshot in a frame that bleeds off the card's bottom-right corner. A published case study
 * makes the whole card its link, with an arrow chip; a draft in a production build is not a link and shows
 * its code and live demo instead, since the arrow would promise a page that is not there.
 */
export function ProjectCard({
  project: p,
  index,
  span,
  headingLevel = 3,
  priority = false,
  reveal = true,
}: {
  project: Project
  index: number
  span: CardSpan
  headingLevel?: 2 | 3
  /** The card whose screenshot is in the first viewport (the first on /work): its light shot is the LCP
   * image on phones, so it loads eagerly at high priority instead of lazily. */
  priority?: boolean
  /** Rise into place on scroll. Off for cards already in the first viewport, which never animate on load. */
  reveal?: boolean
}) {
  const published = hasPage(p)
  const meta = projectMeta(p)
  const shot = shots[p.slug]
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const body = (
    <>
      <div className="flex items-start justify-between gap-4">
        <Heading className="text-statement font-semibold">{p.title}</Heading>
        {published ? (
          <span
            aria-hidden="true"
            data-row-arrow
            className="grid size-9 shrink-0 place-items-center rounded-full bg-card text-ink-2 shadow-[inset_0_0_0_1px_var(--ring)]"
          >
            <svg viewBox="0 0 16 16" className="size-4">
              <path
                d="M3 8h9.5M8.5 4l4 4-4 4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        ) : null}
      </div>
      <p className="mt-2 max-w-[34em] text-ink-2">{p.summary}</p>
      {meta ? <p className="mt-3 text-small text-ink-3">{meta}</p> : null}
      {published ? null : <ProjectLinks project={p} />}
      {shot ? (
        <figure aria-hidden="true" className="mt-auto -mr-6 pt-7 pl-2 md:-mr-8 md:pt-9 md:pl-4">
          <div
            data-shot
            className="relative aspect-[16/10] overflow-hidden rounded-tl-[14px] bg-card shadow-[0_0_0_1px_var(--ring)]"
          >
            <Picture
              src={shot.light}
              alt=""
              fill
              sizes={shotSizes[span]}
              quality={55}
              preload={priority}
              className={`object-cover object-top-left ${shot.dark ? 'dark:hidden' : ''}`}
            />
            {shot.dark ? (
              <Picture
                src={shot.dark}
                alt=""
                fill
                sizes={shotSizes[span]}
                quality={55}
                className="hidden object-cover object-top-left dark:block"
              />
            ) : null}
          </div>
        </figure>
      ) : (
        <span className="pb-6 md:pb-8" />
      )}
    </>
  )
  const frame = 'card px-6 pt-6 md:px-8 md:pt-8'
  return (
    <li
      data-project={p.slug}
      className={[reveal && 'reveal', spanClass[span]].filter(Boolean).join(' ')}
    >
      {published ? (
        <Link href={`/work/${p.slug}`} data-row={index} className={`${frame} card-link`}>
          {body}
        </Link>
      ) : (
        <div data-row={index} className={frame}>
          {body}
        </div>
      )}
    </li>
  )
}
