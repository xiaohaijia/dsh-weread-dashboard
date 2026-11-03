import { callGateway, readJsonCache, safeMessage, writeJsonCache } from './weread.js'

const CACHE_TTL_MS = 60 * 60 * 1000
const CACHE_VERSION = 'v1'

function pad(value) {
  return String(value).padStart(2, '0')
}

function dayKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function monthBaseTime(year, monthIndex) {
  return Math.floor(new Date(year, monthIndex, 15, 12, 0, 0).getTime() / 1000)
}

function cacheName(year) {
  return `calendar-${year}-${CACHE_VERSION}`
}

async function fetchCalendar(year, key) {
  const now = new Date()
  const currentYear = now.getFullYear()
  const monthCount = year === currentYear ? now.getMonth() + 1 : 12
  const results = await Promise.allSettled(
    Array.from({ length: monthCount }, (_, monthIndex) =>
      callGateway('/readdata/detail', { mode: 'monthly', baseTime: monthBaseTime(year, monthIndex) }, key),
    ),
  )

  const payloads = results
    .filter((result) => result.status === 'fulfilled')
    .map((result) => result.value)
  if (payloads.length === 0) {
    const firstError = results.find((result) => result.status === 'rejected')
    throw firstError?.reason ?? new Error('日历数据暂时不可用')
  }
  const partial = results.some((result) => result.status === 'rejected')

  const byDay = new Map()
  for (const payload of payloads) {
    for (const [rawKey, rawSeconds] of Object.entries(payload?.readTimes ?? {})) {
      const raw = Number(rawKey)
      const timestamp = raw > 1e12 ? raw / 1000 : raw
      if (!Number.isFinite(timestamp) || timestamp <= 0) continue
      const date = new Date(timestamp * 1000)
      if (date.getFullYear() !== year) continue
      const keyForDay = dayKey(date)
      byDay.set(keyForDay, (byDay.get(keyForDay) ?? 0) + (Number(rawSeconds) || 0))
    }
  }

  const end = year === currentYear
    ? new Date(year, now.getMonth(), now.getDate())
    : new Date(year, 11, 31)
  const days = []
  const monthTotals = Array.from({ length: 12 }, () => 0)
  let totalSeconds = 0
  let countedActiveDays = 0
  let reportedActiveDays = 0
  let longestStreak = 0
  let runningStreak = 0

  for (const payload of payloads) {
    reportedActiveDays += Number(payload?.readDays) || 0
  }

  for (let date = new Date(year, 0, 1); date <= end; date.setDate(date.getDate() + 1)) {
    const keyForDay = dayKey(date)
    const seconds = byDay.get(keyForDay) ?? 0
    days.push({ date: keyForDay, seconds })
    totalSeconds += seconds
    monthTotals[date.getMonth()] += seconds
    if (seconds >= 60) {
      countedActiveDays += 1
      runningStreak += 1
      longestStreak = Math.max(longestStreak, runningStreak)
    } else {
      runningStreak = 0
    }
  }

  const activeDays = reportedActiveDays > 0 ? reportedActiveDays : countedActiveDays

  return {
    year,
    days,
    monthTotals,
    totalSeconds,
    activeDays,
    longestStreak,
    averageMinutes: activeDays > 0 ? totalSeconds / activeDays / 60 : 0,
    partial,
    fetchedAt: Date.now(),
    stale: false,
    error: null,
  }
}

export async function buildCalendar(key, year, options = {}) {
  const { force = false } = options
  const ttlMs = Math.max(60000, Number(options.ttlMs) || CACHE_TTL_MS)
  const name = cacheName(year)

  if (!force) {
    const cached = await readJsonCache(name, ttlMs)
    if (cached) return { ...cached.value, fetchedAt: cached.at, stale: false }
  }

  try {
    const value = await fetchCalendar(year, key)
    await writeJsonCache(name, value)
    return value
  } catch (error) {
    const stale = await readJsonCache(name, Infinity)
    if (stale) {
      return { ...stale.value, fetchedAt: stale.at, stale: true, error: safeMessage(error) }
    }
    throw error
  }
}
