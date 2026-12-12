import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHeading } from '@/components/page-heading'
import { ProjectCard } from '@/components/project-card'
import { ProjectLinks, projectMeta } from '@/components/project-links'
import { bentoSpan } from '@/lib/bento'
import { featuredProjects, hasPage, moreProjects, type Project } from '@/lib/content'

export const metadata: Metadata = {
  title: 'Work',
  description:
    "Selected projects. Each links to its code, and to a full case study once it's published.",
  alternates: { canonical: '/work' },
}

function ProjectList({ items, label }: { items: Project[]; label: string }) {
  return (
    <section aria-label={label} className="border-t border-rule">
      <ul>
        {items.map((p) => {
          const meta = projectMeta(p)
          return (
            <li key={p.slug} data-project={p.slug} className="border-b border-rule py-6">
              {/* Only a published case study gets the title link; a draft in production shows its code and
                  live demo instead. */}
              <h2 className="text-statement font-semibold">
                {hasPage(p) ? (
                  <Link href={`/work/${p.slug}`} className="-my-2.5 inline-block py-2.5 link-quiet">
                    {p.title}
                  </Link>
                ) : (
                  p.title
                )}
              </h2>
              <p className="mt-2 max-w-[40em] text-ink-2">{p.summary}</p>
              {meta ? <p className="mt-2 text-small text-ink-3">{meta}</p> : null}
              {hasPage(p) ? null : <ProjectLinks project={p} />}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default function WorkPage() {
  return (
    <>
      <PageHeading
        title="Work"
        lead="Selected projects. Each links to its code, and to a full case study once it's published."
      />
      <section aria-label="Selected work">
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-6">
          {featuredProjects.map((p, i) => (
            <ProjectCard
              key={p.slug}
              project={p}
              index={i}
              span={bentoSpan(i, featuredProjects.length)}
              headingLevel={2}
              priority={i === 0}
              reveal={i >= 2}
            />
          ))}
        </ul>
      </section>
      <h2 className="mt-20 mb-6 text-h2 font-semibold md:mt-28">More work</h2>
      <ProjectList items={moreProjects} label="More work" />
    </>
  )
}
