import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Limit, Reading } from '../types'
import { BAR_PX, barSvg, compact, filledCells, LIMIT_LABELS, levelColor, pct, resetAt } from './format'

const totals = atom({ plugin: 'token-meter', key: 'totals' } as const, { input: 0, output: 0 }, {
  shape: 'totals-1',
})
const reading = atom({ plugin: 'token-meter', key: 'reading' } as const, null, {
  shape: 'reading-1',
})

const LABEL_CELLS = 11
const DETAIL_CELLS = 18
const PCT_CELLS = 4
const BAR_FILLED = '█'
const BAR_EMPTY = '░'

let busy = false

async function refresh($: EngineInterface): Promise<void> {
  // Skip if a read is already in flight (poll + turn events can overlap).
  if (busy) return
  busy = true
  try {
    await read1($)
  } finally {
    busy = false
  }
}

async function read1($: EngineInterface): Promise<void> {
  const usage = await $.session.usage()
  const limits: Limit[] = usage.rateLimits.map(l => {
    const at = l.resetsAt === undefined ? NaN : Date.parse(l.resetsAt)
    return Number.isFinite(at)
      ? { kind: l.kind, percent: l.percentUsed, resetsAt: at }
      : { kind: l.kind, percent: l.percentUsed }
  })
  const next: Reading = {
    window: usage.context.window,
    limits,
    ...(usage.context.tokens === undefined ? {} : { tokens: usage.context.tokens }),
    ...(usage.context.percent === undefined ? {} : { percent: usage.context.percent }),
    ...(usage.cost === undefined ? {} : { usd: usage.cost.usd }),
  }
  // Write (and so redraw) only when something changed.
  const key = JSON.stringify(next)
  if (key === lastKey) return
  lastKey = key
  await update($, reading, () => next)
}

let lastKey = ''

type Row = { key: string; label: string; percent: number | undefined; detail: string }

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const started = await next(e)
    $.ui.status(undefined) // the band replaces the old status-line text
    await refresh($)
    // Polls the local counters (no model call, no tokens); redraws only on change.
    $.clock.every(5_000, () => void refresh($).catch(() => {}))

    return started
  })

  // Redraw as soon as a prompt is sent, without waiting for the reply.
  on('prompt.submit', async ($, e, next) => {
    void refresh($).catch(() => {})
    return next(e)
  })

  // Each model response of the main agent: add its tokens, then redraw.
  on('turn.step', async function* ($, e, next) {
    const response = yield* next(e)

    if (e.agentId === undefined && response.usage) {
      const u = response.usage
      const input = u.input_tokens + u.cache_creation_input_tokens + u.cache_read_input_tokens
      // Don't hold up the turn: write and redraw in the background.
      void update($, totals, t => ({ input: t.input + input, output: t.output + u.output_tokens }))
        .then(() => refresh($))
        .catch(() => {})
    }

    return response
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const r = await read($, reading)
    if (e.props.hasSurvey || r === null) return next(e)

    const sums = await read($, totals)
    const now = await $.clock.now()
    const els = $.ui.resolve(e)
    const { Box, Text } = els
    // Desktop, VS Code and mobile draw SVG: a real pixel bar. The terminal gets glyphs.
    const Svg = 'Svg' in els ? els.Svg : undefined

    const rows: Row[] = [
      {
        key: 'context',
        label: 'Context',
        percent: r.percent ?? (r.tokens === undefined ? undefined : Math.round((r.tokens / r.window) * 100)),
        detail: `${r.tokens === undefined ? '—' : compact(r.tokens)} / ${compact(r.window)}`,
      },
      ...r.limits.map(l => ({
        key: l.kind,
        label: LIMIT_LABELS[l.kind] ?? l.kind,
        percent: l.percent,
        detail: l.resetsAt === undefined ? '' : resetAt(l.resetsAt, now),
      })),
    ]

    // Bars stay short (at most 20 segments) so a row never wraps.
    const barCells = Math.max(
      6,
      Math.min(20, e.props.bodyColumns - LABEL_CELLS - DETAIL_CELLS - PCT_CELLS - 4),
    )
    const session = `↑${compact(sums.input)} ↓${compact(sums.output)}${r.usd === undefined ? '' : ` · ~$${r.usd.toFixed(2)}`}`

    return (
      <Box flexDirection="column">
        <Box flexDirection="row" columnGap={2}>
          <Text dimColor wrap="truncate">การใช้งาน</Text>
          <Text dimColor wrap="truncate">{session}</Text>
        </Box>
        {rows.map(row => {
          const p = row.percent ?? 0
          const filled = filledCells(p, barCells)
          return (
            <Box key={row.key} flexDirection="row" columnGap={1}>
              <Box width={LABEL_CELLS} flexShrink={0}>
                <Text bold wrap="truncate">{row.label}</Text>
              </Box>
              <Box flexShrink={0} alignItems="center">
                {Svg ? (
                  <Svg
                    source={barSvg(p)}
                    alt={`${row.label} ${pct(p)}`}
                    width={BAR_PX.width}
                    height={BAR_PX.height}
                  />
                ) : (
                  <Text wrap="truncate">
                    <Text color={levelColor(p)}>{BAR_FILLED.repeat(filled)}</Text>
                    <Text dimColor>{BAR_EMPTY.repeat(barCells - filled)}</Text>
                  </Text>
                )}
              </Box>
              <Box width={PCT_CELLS} flexShrink={0} justifyContent="flex-end">
                <Text bold color={p >= 80 ? levelColor(p) : undefined} wrap="truncate">
                  {row.percent === undefined ? '—' : pct(row.percent)}
                </Text>
              </Box>
              <Box flexShrink={1}>
                <Text dimColor wrap="truncate">{row.detail}</Text>
              </Box>
            </Box>
          )
        })}
      </Box>
    )
  })
}
