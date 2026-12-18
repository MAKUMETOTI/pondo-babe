import { failed, notConnected, sum, type DateRange, type SourceResult } from './types'

/**
 * Social sources. Metric names follow each platform's API as of December 2026 and sit in one place
 * per platform, because Meta and TikTok rename or retire metrics often.
 */

const GRAPH = `https://graph.facebook.com/${process.env.META_GRAPH_VERSION || 'v24.0'}`

const toUnix = (d: string, endOfDay = false) => Math.floor(new Date(`${d}T${endOfDay ? '23:59:59' : '00:00:00'}+02:00`).getTime() / 1000)

const fetchJSON = async (url: string, init?: RequestInit) => {
  const res = await fetch(url, { cache: 'no-store', ...init })
  const json = await res.json()
  if (!res.ok || json?.error) throw new Error(json?.error?.message || json?.message || `HTTP ${res.status}`)
  return json
}

/* ---------------- TikTok (priority channel) ---------------- */

const TIKTOK_FIELDS = ['followers_count', 'video_views', 'profile_views', 'likes', 'comments', 'shares']

export const tiktok = async (r: DateRange): Promise<SourceResult> => {
  const { TIKTOK_BUSINESS_ID: businessId, TIKTOK_ACCESS_TOKEN: token } = process.env
  if (!businessId || !token) return notConnected('tiktok', 'TikTok', ['TIKTOK_BUSINESS_ID', 'TIKTOK_ACCESS_TOKEN'])
  try {
    // TikTok API for Business, organic Business Account insights. Daily rows cover up to 60 days back.
    const get = (start: string, end: string) =>
      fetchJSON(
        `https://business-api.tiktok.com/open_api/v1.3/business/get/?business_id=${encodeURIComponent(businessId)}` +
          `&start_date=${start}&end_date=${end}&fields=${encodeURIComponent(JSON.stringify(TIKTOK_FIELDS))}`,
        { headers: { 'Access-Token': token } },
      ).then((j) => {
        if (j.code && j.code !== 0) throw new Error(j.message)
        return j.data
      })

    const [cur, prev] = await Promise.all([get(r.start, r.end), get(r.prevStart, r.prevEnd)])
    const days = (d: any) => (d?.metrics || []) as Record<string, any>[]
    const total = (d: any, k: string) => sum(days(d).map((x) => Number(x[k] || 0)))
    const lastFollowers = (d: any) => Number(days(d).at(-1)?.followers_count || d?.followers_count || 0)

    return {
      id: 'tiktok',
      name: 'TikTok',
      status: 'ok',
      metrics: [
        { label: 'Followers', value: lastFollowers(cur), previous: lastFollowers(prev) },
        { label: 'Video views', value: total(cur, 'video_views'), previous: total(prev, 'video_views') },
        { label: 'Profile views', value: total(cur, 'profile_views'), previous: total(prev, 'profile_views') },
        {
          label: 'Likes, comments, shares',
          value: total(cur, 'likes') + total(cur, 'comments') + total(cur, 'shares'),
          previous: total(prev, 'likes') + total(prev, 'comments') + total(prev, 'shares'),
        },
      ],
      series: {
        label: 'Video views per day',
        points: days(cur).map((x) => ({ date: String(x.date), value: Number(x.video_views || 0) })),
      },
    }
  } catch (err) {
    return failed('tiktok', 'TikTok', err)
  }
}

/* ---------------- Instagram ---------------- */

const IG_METRICS = ['views', 'reach', 'accounts_engaged', 'total_interactions', 'profile_links_taps']

export const instagram = async (r: DateRange): Promise<SourceResult> => {
  const { INSTAGRAM_BUSINESS_ID: igId, META_ACCESS_TOKEN: token } = process.env
  if (!igId || !token) return notConnected('instagram', 'Instagram', ['INSTAGRAM_BUSINESS_ID', 'META_ACCESS_TOKEN'])
  try {
    const totals = async (start: string, end: string) => {
      const j = await fetchJSON(
        `${GRAPH}/${igId}/insights?metric=${IG_METRICS.join(',')}&period=day&metric_type=total_value` +
          `&since=${toUnix(start)}&until=${toUnix(end, true)}&access_token=${token}`,
      )
      return Object.fromEntries((j.data || []).map((m: any) => [m.name, Number(m.total_value?.value || 0)]))
    }
    const [cur, prev, profile] = await Promise.all([
      totals(r.start, r.end),
      totals(r.prevStart, r.prevEnd),
      fetchJSON(`${GRAPH}/${igId}?fields=followers_count,media_count&access_token=${token}`),
    ])
    return {
      id: 'instagram',
      name: 'Instagram',
      status: 'ok',
      metrics: [
        { label: 'Followers', value: Number(profile.followers_count || 0) },
        { label: 'Views', value: cur.views || 0, previous: prev.views || 0 },
        { label: 'Accounts reached', value: cur.reach || 0, previous: prev.reach || 0 },
        { label: 'Interactions', value: cur.total_interactions || 0, previous: prev.total_interactions || 0 },
        { label: 'Link taps', value: cur.profile_links_taps || 0, previous: prev.profile_links_taps || 0 },
      ],
    }
  } catch (err) {
    return failed('instagram', 'Instagram', err)
  }
}

/* ---------------- Facebook Page ---------------- */

// Impressions-based Page metrics were retired in November 2025; "media views" replaced them.
const FB_METRICS = ['page_media_view', 'page_post_engagements', 'page_follows']

export const facebook = async (r: DateRange): Promise<SourceResult> => {
  const { FACEBOOK_PAGE_ID: pageId, META_PAGE_ACCESS_TOKEN: token } = process.env
  if (!pageId || !token) return notConnected('facebook', 'Facebook', ['FACEBOOK_PAGE_ID', 'META_PAGE_ACCESS_TOKEN'])
  try {
    const get = (start: string, end: string) =>
      fetchJSON(
        `${GRAPH}/${pageId}/insights?metric=${FB_METRICS.join(',')}&period=day&since=${toUnix(start)}&until=${toUnix(end, true)}&access_token=${token}`,
      )
    const [cur, prev] = await Promise.all([get(r.start, r.end), get(r.prevStart, r.prevEnd)])
    const values = (j: any, name: string) => (j.data || []).find((m: any) => m.name === name)?.values || []
    const total = (j: any, name: string) => sum(values(j, name).map((v: any) => Number(v.value || 0)))
    const last = (j: any, name: string) => Number(values(j, name).at(-1)?.value || 0)

    return {
      id: 'facebook',
      name: 'Facebook',
      status: 'ok',
      metrics: [
        { label: 'Page followers', value: last(cur, 'page_follows'), previous: last(prev, 'page_follows') },
        { label: 'Views', value: total(cur, 'page_media_view'), previous: total(prev, 'page_media_view') },
        { label: 'Post engagements', value: total(cur, 'page_post_engagements'), previous: total(prev, 'page_post_engagements') },
      ],
      series: {
        label: 'Views per day',
        points: values(cur, 'page_media_view').map((v: any) => ({ date: String(v.end_time).slice(0, 10), value: Number(v.value || 0) })),
      },
    }
  } catch (err) {
    return failed('facebook', 'Facebook', err)
  }
}
