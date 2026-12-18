import { GoogleAuth, OAuth2Client } from 'google-auth-library'

import { failed, notConnected, sum, type DateRange, type SourceResult } from './types'

/**
 * Google sources.
 * GA4 and Search Console use one service account (GOOGLE_SERVICE_ACCOUNT_JSON, the key file's JSON).
 * Add the service account's email as a Viewer on the GA4 property and as a user on the Search Console property.
 * YouTube Analytics needs the channel owner's OAuth refresh token (YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, YOUTUBE_REFRESH_TOKEN).
 */

const serviceAccountToken = async (scopes: string[]) => {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON
  if (!raw) return null
  const auth = new GoogleAuth({ credentials: JSON.parse(raw), scopes })
  const client = await auth.getClient()
  const { token } = await client.getAccessToken()
  return token
}

const getJSON = async (url: string, token: string, body?: unknown) => {
  const res = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json?.error?.message || `HTTP ${res.status}`)
  return json
}

const ymd = (d: string) => (d.length === 8 ? `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}` : d)

export const ga4 = async (r: DateRange): Promise<SourceResult> => {
  const property = process.env.GA4_PROPERTY_ID
  if (!property || !process.env.GOOGLE_SERVICE_ACCOUNT_JSON)
    return notConnected('ga4', 'Google Analytics 4', ['GA4_PROPERTY_ID', 'GOOGLE_SERVICE_ACCOUNT_JSON'])
  try {
    const token = (await serviceAccountToken(['https://www.googleapis.com/auth/analytics.readonly']))!
    const url = `https://analyticsdata.googleapis.com/v1beta/properties/${property}:runReport`
    const metrics = ['sessions', 'totalUsers', 'engagementRate', 'ecommercePurchases', 'purchaseRevenue', 'sessionConversionRate'].map((name) => ({ name }))

    const [totals, daily, channels] = await Promise.all([
      getJSON(url, token, {
        dateRanges: [
          { startDate: r.start, endDate: r.end, name: 'current' },
          { startDate: r.prevStart, endDate: r.prevEnd, name: 'previous' },
        ],
        metrics,
      }),
      getJSON(url, token, {
        dateRanges: [{ startDate: r.start, endDate: r.end }],
        dimensions: [{ name: 'date' }],
        metrics: [{ name: 'sessions' }],
        orderBys: [{ dimension: { dimensionName: 'date' } }],
      }),
      getJSON(url, token, {
        dateRanges: [{ startDate: r.start, endDate: r.end }],
        dimensions: [{ name: 'sessionDefaultChannelGroup' }],
        metrics: [{ name: 'sessions' }, { name: 'ecommercePurchases' }, { name: 'purchaseRevenue' }],
        orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
        limit: 8,
      }),
    ])

    // With two date ranges GA4 adds a dateRange dimension to each row.
    const rowFor = (name: string) => totals.rows?.find((row: any) => row.dimensionValues?.[0]?.value === name)
    const cur = rowFor('current')?.metricValues || []
    const prev = rowFor('previous')?.metricValues || []
    const v = (arr: any[], i: number) => Number(arr[i]?.value || 0)

    return {
      id: 'ga4',
      name: 'Google Analytics 4',
      status: 'ok',
      metrics: [
        { label: 'Sessions', value: v(cur, 0), previous: v(prev, 0) },
        { label: 'Users', value: v(cur, 1), previous: v(prev, 1) },
        { label: 'Engagement rate', value: v(cur, 2), previous: v(prev, 2), format: 'percent' },
        { label: 'Purchases', value: v(cur, 3), previous: v(prev, 3) },
        { label: 'Revenue (GA4)', value: Math.round(v(cur, 4) * 100), previous: Math.round(v(prev, 4) * 100), format: 'currency' },
        { label: 'Conversion rate', value: v(cur, 5), previous: v(prev, 5), format: 'percent' },
      ],
      series: {
        label: 'Sessions per day',
        points: (daily.rows || []).map((row: any) => ({ date: ymd(row.dimensionValues[0].value), value: Number(row.metricValues[0].value) })),
      },
      table: {
        title: 'Where visitors come from',
        columns: ['Channel', 'Sessions', 'Purchases', 'Revenue'],
        rows: (channels.rows || []).map((row: any) => ({
          Channel: row.dimensionValues[0].value,
          Sessions: Number(row.metricValues[0].value),
          Purchases: Number(row.metricValues[1].value),
          Revenue: `R${Math.round(Number(row.metricValues[2].value)).toLocaleString('en-ZA')}`,
        })),
      },
    }
  } catch (err) {
    return failed('ga4', 'Google Analytics 4', err)
  }
}

