import { expect, test } from 'claude-code/testing'

import { barSvg, compact, filledCells, levelColor, resetAt } from '../hooks/format'

test('numbers are shortened to k and M', async () => {
  expect(compact(950)).toBe('950')
  expect(compact(45_200)).toBe('45.2k')
  expect(compact(200_000)).toBe('200k')
  expect(compact(1_240_000)).toBe('1.24M')
  expect(compact(1_000_000)).toBe('1M')
})

test('bars fill in proportion, never empty above zero', async () => {
  expect(filledCells(0, 20)).toBe(0)
  expect(filledCells(1, 20)).toBe(1)
  expect(filledCells(51, 20)).toBe(10)
  expect(filledCells(150, 20)).toBe(20)
})

test('colours turn at 80% and 95%', async () => {
  expect(levelColor(51)).toBe('suggestion')
  expect(levelColor(85)).toBe('warning')
  expect(levelColor(97)).toBe('error')
})

test('reset times read as a local clock', async () => {
  // Local dates, so the test holds in any time zone.
  const now = new Date(2026, 11, 1, 14, 0).getTime() // Tue 1 Dec 2026
  expect(resetAt(new Date(2026, 11, 1, 16, 50).getTime(), now)).toBe('รีเซ็ต 16:50')
  expect(resetAt(new Date(2026, 11, 5, 10, 0).getTime(), now)).toBe('รีเซ็ต เสาร์ 10:00')
  expect(resetAt(new Date(2026, 11, 12, 9, 5).getTime(), now)).toBe('รีเซ็ต 12/12 09:05')
})

test('the pixel bar fills in proportion and takes the level colour', async () => {
  expect(barSvg(50)).toContain('<rect width="110" height="14" fill="#3b82f6"/>')
  expect(barSvg(50)).toContain('url(#shade)')
  expect(barSvg(100)).not.toContain('url(#shade)"')
  expect(barSvg(90)).toContain('#f59e0b')
  expect(barSvg(0)).not.toContain('#3b82f6')
})
