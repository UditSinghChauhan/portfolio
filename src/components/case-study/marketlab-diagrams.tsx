import { Arrow, Box, Diagram, Label } from './diagram'

/*
 * Redrawn from MarketLab's Excalidraw sources at a72c3ea (docs/architecture/01-system-architecture and
 * 04-durability-and-recovery), keeping their facts and leaving out the detail a reader needs the repo for.
 */

export function MarketLabArchitecture() {
  return (
    <Diagram
      width={1000}
      height={260}
      minWidthClass="min-w-[720px]"
      title="An order's path through MarketLab: the browser posts an order to the HTTP API; the engine host appends it to the Postgres command log first, then applies it in the matching engine; read models fold the engine's events and the event stream pushes them to every open screen. The replay page downloads the same log and re-runs the engine in the browser."
    >
      {(m) => (
        <>
          <Box x={0} y={20} w={200} h={78} title="Browser" lines={['terminal, landing page']} />
          <Box
            x={260}
            y={20}
            w={200}
            h={78}
            title="HTTP API"
            lines={['zod schemas, guest tokens']}
          />
          <Box
            x={520}
            y={20}
            w={200}
            h={78}
            title="Engine host"
            lines={['one writer, one queue']}
          />
          <Box
            x={780}
            y={20}
            w={220}
            h={78}
            title="Command log"
            lines={['Postgres, written first']}
            keyNode
          />
          <Box
            x={0}
            y={170}
            w={200}
            h={78}
            title="Event stream"
            lines={['SSE, every open screen']}
          />
          <Box
            x={260}
            y={170}
            w={200}
            h={78}
            title="Read models"
            lines={['candles, tape, traces']}
          />
          <Box
            x={520}
            y={170}
            w={200}
            h={78}
            title="Matching engine"
            lines={['pure, no I/O, microseconds']}
          />
          <Box
            x={780}
            y={170}
            w={220}
            h={78}
            title="Replay page"
            lines={['your browser re-runs the engine']}
          />

          <Arrow d="M200 59H258" marker={m} />
          <Label x={212} y={50}>
            order
          </Label>
          <Arrow d="M460 59H518" marker={m} />
          <Arrow d="M720 59H778" marker={m} />
          <Label x={724} y={50}>
            1 append
          </Label>
          <Arrow d="M620 98V168" marker={m} />
          <Label x={630} y={138}>
            2 apply
          </Label>
          <Arrow d="M520 209H462" marker={m} />
          <Label x={470} y={200}>
            events
          </Label>
          <Arrow d="M260 209H202" marker={m} />
          <Arrow d="M100 170V100" marker={m} />
          <Arrow d="M890 98V168" marker={m} />
          <Label x={900} y={138}>
            the public log
          </Label>
        </>
      )}
    </Diagram>
  )
}

export function MarketLabStartup() {
  return (
    <Diagram
      width={1000}
      height={254}
      minWidthClass="min-w-[720px]"
      title="How a MarketLab server starts: it opens its port and answers 503 while starting, takes the single-writer lock, loads the latest snapshot and runs four checks on it. If they pass, it replays only the log entries after the snapshot; if not, it warns and replays the whole log. Each entry's hash is checked on the way, then health answers 200."
    >
      {(m) => (
        <>
          {/* Five 160 px columns, 50 px apart, so a label fits in each gap. */}
          <Box
            x={0}
            y={20}
            w={160}
            h={86}
            title="Open the port"
            lines={['health: 503', 'starting']}
          />
          <Box
            x={210}
            y={20}
            w={160}
            h={86}
            title="Take the lock"
            lines={['one writer; asks the', 'old one to hand over']}
          />
          <Box
            x={420}
            y={20}
            w={160}
            h={86}
            title="Load snapshot"
            lines={['the latest, with', 'its state hash']}
          />
          <Box
            x={630}
            y={20}
            w={160}
            h={86}
            title="Four checks"
            lines={['format, sequence,', 'hash, invariants']}
            keyNode
          />
          <Box
            x={840}
            y={20}
            w={160}
            h={86}
            title="Replay the tail"
            lines={['only entries after', 'the snapshot']}
          />
          <Box
            x={630}
            y={160}
            w={160}
            h={86}
            title="Replay the log"
            lines={['all of it, warning', 'first: the log wins']}
          />
          <Box
            x={840}
            y={160}
            w={160}
            h={86}
            title="Ready"
            lines={["each entry's hash", 'checked; health 200']}
          />

          <Arrow d="M160 63H208" marker={m} />
          <Arrow d="M370 63H418" marker={m} />
          <Arrow d="M580 63H628" marker={m} />
          <Arrow d="M790 63H838" marker={m} />
          <Label x={800} y={54}>
            pass
          </Label>
          <Arrow d="M710 106V158" marker={m} />
          <Label x={718} y={138}>
            fail
          </Label>
          <Arrow d="M920 106V158" marker={m} />
          <Arrow d="M790 203H838" marker={m} />
        </>
      )}
    </Diagram>
  )
}
