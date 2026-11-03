const RANGE_LABEL = { all: '全部', year: '本年', month: '本月', week: '本周' }

function fmtInt(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return '0'
  return Math.round(number).toLocaleString('en-US')
}

function cnDuration(seconds) {
  const totalMinutes = Math.max(0, Math.round((Number(seconds) || 0) / 60))
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours <= 0) return `${minutes} 分钟`
  return minutes > 0 ? `${fmtInt(hours)} 小时 ${minutes} 分钟` : `${fmtInt(hours)} 小时`
}

function hoursText(seconds) {
  const hours = (Number(seconds) || 0) / 3600
  if (hours >= 10) return `${hours.toFixed(1)} 小时`
  if (hours >= 1) return `${hours.toFixed(1)} 小时`
  const minutes = Math.round((Number(seconds) || 0) / 60)
  return `${minutes} 分钟`
}

function padHour(hour) {
  return String((hour + 24) % 24).padStart(2, '0')
}

function trendSentence(trend, range) {
  const active = (trend?.points ?? []).filter((point) => point.seconds > 0)
  if (active.length === 0) return ''
  const max = active.reduce((best, point) => (point.seconds > best.seconds ? point : best))
  const scope = RANGE_LABEL[range] ?? '全部'

  if (range === 'all') {
    const last = trend.points[trend.points.length - 1]
    let sentence = `${max.label} 年是记录中阅读最多的一年（${hoursText(max.seconds)}）`
    if (last && last.label !== max.label) {
      sentence += `，${last.label} 年为 ${hoursText(last.seconds)}`
    }
    return `${sentence}。`
  }
  if (range === 'year') return `${max.label}是${scope}阅读最多的月份（${hoursText(max.seconds)}）。`
  if (range === 'month') return `${max.label}是${scope}阅读最多的一天（${hoursText(max.seconds)}）。`
  return `${max.label}是${scope}阅读最多的一天（${hoursText(max.seconds)}）。`
}

function peakOf(hours, totalSeconds) {
  const items = hours?.items ?? []
  if (items.length === 0) return null
  const peak = items.reduce((best, item) => (item.seconds > best.seconds ? item : best), items[0])
  if (!peak || peak.seconds <= 0) return null
  const denominator = Number(totalSeconds) > 0 ? Number(totalSeconds) : hours.totalSeconds
  const share = denominator > 0 ? (peak.seconds / denominator) * 100 : 0
  return { ...peak, share }
}

/**
 * Build a concise, fully data-derived reading narrative. Objective facts and
 * inferred observations are kept in separate fields so the UI can label them.
 */
export function buildSummary({ range, stats, categories, hours, trend, topBooks }) {
  const label = RANGE_LABEL[range] ?? '全部'
  const generatedAt = Date.now()

  if (!stats || stats.totalSeconds <= 0) {
    return {
      narrative: `${label}还没有新的阅读记录。图表保持空状态，已有的书籍与笔记仍可在下方查看。`,
      objective: [`${label}暂无有效阅读记录`],
      inference: [],
      topics: [],
      source: 'local',
      generatedAt,
    }
  }

  const objective = []
  objective.push(`${range === 'all' ? '累计' : label}阅读 ${cnDuration(stats.totalSeconds)}`)
  if (stats.readDays > 0) objective.push(`有效阅读 ${fmtInt(stats.readDays)} 天`)
  if (stats.booksRead > 0) {
    objective.push(`读过 ${fmtInt(stats.booksRead)} 本${stats.booksFinished > 0 ? `，读完 ${fmtInt(stats.booksFinished)} 本` : ''}`)
  }
  if (stats.notes > 0) objective.push(`记录 ${fmtInt(stats.notes)} 条笔记`)

  const sentences = []
  const items = categories?.items ?? []
  if (items.length > 0) {
    const first = items[0]
    const second = items[1]
    sentences.push(
      `阅读重心落在${first.title}（${first.percent}%）${second ? `与${second.title}（${second.percent}%）` : ''}，${
        items.length >= 3 ? `其次是${items[2].title}` : '主题相对集中'
      }。`,
    )
  }

  const trendText = trendSentence(trend, range)
  if (trendText) sentences.push(trendText)

  const peak = peakOf(hours, stats.totalSeconds)
  if (peak) {
    sentences.push(
      `你最常在 ${padHour(peak.hour)}:00–${padHour(peak.hour + 1)}:00 进入阅读，这个时段占${range === 'all' ? '累计' : label}时长的 ${Math.round(peak.share)}%。`,
    )
  }

  if (typeof stats.compare === 'number' && Number.isFinite(stats.compare)) {
    const change = Math.round(Math.abs(stats.compare) * 100)
    if (change >= 1) {
      sentences.push(`较上一周期${stats.compare >= 0 ? '增长' : '下降'} ${change}%。`)
    }
  }

  if (stats.booksRead > 0 && stats.notes > 0) {
    const density = stats.notes / stats.booksRead
    if (density >= 1) {
      sentences.push(`平均每读一本书记下约 ${Math.round(density)} 条笔记。`)
    }
  }

  const inference = sentences.slice(0, 4)
  const narrative = inference.join('')

  return {
    narrative: narrative || `${label}的阅读数据还不足以形成稳定的偏好判断。`,
    objective,
    inference,
    topics: items.slice(0, 3).map((item) => item.title),
    source: 'local',
    generatedAt,
  }
}

export { RANGE_LABEL, cnDuration, hoursText, fmtInt, padHour }
