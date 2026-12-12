import type { StaticImageData } from 'next/image'
import Link from 'next/link'
import { Picture } from '@/components/picture'
import bridge from '@/assets/work/bridge.png'
import careerradar from '@/assets/work/careerradar.png'
import marketlab from '@/assets/work/marketlab.png'
import scoutDark from '@/assets/work/scout-dark.png'
import scoutLight from '@/assets/work/scout-light.png'
import { ProjectLinks, projectMeta } from '@/components/project-links'
import { featuredProjects, hasPage } from '@/lib/content'

type Preview = { light: StaticImageData; dark?: StaticImageData; caption: string }

// Real screenshots from each project's repository (demo data only). Dark variants where the product has one.
const previews: Record<string, Preview> = {
  marketlab: { light: marketlab, caption: 'MarketLab trading terminal' },
  scout: { light: scoutLight, dark: scoutDark, caption: 'Scout replaying a recorded research run' },
  careerradar: {
    light: careerradar,
    caption: 'CareerRadar jobs, with the relevance score explained',
  },
  bridge: { light: bridge, caption: 'Bridge meeting room, with demo participants' },
}

export function WorkIndex() {
  return (
    // After the hero the gap is 64 px on desktop, so "Selected work" peeks above the fold at 1366 x 650; it
    // still exceeds every gap inside a section (largest: 48 px, heading to list).
    <section aria-labelledby="work-title" className="section-gap md:mt-16">
      <div className="mb-8 flex flex-col gap-2 md:mb-12 md:flex-row md:items-baseline md:justify-between">
        <h2 id="work-title" className="text-h2 font-semibold">
          Selected work
        </h2>
        {/* On phones this link is the last row of the list instead (below). */}
        <Link
          href="/work"
          className="hit-44 hidden justify-start text-small text-ink-2 link-quiet md:inline-flex"
        >
          All work&nbsp;<span aria-hidden="true">→</span>
        </Link>
      </div>
      <div className="work-index grid grid-cols-1 items-start gap-x-6 md:grid-cols-12">
        <ul className="border-t border-rule md:col-span-7">
          {featuredProjects.map((p, i) => {
            const published = hasPage(p)
            const meta = projectMeta(p)
            const body = (
              <>
                {/* The arrow says "this opens" without hover; the accent underline still marks hover and focus. */}
                <h3 className="text-statement font-semibold">
                  <span className="underline decoration-transparent decoration-2 underline-offset-[0.18em] transition-[text-decoration-color] duration-(--duration-ui) ease-(--ease-out) group-hover:decoration-accent group-focus-visible:decoration-accent">
                    {p.title}
                  </span>
                  {published ? (
                    <span
                      aria-hidden="true"
                      data-row-arrow
                      className="ml-[0.3em] font-normal text-ink-2"
                    >
                      →
                    </span>
                  ) : null}
                </h3>
                <p className="mt-2 max-w-[40em] text-ink-2">{p.summary}</p>
                {meta ? <p className="mt-2 text-small text-ink-3">{meta}</p> : null}
              </>
            )
            return (
              <li key={p.slug} data-project={p.slug} className="border-b border-rule">
                {/* The arrow and the row link promise a case study, so only a published one gets them; a draft
                    in a production build shows its code and live demo instead. */}
                {published ? (
                  <Link href={`/work/${p.slug}`} data-row={i} className="group block py-6">
                    {body}
                  </Link>
                ) : (
                  <div data-row={i} className="block py-6">
                    {body}
                    <ProjectLinks project={p} />
                  </div>
                )}
              </li>
            )
          })}
          <li className="border-b border-rule md:hidden">
            <Link href="/work" className="hit-44 w-full justify-start py-3 text-ink-2 link-quiet">
              All work&nbsp;<span aria-hidden="true">→</span>
            </Link>
          </li>
        </ul>
        <div
          className="sticky top-8 hidden md:col-span-5 md:col-start-8 md:grid"
          aria-hidden="true"
        >
          {featuredProjects.map((p, i) => {
            const preview = previews[p.slug]
            if (!preview) return null
            return (
              <figure key={p.slug} data-preview={i} className="col-start-1 row-start-1">
                <div className="relative aspect-[16/10] overflow-hidden bg-surface">
                  <Picture
                    src={preview.light}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 488px, 40vw"
                    quality={70}
                    className={`object-cover object-top-left image-edge ${preview.dark ? 'dark:hidden' : ''}`}
                  />
                  {preview.dark ? (
                    <Picture
                      src={preview.dark}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 488px, 40vw"
                      quality={70}
                      className="hidden object-cover object-top-left image-edge dark:block"
                    />
                  ) : null}
                </div>
                <figcaption className="mt-3 text-small text-ink-3">{preview.caption}</figcaption>
              </figure>
            )
          })}
        </div>
      </div>
    </section>
  )
}
