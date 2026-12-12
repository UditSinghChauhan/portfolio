import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { MarketLabArchitecture, MarketLabStartup } from '@/components/case-study/marketlab-diagrams'
import { ReplayScreenshot } from '@/components/case-study/marketlab-figures'
import { proseComponents } from '@/components/case-study/prose'
import { CaseStudyTldr } from '@/components/case-study/tldr'
import { WakePing } from '@/components/case-study/wake-ping'
import { PageHeading } from '@/components/page-heading'
import { allProjects, getProject } from '@/lib/content'
import { MdxContent } from '@/lib/mdx'

// Every slug is a param, drafts included: Cache Components refuses an empty list, and in production every
// project can be a draft. getProject returns nothing for a draft there, so its page is prerendered as the
// 404 page, with none of its content (src/lib/content.ts; scripts/check-published.mjs reads the output).
export function generateStaticParams() {
  return allProjects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps<'/work/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) return {}
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
  }
}

// Components a case study's MDX may use, beyond the element styles.
const components = { ...proseComponents, MarketLabArchitecture, MarketLabStartup, ReplayScreenshot }

export default async function ProjectPage({ params }: PageProps<'/work/[slug]'>) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()

  return (
    <article>
      <PageHeading title={project.title} lead={project.summary} />
      {project.tldr ? <CaseStudyTldr project={project} tldr={project.tldr} /> : null}
      {/* flow-root contains the margin notes that float out of the last paragraphs. */}
      <div data-prose className={`flow-root max-w-[65rem] ${project.tldr ? 'mt-16' : ''}`}>
        <MdxContent code={project.body} components={components} />
      </div>
      {/* Only on Vercel: local runs, tests and Lighthouse never wake the production demo. */}
      {process.env.VERCEL && project.wake ? <WakePing url={project.wake} /> : null}
    </article>
  )
}
