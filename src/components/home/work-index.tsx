import type { StaticImageData } from 'next/image'
import Link from 'next/link'
import { Picture } from '@/components/picture'
import bridge from '@/assets/work/bridge.png'
import careerradar from '@/assets/work/careerradar.png'
import marketlab from '@/assets/work/marketlab.png'
import scoutDark from '@/assets/work/scout-dark.png'
import scoutLight from '@/assets/work/scout-light.png'
import { featuredProjects } from '@/lib/content'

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
    <section aria-labelledby="work-title" className="section-gap">
      <div className="mb-8 flex flex-col gap-2 md:mb-12 md:flex-row md:items-baseline md:justify-between">
        <h2 id="work-title" className="text-h2 font-semibold">
          Selected work
        </h2>
        <Link href="/work" className="hit-44 justify-start text-small text-ink-2 link-quiet">
          All work
        </Link>
      </div>
      <div className="work-index grid grid-cols-1 items-start gap-x-6 md:grid-cols-12">
        <ul className="border-t border-rule md:col-span-7">
          {featuredProjects.map((p, i) => (
            <li key={p.slug} className="border-b border-rule">
              <Link href={`/work/${p.slug}`} data-row={i} className="group block py-6">
                <h3 className="text-statement font-semibold">
                  <span className="underline decoration-transparent decoration-2 underline-offset-[0.18em] transition-[text-decoration-color] duration-(--duration-ui) ease-(--ease-out) group-hover:decoration-accent group-focus-visible:decoration-accent">
                    {p.title}
                  </span>
                </h3>
                <p className="mt-2 max-w-[40em] text-ink-2">{p.summary}</p>
                {p.stack.length > 0 ? (
                  <p className="mt-2 text-small text-ink-3">{p.stack.join(', ')}</p>
                ) : null}
              </Link>
            </li>
          ))}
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
