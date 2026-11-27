import { buildSummary, RANGE_LABEL } from './summary.js'

const CATEGORY_COLORS = ['#526D55', '#7C9078', '#A8B7A1', '#B3A58A', '#C9C2B2', '#D9D5C9']

function statNumber(raw, name) {
  const row = (raw?.readStat ?? []).find((entry) => entry?.stat === name)
  if (!row) return 0
  const value = Number(String(row.counts ?? '').replace(/[^\d.-]/g, ''))
  return Number.isFinite(value) ? value : 0
}

function localDayKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function buildTrend(range, raw, now) {
  const entries = Object.entries(raw?.readTimes ?? {})
    .map(([key, seconds]) => {
      const rawTs = Number(key)
      const ts = rawTs > 1e12 ? rawTs / 1000 : rawTs
      return { ts, seconds: Number(seconds) || 0 }
    })
    .filter((entry) => Number.isFinite(entry.ts) && entry.ts > 0)
    .sort((a, b) => a.ts - b.ts)

  if (range === 'all') {
    const byYear = new Map()
    for (const entry of entries) {
      const year = new Date(entry.ts * 1000).getFullYear()
      byYear.set(year, (byYear.get(year) ?? 0) + entry.seconds)
    }
    const years = [...byYear.keys()].sort((a, b) => a - b)
    const first = years.length > 0 ? years[0] : now.getFullYear()
    const last = Math.max(now.getFullYear(), years[years.length - 1] ?? now.getFullYear())
    const points = []
    for (let year = first; year <= last; year += 1) {
      points.push({
        key: String(year),
        label: String(year),
        full: `${year} 年`,
        seconds: byYear.get(year) ?? 0,
      })
    }
    return { unit: 'year', points }
  }

  if (range === 'year') {
    const year = now.getFullYear()
    const byMonth = new Map()
    for (const entry of entries) {
      const date = new Date(entry.ts * 1000)
      if (date.getFullYear() !== year) continue
      const month = date.getMonth()
      byMonth.set(month, (byMonth.get(month) ?? 0) + entry.seconds)
    }
    const points = Array.from({ length: 12 }, (_, month) => ({
      key: String(month),
      label: `${month + 1}月`,
      full: `${year} 年 ${month + 1} 月`,
      seconds: byMonth.get(month) ?? 0,
    }))
    return { unit: 'month', points }
  }

  if (range === 'month') {
    const year = now.getFullYear()
    const month = now.getMonth()
    const lastDay = new Date(year, month + 1, 0).getDate()
    const visibleDays = Math.max(1, Math.min(now.getDate(), lastDay))
    const byDay = new Map()
    for (const entry of entries) {
      const date = new Date(entry.ts * 1000)
      if (date.getFullYear() !== year || date.getMonth() !== month) continue
      byDay.set(date.getDate(), (byDay.get(date.getDate()) ?? 0) + entry.seconds)
    }
    const points = Array.from({ length: Math.max(visibleDays, 1) }, (_, index) => {
      const day = index + 1
      return {
        key: String(day),
        label: `${day}日`,
        full: `${month + 1} 月 ${day} 日`,
        seconds: byDay.get(day) ?? 0,
      }
    })
    return { unit: 'day', points }
  }

  // Weekly buckets are shown as a Monday-to-Sunday strip.
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const offset = (monday.getDay() + 6) % 7
  monday.setDate(monday.getDate() - offset)
  const byDay = new Map()
  for (const entry of entries) {
    const date = new Date(entry.ts * 1000)
    byDay.set(localDayKey(date), (byDay.get(localDayKey(date)) ?? 0) + entry.seconds)
  }
  const labels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  const points = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + index)
    return {
      key: localDayKey(date),
      label: labels[index],
      full: `${date.getMonth() + 1} 月 ${date.getDate()} 日 ${labels[index]}`,
      seconds: byDay.get(localDayKey(date)) ?? 0,
    }
  })
  return { unit: 'day', points }
}

