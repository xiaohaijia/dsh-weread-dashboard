import { composeDashboard } from './dashboard.js'
import { createAiSummaryService } from './ai.js'
import { buildCalendar } from './calendar.js'
import { buildReading } from './reading.js'
import { buildRecommendations } from './recommend.js'
import {
  fetchReadData,
  hasConfiguredKey,
  readJsonCache,
  resolveApiKey,
  safeMessage,
  writeJsonCache,
} from './weread.js'

const RANGES = new Set(['all', 'year', 'month', 'week'])
const API_PREFIX = '/weread-dashboard/api'
const IMAGE_URL = /^https:\/\/([a-z0-9-]+\.)*(myqcloud\.com|weread\.qq\.com|qq\.com)\//i

function normalizeRange(value) {
  const range = String(value ?? '').toLowerCase()
  return RANGES.has(range) ? range : 'all'
}

function send(res, status, payload) {
  if (res.writableEnded) return
  if (res.headersSent) {
    try {
      res.end()
    } catch {
      // The peer is already gone; nothing left to answer.
    }
    return
  }
  const body = JSON.stringify(payload)
  try {
    res.writeHead(status, {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'content-length': Buffer.byteLength(body),
    })
    res.end(body)
  } catch {
    try {
      res.end()
    } catch {
      // The peer is already gone; nothing left to answer.
    }
  }
}

