import { createHash } from 'node:crypto'
import { readJsonCache, writeJsonCache } from './weread.js'

const AI_TIMEOUT_MS = 60000
const MAX_CHARS = 900
const PROMPT_VERSION = 4

function round(value, digits = 1) {
  const factor = 10 ** digits
  return Math.round((Number(value) || 0) * factor) / factor
}

function rangeStart(range) {
  const now = new Date()
  if (range === 'year') return new Date(now.getFullYear(), 0, 1)
  if (range === 'month') return new Date(now.getFullYear(), now.getMonth(), 1)
  if (range === 'week') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7))
    return start
  }
  return null
}

function inScope(iso, range) {
  if (range === 'all') return true
  const start = rangeStart(range)
  if (!start) return true
  const date = new Date(iso)
  return Number.isFinite(date.getTime()) && date >= start
}

function scopedReading(range, reading) {
  return {
    recent: (reading?.recent ?? []).filter((book) => inScope(book.lastReadAt, range)),
    notes: (reading?.notes ?? []).filter((note) => inScope(note.date, range)),
  }
}

function fingerprintOf(dashboard, reading) {
  const scoped = scopedReading(dashboard?.range, reading)
  const signature = {
    version: PROMPT_VERSION,
    stats: {
      total: dashboard?.stats?.totalSeconds,
      days: dashboard?.stats?.readDays,
      books: dashboard?.stats?.booksRead,
      finished: dashboard?.stats?.booksFinished,
      notes: dashboard?.stats?.notes,
    },
    range: dashboard?.range,
    trend: (dashboard?.trend?.points ?? []).map((point) => [point.label, point.seconds]),
    categories: (dashboard?.categories?.items ?? []).map((item) => [item.title, item.seconds]),
    hours: (dashboard?.hours?.items ?? []).map((item) => item.seconds),
    topBooks: (dashboard?.topBooks ?? []).slice(0, 6).map((book) => [book.title, book.seconds]),
    recent: scoped.recent.map((book) => [book.title, book.progress]),
    notes: scoped.notes.map((note) => [note.bookTitle, note.text.slice(0, 36)]),
  }
  return createHash('sha1').update(JSON.stringify(signature)).digest('hex').slice(0, 16)
}

function buildContext(dashboard, reading) {
  const stats = dashboard.stats
  const peak = dashboard.hours?.peakHour
  const scoped = scopedReading(dashboard.range, reading)
  return {
    scope: dashboard.rangeLabel,
    totals: {
      readingHours: round(stats.totalSeconds / 3600),
      readingDays: stats.readDays,
      booksRead: stats.booksRead,
      booksFinished: stats.booksFinished,
      notes: stats.notes,
      averageMinutesPerReadingDay: Math.round(stats.avgSecondsPerDay / 60),
    },
    categories: (dashboard.categories?.items ?? []).map((item) => ({
      name: item.title,
      percent: item.percent,
      books: item.books,
      hours: round(item.seconds / 3600),
    })),
    timeOfDay: peak === null || peak === undefined
      ? null
      : {
          peakWindow: `${String(peak).padStart(2, '0')}:00-${String((peak + 1) % 24).padStart(2, '0')}:00`,
          peakHours: round(dashboard.hours.peakSeconds / 3600),
          distribution: (dashboard.hours.items ?? []).map((item) => round(item.seconds / 3600)),
        },
    trend: (dashboard.trend?.points ?? []).map((point) => ({
      label: point.full || point.label,
      hours: round(point.seconds / 3600),
    })),
    topBooks: (dashboard.topBooks ?? []).slice(0, 6).map((book) => ({
      title: book.title,
      hours: round(book.seconds / 3600),
    })),
    recentBooks: scoped.recent.map((book) => ({
      title: book.title,
      progress: book.progress,
    })),
    notes: scoped.notes.map((note) => ({
      book: note.bookTitle,
      kind: note.kind,
      text: note.text.slice(0, 120),
    })),
  }
}

function buildPrompt(context) {
  return `下面是这位读者在微信读书上的真实阅读数据（JSON）。请写一段 120 到 160 字的中文阅读总结，分两段，每段不超过两句话。

第一段：用最有信息量的两三项具体数字概括阅读状态（时长、天数、书本、笔记）。
第二段：给出 1 到 2 条基于数据的阅读洞察（分类偏好、阅读时段、趋势、书籍或笔记主题），使用「可能」「倾向于」「看得出」等推断措辞。

要求：
- 请以第二人称「你」称呼读者，不要写「这位读者」。
- 只使用 JSON 中能支持的事实，不要编造书名、数字或事件。
- 不要提及作者姓名；书名必须逐字引用，不要改写。
- 不要使用列表、标题或 Markdown，只输出两段正文。
- 语气克制、准确，像杂志编辑，不要堆砌数字，不要写套话。
- 如果数据中某个维度为空，就不要提它。

数据：${JSON.stringify(context)}`
}