function buildCategories(raw) {
  const source = (raw?.preferCategory ?? [])
    .map((item) => ({
      title: String(item?.categoryTitle ?? item?.parentCategoryTitle ?? '未分类'),
      seconds: Number(item?.readingTime) || 0,
      books: Number(item?.readingCount) || 0,
    }))
    .filter((item) => item.seconds > 0)
    .sort((a, b) => b.seconds - a.seconds)

  if (source.length === 0) return { totalSeconds: 0, items: [] }

  const totalSeconds = source.reduce((sum, item) => sum + item.seconds, 0)
  let items = source.slice(0, 5)
  if (source.length > 6) {
    const rest = source.slice(5)
    items = items.concat({
      title: '其他',
      seconds: rest.reduce((sum, item) => sum + item.seconds, 0),
      books: rest.reduce((sum, item) => sum + item.books, 0),
    })
  } else if (source.length === 6) {
    items = source.slice()
  }

  const percents = items.map((item) => Math.round((item.seconds / totalSeconds) * 100))
  const sum = percents.reduce((value, percent) => value + percent, 0)
  if (percents.length > 0 && sum !== 100) percents[0] += 100 - sum

  return {
    totalSeconds,
    items: items.map((item, index) => ({
      ...item,
      percent: percents[index],
      color: CATEGORY_COLORS[index] ?? CATEGORY_COLORS[CATEGORY_COLORS.length - 1],
    })),
  }
}

function buildHours(raw) {
  const source = Array.isArray(raw?.preferTime) ? raw.preferTime : []
  if (source.length !== 24) {
    return { items: [], totalSeconds: 0, peakHour: null, peakSeconds: 0, word: String(raw?.preferTimeWord ?? '') }
  }
  const items = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    seconds: Number(source[(hour + 24 - 6) % 24]) || 0,
  }))
  const totalSeconds = items.reduce((sum, item) => sum + item.seconds, 0)
  let peakHour = null
  let peakSeconds = 0
  for (const item of items) {
    if (item.seconds > peakSeconds) {
      peakSeconds = item.seconds
      peakHour = item.hour
    }
  }
  return {
    items,
    totalSeconds,
    peakHour,
    peakSeconds,
    word: String(raw?.preferTimeWord ?? ''),
  }
}

function buildTopBooks(raw) {
  const rows = Array.isArray(raw?.readLongest) ? raw.readLongest : []
  return rows
    .map((row) => {
      const book = row?.book ?? {}
      const album = row?.albumInfo ?? {}
      return {
        bookId: String(book.bookId ?? album.albumId ?? ''),
        title: String(book.title ?? album.name ?? ''),
        author: String(book.author ?? album.authorName ?? ''),
        cover: String(book.cover ?? album.cover ?? ''),
        deepLink: String(book.deepLink ?? ''),
        seconds: Number(row?.readTime) || 0,
      }
    })
    .filter((book) => book.title)
    .slice(0, 10)
}

export function composeDashboard(range, raw, meta = {}) {
  const now = new Date()
  const totalSeconds = Number(raw?.totalReadTime) || 0
  const readDays = Number(raw?.readDays) || 0
  const booksRead = statNumber(raw, '读过')
  const booksFinished = statNumber(raw, '读完')
  const notes = statNumber(raw, '笔记')
  const compare = typeof raw?.compare === 'number' ? raw.compare : null

  const stats = {
    totalSeconds,
    readDays,
    booksRead,
    booksFinished,
    notes,
    avgSecondsPerDay: readDays > 0 ? totalSeconds / readDays : 0,
    finishRate: booksRead > 0 ? booksFinished / booksRead : 0,
    compare,
  }

  const trend = buildTrend(range, raw, now)
  const categories = buildCategories(raw)
  const hours = buildHours(raw)
  const topBooks = buildTopBooks(raw)
  const summary = buildSummary({ range, stats, categories, hours, trend, topBooks })

  return {
    range,
    rangeLabel: RANGE_LABEL[range] ?? '全部',
    generatedAt: Date.now(),
    syncedAt: meta.fetchedAt ?? Date.now(),
    stale: Boolean(meta.stale),
    error: meta.error ?? null,
    stats,
    trend,
    categories,
    hours,
    topBooks,
    summary,
  }
}