export function createDashboardService(ctx, config) {
  const cacheTtlMs = Math.max(1, Number(config?.cacheTtlMinutes) || 10) * 60 * 1000
  const readingTtlMs = Math.max(1, Number(config?.readingCacheTtlMinutes) || 30) * 60 * 1000
  const calendarTtlMs = Math.max(5, Number(config?.calendarCacheTtlMinutes) || 60) * 60 * 1000
  const recommendTtlMs = Math.max(5, Number(config?.recommendCacheTtlMinutes) || 30) * 60 * 1000
  const inflight = new Map()
  const ai = createAiSummaryService(ctx, config)

  async function loadDashboard(range, force) {
    const key = await resolveApiKey(config)
    const cacheName = `readdata-${range}-v1`

    if (!force) {
      const cached = await readJsonCache(cacheName, cacheTtlMs)
      if (cached) return composeDashboard(range, cached.value, { fetchedAt: cached.at, stale: false })
    }

    try {
      const raw = await fetchReadData(range, key)
      await writeJsonCache(cacheName, raw)
      return composeDashboard(range, raw, { fetchedAt: Date.now(), stale: false })
    } catch (error) {
      const stale = await readJsonCache(cacheName, Infinity)
      if (stale) {
        return composeDashboard(range, stale.value, {
          fetchedAt: stale.at,
          stale: true,
          error: safeMessage(error),
        })
      }
      throw error
    }
  }

  function getDashboard(range, force) {
    const flightKey = `${range}:${force ? 'force' : 'cache'}`
    if (inflight.has(flightKey)) return inflight.get(flightKey)
    const promise = loadDashboard(range, force).finally(() => inflight.delete(flightKey))
    inflight.set(flightKey, promise)
    return promise
  }

  async function getReading(force) {
    const key = await resolveApiKey(config)
    return buildReading(key, { force, ttlMs: readingTtlMs })
  }

  function getCalendar(year, force) {
    const flightKey = `calendar:${year}:${force ? 'force' : 'cache'}`
    if (inflight.has(flightKey)) return inflight.get(flightKey)
    const promise = (async () => {
      const key = await resolveApiKey(config)
      return buildCalendar(key, year, { force, ttlMs: calendarTtlMs })
    })().finally(() => inflight.delete(flightKey))
    inflight.set(flightKey, promise)
    return promise
  }

  function getRecommendations(force) {
    const flightKey = `recommendations:${force ? 'force' : 'cache'}`
    if (inflight.has(flightKey)) return inflight.get(flightKey)
    const promise = (async () => {
      const key = await resolveApiKey(config)
      const dashboard = await getDashboard('all', false).catch(() => null)
      return buildRecommendations(key, dashboard, { force, ttlMs: recommendTtlMs })
    })().finally(() => inflight.delete(flightKey))
    inflight.set(flightKey, promise)
    return promise
  }

  async function handle(req, res) {
    res.on?.('error', () => {})
    const url = new URL(req.url ?? '/', 'http://127.0.0.1')
    const pathname = url.pathname
    const range = normalizeRange(url.searchParams.get('range'))

    try {
      if (pathname === `${API_PREFIX}/health`) {
        const key = await resolveApiKey(config)
        send(res, 200, {
          ok: true,
          connected: Boolean(key),
          keyResolved: hasConfiguredKey() || Boolean(key),
          range,
        })
        return
      }

      if (pathname === `${API_PREFIX}/cover`) {
        const target = url.searchParams.get('url') || ''
        if (!IMAGE_URL.test(target)) return send(res, 403, { ok: false, error: '不支持的图片地址' })
        try {
          const image = await fetch(target, {
            headers: { 'user-agent': 'Mozilla/5.0 (WeRead Dashboard)' },
            signal: AbortSignal.timeout(15000),
          })
          const type = image.headers.get('content-type') || ''
          if (!image.ok || !type.startsWith('image/')) {
            return send(res, 404, { ok: false, error: '图片暂不可用' })
          }
          const buffer = Buffer.from(await image.arrayBuffer())
          if (buffer.length > 6 * 1024 * 1024) {
            return send(res, 413, { ok: false, error: '图片过大' })
          }
          res.writeHead(200, {
            'content-type': type,
            'cache-control': 'public, max-age=86400',
            'content-length': buffer.length,
          })
          res.end(buffer)
        } catch {
          send(res, 404, { ok: false, error: '图片暂不可用' })
        }
        return
      }

      if (pathname === `${API_PREFIX}/calendar`) {
        if (req.method !== 'GET') return send(res, 405, { ok: false, error: '仅支持 GET 请求' })
        const currentYear = new Date().getFullYear()
        const year = Number(url.searchParams.get('year'))
        if (!Number.isInteger(year) || year < 2015 || year > currentYear) {
          return send(res, 400, { ok: false, error: '年份参数无效' })
        }
        const data = await getCalendar(year, url.searchParams.get('force') === '1')
        send(res, 200, { ok: true, data })
        return
      }

      if (pathname === `${API_PREFIX}/recommendations`) {
        if (req.method !== 'GET') return send(res, 405, { ok: false, error: '仅支持 GET 请求' })
        const data = await getRecommendations(url.searchParams.get('force') === '1')
        send(res, 200, { ok: true, data })
        return
      }

      if (pathname === `${API_PREFIX}/summary`) {
        if (req.method !== 'GET') return send(res, 405, { ok: false, error: '仅支持 GET 请求' })
        const dashboard = await getDashboard(range, false)
        const reading = await getReading(false).catch(() => null)
        const result = await ai.ensure(range, dashboard, reading, {
          force: url.searchParams.get('force') === '1',
        })
        const state = result.status === 'pending' ? ai.stateFor(range) : result
        send(res, 200, {
          ok: true,
          status: state.status,
          text: state.text ?? null,
          model: state.model ?? null,
          provider: state.provider ?? null,
          generatedAt: state.generatedAt ?? null,
          error: state.error ?? null,
        })
        return
      }

      if (pathname === `${API_PREFIX}/dashboard`) {
        if (req.method !== 'GET') return send(res, 405, { ok: false, error: '仅支持 GET 请求' })
        const data = await getDashboard(range, false)
        send(res, 200, { ok: true, data })
        return
      }

      if (pathname === `${API_PREFIX}/reading`) {
        if (req.method !== 'GET') return send(res, 405, { ok: false, error: '仅支持 GET 请求' })
        const data = await getReading(false)
        send(res, 200, { ok: true, data })
        return
      }

      if (pathname === `${API_PREFIX}/sync`) {
        if (req.method !== 'POST') return send(res, 405, { ok: false, error: '仅支持 POST 请求' })
        const [dashboardResult, readingResult] = await Promise.allSettled([
          getDashboard(range, true),
          getReading(true),
        ])
        const errors = []
        if (dashboardResult.status === 'rejected') errors.push(`阅读统计：${safeMessage(dashboardResult.reason)}`)
        if (readingResult.status === 'rejected') errors.push(`书籍与笔记：${safeMessage(readingResult.reason)}`)
        const dashboard = dashboardResult.status === 'fulfilled' ? dashboardResult.value : null
        const reading = readingResult.status === 'fulfilled' ? readingResult.value : null
        if (dashboard) {
          ai.ensure(range, dashboard, reading, { force: true }).catch(() => {})
        }
        send(res, 200, {
          ok: Boolean(dashboard || reading),
          dashboard,
          reading,
          error: errors.length > 0 ? errors.join('；') : null,
        })
        return
      }

      send(res, 404, { ok: false, error: '未知接口' })
    } catch (error) {
      send(res, 200, { ok: false, error: safeMessage(error) })
    }
  }

  return { handle }
}
