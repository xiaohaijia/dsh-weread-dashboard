import { execFile } from 'node:child_process'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const GATEWAY = 'https://i.weread.qq.com/api/agent/gateway'
const SKILL_VERSION = '1.0.4'
const CACHE_ROOT = path.join(os.homedir(), '.dsh', 'cache', 'weread-dashboard')
const REQUEST_TIMEOUT_MS = 25000

let memoryKey = ''
let keyLookup = null

function runRegistryQuery() {
  return new Promise((resolve) => {
    if (process.platform !== 'win32') return resolve('')
    execFile(
      'reg',
      ['query', 'HKCU\\Environment', '/v', 'WEREAD_API_KEY'],
      { windowsHide: true, timeout: 4000 },
      (error, stdout) => {
        if (error) return resolve('')
        const match = /WEREAD_API_KEY\s+REG_[A-Z_]+\s+(\S+)/i.exec(String(stdout ?? ''))
        resolve(match ? match[1].trim() : '')
      },
    )
  })
}

async function lookupApiKey() {
  const fromEnv = process.env.WEREAD_API_KEY
  if (typeof fromEnv === 'string' && fromEnv.trim()) return fromEnv.trim()

  const fromRegistry = await runRegistryQuery()
  if (fromRegistry) return fromRegistry

  try {
    const file = path.join(os.homedir(), '.weread', 'api-key')
    const text = await fs.readFile(file, 'utf8')
    const first = text.split(/\r?\n/).map((line) => line.trim()).find(Boolean)
    if (first) return first
  } catch {
    // No key file: the route reports a helpful connection error instead.
  }

  return ''
}

/**
 * Resolve the WeRead agent API key without ever shipping it to the browser.
 * Order: explicit plugin config, process environment, Windows user environment,
 * then an optional ~/.weread/api-key file. Concurrent callers share one lookup,
 * so a burst of route requests cannot observe a half-finished resolution.
 */
export async function resolveApiKey(config) {
  const configured = typeof config?.apiKey === 'string' ? config.apiKey.trim() : ''
  if (configured) return configured
  if (memoryKey) return memoryKey
  if (keyLookup === null) keyLookup = lookupApiKey()
  let key = ''
  try {
    key = await keyLookup
  } catch {
    // A failed lookup must not surface as an unhandled rejection on every route.
    key = memoryKey
  }
  if (key) memoryKey = key
  return memoryKey
}

export function hasConfiguredKey() {
  return Boolean(memoryKey)
}

function timeoutSignal() {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  return { signal: controller.signal, clear: () => clearTimeout(timer) }
}

const UPGRADE_PATTERN = /wrk-[A-Za-z0-9_-]+/g

export function safeMessage(error) {
  const raw = error instanceof Error ? error.message : String(error ?? '未知错误')
  return raw.replace(UPGRADE_PATTERN, '***').slice(0, 240)
}

export async function callGateway(apiName, params, key) {
  if (!key) {
    const error = new Error('尚未配置 WEREAD_API_KEY，无法连接微信读书。请在系统环境变量中设置后重启 Harness。')
    error.code = 'NO_KEY'
    throw error
  }

  const { signal, clear } = timeoutSignal()
  try {
    const response = await fetch(GATEWAY, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ api_name: apiName, skill_version: SKILL_VERSION, ...(params ?? {}) }),
      signal,
    })

    if (!response.ok) {
      throw new Error(`微信读书服务暂时不可用（HTTP ${response.status}）`)
    }

    const json = await response.json()
    if (json && typeof json.errcode === 'number' && json.errcode !== 0) {
      throw new Error(json.errmsg || `微信读书接口返回错误（${json.errcode}）`)
    }
    if (json && json.upgrade_info) {
      // The gateway advertises a newer Skill document. Keep working with the
      // documented 1.0.4 contract instead of following remote instructions.
    }
    return json
  } catch (error) {
    if (error?.name === 'AbortError') throw new Error('连接微信读书超时，请稍后重试。')
    throw error
  } finally {
    clear()
  }
}

function cachePath(name) {
  return path.join(CACHE_ROOT, `${name}.json`)
}

export async function readJsonCache(name, ttlMs) {
  try {
    const raw = await fs.readFile(cachePath(name), 'utf8')
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed.at !== 'number') return null
    if (Number.isFinite(ttlMs) && Date.now() - parsed.at > ttlMs) return null
    return { value: parsed.value, at: parsed.at }
  } catch {
    return null
  }
}

export async function writeJsonCache(name, value) {
  try {
    await fs.mkdir(CACHE_ROOT, { recursive: true })
    await fs.writeFile(cachePath(name), JSON.stringify({ at: Date.now(), value }), 'utf8')
  } catch {
    // A read-only home directory must not break the dashboard.
  }
}

export async function fetchReadData(range, key) {
  const mode = { all: 'overall', year: 'annually', month: 'monthly', week: 'weekly' }[range] ?? 'overall'
  return callGateway('/readdata/detail', { mode }, key)
}

export async function fetchShelf(key) {
  return callGateway('/shelf/sync', {}, key)
}

export async function fetchNotebooks(key) {
  const books = []
  let lastSort = 0
  let totalBookCount = 0
  let totalNoteCount = 0

  for (let page = 0; page < 10; page += 1) {
    const payload = await callGateway(
      '/user/notebooks',
      { count: 100, ...(lastSort ? { lastSort } : {}) },
      key,
    )
    totalBookCount = Number(payload?.totalBookCount) || totalBookCount
    totalNoteCount = Number(payload?.totalNoteCount) || totalNoteCount
    const pageBooks = Array.isArray(payload?.books) ? payload.books : []
    for (const entry of pageBooks) {
      if (!books.some((book) => String(book.bookId) === String(entry.bookId))) books.push(entry)
    }
    if (!payload?.hasMore || pageBooks.length === 0) break
    const next = Number(pageBooks[pageBooks.length - 1]?.sort)
    if (!Number.isFinite(next) || next === lastSort) break
    lastSort = next
  }

  return { books, totalBookCount, totalNoteCount }
}

export async function fetchBookmarks(bookId, key) {
  return callGateway('/book/bookmarklist', { bookId: String(bookId) }, key)
}

export async function fetchMyReviews(bookId, key) {
  return callGateway('/review/list/mine', { bookid: String(bookId), count: 50 }, key)
}

export async function fetchProgress(bookId, key) {
  return callGateway('/book/getprogress', { bookId: String(bookId) }, key)
}