function cleanAiText(value) {
  return String(value ?? '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*]\s+/gm, '')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]+/g, ' ')
    .trim()
    .slice(0, MAX_CHARS)
}

export function createAiSummaryService(ctx, config) {
  const enabled = config?.aiSummary !== false
  const jobs = new Map()
  const states = new Map()

  function selection() {
    try {
      const value = ctx.get?.('agentDefaultModel')?.currentSelection?.()
      if (value?.provider && value?.model) return value
    } catch {
      // Optional service: fall back to the local summary.
    }
    return null
  }

  function stateFor(range) {
    return states.get(range) ?? { status: enabled ? 'idle' : 'disabled' }
  }

  async function run(range, dashboard, reading, fingerprint, chosen) {
    const llm = ctx.get?.('llm')
    if (!llm) {
      states.set(range, { status: 'failed', error: 'AI 模型服务不可用', generatedAt: Date.now() })
      return
    }

    const prompt = buildPrompt(buildContext(dashboard, reading))
    try {
      let text = ''
      const chunks = llm.stream({
        provider: chosen.provider,
        model: chosen.model,
        system: '你是一位克制、准确的阅读数据分析师。只输出中文正文，不输出 Markdown。',
        messages: [{ role: 'user', content: [{ type: 'text', text: prompt }] }],
        reasoningEffort: 'low',
        maxTokens: 1600,
        temperature: 0.55,
        signal: AbortSignal.timeout(AI_TIMEOUT_MS),
      })
      for await (const chunk of chunks) {
        if (chunk.type === 'text-delta') text += chunk.text
        if (chunk.type === 'finish' && chunk.reason?.kind === 'error') {
          throw new Error(chunk.reason.failure?.message || '模型生成失败')
        }
      }
      const clean = cleanAiText(text)
      if (!clean) throw new Error('模型没有返回内容')
      const value = {
        fingerprint,
        text: clean,
        model: chosen.model,
        provider: chosen.provider,
        generatedAt: Date.now(),
      }
      await writeJsonCache(`ai-summary-${range}`, value)
      states.set(range, { status: 'ready', ...value })
    } catch (error) {
      states.set(range, {
        status: 'failed',
        fingerprint,
        error: String(error?.message ?? '模型生成失败').slice(0, 180),
        generatedAt: Date.now(),
      })
    }
  }

  async function ensure(range, dashboard, reading, options = {}) {
    if (!enabled) return { status: 'disabled' }
    if (!dashboard || dashboard.stats.totalSeconds <= 0) return { status: 'empty' }

    const chosen = selection()
    if (!chosen) return { status: 'disabled', error: '未配置可用的 AI 模型' }

    const fingerprint = fingerprintOf(dashboard, reading)
    const current = states.get(range)
    if (current && current.fingerprint === fingerprint && current.status === 'pending') {
      return current
    }
    if (!options.force && current && current.fingerprint === fingerprint && current.status === 'ready') {
      return current
    }
    if (
      !options.force
      && current
      && current.fingerprint === fingerprint
      && current.status === 'failed'
      && Date.now() - Number(current.generatedAt || 0) < 60000
    ) {
      return current
    }
    if (!options.force) {
      const cached = await readJsonCache(`ai-summary-${range}`, Infinity)
      if (cached?.value?.fingerprint === fingerprint && cached.value.text) {
        const state = {
          status: 'ready',
          fingerprint,
          text: cached.value.text,
          model: cached.value.model,
          provider: cached.value.provider,
          generatedAt: cached.value.generatedAt,
        }
        states.set(range, state)
        return state
      }
    }

    if (jobs.has(fingerprint)) return { status: 'pending', fingerprint }

    states.set(range, { status: 'pending', fingerprint, generatedAt: Date.now() })
    const job = run(range, dashboard, reading, fingerprint, chosen).finally(() => jobs.delete(fingerprint))
    jobs.set(fingerprint, job)
    return states.get(range)
  }

  return { ensure, stateFor }
}
