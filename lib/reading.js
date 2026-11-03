import {
  fetchBookmarks,
  fetchMyReviews,
  fetchNotebooks,
  fetchProgress,
  fetchShelf,
  readJsonCache,
  safeMessage,
  writeJsonCache,
} from './weread.js'

const CACHE_NAME = 'reading-v2'
const CACHE_TTL_MS = 30 * 60 * 1000

function cleanText(value) {
  return String(value ?? '')
    .replace(/<[^>]+>/g, '')
    .replace(/\[\d+\]/g, '')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

const JUNK = /^(标星|mark|马克|打卡|签到|留爪|沙发|测试|test|好|赞|支持)\b/i

function useful(text, min, max) {
  if (!text || text.length < min || text.length > max) return false
  if (JUNK.test(text)) return false
  return true
}

function timestampSeconds(value) {
  const number = Number(value) || 0
  return number > 1e12 ? Math.round(number / 1000) : number
}

function toIso(seconds) {
  const value = timestampSeconds(seconds)
  return value > 0 ? new Date(value * 1000).toISOString() : ''
}

function clampProgress(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return null
  return Math.max(0, Math.min(100, Math.round(number)))
}

function noteTotal(entry) {
  return (Number(entry?.noteCount) || 0) + (Number(entry?.reviewCount) || 0) + (Number(entry?.bookmarkCount) || 0)
}

function buildCandidates(shelf, notebooks) {
  const byId = new Map()
  const shelfMap = new Map((shelf?.books ?? []).map((book) => [String(book.bookId), book]))

  for (const entry of notebooks?.books ?? []) {
    const book = entry?.book ?? {}
    const shelfBook = shelfMap.get(String(entry.bookId))
    const progress = clampProgress(entry.readingProgress)
    byId.set(String(entry.bookId), {
      bookId: String(entry.bookId),
      title: String(book.title ?? shelfBook?.title ?? ''),
      author: String(book.author ?? shelfBook?.author ?? ''),
      cover: String(book.cover ?? shelfBook?.cover ?? ''),
      deepLink: String(book.deepLink ?? shelfBook?.deepLink ?? ''),
      progress,
      notes: noteTotal(entry),
      lastTouched: timestampSeconds(entry.sort),
    })
  }

  for (const book of shelf?.books ?? []) {
    const id = String(book.bookId)
    if (byId.has(id)) continue
    byId.set(id, {
      bookId: id,
      title: String(book.title ?? ''),
      author: String(book.author ?? ''),
      cover: String(book.cover ?? ''),
      deepLink: String(book.deepLink ?? ''),
      progress: Number(book.finishReading) === 1 ? 100 : null,
      notes: 0,
      lastTouched: timestampSeconds(book.readUpdateTime),
    })
  }

  return [...byId.values()].filter((book) => book.title && book.cover)
}

async function selectRecent(shelf, notebooks, key) {
  const all = buildCandidates(shelf, notebooks)
    .sort((a, b) => b.lastTouched - a.lastTouched)
    .slice(0, 8)

  const missing = all.filter((book) => book.progress === null).slice(0, 3)
  await Promise.all(missing.map(async (book) => {
    try {
      const payload = await fetchProgress(book.bookId, key)
      book.progress = clampProgress(payload?.book?.progress)
      book.lastTouched = Math.max(book.lastTouched, timestampSeconds(payload?.book?.updateTime))
    } catch {
      book.progress = null
    }
  }))

  const ranked = all.sort((a, b) => b.lastTouched - a.lastTouched)
  const inProgress = ranked.filter((book) => book.progress !== null && book.progress > 0 && book.progress < 100)
  const pool = inProgress.length > 0 ? inProgress : ranked
  return pool.slice(0, 3).map((book) => ({
    bookId: book.bookId,
    title: book.title,
    author: book.author,
    cover: book.cover,
    deepLink: book.deepLink,
    progress: book.progress,
    notes: book.notes,
    lastReadAt: toIso(book.lastTouched),
  }))
}

function candidateScore(candidate) {
  const length = candidate.text.length
  let score = candidate.kind === 'thought' ? 28 : 0
  score += 46 - Math.min(46, Math.abs(length - 96) * 0.5)
  score += Math.max(0, 4 - candidate.bookRank) * 3
  const ageDays = Math.max(0, (Date.now() / 1000 - candidate.createTime) / 86400)
  score += Math.max(0, 10 - ageDays / 90)
  return score
}

async function selectNotes(notebooks, key) {
  const noteBooks = [...(notebooks?.books ?? [])]
    .filter((entry) => noteTotal(entry) > 0)
    .sort((a, b) => noteTotal(b) - noteTotal(a))
    .slice(0, 3)

  const results = await Promise.all(noteBooks.map(async (entry, rank) => {
    const book = entry?.book ?? {}
    const meta = {
      bookId: String(entry.bookId),
      bookTitle: String(book.title ?? ''),
      author: String(book.author ?? ''),
      deepLink: String(book.deepLink ?? ''),
      bookRank: rank,
    }
    const [bookmarks, reviews] = await Promise.all([
      fetchBookmarks(entry.bookId, key).catch(() => null),
      Number(entry.reviewCount) > 0 ? fetchMyReviews(entry.bookId, key).catch(() => null) : Promise.resolve(null),
    ])

    const candidates = []
    for (const [index, row] of (bookmarks?.updated ?? []).entries()) {
      const text = cleanText(row?.markText)
      if (!useful(text, 30, 240)) continue
      const createTime = timestampSeconds(row?.createTime)
      candidates.push({
        id: `${meta.bookId}-h-${index}`,
        kind: 'highlight',
        text,
        abstract: '',
        ...meta,
        createTime,
        date: toIso(createTime),
      })
    }
    for (const [index, row] of (reviews?.reviews ?? []).entries()) {
      const review = row?.review ?? {}
      const text = cleanText(review?.content)
      if (!useful(text, 12, 220)) continue
      const createTime = timestampSeconds(review?.createTime)
      candidates.push({
        id: `${meta.bookId}-t-${index}`,
        kind: 'thought',
        text,
        abstract: cleanText(review?.abstract),
        ...meta,
        createTime,
        date: toIso(createTime),
      })
    }
    return candidates
  }))

  const all = results.flat().filter((candidate) => candidate.bookTitle)
  for (const candidate of all) candidate.score = candidateScore(candidate)

  // Prefer variety: keep the strongest candidate from each book first.
  const perBook = new Map()
  for (const candidate of all.sort((a, b) => b.score - a.score)) {
    if (!perBook.has(candidate.bookId)) perBook.set(candidate.bookId, candidate)
  }

  const chosen = [...perBook.values()].sort((a, b) => b.score - a.score).slice(0, 3)

  const hasHighlight = chosen.some((candidate) => candidate.kind === 'highlight')
  const hasThought = chosen.some((candidate) => candidate.kind === 'thought')
  const replaceWorst = (replacement) => {
    if (!replacement) return
    if (chosen.some((candidate) => candidate.id === replacement.id)) return
    chosen.sort((a, b) => b.score - a.score)
    chosen.pop()
    chosen.push(replacement)
  }

  if (!hasHighlight) {
    replaceWorst(all.find((candidate) => candidate.kind === 'highlight' && !chosen.some((item) => item.id === candidate.id)))
  }
  if (!hasThought) {
    replaceWorst(all.find((candidate) => candidate.kind === 'thought' && !chosen.some((item) => item.id === candidate.id)))
  }

  if (chosen.length < 3) {
    for (const candidate of all.sort((a, b) => b.score - a.score)) {
      if (chosen.length >= 3) break
      if (!chosen.some((item) => item.id === candidate.id)) chosen.push(candidate)
    }
  }

  return chosen.sort((a, b) => b.score - a.score).slice(0, 3).map((candidate) => ({
    id: candidate.id,
    kind: candidate.kind,
    text: candidate.text,
    abstract: candidate.abstract,
    bookId: candidate.bookId,
    bookTitle: candidate.bookTitle,
    author: candidate.author,
    deepLink: candidate.deepLink,
    date: candidate.date,
  }))
}

export async function buildReading(key, options = {}) {
  const { force = false } = options
  const ttlMs = Math.max(60000, Number(options.ttlMs) || CACHE_TTL_MS)
  if (!force) {
    const cached = await readJsonCache(CACHE_NAME, ttlMs)
    if (cached) return { ...cached.value, cached: true, fetchedAt: cached.at }
  }

  try {
    const [shelf, notebooks] = await Promise.all([fetchShelf(key), fetchNotebooks(key)])
    const [recent, notes] = await Promise.all([
      selectRecent(shelf, notebooks, key),
      selectNotes(notebooks, key),
    ])
    const value = {
      recent,
      notes,
      notebookBooks: Number(notebooks.totalBookCount) || 0,
      noteBooks: Number(notebooks.totalNoteCount) || 0,
    }
    await writeJsonCache(CACHE_NAME, value)
    return { ...value, cached: false, fetchedAt: Date.now() }
  } catch (error) {
    const stale = await readJsonCache(CACHE_NAME, Infinity)
    if (stale) {
      return { ...stale.value, cached: true, stale: true, fetchedAt: stale.at, error: safeMessage(error) }
    }
    throw error
  }
}
