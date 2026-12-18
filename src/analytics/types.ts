export type Metric = {
  label: string
  value: number
  /** Value for the previous period of the same length, for the % change. */
  previous?: number
  format?: 'number' | 'currency' | 'percent' | 'seconds' | 'position'
}

export type Series = { label: string; points: { date: string; value: number }[] }

export type TableRow = Record<string, string | number>

export type SourceResult = {
  id: 'store' | 'ga4' | 'gsc' | 'tiktok' | 'instagram' | 'facebook' | 'youtube'
  name: string
  status: 'ok' | 'not_connected' | 'error'
  /** Which env vars to set when not connected, or the error message. */
  message?: string
  metrics: Metric[]
  series?: Series
  table?: { title: string; columns: string[]; rows: TableRow[] }
}

export type DateRange = {
  start: string
  end: string
  prevStart: string
  prevEnd: string
  days: number
}

/** Local YYYY-MM-DD in South African time. */
const sast = (d: Date) => new Date(d.getTime() + 2 * 3600_000).toISOString().slice(0, 10)

export const makeRange = (days = 28): DateRange => {
  const end = new Date(Date.now() - 86400_000) // yesterday: most APIs finalise a day late
  const start = new Date(end.getTime() - (days - 1) * 86400_000)
  const prevEnd = new Date(start.getTime() - 86400_000)
  const prevStart = new Date(prevEnd.getTime() - (days - 1) * 86400_000)
  return { start: sast(start), end: sast(end), prevStart: sast(prevStart), prevEnd: sast(prevEnd), days }
}

export const notConnected = (id: SourceResult['id'], name: string, envs: string[]): SourceResult => ({
  id,
  name,
  status: 'not_connected',
  message: `Add ${envs.join(', ')} to the server environment to connect ${name}.`,
  metrics: [],
})

export const failed = (id: SourceResult['id'], name: string, err: unknown): SourceResult => ({
  id,
  name,
  status: 'error',
  message: err instanceof Error ? err.message : String(err),
  metrics: [],
})

export const sum = (xs: number[]) => xs.reduce((a, b) => a + (Number(b) || 0), 0)
