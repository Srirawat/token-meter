export type Totals = {
  /** Input tokens sent this session: uncached + cache written + cache read. */
  input: number
  /** Output tokens the model generated this session. */
  output: number
}

export type Limit = {
  /** `five_hour`, `seven_day`, ... as the API names the window. */
  kind: string
  percent: number
  /** When it resets, in epoch milliseconds. */
  resetsAt?: number
}

/** The last reading of `$.session.usage()` the band draws from. */
export type Reading = {
  tokens?: number
  window: number
  percent?: number
  usd?: number
  limits: Limit[]
}

declare module 'claude-code' {
  interface PluginState {
    'token-meter': { totals: Shaped<Totals>; reading: Shaped<Reading | null> }
  }
}
