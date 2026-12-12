import type { Metadata } from 'next'
import { PageHeading } from '@/components/page-heading'
import { site } from '@/lib/content'

export const metadata: Metadata = {
  title: 'Resume',
  description: 'Resume of Udit Singh, as a one-page PDF.',
  alternates: { canonical: '/resume' },
}

// The file in public/ is the PDF exactly as supplied; replace it in place to update the resume.
const resumePdf = '/Udit_Singh_Resume.pdf'

export default function ResumePage() {
  return (
    <>
      <PageHeading
        title="Resume"
        lead={
          <>
            My resume as a one-page PDF. If you need a phone number,{' '}
            <a href={`mailto:${site.email}`} className="link-quiet">
              email me
            </a>
            .
          </>
        }
      />
      <a href={resumePdf} className="btn btn-primary">
        Download resume (PDF)
      </a>
    </>
  )
}
