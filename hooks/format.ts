export const WARN_PERCENT = 80
export const DANGER_PERCENT = 95

/** 950 -> "950", 45_200 -> "45.2k", 1_240_000 -> "1.24M". */
export function compact(n: number): string {
  if (n < 1000) return String(Math.round(n))
  if (n < 1_000_000) {
    const k = n / 1000
    return `${k < 100 ? k.toFixed(1).replace(/\.0$/, '') : Math.round(k)}k`
  }
  const m = n / 1_000_000
  return `${m < 10 ? m.toFixed(2).replace(/\.?0+$/, '') : m.toFixed(1).replace(/\.0$/, '')}M`
}

/** Cells filled out of `width` for a percentage, at least one once above 0. */
export function filledCells(percent: number, width: number): number {
  const p = Math.min(100, Math.max(0, percent))
  if (p === 0) return 0
  return Math.min(width, Math.max(1, Math.round((p / 100) * width)))
}

/** The theme colour a bar takes at this level. */
export function levelColor(percent: number): 'suggestion' | 'warning' | 'error' {
  if (percent >= DANGER_PERCENT) return 'error'
  if (percent >= WARN_PERCENT) return 'warning'
  return 'suggestion'
}

const DAYS = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัส', 'ศุกร์', 'เสาร์']

/**
 * A reset as a local clock time: "รีเซ็ต 16:50" today, "รีเซ็ต เสาร์ 10:00"
 * on another day within a week, "รีเซ็ต 12/12 10:00" beyond that.
 */
export function resetAt(at: number, now: number): string {
  const d = new Date(at)
  const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  const n = new Date(now)
  const isToday =
    d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate()
  if (isToday) return `รีเซ็ต ${hm}`
  if (at - now < 6 * 86_400_000) return `รีเซ็ต ${DAYS[d.getDay()]} ${hm}`
  return `รีเซ็ต ${d.getDate()}/${d.getMonth() + 1} ${hm}`
}

const HEX = { suggestion: '#3b82f6', warning: '#f59e0b', error: '#ef4444' } as const

export const BAR_CELLS = 20
export const BAR_PX = { width: 220, height: 14 } as const

/**
 * The "block" bar as SVG, the terminal's █░ drawn in crisp pixels: solid
 * blocks for the used part, a light-shade dither (░) for the rest.
 */
export function barSvg(percent: number): string {
  const { width: w, height: hgt } = BAR_PX
  const cell = w / BAR_CELLS
  const p = Math.min(100, Math.max(0, percent))
  const filled = filledCells(p, BAR_CELLS)
  const used = Math.round(filled * cell)
  const fill = HEX[levelColor(p)]
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hgt}" viewBox="0 0 ${w} ${hgt}" shape-rendering="crispEdges">` +
    `<defs><pattern id="shade" width="3" height="3" patternUnits="userSpaceOnUse">` +
    `<rect width="1" height="1" fill="#8a8a8a"/><rect x="1.5" y="1.5" width="1" height="1" fill="#8a8a8a"/>` +
    `</pattern></defs>` +
    (used < w ? `<rect x="${used}" width="${w - used}" height="${hgt}" fill="url(#shade)" fill-opacity="0.8"/>` : '') +
    (used ? `<rect width="${used}" height="${hgt}" fill="${fill}"/>` : '') +
    `</svg>`
  )
}

export const LIMIT_LABELS: Record<string, string> = {
  five_hour: '5 ชั่วโมง',
  seven_day: 'รายสัปดาห์',
  spend_limit: 'วงเงิน',
}

/** "45%" or "23.5%" -> whole numbers stay whole. */
export function pct(n: number): string {
  return `${Number.isInteger(n) ? n : Math.round(n)}%`
}
