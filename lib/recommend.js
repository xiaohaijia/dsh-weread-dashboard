import { callGateway, readJsonCache, safeMessage, writeJsonCache } from './weread.js'

const CACHE_NAME = 'recommendations-v1'
const CACHE_TTL_MS = 30 * 60 * 1000

function pickReason(book, categories, authors) {
  const ownReason = String(book?.reason ?? '').trim()
  if (ownReason) return ownReason

  const category = String(book?.category ?? '')
  const matchedCategory = categories.find((item) => item && category.includes(item))
  if (matchedCategory) return `与你常读的「${matchedCategory}」同路`

  const author = String(book?.author ?? '')
  if (authors.some((name) => name && author.includes(name))) return '你读过这位作者的书'
  return '基于你的阅读记录'
}

export async function buildRecommendations(key, dashboard, options = {}) {
  const { force = false } = options
  const ttlMs = Math.max(60000, Number(options.ttlMs) || CACHE_TTL_MS)

  if (!force) {
    const cached = await readJsonCache(CACHE_NAME, ttlMs)
    if (cached) return { ...cached.value, fetchedAt: cached.at, stale: false }
  }

  try {
    const payload = await callGateway('/book/recommend', { count: 12 }, key)
    const categories = (dashboard?.categories?.items ?? [])
      .map((item) => item.title)
      .filter((title) => title && title !== '其他' && title !== '未分类')
    const authors = (dashboard?.topBooks ?? []).map((book) => book.author).filter(Boolean)
    const seen = new Set()
    const items = []

    for (const book of payload?.books ?? []) {
      const bookId = String(book?.bookId ?? '')
      const title = String(book?.title ?? '')
      if (!bookId || !title || seen.has(bookId)) continue
      seen.add(bookId)
      items.push({
        bookId,
        title,
        author: String(book?.author ?? ''),
        cover: String(book?.cover ?? ''),
        deepLink: String(book?.deepLink ?? ''),
        category: String(book?.category ?? ''),
        reason: pickReason(book, categories, authors),
      })
    }

    const value = { items: items.slice(0, 12), fetchedAt: Date.now() }
    await writeJsonCache(CACHE_NAME, value)
    return { ...value, stale: false }
  } catch (error) {
    const stale = await readJsonCache(CACHE_NAME, Infinity)
    if (stale) return { ...stale.value, fetchedAt: stale.at, stale: true, error: safeMessage(error) }
    throw error
  }
}
