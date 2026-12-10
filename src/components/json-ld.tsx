import type { Person, WithContext } from 'schema-dts'
import { site } from '@/lib/content'
import { siteUrl } from '@/lib/site-url'

export function PersonJsonLd() {
  const data: WithContext<Person> = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    url: siteUrl().toString(),
    jobTitle: 'Software engineer',
    description: site.positioning,
    email: `mailto:${site.email}`,
    sameAs: [site.links.github, site.links.linkedin, site.links.x],
  }
  return (
    <script
      type="application/ld+json"
      // Escape "<" so the JSON can never close the script element (Next.js JSON-LD guide).
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