export const gsc = async (r: DateRange): Promise<SourceResult> => {
  const site = process.env.GSC_SITE_URL // e.g. sc-domain:pondobabe.co.za
  if (!site || !process.env.GOOGLE_SERVICE_ACCOUNT_JSON)
    return notConnected('gsc', 'Google Search Console', ['GSC_SITE_URL', 'GOOGLE_SERVICE_ACCOUNT_JSON'])
  try {
    const token = (await serviceAccountToken(['https://www.googleapis.com/auth/webmasters.readonly']))!
    const url = `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`
    const q = (startDate: string, endDate: string, extra: Record<string, unknown> = {}) =>
      getJSON(url, token, { startDate, endDate, dataState: 'all', ...extra })

    const [cur, prev, daily, queries] = await Promise.all([
      q(r.start, r.end),
      q(r.prevStart, r.prevEnd),
      q(r.start, r.end, { dimensions: ['date'] }),
      q(r.start, r.end, { dimensions: ['query'], rowLimit: 10 }),
    ])
    const c = cur.rows?.[0] || {}
    const p = prev.rows?.[0] || {}
    return {
      id: 'gsc',
      name: 'Google Search Console',
      status: 'ok',
      metrics: [
        { label: 'Search clicks', value: c.clicks || 0, previous: p.clicks || 0 },
        { label: 'Impressions', value: c.impressions || 0, previous: p.impressions || 0 },
        { label: 'Click-through rate', value: c.ctr || 0, previous: p.ctr || 0, format: 'percent' },
        { label: 'Average position', value: c.position || 0, previous: p.position || 0, format: 'position' },
      ],
      series: { label: 'Clicks per day', points: (daily.rows || []).map((row: any) => ({ date: row.keys[0], value: row.clicks })) },
      table: {
        title: 'Top Google searches',
        columns: ['Search', 'Clicks', 'Impressions', 'Position'],
        rows: (queries.rows || []).map((row: any) => ({
          Search: row.keys[0],
          Clicks: row.clicks,
          Impressions: row.impressions,
          Position: Number(row.position.toFixed(1)),
        })),
      },
    }
  } catch (err) {
    return failed('gsc', 'Google Search Console', err)
  }
}

export const youtube = async (r: DateRange): Promise<SourceResult> => {
  const { YOUTUBE_CLIENT_ID: id, YOUTUBE_CLIENT_SECRET: secret, YOUTUBE_REFRESH_TOKEN: refresh } = process.env
  if (!id || !secret || !refresh)
    return notConnected('youtube', 'YouTube', ['YOUTUBE_CLIENT_ID', 'YOUTUBE_CLIENT_SECRET', 'YOUTUBE_REFRESH_TOKEN'])
  try {
    const client = new OAuth2Client(id, secret)
    client.setCredentials({ refresh_token: refresh })
    const { token } = await client.getAccessToken()
    const metrics = 'views,estimatedMinutesWatched,subscribersGained,subscribersLost,likes,shares'
    const base = 'https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE'
    const [cur, prev, daily] = await Promise.all([
      getJSON(`${base}&startDate=${r.start}&endDate=${r.end}&metrics=${metrics}`, token!),
      getJSON(`${base}&startDate=${r.prevStart}&endDate=${r.prevEnd}&metrics=${metrics}`, token!),
      getJSON(`${base}&startDate=${r.start}&endDate=${r.end}&metrics=views&dimensions=day&sort=day`, token!),
    ])
    const c = cur.rows?.[0] || []
    const p = prev.rows?.[0] || []
    return {
      id: 'youtube',
      name: 'YouTube',
      status: 'ok',
      metrics: [
        { label: 'Views', value: c[0] || 0, previous: p[0] || 0 },
        { label: 'Minutes watched', value: c[1] || 0, previous: p[1] || 0 },
        { label: 'Net subscribers', value: (c[2] || 0) - (c[3] || 0), previous: (p[2] || 0) - (p[3] || 0) },
        { label: 'Likes and shares', value: sum([c[4], c[5]]), previous: sum([p[4], p[5]]) },
      ],
      series: { label: 'Views per day', points: (daily.rows || []).map((row: any[]) => ({ date: row[0], value: row[1] })) },
    }
  } catch (err) {
    return failed('youtube', 'YouTube', err)
  }
}
