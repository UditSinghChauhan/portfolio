import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHeading } from '@/components/page-heading'
import { featuredProjects, hasPage, moreProjects, type Project } from '@/lib/content'

export const metadata: Metadata = {
  title: 'Work',
  description: 'Selected projects, each with a case study.',
  alternates: { canonical: '/work' },
}

function ProjectList({ items, label }: { items: Project[]; label: string }) {
  return (
    <section aria-label={label} className="border-t border-rule">
      <ul>
        {items.map((p) => (
          <li key={p.slug} className="border-b border-rule py-6">
            <h2 className="text-statement font-semibold">
              {hasPage(p) ? (
                <Link href={`/work/${p.slug}`} className="-my-2 inline-block py-2 link-quiet">
                  {p.title}
                </Link>
              ) : (
                p.title
              )}
            </h2>
            <p className="mt-2 max-w-[40em] text-ink-2">{p.summary}</p>
            {p.stack.length > 0 ? (
              <p className="mt-2 text-small text-ink-3">{p.stack.join(', ')}</p>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function WorkPage() {
  return (
    <>
      <PageHeading title="Work" lead="Selected projects, each with a case study." />
      <ProjectList items={featuredProjects} label="Selected work" />
      <h2 className="mt-16 mb-6 text-statement font-semibold">More work</h2>
      <ProjectList items={moreProjects} label="More work" />
    </>
  )
}
