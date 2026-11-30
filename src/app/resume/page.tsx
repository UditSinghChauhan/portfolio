import type { Metadata } from 'next'
import { PageHeading } from '@/components/page-heading'

export const metadata: Metadata = {
  title: 'Resume',
  description: 'Resume of Udit Singh.',
  alternates: { canonical: '/resume' },
}

// Phase 2 skeleton. The PDF and its HTML twin arrive with the content (TODO(content): resume PDF).
export default function ResumePage() {
  return <PageHeading title="Resume" lead="TODO(content): resume PDF and an HTML version." />
}
