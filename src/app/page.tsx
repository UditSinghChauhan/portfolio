import { Hero } from '@/components/home/hero'
import { Now } from '@/components/home/now'
import { OssLedger } from '@/components/home/oss-ledger'
import { WorkIndex } from '@/components/home/work-index'

export default function HomePage() {
  return (
    <>
      <Hero />
      <WorkIndex />
      <OssLedger />
      <Now />
    </>
  )
}
