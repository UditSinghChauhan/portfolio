import { site } from '@/lib/content'

// Phase 2 skeleton. The hero, work index, OSS ledger and Now section arrive in Phase 3.
export default function HomePage() {
  return (
    <section aria-labelledby="home-title" className="py-12 md:py-16">
      <h1 id="home-title" className="text-display font-semibold">
        {site.name}
      </h1>
      <p className="mt-6 max-w-[24em] text-statement">{site.positioning}</p>
    </section>
  )
}
