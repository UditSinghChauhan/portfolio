import replay from '@/assets/work/marketlab-replay.png'
import { Picture } from '@/components/picture'
import { Figure } from './figure'

/** MarketLab's own screenshot of a verified replay (docs/screenshots/replay.png at a72c3ea). */
export function ReplayScreenshot() {
  return (
    <Figure
      label="Verified replay"
      caption="The replay page after a full check: the browser re-ran every engine command in the session and matched the server's state hash after log entry 39. Screenshot from the repository, 28 November 2026."
    >
      <Picture
        src={replay}
        alt="MarketLab's replay page. A banner reads: your browser replayed the session's engine commands and matched the server exactly, with the state hash after log entry 39. Below it, the rebuilt price chart, order book and trades, and a panel listing what was checked: the session seed, 39 log entries and the engine command count."
        sizes="(min-width: 1120px) 1040px, calc(100vw - 32px)"
        quality={75}
        className="h-auto w-full rounded-media image-edge"
      />
    </Figure>
  )
}
