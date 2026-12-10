import type { Metadata } from 'next'
import { PageHeading } from '@/components/page-heading'

export const metadata: Metadata = {
  title: 'Colophon',
  description: 'How this site is built.',
  alternates: { canonical: '/colophon' },
}

// Phase 2 skeleton. Phase 5 writes the colophon; the security sentence is settled now.
export default function ColophonPage() {
  return (
    <>
      <PageHeading title="Colophon" lead="How this site is built." />
      <section aria-labelledby="security-title" className="max-w-[41rem]">
        <h2 id="security-title" className="text-statement font-semibold">
          Security
        </h2>
        <p className="mt-4">
          Every page is prerendered, so the Content Security Policy allows inline scripts, which
          Next.js needs to start a static page; every other source is limited to this site.
        </p>
      </section>
    </>
  )
}
