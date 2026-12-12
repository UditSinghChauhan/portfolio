import { defineCollection, defineConfig, s } from 'velite'
import { rehypeTie } from './src/lib/rehype-tie'
import { typeset } from './src/lib/typography'

const isoDay = s.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'expected YYYY-MM-DD')

const site = defineCollection({
  name: 'Site',
  pattern: 'site.yml',
  single: true,
  schema: s.object({
    // The site name is fixed by decision; any other value fails the build.
    name: s.literal('Udit Singh'),
    // Display strings get the site's display rules: grouped counts, line-break ties (src/lib/typography.ts).
    positioning: s.string().min(20).max(120).transform(typeset),
    availability: s.array(s.string().min(5).transform(typeset)).min(1).max(2),
    email: s.string().email(),
    links: s.object({
      github: s.string().url(),
      linkedin: s.string().url(),
      x: s.string().url(),
    }),
  }),
})

const now = defineCollection({
  name: 'Now',
  pattern: 'now.yml',
  single: true,
  schema: s.object({
    updated: isoDay,
    lines: s.array(s.string().min(5).transform(typeset)).min(1).max(3),
  }),
})

const projects = defineCollection({
  name: 'Project',
  pattern: 'projects/*.mdx',
  schema: s.object({
    // The file name is the slug: content/projects/marketlab.mdx -> "marketlab".
    slug: s.path().transform((p) => p.replace(/^projects\//, '')),
    title: s.string().min(2).max(40),
    summary: s.string().min(20).max(220).transform(typeset),
    tier: s.enum(['featured', 'more']),
    order: s.number().int().min(1),
    stack: s.array(s.string()).default([]),
    // A short status line shown in a listing instead of the stack ("Research, in progress"). No middle dots.
    meta: s
      .string()
      .min(2)
      .max(60)
      .regex(/^[^·]*$/)
      .transform(typeset)
      .optional(),
    role: s.string().transform(typeset).optional(),
    repo: s.string().url().optional(),
    demo: s.string().url().optional(),
    // An honest wake note under the TL;DR links when the demo runs on a plan that sleeps ("about a minute").
    demoNote: s.string().min(10).transform(typeset).optional(),
    // A health URL the case study pings once on open so the demo wakes; its origin must be in src/lib/wake.ts.
    wake: s.string().url().optional(),
    // The case study's TL;DR (DESIGN.md, Components): what it is, the hard part, and how to check it.
    tldr: s
      .object({
        what: s.string().min(20).transform(typeset),
        hard: s.string().min(20).transform(typeset),
        check: s.string().min(20).transform(typeset),
      })
      .optional(),
    // Links beside the demo and the repository in the TL;DR, in this order (e.g. a verification page).
    links: s
      .array(s.object({ label: s.string().min(2).max(40), href: s.string().url() }))
      .default([]),
    draft: s.boolean().default(true),
    body: s.mdx(),
  }),
})

const closesRef = s.object({
  number: s.number().int().positive(),
  title: s.string().transform(typeset),
  filedByOwner: s.boolean(),
  // bug: a defect the owner found; proposal: a feature the owner proposed. Set by the owner, never inferred.
  kind: s.enum(['bug', 'proposal']),
})

const ossEntry = s
  .object({
    id: s.string().regex(/^[a-z0-9-]+$/),
    project: s.enum(['Twenty', 'Corsair', 'TraceRoot', 'nao']),
    kind: s.enum(['pr', 'issue', 'advisory']),
    number: s.number().int().positive().optional(),
    ghsa: s
      .string()
      .regex(/^GHSA(-[23456789cfghjmpqrvwx]{4}){3}$/)
      .optional(),
    title: s.string().min(3).transform(typeset),
    url: s.string().url(),
    status: s.enum(['merged', 'open', 'reported', 'closed', 'published']),
    date: isoDay,
    closes: s.array(closesRef).optional(),
    severity: s.enum(['low', 'medium', 'high', 'critical']).optional(),
    cvss: s.number().min(0).max(10).optional(),
    // Running prose: counts under ten are spelled out ("one of three"); a sole credit needs its own wording.
    credit: s
      .string()
      .regex(/^one of (?:two|three|four|five|six|seven|eight|nine|[1-9]\d+) credited reporters$/)
      .transform(typeset)
      .optional(),
    fixedIn: s.string().optional(),
  })
  .superRefine((e, ctx) => {
    const fail = (message: string) =>
      ctx.addIssue({ code: 'custom', message: `${e.id}: ${message}` })
    if (e.kind !== 'advisory' && e.number === undefined) fail('PRs and issues need a number')
    if (e.kind === 'pr' && !['merged', 'open', 'closed'].includes(e.status))
      fail(`a PR cannot be "${e.status}"`)
    if (e.kind === 'issue' && !['open', 'reported', 'closed'].includes(e.status))
      fail(`an issue cannot be "${e.status}"`)
    // Only published advisories with a credit line may be listed; anything else stays out of the repo.
    if (e.kind === 'advisory' && (e.status !== 'published' || !e.ghsa || !e.credit))
      fail('advisories must be published, with a GHSA id and a credit line')
    if (e.closes && !(e.kind === 'pr' && e.status === 'merged'))
      fail('only merged PRs can close issues')
  })

const repoStars = s.object({
  repo: s.string().regex(/^[\w.-]+\/[\w.-]+$/),
  stars: s.number().int().min(0),
})

const oss = defineCollection({
  name: 'Oss',
  pattern: 'oss.json',
  single: true,
  schema: s.object({
    checkedAt: isoDay,
    // Star counts read from the GitHub API on checkedAt (pnpm oss:refresh).
    projects: s.object({ Twenty: repoStars, Corsair: repoStars, TraceRoot: repoStars }),
    entries: s.array(ossEntry).min(1),
  }),
})

export default defineConfig({
  root: 'content',
  output: {
    data: '.velite',
    assets: 'public/static',
    base: '/static/',
    name: '[name]-[hash:6].[ext]',
    clean: true,
  },
  collections: { site, now, projects, oss },
  mdx: { rehypePlugins: [rehypeTie] },
  // Velite 0.4's CLI passes its own `--strict` default (false) ahead of this, so package.json's `content`
  // script also passes --strict: an invalid entry must fail the build, not only log an issue.
  strict: true,
})
