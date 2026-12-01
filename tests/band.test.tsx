import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'token-meter',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 90,
    scroll: { offset: 0, bodyRows: 9 },
  },
} as const

test('the band draws context, 5-hour and weekly rows on every surface', async ($, on) => {
  const now = new Date(2026, 11, 1, 14, 0).getTime()
  on('clock.now', () => ({ value: now }))
  on('state.get', (_, e) =>
    e.key === 'reading'
      ? {
          value: {
            version: 1,
            value: {
              shape: 'reading-1',
              value: {
              tokens: 45_200,
              window: 200_000,
              percent: 23,
              usd: 0.84,
              limits: [
                { kind: 'five_hour', percent: 51, resetsAt: new Date(2026, 11, 1, 16, 50).getTime() },
                { kind: 'seven_day', percent: 9 },
              ],
              },
            },
          },
        }
      : { value: { version: 1, value: { shape: 'totals-1', value: { input: 1_240_000, output: 38_100 } } } },
  )

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface } as never)
    expect((await ui.find({ type: 'Text', text: /45\.2k \/ 200k/ }))?.text).toBe('45.2k / 200k')
    expect(await ui.find({ type: 'Text', text: '5 ชั่วโมง' })).toBeTruthy()
    expect(await ui.find({ type: 'Text', text: 'รายสัปดาห์' })).toBeTruthy()
    expect(await ui.find({ type: 'Text', text: '51%' })).toBeTruthy()
    expect(await ui.find({ type: 'Text', text: 'รีเซ็ต 16:50' })).toBeTruthy()
    expect(await ui.find({ type: 'Text', text: /~\$0\.84/ })).toBeTruthy()
    const svg = await ui.find({ type: 'Svg' })
    if (surface === 'terminal') expect(svg).toBeUndefined()
    else expect(svg).toBeTruthy()
    await ui.unmount()
  }
})
