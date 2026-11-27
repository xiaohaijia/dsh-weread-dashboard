window.__ModuleLoader__.load({
  id: 'dsh-weread-dashboard',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useMemo, useRef, useCallback } = React

    const PANEL_ID = 'weread-dashboard'
    const NS = 'wereadDashboard'
    const API = '/weread-dashboard/api'

    const ZH = {
      nav: '微信读书工作台',
      brand: '微信读书工作台',
      title: '微信读书工作台',
      subtitle: '让每一次阅读，都留下可追溯的成长。',
      'filter.all': '全部',
      'filter.year': '本年',
      'filter.month': '本月',
      'filter.week': '本周',
      'filter.label': '阅读时间范围',
      'connection.connected': '微信读书 · 已连接',
      'connection.cached': '微信读书 · 缓存数据',
      'connection.off': '微信读书 · 未连接',
      'sync.last': '最后同步',
      'sync.now': '同步数据',
      'sync.doing': '同步中',
      'sync.done': '已更新',
      'kpi.time': '累计阅读时长',
      'kpi.timeRange': '阅读时长',
      'kpi.days': '有效阅读天数',
      'kpi.books': '读过的书',
      'kpi.notes': '个人笔记',
      'kpi.avg': '阅读日均 {n} 分钟',
      'kpi.years': '合计约 {n} 年',
      'kpi.finished': '读完 {n} 本',
      'kpi.fromBooks': '来自 {n} 本书',
      'kpi.notesSub': '划线 · 想法 · 书签',
      'trend.title': '阅读趋势',
      'trend.year': '阅读时长 · 按年统计',
      'trend.month': '阅读时长 · 按月统计',
      'trend.day': '阅读时长 · 按日统计',
      'trend.empty': '这个时间段还没有阅读记录',
      'category.title': '阅读分类分布',
      'category.sub': '按阅读时长占比',
      'category.empty': '暂无分类数据',
      'category.total': '共 {n}',
      'hours.title': '阅读时段偏好',
      'hours.sub': '24 小时阅读分布',
      'hours.peak': '峰值 {range} · {n}',
      'hours.empty': '暂无时段数据',
      'calendar.title': '阅读日历',
      'calendar.sub': '每一天的阅读痕迹',
      'calendar.partial': '部分月份未加载',
      'calendar.days': '阅读 {n} 天',
      'calendar.streak': '最长连续 {n} 天',
      'calendar.total': '共 {n}',
      'calendar.empty': '暂时没有日历数据',
      'calendar.less': '少',
      'calendar.more': '多',
      'calendar.noRead': '未阅读',
      'recommend.title': '为你推荐',
      'recommend.sub': '根据你的阅读轨迹',
      'recommend.more': '换一批',
      'recommend.empty': '暂时没有合适的推荐',
      'recommend.source': '来自微信读书个性化推荐',
      'summary.title': 'AI 阅读总结',
      'summary.badge': '数据推断',
      'summary.aiBadge': 'AI 生成',
      'summary.inference': '推断',
      'summary.objective': '客观数据',
      'summary.topics': '关注主题',
      'summary.updated': '由阅读数据自动归纳 · 推断仅供参考',
      'summary.aiUpdated': '由 {model} 基于真实数据生成 · 推断仅供参考',
      'recent.title': '最近在读',
      'recent.sub': '继续上一次的阅读',
      'recent.empty': '暂无阅读中的书',
      'recent.progress': '已读 {n}%',
      'recent.reading': '在读',
      'notes.title': '值得回顾的笔记',
      'notes.sub': '从你的划线与想法中挑选',
      'notes.empty': '还没有可回顾的笔记',
      'notes.highlight': '划线',
      'notes.thought': '想法',
      'error.title': '暂时读不到微信读书数据',
      'error.retry': '重试',
      'error.stale': '当前显示的是上次缓存的数据',
      'loading': '正在整理阅读数据',
      'footer.note': '数据来自微信读书 · 本机缓存 · AI 总结由模型生成',
    }

    const EN = {
      nav: 'WeRead Workspace',
      brand: 'WeRead Workspace',
      title: 'WeRead Workspace',
      subtitle: 'Every reading session leaves a trace of growth.',
      'filter.all': 'All',
      'filter.year': 'Year',
      'filter.month': 'Month',
      'filter.week': 'Week',
      'filter.label': 'Reading period',
      'connection.connected': 'WeRead · Connected',
      'connection.cached': 'WeRead · Cached',
      'connection.off': 'WeRead · Offline',
      'sync.last': 'Last synced',
      'sync.now': 'Sync',
      'sync.doing': 'Syncing',
      'sync.done': 'Updated',
      'kpi.time': 'Total reading time',
      'kpi.timeRange': 'Reading time',
      'kpi.days': 'Reading days',
      'kpi.books': 'Books read',
      'kpi.notes': 'Notes',
      'kpi.avg': '{n} min / reading day',
      'kpi.years': 'About {n} years',
      'kpi.finished': '{n} finished',
      'kpi.fromBooks': 'From {n} books',
      'kpi.notesSub': 'Highlights · thoughts · bookmarks',
      'trend.title': 'Reading trend',
      'trend.year': 'Reading time · by year',
      'trend.month': 'Reading time · by month',
      'trend.day': 'Reading time · by day',
      'trend.empty': 'No reading in this period yet',
      'category.title': 'Reading categories',
      'category.sub': 'Share of reading time',
      'category.empty': 'No category data',
      'category.total': '{n} total',
      'hours.title': 'Time of day',
      'hours.sub': '24-hour reading rhythm',
      'hours.peak': 'Peak {range} · {n}',
      'hours.empty': 'No time-of-day data',
      'calendar.title': 'Reading calendar',
      'calendar.sub': 'A trace of every day',
      'calendar.partial': 'Some months did not load',
      'calendar.days': '{n} reading days',
      'calendar.streak': '{n}-day streak',
      'calendar.total': '{n} total',
      'calendar.empty': 'No calendar data yet',
      'calendar.less': 'Less',
      'calendar.more': 'More',
      'calendar.noRead': 'No reading',
      'recommend.title': 'For you',
      'recommend.sub': 'From your reading trail',
      'recommend.more': 'Refresh',
      'recommend.empty': 'No recommendations yet',
      'recommend.source': 'Personalised by WeRead',
      'summary.title': 'AI reading summary',
      'summary.badge': 'Data inference',
      'summary.aiBadge': 'AI generated',
      'summary.inference': 'Inference',
      'summary.objective': 'Facts',
      'summary.topics': 'Themes',
      'summary.updated': 'Summarised from reading data · inferences are indicative',
      'summary.aiUpdated': 'Generated by {model} from real data · inferences are indicative',
      'recent.title': 'Currently reading',
      'recent.sub': 'Pick up where you left off',
      'recent.empty': 'No book in progress',
      'recent.progress': '{n}% read',
      'recent.reading': 'Reading',
      'notes.title': 'Notes worth revisiting',
      'notes.sub': 'Chosen from your highlights and thoughts',
      'notes.empty': 'No notes to revisit yet',
      'notes.highlight': 'Highlight',
      'notes.thought': 'Thought',
      'error.title': 'Cannot reach WeRead right now',
      'error.retry': 'Retry',
      'error.stale': 'Showing the last cached data',
      'loading': 'Gathering reading data',
      'footer.note': 'Data from WeRead · cached locally · AI summary generated by a model',
    }

    const RANGE_KEYS = ['all', 'year', 'month', 'week']

    function fmtInt(value) {
      const number = Number(value)
      if (!Number.isFinite(number)) return '0'
      return Math.round(number).toLocaleString('en-US')
    }

    function pad2(value) {
      return String(value).padStart(2, '0')
    }

    function durationParts(seconds) {
      const total = Math.max(0, Math.round((Number(seconds) || 0) / 60))
      const hours = Math.floor(total / 60)
      const minutes = total % 60
      return { hours, minutes: minutes === 60 ? 0 : minutes }
    }

    function fmtSpan(seconds) {
      const total = Math.max(0, Math.round((Number(seconds) || 0) / 60))
      const hours = Math.floor(total / 60)
      const minutes = total % 60
      if (hours > 0 && minutes > 0) return `${fmtInt(hours)} 小时 ${minutes} 分钟`
      if (hours > 0) return `${fmtInt(hours)} 小时`
      return `${minutes} 分钟`
    }

    function fmtHoursShort(seconds) {
      const total = Math.max(0, Number(seconds) || 0)
      if (total <= 0) return '0 分钟'
      const hours = total / 3600
      if (hours >= 10) return `${Math.round(hours)} 小时`
      if (hours >= 1) return `${hours.toFixed(1)} 小时`
      return `${Math.max(1, Math.round(total / 60))} 分钟`
    }

    function chartValue(seconds) {
      const hours = (Number(seconds) || 0) / 3600
      if (hours >= 10) return `${Math.round(hours)}h`
      if (hours >= 1) return `${hours.toFixed(1)}h`
      return `${Math.max(1, Math.round((Number(seconds) || 0) / 60))}m`
    }

    function axisHours(hours) {
      if (hours === 0) return '0'
      if (hours < 1) return `${Math.round(hours * 60)}m`
      return `${Number.isInteger(hours) ? hours : hours.toFixed(1)}h`
    }

    function niceStep(hours) {
      const steps = [0.5, 1, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 100, 125, 150, 200, 250, 300, 400, 500]
      const target = Math.max(0.25, hours / 4)
      for (const step of steps) if (step >= target) return step
      return Math.ceil(target / 100) * 100
    }

    function fmtSync(value) {
      const date = new Date(Number(value) || 0)
      if (!Number.isFinite(date.getTime()) || date.getTime() <= 0) return '—'
      return `${date.getMonth() + 1}月${date.getDate()}日 ${pad2(date.getHours())}:${pad2(date.getMinutes())}`
    }

    function fmtNoteDate(value) {
      const date = new Date(value)
      if (!Number.isFinite(date.getTime())) return ''
      return `${date.getFullYear()}.${pad2(date.getMonth() + 1)}.${pad2(date.getDate())}`
    }

    function openLink(event, url) {
      if (!url) {
        event.preventDefault()
        return
      }
      event.preventDefault()
      window.open(url, '_blank', 'noopener,noreferrer')
    }

    function useMeasure() {
      const ref = useRef(null)
      const [width, setWidth] = useState(0)
      useEffect(() => {
        const node = ref.current
        if (!node || typeof ResizeObserver === 'undefined') return undefined
        const observer = new ResizeObserver((entries) => {
          const entry = entries[0]
          if (entry) setWidth(Math.max(0, Math.round(entry.contentRect.width)))
        })
        observer.observe(node)
        setWidth(Math.max(0, Math.round(node.getBoundingClientRect().width)))
        return () => observer.disconnect()
      }, [])
      return [ref, width]
    }

    function smoothPath(points) {
      if (!points.length) return ''
      if (points.length === 1) return `M${points[0].x},${points[0].y}`
      let path = `M${points[0].x},${points[0].y}`
      for (let index = 0; index < points.length - 1; index += 1) {
        const p0 = points[index - 1] ?? points[index]
        const p1 = points[index]
        const p2 = points[index + 1]
        const p3 = points[index + 2] ?? p2
        const c1x = p1.x + (p2.x - p0.x) / 6
        const c1y = p1.y + (p2.y - p0.y) / 6
        const c2x = p2.x - (p3.x - p1.x) / 6
        const c2y = p2.y - (p3.y - p1.y) / 6
        path += ` C${c1x},${c1y} ${c2x},${c2y} ${p2.x},${p2.y}`
      }
      return path
    }

    const ICONS = {
      clock: ['M12 7v5l3 2', 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z'],
      calendar: ['M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Z'],
      book: ['M4 5.5A6.5 6.5 0 0 1 12 8v12a6.5 6.5 0 0 0-8-2.5v-12Z', 'M20 5.5A6.5 6.5 0 0 0 12 8v12a6.5 6.5 0 0 1 8-2.5v-12Z'],
      pen: ['M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z', 'M13.5 7.5l3 3'],
      refresh: ['M20 11a8 8 0 1 0-2.3 6.1', 'M20 5v6h-6'],
      arrow: ['M5 12h14', 'M13 6l6 6-6 6'],
      spark: ['M12 3l1.5 5.2L19 10l-5.5 1.8L12 17l-1.5-5.2L5 10l5.5-1.8L12 3Z'],
    }

    function Icon({ name, size = 18, className = '' }) {
      const paths = ICONS[name] ?? ICONS.book
      return h(
        'svg',
        {
          viewBox: '0 0 24 24',
          width: size,
          height: size,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.6,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          className,
          'aria-hidden': 'true',
        },
        paths.map((d, index) => h('path', { key: index, d })),
      )
    }

    function BrandMark({ size = 30 }) {
      return h(
        'svg',
        { viewBox: '0 0 32 32', width: size, height: size, fill: 'none', 'aria-hidden': 'true', className: 'wrd-logo' },
        h('path', {
          d: 'M4 7.5C8.6 6 13 6.6 16 9.2v16.3c-3-2.6-7.4-3.2-12-1.7V7.5Z',
          stroke: 'currentColor',
          strokeWidth: 1.5,
          strokeLinejoin: 'round',
        }),
        h('path', {
          d: 'M28 7.5C23.4 6 19 6.6 16 9.2v16.3c3-2.6 7.4-3.2 12-1.7V7.5Z',
          stroke: 'currentColor',
          strokeWidth: 1.5,
          strokeLinejoin: 'round',
        }),
        h('path', { d: 'M16 10v15', stroke: 'currentColor', strokeWidth: 1.2, opacity: 0.45 }),
      )
    }

    function Cover({ src, alt, className, fallback, title }) {
      const [failed, setFailed] = useState(false)
      useEffect(() => setFailed(false), [src])
      if (!src || failed) {
        return h('div', { className: `${className} wrd-cover-fallback`, 'aria-hidden': 'true' }, fallback ?? '书')
      }
      return h('img', {
        className,
        src: `${API}/cover?url=${encodeURIComponent(src)}`,
        alt: alt || title || '',
        loading: 'lazy',
        referrerPolicy: 'no-referrer',
        onError: () => setFailed(true),
      })
    }

    function EmptyState({ text }) {
      return h(
        'div',
        { className: 'wrd-empty' },
        h('span', { className: 'wrd-empty-line' }),
        h('span', null, text),
      )
    }

    function CardHead({ title, sub, aside }) {
      return h(
        'header',
        { className: 'wrd-card-head' },
        h(
          'div',
          { className: 'wrd-card-heading' },
          h('h2', { className: 'wrd-card-title' }, title),
          sub ? h('p', { className: 'wrd-card-sub' }, sub) : null,
        ),
        aside ?? null,
      )
    }

    function TrendChart({ trend, t }) {
      const [ref, width] = useMeasure()
      const [hover, setHover] = useState(null)
      useEffect(() => setHover(null), [trend])
      const gradientId = useMemo(() => `wrdg${Math.random().toString(36).slice(2, 9)}`, [])
      const points = trend?.points ?? []
      const W = Math.max(320, width || 480)
      const H = 232
      const margin = { left: 42, right: 12, top: 32, bottom: 30 }
      const innerW = Math.max(40, W - margin.left - margin.right)
      const innerH = H - margin.top - margin.bottom
      const maxSeconds = points.reduce((max, point) => Math.max(max, Number(point.seconds) || 0), 0)
      const stepHours = niceStep(maxSeconds / 3600)
      const topHours = stepHours * 4
      const yOf = (seconds) => margin.top + innerH - ((Number(seconds) || 0) / 3600 / topHours) * innerH
      const xOf = (index) => (points.length <= 1 ? margin.left + innerW / 2 : margin.left + (index * innerW) / (points.length - 1))
      const plotted = points.map((point, index) => ({ x: xOf(index), y: yOf(point.seconds) }))
      const linePath = smoothPath(plotted)
      const areaPath = plotted.length
        ? `${linePath} L${plotted[plotted.length - 1].x},${margin.top + innerH} L${plotted[0].x},${margin.top + innerH} Z`
        : ''
      const peakIndex = maxSeconds > 0
        ? points.reduce((best, point, index) => (point.seconds > points[best].seconds ? index : best), 0)
        : -1
      const peak = peakIndex >= 0 ? plotted[peakIndex] : null
      const peakPoint = peakIndex >= 0 ? points[peakIndex] : null
      const showEvery = points.length > 14 ? Math.ceil(points.length / 7) : 1

      const handleMove = (event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        if (!rect.width || points.length === 0) return
        const px = ((event.clientX - rect.left) / rect.width) * W
        const ratio = points.length <= 1 ? 0 : (px - margin.left) / innerW
        const index = Math.max(0, Math.min(points.length - 1, Math.round(ratio * (points.length - 1))))
        setHover(index)
      }

      const active = hover !== null ? points[hover] : null
      const activePoint = hover !== null ? plotted[hover] : null

      return h(
        'div',
        { className: 'wrd-chart-wrap', ref, style: { height: H } },
        maxSeconds <= 0
          ? h(
              'div',
              { className: 'wrd-chart-empty' },
              h('span', { className: 'wrd-empty-line' }),
              h('span', null, t('trend.empty')),
            )
          : h(
              React.Fragment,
              null,
              h(
                'svg',
                {
                  viewBox: `0 0 ${W} ${H}`,
                  width: '100%',
                  height: H,
                  className: 'wrd-plot',
                  role: 'img',
                  'aria-label': t('trend.title'),
                },
                h(
                  'defs',
                  null,
                  h(
                    'linearGradient',
                    { id: gradientId, x1: '0', y1: '0', x2: '0', y2: '1' },
                    h('stop', { offset: '0%', stopColor: '#526D55', stopOpacity: '0.16' }),
                    h('stop', { offset: '62%', stopColor: '#526D55', stopOpacity: '0.05' }),
                    h('stop', { offset: '100%', stopColor: '#526D55', stopOpacity: '0' }),
                  ),
                ),
                Array.from({ length: 5 }, (_, index) => {
                  const value = stepHours * (4 - index)
                  const y = margin.top + (innerH / 4) * index
                  return h(
                    React.Fragment,
                    { key: `grid-${index}` },
                    h('line', {
                      x1: margin.left,
                      x2: W - margin.right,
                      y1: y,
                      y2: y,
                      stroke: '#EDEAE2',
                      strokeDasharray: index === 4 ? 'none' : '2 5',
                    }),
                    h(
                      'text',
                      { x: margin.left - 10, y: y + 4, textAnchor: 'end', className: 'wrd-axis' },
                      axisHours(value),
                    ),
                  )
                }),
                h('path', { d: areaPath, fill: `url(#${gradientId})` }),
                h('path', {
                  d: linePath,
                  fill: 'none',
                  stroke: '#526D55',
                  strokeWidth: 1.7,
                  strokeLinecap: 'round',
                  strokeLinejoin: 'round',
                }),
                points.map((point, index) => {
                  const labelVisible = index % showEvery === 0 || index === points.length - 1
                  if (!labelVisible) return null
                  return h(
                    'text',
                    {
                      key: `x-${point.key}-${index}`,
                      x: xOf(index),
                      y: H - 8,
                      textAnchor: 'middle',
                      className: 'wrd-axis',
                    },
                    point.label,
                  )
                }),
                peak ? h('circle', { cx: peak.x, cy: peak.y, r: 3.6, fill: '#FBFAF7', stroke: '#526D55', strokeWidth: 1.8 }) : null,
                activePoint ? h('line', { x1: activePoint.x, x2: activePoint.x, y1: margin.top, y2: margin.top + innerH, stroke: '#B9C4B4', strokeDasharray: '2 4' }) : null,
                activePoint ? h('circle', { cx: activePoint.x, cy: activePoint.y, r: 4.5, fill: '#526D55', stroke: '#FBFAF7', strokeWidth: 2 }) : null,
                h('rect', {
                  x: margin.left,
                  y: margin.top,
                  width: innerW,
                  height: innerH,
                  fill: 'transparent',
                  style: { pointerEvents: 'all' },
                  onMouseMove: handleMove,
                  onMouseLeave: () => setHover(null),
                }),
              ),
              peak && hover === null
                ? h(
                    'div',
                    {
                      className: 'wrd-peak',
                      style: {
                        left: `${peak.x}px`,
                        top: `${peak.y < 70 ? peak.y + 14 : peak.y - 10}px`,
                        transform: peak.y < 70 ? 'translate(-50%, 0)' : 'translate(-50%, -100%)',
                      },
                    },
                    h('span', { className: 'wrd-peak-label' }, peakPoint.label),
                    h('span', { className: 'wrd-peak-dot' }, '·'),
                    h('span', null, chartValue(peakPoint.seconds)),
                  )
                : null,
              active && activePoint
                ? h(
                    'div',
                    {
                      className: 'wrd-tip',
                      style: {
                        left: `${Math.max(64, Math.min(W - 64, activePoint.x))}px`,
                        top: `${activePoint.y - 12}px`,
                      },
                    },
                    h('div', { className: 'wrd-tip-label' }, active.full),
                    h('div', { className: 'wrd-tip-value' }, fmtSpan(active.seconds)),
                  )
                : null,
            ),
      )
    }

    function CategoryChart({ categories, booksRead, t }) {
      const [active, setActive] = useState(null)
      const items = categories?.items ?? []
      useEffect(() => setActive(null), [categories])
      const size = 172
      const radius = 66
      const center = size / 2
      const circumference = 2 * Math.PI * radius
      const gap = 3
      let running = 0
      const segments = items.map((item, index) => {
        const length = (item.percent / 100) * circumference
        const segment = { ...item, index, length, offset: running }
        running += length
        return segment
      })
      const current = active !== null ? items[active] : null

      if (items.length === 0) return h(EmptyState, { text: t('category.empty') })

      return h(
        'div',
        { className: 'wrd-cat-body' },
        h(
          'div',
          { className: 'wrd-donut-wrap' },
          h(
            'svg',
            { viewBox: `0 0 ${size} ${size}`, className: 'wrd-donut', role: 'img', 'aria-label': t('category.title') },
            h('circle', { cx: center, cy: center, r: radius, fill: 'none', stroke: '#EFECE4', strokeWidth: 17 }),
            segments.map((segment) =>
              h('circle', {
                key: segment.title,
                cx: center,
                cy: center,
                r: radius,
                fill: 'none',
                stroke: segment.color,
                strokeWidth: active === segment.index ? 21 : 17,
                strokeDasharray: `${Math.max(0.6, segment.length - gap)} ${circumference}`,
                strokeDashoffset: -segment.offset,
                transform: `rotate(-90 ${center} ${center})`,
                opacity: active === null || active === segment.index ? 1 : 0.42,
                onMouseEnter: () => setActive(segment.index),
                onMouseLeave: () => setActive(null),
                style: { transition: 'stroke-width .18s ease, opacity .18s ease' },
              }),
            ),
          ),
          h(
            'div',
            { className: 'wrd-donut-center' },
            h('span', { className: 'wrd-donut-num' }, current ? `${current.percent}%` : fmtInt(booksRead)),
            h('span', { className: 'wrd-donut-unit' }, current ? current.title : '本'),
          ),
        ),
        h(
          'div',
          { className: 'wrd-legend' },
          items.map((item, index) =>
            h(
              'div',
              {
                key: item.title,
                className: `wrd-legend-row${active === index ? ' is-active' : ''}`,
                onMouseEnter: () => setActive(index),
                onMouseLeave: () => setActive(null),
              },
              h('span', { className: 'wrd-legend-dot', style: { background: item.color } }),
              h('span', { className: 'wrd-legend-name' }, item.title),
              h('span', { className: 'wrd-legend-pct' }, `${item.percent}%`),
            ),
          ),
        ),
        h(
          'div',
          { className: 'wrd-cat-foot' },
          current
            ? `${current.title} · ${fmtHoursShort(current.seconds)} · ${current.books} 本`
            : t('category.total', { n: fmtHoursShort(categories.totalSeconds) }),
        ),
      )
    }

    function HoursChart({ hours, t }) {
      const [ref, width] = useMeasure()
      const [active, setActive] = useState(null)
      const items = hours?.items ?? []
      const W = Math.max(260, width || 320)
      const H = 196
      const margin = { left: 4, right: 4, top: 14, bottom: 26 }
      const innerW = W - margin.left - margin.right
      const innerH = H - margin.top - margin.bottom
      const maxSeconds = items.reduce((max, item) => Math.max(max, item.seconds), 0)
      const slot = innerW / 24
      const barWidth = Math.max(3, Math.min(9, slot * 0.56))
      const baseline = margin.top + innerH
      const activeItem = active !== null ? items[active] : null
      const activeX = active !== null ? margin.left + slot * (active + 0.5) : 0

      if (items.length === 0) return h(EmptyState, { text: t('hours.empty') })

      return h(
        'div',
        { className: 'wrd-chart-wrap wrd-hours-wrap', ref, style: { height: H } },
        maxSeconds <= 0
          ? h(
              'div',
              { className: 'wrd-chart-empty' },
              h('span', { className: 'wrd-empty-line' }),
              h('span', null, t('hours.empty')),
            )
          : h(
              React.Fragment,
              null,
              h(
                'svg',
                { viewBox: `0 0 ${W} ${H}`, width: '100%', height: H, role: 'img', 'aria-label': t('hours.title') },
                [0.33, 0.66].map((ratio, index) =>
                  h('line', {
                    key: `hgrid-${index}`,
                    x1: margin.left,
                    x2: W - margin.right,
                    y1: margin.top + innerH * ratio,
                    y2: margin.top + innerH * ratio,
                    stroke: '#EDEAE2',
                    strokeDasharray: '2 5',
                  }),
                ),
                items.map((item, index) => {
                  const height = Math.max(item.seconds > 0 ? 2 : 1, (item.seconds / maxSeconds) * innerH)
                  const x = margin.left + slot * (index + 0.5) - barWidth / 2
                  const isPeak = item.seconds === maxSeconds && maxSeconds > 0
                  const opacity = item.seconds <= 0
                    ? 0.12
                    : isPeak
                      ? 0.96
                      : 0.22 + 0.55 * (item.seconds / maxSeconds)
                  return h('rect', {
                    key: `bar-${item.hour}`,
                    x,
                    y: baseline - height,
                    width: barWidth,
                    height,
                    rx: Math.min(2, barWidth / 2),
                    fill: '#526D55',
                    opacity: active === index ? 1 : opacity,
                    onMouseEnter: () => setActive(index),
                    onMouseLeave: () => setActive(null),
                    style: { transition: 'opacity .16s ease' },
                  })
                }),
                h('line', {
                  x1: margin.left,
                  x2: W - margin.right,
                  y1: baseline,
                  y2: baseline,
                  stroke: '#E9E7E0',
                }),
                Array.from({ length: 6 }, (_, index) => {
                  const hour = index * 4
                  const x = margin.left + slot * (hour + 0.5)
                  return h(
                    'text',
                    { key: `hour-${hour}`, x, y: H - 8, textAnchor: 'middle', className: 'wrd-axis' },
                    `${hour}时`,
                  )
                }),
                activeItem
                  ? h('line', {
                      x1: activeX,
                      x2: activeX,
                      y1: margin.top,
                      y2: baseline,
                      stroke: '#B9C4B4',
                      strokeDasharray: '2 4',
                    })
                  : null,
              ),
              activeItem
                ? h(
                    'div',
                    {
                      className: 'wrd-tip',
                      style: {
                        left: `${Math.max(58, Math.min(W - 58, activeX))}px`,
                        top: `${Math.max(28, baseline - (activeItem.seconds / maxSeconds) * innerH - 10)}px`,
                      },
                    },
                    h('div', { className: 'wrd-tip-label' }, `${pad2(activeItem.hour)}:00–${pad2((activeItem.hour + 1) % 24)}:00`),
                    h('div', { className: 'wrd-tip-value' }, fmtSpan(activeItem.seconds)),
                  )
                : null,
            ),
      )
    }

    function CalendarHeatmap({ data, t }) {
      const [ref, width] = useMeasure()
      const [hover, setHover] = useState(null)
      const year = data.year
      const now = new Date()
      const lastDate = year === now.getFullYear()
        ? new Date(year, now.getMonth(), now.getDate())
        : new Date(year, 11, 31)
      const startMonday = new Date(year, 0, 1)
      startMonday.setDate(startMonday.getDate() - ((startMonday.getDay() + 6) % 7))

      const weeks = []
      for (let cursor = new Date(startMonday); cursor <= lastDate; cursor.setDate(cursor.getDate() + 7)) {
        const days = []
        for (let index = 0; index < 7; index += 1) {
          const day = new Date(cursor)
          day.setDate(cursor.getDate() + index)
          days.push(day)
        }
        weeks.push(days)
      }

      const W = Math.max(300, width || 620)
      const labelWidth = 18
      const gap = 3
      const available = W - labelWidth - 4
      const cell = Math.max(4, Math.min(14, (available - (weeks.length - 1) * gap) / weeks.length))
      const step = cell + gap
      const top = 16
      const H = top + 7 * step + 2
      const dayMap = new Map((data.days ?? []).map((item) => [item.date, item.seconds]))
      const colors = ['#EFECE4', '#E1E8DC', '#C4D0BD', '#9EB298', '#758D70', '#526D55']

      const levelOf = (seconds) => {
        if (seconds <= 0) return 0
        if (seconds < 900) return 1
        if (seconds < 1800) return 2
        if (seconds < 3600) return 3
        if (seconds < 7200) return 4
        return 5
      }

      const monthLabels = []
      let lastLabelWeek = -10
      for (let month = 0; month < 12; month += 1) {
        const first = new Date(year, month, 1)
        const weekIndex = Math.round((first - startMonday) / (7 * 86400000))
        if (weekIndex < 0 || weekIndex >= weeks.length) continue
        if (weekIndex - lastLabelWeek < 3) continue
        monthLabels.push({ month, x: labelWidth + weekIndex * step })
        lastLabelWeek = weekIndex
      }

      const weekdayRows = [[0, '一'], [2, '三'], [4, '五'], [6, '日']]
      const hoverDate = hover ? new Date(`${hover.date}T12:00:00`) : null
      const hoverLabel = hoverDate
        ? `${hoverDate.getMonth() + 1}月${hoverDate.getDate()}日 · 周${['日', '一', '二', '三', '四', '五', '六'][hoverDate.getDay()]}`
        : ''

      return h(
        'div',
        { className: 'wrd-cal-plot', ref },
        h(
          'svg',
          {
            viewBox: `0 0 ${W} ${H}`,
            width: '100%',
            height: H,
            className: 'wrd-cal-svg',
            role: 'img',
            'aria-label': `${year} ${t('calendar.title')}`,
          },
          monthLabels.map((label) =>
            h('text', { key: `month-${label.month}`, x: label.x, y: 9, className: 'wrd-cal-label' }, `${label.month + 1}月`),
          ),
          weekdayRows.map(([row, text]) =>
            h(
              'text',
              {
                key: `weekday-${row}`,
                x: labelWidth - 5,
                y: top + row * step + cell * 0.78,
                textAnchor: 'end',
                className: 'wrd-cal-label',
              },
              text,
            ),
          ),
          weeks.flatMap((days, column) =>
            days.map((date, row) => {
              if (date < new Date(year, 0, 1) || date > lastDate) return null
              const key = `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
              if (!dayMap.has(key)) return null
              const seconds = dayMap.get(key) ?? 0
              const x = labelWidth + column * step
              const y = top + row * step
              return h('rect', {
                key,
                x,
                y,
                width: cell,
                height: cell,
                rx: Math.min(2, cell / 3),
                fill: colors[levelOf(seconds)],
                onMouseEnter: () => setHover({ date: key, seconds, x: x + cell / 2, y, row }),
                onMouseLeave: () => setHover(null),
                style: { cursor: 'default' },
              })
            }),
          ),
        ),
        hover
          ? h(
              'div',
              {
                className: 'wrd-tip',
                style: {
                  left: `${Math.max(60, Math.min(W - 60, hover.x))}px`,
                  top: `${hover.row < 2 ? hover.y + cell + 4 : hover.y - 4}px`,
                  transform: hover.row < 2 ? 'translate(-50%, 0)' : 'translate(-50%, -100%)',
                },
              },
              h('div', { className: 'wrd-tip-label' }, hoverLabel),
              h('div', { className: 'wrd-tip-value' }, hover.seconds > 0 ? fmtSpan(hover.seconds) : t('calendar.noRead')),
            )
          : null,
        h(
          'div',
          { className: 'wrd-cal-legend' },
          h('span', null, t('calendar.less')),
          colors.slice(1).map((color) => h('span', { key: color, className: 'wrd-cal-swatch', style: { background: color } })),
          h('span', null, t('calendar.more')),
        ),
      )
    }

    function CalendarCard({ data, loading, error, year, years, onYearChange, t }) {
      const current = data && data.year === year ? data : null
      return h(
        'section',
        { className: `wrd-card wrd-calendar${loading && current ? ' is-dim' : ''}`, 'aria-label': t('calendar.title') },
        h(CardHead, {
          title: t('calendar.title'),
          sub: `${year} · ${t('calendar.sub')}${current?.partial ? ` · ${t('calendar.partial')}` : ''}`,
          aside: h(
            'div',
            { className: 'wrd-years', role: 'group', 'aria-label': t('calendar.title') },
            years.map((value) =>
              h(
                'button',
                {
                  key: value,
                  type: 'button',
                  className: 'wrd-year',
                  'aria-pressed': value === year ? 'true' : 'false',
                  onClick: () => onYearChange(value),
                },
                String(value),
              ),
            ),
          ),
        }),
        current
          ? h(
              'div',
              { className: 'wrd-cal-stats' },
              h('span', { className: 'wrd-cal-stat' }, t('calendar.days', { n: fmtInt(current.activeDays) })),
              h('span', { className: 'wrd-cal-stat' }, t('calendar.streak', { n: fmtInt(current.longestStreak) })),
              h('span', { className: 'wrd-cal-stat' }, t('calendar.total', { n: fmtHoursShort(current.totalSeconds) })),
            )
          : null,
        loading && !current
          ? h('div', { className: 'wrd-cal-skeleton' }, h('div', { className: 'wrd-skel', style: { height: 118, width: '100%', borderRadius: 8 } }))
          : current
            ? h(CalendarHeatmap, { key: current.year, data: current, t })
            : h(EmptyState, { text: error || t('calendar.empty') }),
      )
    }

    function RecommendCard({ data, loading, error, t }) {
      const items = data?.items ?? []
      const [batch, setBatch] = useState(0)
      useEffect(() => setBatch(0), [data?.fetchedAt])
      const size = 3
      const visible = items.length > 0
        ? Array.from({ length: Math.min(size, items.length) }, (_, index) => items[(batch * size + index) % items.length])
        : []
      const canRotate = items.length > size

      return h(
        'section',
        { className: `wrd-card wrd-recommend${loading && items.length ? ' is-dim' : ''}`, 'aria-label': t('recommend.title') },
        h(CardHead, {
          title: t('recommend.title'),
          sub: t('recommend.sub'),
          aside: canRotate
            ? h(
                'button',
                { type: 'button', className: 'wrd-textbtn', onClick: () => setBatch((value) => value + 1) },
                h(Icon, { name: 'refresh', size: 12 }),
                h('span', null, t('recommend.more')),
              )
            : null,
        }),
        loading && items.length === 0
          ? h(
              'div',
              { className: 'wrd-rec-skeleton' },
              [0, 1, 2].map((row) =>
                h(
                  'div',
                  { key: row, className: 'wrd-rec-skeleton-row' },
                  h('div', { className: 'wrd-skel wrd-skel-rec' }),
                  h(
                    'div',
                    { className: 'wrd-rec-skeleton-lines' },
                    h('div', { className: 'wrd-skel', style: { height: 11, width: '78%' } }),
                    h('div', { className: 'wrd-skel', style: { height: 9, width: '46%', marginTop: 7 } }),
                    h('div', { className: 'wrd-skel', style: { height: 8, width: '60%', marginTop: 6 } }),
                  ),
                ),
              ),
            )
          : visible.length === 0
            ? h(EmptyState, { text: t('recommend.empty') })
            : h(
                'div',
                { className: 'wrd-rec-list' },
                visible.map((book) =>
                  h(
                    'a',
                    {
                      key: book.bookId,
                      className: 'wrd-rec',
                      href: book.deepLink || undefined,
                      onClick: (event) => openLink(event, book.deepLink),
                      target: book.deepLink ? '_blank' : undefined,
                      rel: 'noreferrer',
                      title: book.title,
                    },
                    h(Cover, { src: book.cover, alt: book.title, className: 'wrd-rec-cover', fallback: book.title.slice(0, 1), title: book.title }),
                    h(
                      'div',
                      { className: 'wrd-rec-main' },
                      h('div', { className: 'wrd-rec-title' }, book.title),
                      h('div', { className: 'wrd-rec-author' }, book.author || '—'),
                      h('div', { className: 'wrd-rec-reason' }, book.reason),
                    ),
                  ),
                ),
              ),
        h('div', { className: 'wrd-rec-foot' }, error ? '' : t('recommend.source')),
      )
    }

    function Kpi({ icon, label, value, unit, sub }) {
      return h(
        'div',
        { className: 'wrd-kpi' },
        h('div', { className: 'wrd-kpi-label' }, h(Icon, { name: icon, size: 15, className: 'wrd-kpi-icon' }), h('span', null, label)),
        h('div', { className: 'wrd-kpi-value' }, value, unit ? h('span', { className: 'wrd-unit' }, unit) : null),
        h('div', { className: 'wrd-kpi-sub' }, sub),
      )
    }

    function SummaryCard({ summary, t, ai }) {
      const aiText = ai?.text || ''
      return h(
        'section',
        { className: 'wrd-card wrd-summary', 'aria-label': t('summary.title') },
        h(CardHead, {
          title: t('summary.title'),
          sub: aiText ? t('summary.aiUpdated', { model: ai?.model || 'AI' }) : t('summary.updated'),
          aside: h('span', { className: `wrd-badge${aiText ? ' is-ai' : ''}` }, aiText ? t('summary.aiBadge') : t('summary.badge')),
        }),
        h(
          'div',
          { className: 'wrd-summary-body' },
          h(
            'p',
            { className: 'wrd-summary-text' },
            h('span', { className: 'wrd-tag' }, t('summary.inference')),
            aiText || summary?.narrative || '',
          ),
          summary?.topics?.length
            ? h(
                'div',
                { className: 'wrd-topics' },
                summary.topics.map((topic) => h('span', { key: topic, className: 'wrd-topic' }, topic)),
              )
            : null,
          h(
            'div',
            { className: 'wrd-facts' },
            h('div', { className: 'wrd-facts-label' }, t('summary.objective')),
            h(
              'div',
              { className: 'wrd-facts-list' },
              (summary?.objective ?? []).map((fact, index) => h('span', { key: `${fact}-${index}`, className: 'wrd-fact' }, fact)),
            ),
          ),
        ),
      )
    }

    function RecentCard({ reading, t, loading, error }) {
      const books = reading?.recent ?? []
      const hero = books[0]
      const rest = books.slice(1, 3)

      return h(
        'section',
        { className: 'wrd-card wrd-recent', 'aria-label': t('recent.title') },
        h(CardHead, { title: t('recent.title'), sub: t('recent.sub') }),
        loading && books.length === 0
          ? h('div', { className: 'wrd-card-skeleton' }, h('div', { className: 'wrd-skel wrd-skel-cover' }), h('div', { className: 'wrd-skel-lines' }, h('div', { className: 'wrd-skel', style: { height: 20, width: '74%' } }), h('div', { className: 'wrd-skel', style: { height: 11, width: '46%', marginTop: 10 } }), h('div', { className: 'wrd-skel', style: { height: 3, width: '100%', marginTop: 28 } })))
          : !hero
            ? h(EmptyState, { text: error || t('recent.empty') })
            : h(
                React.Fragment,
                null,
                h(
                  'a',
                  {
                    className: 'wrd-feature',
                    href: hero.deepLink || undefined,
                    onClick: (event) => openLink(event, hero.deepLink),
                    target: hero.deepLink ? '_blank' : undefined,
                    rel: 'noreferrer',
                    title: hero.title,
                  },
                  h(Cover, { src: hero.cover, alt: hero.title, className: 'wrd-cover', fallback: hero.title.slice(0, 1), title: hero.title }),
                  h(
                    'div',
                    { className: 'wrd-feature-main' },
                    h('h3', { className: 'wrd-feature-title' }, hero.title),
                    h('p', { className: 'wrd-feature-author' }, hero.author || '—'),
                    h(
                      'div',
                      { className: 'wrd-progress' },
                      h(
                        'div',
                        { className: 'wrd-progress-track' },
                        hero.progress !== null && hero.progress !== undefined
                          ? h('div', { className: 'wrd-progress-fill', style: { width: `${Math.max(2, Math.min(100, hero.progress))}%` } })
                          : null,
                      ),
                      h(
                        'span',
                        { className: 'wrd-progress-num' },
                        hero.progress !== null && hero.progress !== undefined ? t('recent.progress', { n: hero.progress }) : t('recent.reading'),
                      ),
                    ),
                  ),
                ),
                rest.length
                  ? h(
                      'div',
                      { className: 'wrd-mini-list' },
                      rest.map((book) =>
                        h(
                          'a',
                          {
                            key: book.bookId,
                            className: 'wrd-mini',
                            href: book.deepLink || undefined,
                            onClick: (event) => openLink(event, book.deepLink),
                            target: book.deepLink ? '_blank' : undefined,
                            rel: 'noreferrer',
                            title: book.title,
                          },
                          h(Cover, { src: book.cover, alt: book.title, className: 'wrd-mini-cover', fallback: book.title.slice(0, 1), title: book.title }),
                          h(
                            'div',
                            { className: 'wrd-mini-main' },
                            h('div', { className: 'wrd-mini-title' }, book.title),
                            h(
                              'div',
                              { className: 'wrd-mini-meta' },
                              h('span', { className: 'wrd-mini-author' }, book.author || '—'),
                              book.progress !== null && book.progress !== undefined
                                ? h('span', { className: 'wrd-mini-progress' }, `${book.progress}%`)
                                : null,
                            ),
                            h(
                              'div',
                              { className: 'wrd-mini-bar' },
                              book.progress !== null && book.progress !== undefined
                                ? h('span', { style: { width: `${Math.max(2, Math.min(100, book.progress))}%` } })
                                : null,
                            ),
                          ),
                        ),
                      ),
                    )
                  : null,
              ),
      )
    }

    function NotesCard({ reading, t, loading, error }) {
      const notes = reading?.notes ?? []
      const [index, setIndex] = useState(0)
      useEffect(() => {
        if (index >= notes.length) setIndex(0)
      }, [notes.length, index])
      const note = notes[index]

      return h(
        'section',
        { className: 'wrd-card wrd-notes', 'aria-label': t('notes.title') },
        h(CardHead, { title: t('notes.title'), sub: t('notes.sub') }),
        loading && notes.length === 0
          ? h('div', { className: 'wrd-notes-skeleton' }, [0, 1, 2, 3].map((line) => h('div', { key: line, className: 'wrd-skel', style: { height: 13, width: line === 3 ? '58%' : '100%', marginTop: line === 0 ? 18 : 11 } })))
          : !note
            ? h(EmptyState, { text: error || t('notes.empty') })
            : h(
                React.Fragment,
                null,
                h(
                  'div',
                  { className: 'wrd-note-body' },
                  h('div', { className: 'wrd-quote-mark', 'aria-hidden': 'true' }, '“'),
                  h(
                    'a',
                    {
                      className: 'wrd-quote-link',
                      href: note.deepLink || undefined,
                      onClick: (event) => openLink(event, note.deepLink),
                      target: note.deepLink ? '_blank' : undefined,
                      rel: 'noreferrer',
                    },
                    h('p', { className: 'wrd-quote' }, note.text),
                  ),
                  h(
                    'div',
                    { className: 'wrd-quote-src' },
                    h('span', { className: 'wrd-kind' }, note.kind === 'thought' ? t('notes.thought') : t('notes.highlight')),
                    h('span', { className: 'wrd-quote-book' }, `《${note.bookTitle}》`),
                    note.author ? h('span', { className: 'wrd-quote-author' }, note.author) : null,
                    note.date ? h('span', { className: 'wrd-quote-date' }, fmtNoteDate(note.date)) : null,
                  ),
                ),
                notes.length > 1
                  ? h(
                      'div',
                      { className: 'wrd-dots', role: 'group', 'aria-label': t('notes.title') },
                      notes.map((item, dotIndex) =>
                        h('button', {
                          key: item.id,
                          type: 'button',
                          className: 'wrd-dot-btn',
                          'aria-current': dotIndex === index ? 'true' : 'false',
                          'aria-label': `${dotIndex + 1} / ${notes.length}`,
                          onClick: () => setIndex(dotIndex),
                        }),
                      ),
                    )
                  : null,
              ),
      )
    }

    function TopBar({ t, connected, cached, syncedAt, syncing, onSync, notice }) {
      return h(
        'div',
        { className: 'wrd-topbar' },
        h(
          'div',
          { className: 'wrd-brand' },
          h(BrandMark, null),
          h('span', { className: 'wrd-brand-name' }, t('brand')),
        ),
        h(
          'div',
          { className: 'wrd-top-actions' },
          h(
            'span',
            { className: 'wrd-conn' },
            h('span', { className: `wrd-dot${connected ? (cached ? ' warn' : '') : ' off'}` }),
            h('span', null, connected ? (cached ? t('connection.cached') : t('connection.connected')) : t('connection.off')),
          ),
          h('span', { className: 'wrd-synced' }, `${t('sync.last')} ${fmtSync(syncedAt)}`),
          h(
            'button',
            {
              type: 'button',
              className: `wrd-iconbtn${syncing ? ' is-syncing' : ''}`,
              onClick: onSync,
              disabled: syncing,
              title: syncing ? t('sync.doing') : t('sync.now'),
              'aria-label': syncing ? t('sync.doing') : t('sync.now'),
            },
            h(Icon, { name: 'refresh', size: 16, className: syncing ? 'wrd-spin' : '' }),
          ),
          notice ? h('span', { className: 'wrd-notice', role: 'status' }, notice) : null,
        ),
      )
    }

    function Filters({ t, range, onChange, busy }) {
      return h(
        'div',
        { className: `wrd-filters${busy ? ' is-busy' : ''}`, role: 'tablist', 'aria-label': t('filter.label') },
        RANGE_KEYS.map((key) =>
          h(
            'button',
            {
              key,
              type: 'button',
              role: 'tab',
              className: 'wrd-filter',
              'aria-selected': range === key ? 'true' : 'false',
              onClick: () => onChange(key),
            },
            t(`filter.${key}`),
          ),
        ),
      )
    }

    function SkeletonPage({ t }) {
      return h(
        'div',
        { className: 'wrd-page' },
        h('style', null, CSS),
        h(
          'div',
          { className: 'wrd-scroll' },
          h(
            'div',
            { className: 'wrd-inner' },
            h(
              'div',
              { className: 'wrd-topbar' },
              h('div', { className: 'wrd-brand' }, h(BrandMark, null), h('span', { className: 'wrd-brand-name' }, t('brand'))),
              h('div', { className: 'wrd-skel', style: { width: 190, height: 18 } }),
            ),
            h(
              'div',
              { className: 'wrd-hero' },
              h('div', { className: 'wrd-skel', style: { width: 260, height: 13 } }),
              h('div', { className: 'wrd-skel', style: { width: 250, height: 38, borderRadius: 999 } }),
            ),
            h(
              'div',
              { className: 'wrd-kpis' },
              [0, 1, 2, 3].map((item) =>
                h('div', { key: item, className: 'wrd-kpi' }, h('div', { className: 'wrd-skel', style: { width: 96, height: 12 } }), h('div', { className: 'wrd-skel', style: { width: 140, height: 44, marginTop: 18 } }), h('div', { className: 'wrd-skel', style: { width: 80, height: 10, marginTop: 14 } })),
              ),
            ),
            h(
              'div',
              { className: 'wrd-grid wrd-grid-3' },
              [0, 1, 2].map((item) => h('div', { key: item, className: 'wrd-card wrd-chart-card' }, h('div', { className: 'wrd-skel', style: { width: 110, height: 16 } }), h('div', { className: 'wrd-skel', style: { width: 150, height: 10, marginTop: 10 } }), h('div', { className: 'wrd-skel', style: { width: '100%', height: 190, marginTop: 28, borderRadius: 10 } }))),
            ),
          ),
        ),
        h('span', { className: 'wrd-sr' }, t('loading')),
      )
    }

    function ErrorPage({ t, message, onRetry }) {
      return h(
        'div',
        { className: 'wrd-page' },
        h('style', null, CSS),
        h(
          'div',
          { className: 'wrd-scroll' },
          h(
            'div',
            { className: 'wrd-inner' },
            h(
              'div',
              { className: 'wrd-topbar' },
              h('div', { className: 'wrd-brand' }, h(BrandMark, null), h('span', { className: 'wrd-brand-name' }, t('brand'))),
              h('span', { className: 'wrd-conn' }, h('span', { className: 'wrd-dot off' }), t('connection.off')),
            ),
            h(
              'div',
              { className: 'wrd-error' },
              h('div', { className: 'wrd-error-mark' }, '!'),
              h('h1', { className: 'wrd-error-title' }, t('error.title')),
              h('p', { className: 'wrd-error-text' }, message || ''),
              h('button', { type: 'button', className: 'wrd-btn', onClick: onRetry }, t('error.retry')),
            ),
          ),
        ),
      )
    }

    function Dashboard({ t }) {
      const [range, setRange] = useState('all')
      const [dashboard, setDashboard] = useState(null)
      const [reading, setReading] = useState(null)
      const [loading, setLoading] = useState(true)
      const [switching, setSwitching] = useState(false)
      const [syncing, setSyncing] = useState(false)
      const [error, setError] = useState('')
      const [notice, setNotice] = useState('')
      const [readingLoading, setReadingLoading] = useState(true)
      const [readingError, setReadingError] = useState('')
      const [readingKey, setReadingKey] = useState(0)
      const [ai, setAi] = useState(null)
      const currentYear = useMemo(() => new Date().getFullYear(), [])
      const calendarYears = useMemo(() => [currentYear, currentYear - 1, currentYear - 2], [currentYear])
      const [calendarYear, setCalendarYear] = useState(currentYear)
      const [calendar, setCalendar] = useState(null)
      const [calendarLoading, setCalendarLoading] = useState(true)
      const [calendarError, setCalendarError] = useState('')
      const [recommend, setRecommend] = useState(null)
      const [recommendLoading, setRecommendLoading] = useState(true)
      const [recommendError, setRecommendError] = useState('')
      const calendarSeq = useRef(0)
      const recommendSeq = useRef(0)
      const noticeTimer = useRef(null)
      const mounted = useRef(true)
      const rangeRef = useRef(range)

      useEffect(() => {
        rangeRef.current = range
      }, [range])

      useEffect(() => {
        mounted.current = true
        return () => {
          mounted.current = false
          if (noticeTimer.current) clearTimeout(noticeTimer.current)
        }
      }, [])

      const flashNotice = useCallback((text) => {
        setNotice(text)
        if (noticeTimer.current) clearTimeout(noticeTimer.current)
        noticeTimer.current = setTimeout(() => {
          if (mounted.current) setNotice('')
        }, 2400)
      }, [])

      const loadDashboard = useCallback(async (nextRange, signal) => {
        const response = await fetch(`${API}/dashboard?range=${encodeURIComponent(nextRange)}`, {
          cache: 'no-store',
          credentials: 'same-origin',
          signal,
        })
        const json = await response.json().catch(() => null)
        if (!response.ok) throw new Error(json?.error || `请求失败（${response.status}）`)
        if (!json?.ok) throw new Error(json?.error || '阅读数据暂时不可用')
        return json.data
      }, [])

      const loadReading = useCallback(async (signal) => {
        const response = await fetch(`${API}/reading`, {
          cache: 'no-store',
          credentials: 'same-origin',
          signal,
        })
        const json = await response.json().catch(() => null)
        if (!response.ok) throw new Error(json?.error || `请求失败（${response.status}）`)
        if (!json?.ok) throw new Error(json?.error || '书籍与笔记暂时不可用')
        return json.data
      }, [])

      const loadCalendar = useCallback(async (year, force = false) => {
        const sequence = calendarSeq.current + 1
        calendarSeq.current = sequence
        setCalendarLoading(true)
        setCalendarError('')
        try {
          const response = await fetch(`${API}/calendar?year=${year}${force ? '&force=1' : ''}`, {
            cache: 'no-store',
            credentials: 'same-origin',
          })
          const json = await response.json().catch(() => null)
          if (sequence !== calendarSeq.current) return
          if (!response.ok || !json?.ok) throw new Error(json?.error || `请求失败（${response.status}）`)
          setCalendar(json.data)
        } catch (reason) {
          if (sequence !== calendarSeq.current) return
          setCalendarError(reason?.message ? String(reason.message) : '')
        } finally {
          if (sequence === calendarSeq.current) setCalendarLoading(false)
        }
      }, [])

      const loadRecommend = useCallback(async (force = false) => {
        const sequence = recommendSeq.current + 1
        recommendSeq.current = sequence
        setRecommendLoading(true)
        setRecommendError('')
        try {
          const response = await fetch(`${API}/recommendations${force ? '?force=1' : ''}`, {
            cache: 'no-store',
            credentials: 'same-origin',
          })
          const json = await response.json().catch(() => null)
          if (sequence !== recommendSeq.current) return
          if (!response.ok || !json?.ok) throw new Error(json?.error || `请求失败（${response.status}）`)
          setRecommend(json.data)
        } catch (reason) {
          if (sequence !== recommendSeq.current) return
          setRecommendError(reason?.message ? String(reason.message) : '')
        } finally {
          if (sequence === recommendSeq.current) setRecommendLoading(false)
        }
      }, [])

      useEffect(() => {
        const controller = new AbortController()
        let alive = true
        setError('')
        if (!dashboard) setLoading(true)
        else setSwitching(true)

        loadDashboard(range, controller.signal)
          .then((data) => {
            if (!alive) return
            setDashboard(data)
            setError(data?.error ? String(data.error) : '')
            setLoading(false)
            setSwitching(false)
          })
          .catch((reason) => {
            if (!alive || controller.signal.aborted) return
            setError(reason?.message ? String(reason.message) : t('error.title'))
            setLoading(false)
            setSwitching(false)
          })

        return () => {
          alive = false
          controller.abort()
        }
      }, [range, loadDashboard, t])

      useEffect(() => {
        const controller = new AbortController()
        let alive = true
        setReadingLoading(true)
        loadReading(controller.signal)
          .then((data) => {
            if (!alive) return
            setReading(data)
            setReadingError('')
            setReadingLoading(false)
          })
          .catch((reason) => {
            if (!alive || controller.signal.aborted) return
            setReadingError(reason?.message ? String(reason.message) : '')
            setReadingLoading(false)
          })
        return () => {
          alive = false
          controller.abort()
        }
      }, [readingKey, loadReading])

      useEffect(() => {
        setCalendar(null)
        loadCalendar(calendarYear, false)
      }, [calendarYear, loadCalendar])

      useEffect(() => {
        loadRecommend(false)
      }, [loadRecommend])

      useEffect(() => {
        setAi(null)
        if (!dashboard || dashboard.range !== range || dashboard.stats.totalSeconds <= 0 || readingLoading) return undefined
        let cancelled = false
        let timer = null
        let attempts = 0

        const poll = async () => {
          attempts += 1
          try {
            const response = await fetch(`${API}/summary?range=${encodeURIComponent(range)}`, {
              cache: 'no-store',
              credentials: 'same-origin',
            })
            const json = await response.json().catch(() => null)
            if (cancelled) return
            if (json?.ok && json.status === 'ready' && json.text) {
              setAi({ text: json.text, model: json.model, generatedAt: json.generatedAt })
              return
            }
            if (json && (json.status === 'failed' || json.status === 'disabled' || json.status === 'empty')) return
            if (json && json.ok === false) return
          } catch {
            // The local summary remains available when the model cannot be reached.
          }
          if (!cancelled && attempts < 25) timer = setTimeout(poll, 3000)
        }

        timer = setTimeout(poll, 900)
        return () => {
          cancelled = true
          if (timer) clearTimeout(timer)
        }
      }, [range, dashboard?.syncedAt, dashboard?.stats.totalSeconds, readingLoading, reading?.fetchedAt])

      const handleSync = useCallback(async () => {
        if (syncing) return
        setSyncing(true)
        setError('')
        try {
          const response = await fetch(`${API}/sync?range=${encodeURIComponent(range)}`, {
            method: 'POST',
            cache: 'no-store',
            credentials: 'same-origin',
          })
          const json = await response.json().catch(() => null)
          if (!response.ok) throw new Error(json?.error || `同步失败（${response.status}）`)
          if (json?.dashboard && json.dashboard.range === rangeRef.current) setDashboard(json.dashboard)
          if (json?.reading) {
            setReading(json.reading)
            setReadingError('')
          }
          if (!json?.reading) setReadingKey((key) => key + 1)
          if (!json?.ok) {
            setError(json?.error ? String(json.error) : t('error.title'))
          } else {
            setError(json?.error ? String(json.error) : '')
            flashNotice(t('sync.done'))
            loadCalendar(calendarYear, true)
            loadRecommend(true)
          }
        } catch (reason) {
          setError(reason?.message ? String(reason.message) : t('error.title'))
        } finally {
          setSyncing(false)
        }
      }, [calendarYear, flashNotice, loadCalendar, loadRecommend, range, syncing, t])

      const retry = useCallback(() => {
        setLoading(true)
        setError('')
        setReadingKey((key) => key + 1)
        loadCalendar(calendarYear, true)
        loadRecommend(true)
        loadDashboard(range, undefined)
          .then((data) => {
            if (data?.range === rangeRef.current) {
              setDashboard(data)
              setError(data?.error ? String(data.error) : '')
            }
            setLoading(false)
          })
          .catch((reason) => {
            setError(reason?.message ? String(reason.message) : t('error.title'))
            setLoading(false)
          })
      }, [calendarYear, loadCalendar, loadDashboard, loadRecommend, range, t])

      if (loading && !dashboard) return h(SkeletonPage, { t })
      if (!loading && !dashboard) return h(ErrorPage, { t, message: error, onRetry: retry })

      const stats = dashboard.stats
      const parts = durationParts(stats.totalSeconds)
      const noteBooks = reading?.notebookBooks || 0
      const cached = Boolean(dashboard.stale)
      const dataRange = dashboard.range || range

      return h(
        'div',
        { className: 'wrd-page' },
        h('style', null, CSS),
        h(
          'div',
          { className: 'wrd-scroll' },
          h(
            'div',
            { className: 'wrd-inner' },
            h('h1', { className: 'wrd-sr' }, t('nav')),
            h(TopBar, {
              t,
              connected: true,
              cached,
              syncedAt: dashboard.syncedAt,
              syncing,
              onSync: handleSync,
              notice,
            }),
            h(
              'div',
              { className: 'wrd-hero' },
              h('p', { className: 'wrd-subtitle' }, t('subtitle')),
              h(Filters, { t, range, onChange: setRange, busy: switching }),
            ),
            error
              ? h(
                  'div',
                  { className: 'wrd-banner', role: 'status' },
                  h('span', null, `${dashboard.stale ? t('error.stale') : ''}${dashboard.stale && error ? ' · ' : ''}${error}`),
                  h('button', { type: 'button', className: 'wrd-banner-btn', onClick: retry }, t('error.retry')),
                )
              : null,
            h(
              'div',
              { className: `wrd-kpis${switching ? ' is-dim' : ''}` },
              h(Kpi, {
                icon: 'clock',
                label: dataRange === 'all' ? t('kpi.time') : t('kpi.timeRange'),
                value: h(React.Fragment, null, fmtInt(parts.hours), h('span', { className: 'wrd-unit' }, 'h'), String(parts.minutes).padStart(2, '0'), h('span', { className: 'wrd-unit' }, 'm')),
                sub: stats.readDays > 0 ? t('kpi.avg', { n: Math.round(stats.avgSecondsPerDay / 60) }) : '',
              }),
              h(Kpi, {
                icon: 'calendar',
                label: t('kpi.days'),
                value: fmtInt(stats.readDays),
                unit: '天',
                sub: stats.readDays > 0 ? (dataRange === 'all' ? t('kpi.years', { n: (stats.readDays / 365).toFixed(1) }) : '') : '',
              }),
              h(Kpi, {
                icon: 'book',
                label: t('kpi.books'),
                value: fmtInt(stats.booksRead),
                unit: '本',
                sub: stats.booksRead > 0 ? t('kpi.finished', { n: stats.booksFinished }) : '',
              }),
              h(Kpi, {
                icon: 'pen',
                label: t('kpi.notes'),
                value: fmtInt(stats.notes),
                unit: '条',
                sub: dataRange === 'all' && noteBooks > 0 ? t('kpi.fromBooks', { n: noteBooks }) : t('kpi.notesSub'),
              }),
            ),
            h(
              'div',
              { className: 'wrd-grid wrd-grid-3' },
              h(
                'section',
                { className: `wrd-card wrd-chart-card wrd-trend${switching ? ' is-dim' : ''}`, 'aria-label': t('trend.title') },
                h(CardHead, {
                  title: t('trend.title'),
                  sub: dashboard.trend.unit === 'year' ? t('trend.year') : dashboard.trend.unit === 'month' ? t('trend.month') : t('trend.day'),
                }),
                h(TrendChart, { trend: dashboard.trend, t }),
              ),
              h(
                'section',
                { className: `wrd-card wrd-chart-card wrd-category${switching ? ' is-dim' : ''}`, 'aria-label': t('category.title') },
                h(CardHead, { title: t('category.title'), sub: t('category.sub') }),
                h(CategoryChart, { categories: dashboard.categories, booksRead: stats.booksRead, t }),
              ),
              h(
                'section',
                { className: `wrd-card wrd-chart-card wrd-hours${switching ? ' is-dim' : ''}`, 'aria-label': t('hours.title') },
                h(CardHead, {
                  title: t('hours.title'),
                  sub: dashboard.hours.peakHour !== null
                    ? t('hours.peak', {
                        range: `${pad2(dashboard.hours.peakHour)}:00–${pad2((dashboard.hours.peakHour + 1) % 24)}:00`,
                        n: fmtHoursShort(dashboard.hours.peakSeconds),
                      })
                    : dashboard.hours.word || t('hours.sub'),
                }),
                h(HoursChart, { hours: dashboard.hours, t }),
              ),
            ),
            h(
              'div',
              { className: 'wrd-grid wrd-grid-mid' },
              h(CalendarCard, {
                data: calendar,
                loading: calendarLoading,
                error: calendarError,
                year: calendarYear,
                years: calendarYears,
                onYearChange: setCalendarYear,
                t,
              }),
              h(RecommendCard, {
                data: recommend,
                loading: recommendLoading,
                error: recommendError,
                t,
              }),
            ),
            h(
              'div',
              { className: 'wrd-grid wrd-grid-low' },
              h(SummaryCard, { summary: dashboard.summary, t, ai }),
              h(RecentCard, { reading, t, loading: readingLoading, error: readingError }),
              h(NotesCard, { reading, t, loading: readingLoading, error: readingError }),
            ),
            h('div', { className: 'wrd-footer' }, t('footer.note')),
          ),
        ),
      )
    }

    const CSS = `
.wrd-page{
  --wrd-bg:#F7F6F2;
  --wrd-surface:#FBFAF7;
  --wrd-surface-2:#F1EFE8;
  --wrd-ink:#262820;
  --wrd-ink-soft:#3C3E36;
  --wrd-muted:#85847C;
  --wrd-faint:#A9A79D;
  --wrd-line:#E9E7E0;
  --wrd-green:#526D55;
  --wrd-green-2:#7C9078;
  --wrd-warm:#B3A58A;
  --wrd-serif:"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",Georgia,serif;
  --wrd-sans:"Noto Sans SC","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,-apple-system,"Segoe UI",sans-serif;
  font-family:var(--wrd-sans);
  color:var(--wrd-ink);
  background:var(--wrd-bg);
  height:100%;
  min-height:100%;
  display:flex;
  flex-direction:column;
  overflow:hidden;
  -webkit-font-smoothing:antialiased;
  text-rendering:optimizeLegibility;
}
.wrd-page *,.wrd-page *::before,.wrd-page *::after{box-sizing:border-box}
.wrd-page button{font-family:inherit}
.wrd-page :focus-visible{outline:2px solid rgba(82,109,85,.45);outline-offset:2px}
.wrd-scroll{flex:1 1 auto;overflow-y:auto;overflow-x:hidden;scrollbar-gutter:stable}
.wrd-scroll::-webkit-scrollbar{width:10px}
.wrd-scroll::-webkit-scrollbar-thumb{background:#DCD8CE;border:3px solid var(--wrd-bg);border-radius:6px}
.wrd-inner{width:100%;max-width:1600px;margin:0 auto;padding:26px 48px 46px}
.wrd-topbar{display:flex;align-items:center;justify-content:space-between;gap:24px;min-height:34px}
.wrd-brand{display:flex;align-items:center;gap:11px;min-width:0}
.wrd-logo{color:var(--wrd-green);flex:0 0 auto;display:block}
.wrd-brand-name{font-family:var(--wrd-serif);font-size:20px;font-weight:600;letter-spacing:.08em;color:var(--wrd-ink)}
.wrd-top-actions{display:flex;align-items:center;gap:15px;font-size:11.5px;color:var(--wrd-muted);white-space:nowrap}
.wrd-conn{display:inline-flex;align-items:center;gap:7px;color:var(--wrd-ink-soft);letter-spacing:.02em}
.wrd-dot{width:6px;height:6px;border-radius:50%;background:var(--wrd-green);box-shadow:0 0 0 3px rgba(82,109,85,.09);flex:0 0 auto}
.wrd-dot.warn{background:var(--wrd-warm);box-shadow:0 0 0 3px rgba(179,165,138,.13)}
.wrd-dot.off{background:#B8B6AC;box-shadow:none}
.wrd-synced{color:var(--wrd-muted);font-variant-numeric:tabular-nums}
.wrd-iconbtn{width:29px;height:29px;border-radius:50%;border:1px solid transparent;background:transparent;color:var(--wrd-muted);display:grid;place-items:center;cursor:pointer;transition:background .18s ease,color .18s ease,border-color .18s ease;padding:0}
.wrd-iconbtn:hover:not(:disabled){background:var(--wrd-surface-2);color:var(--wrd-ink);border-color:var(--wrd-line)}
.wrd-iconbtn:disabled{cursor:default;color:var(--wrd-green)}
.wrd-notice{font-size:10.5px;color:var(--wrd-green);letter-spacing:.04em}
.wrd-spin{animation:wrd-spin 1s linear infinite}
@keyframes wrd-spin{to{transform:rotate(360deg)}}
.wrd-hero{display:flex;align-items:center;justify-content:space-between;gap:30px;margin-top:24px}
.wrd-subtitle{margin:0;font-size:14px;line-height:1.6;letter-spacing:.03em;color:var(--wrd-muted)}
.wrd-filters{display:inline-flex;align-items:center;gap:2px;padding:3px;border:1px solid var(--wrd-line);background:var(--wrd-surface);border-radius:999px;flex:0 0 auto;transition:opacity .2s ease}
.wrd-filters.is-busy{opacity:.7}
.wrd-filter{border:0;background:transparent;border-radius:999px;padding:7px 17px;font-size:12px;color:var(--wrd-muted);cursor:pointer;transition:background .18s ease,color .18s ease;letter-spacing:.05em;line-height:1.4}
.wrd-filter[aria-selected="true"]{background:var(--wrd-green);color:#FBFAF7}
.wrd-filter:hover:not([aria-selected="true"]){background:var(--wrd-surface-2);color:var(--wrd-ink)}
.wrd-banner{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:18px;padding:10px 14px;border:1px solid #E7DCC9;background:#F4EFE4;color:#6B5C45;font-size:11.5px;border-radius:9px;line-height:1.5}
.wrd-banner-btn{border:0;background:transparent;color:#6B5C45;font-size:11.5px;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:0;flex:0 0 auto}
.wrd-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:36px;padding:25px 0 23px;border-top:1px solid var(--wrd-line);border-bottom:1px solid var(--wrd-line);transition:opacity .2s ease}
.wrd-kpi{padding:0 28px;min-width:0}
.wrd-kpi:first-child{padding-left:2px}
.wrd-kpi + .wrd-kpi{border-left:1px solid var(--wrd-line)}
.wrd-kpi-label{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--wrd-muted);letter-spacing:.05em;line-height:1.4}
.wrd-kpi-icon{color:#A9A79D;flex:0 0 auto}
.wrd-kpi-value{display:flex;align-items:baseline;gap:5px;margin-top:12px;font-family:var(--wrd-serif);color:var(--wrd-ink);font-variant-numeric:tabular-nums;line-height:1;white-space:nowrap}
.wrd-kpi-value > span.wrd-unit{font-family:var(--wrd-serif);font-size:15px;color:var(--wrd-muted);margin-left:1px;font-weight:400}
.wrd-kpi-value{font-size:clamp(36px,3.7vw,52px);font-weight:500;letter-spacing:-.01em}
.wrd-kpi-sub{margin-top:12px;font-size:11px;color:var(--wrd-muted);min-height:15px;line-height:1.4}
.wrd-grid{display:grid;gap:20px;margin-top:20px}
.wrd-grid-3{grid-template-columns:minmax(0,1.55fr) minmax(0,1fr) minmax(0,1fr)}
.wrd-grid-mid{grid-template-columns:minmax(0,1.55fr) minmax(0,1fr)}
.wrd-grid-mid .wrd-card{min-height:286px}
.wrd-grid-low{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr) minmax(0,1.15fr)}
.wrd-card{background:var(--wrd-surface);border:1px solid var(--wrd-line);border-radius:16px;padding:22px 23px 20px;min-width:0;display:flex;flex-direction:column;position:relative;transition:opacity .2s ease}
.wrd-card.is-dim,.wrd-kpis.is-dim{opacity:.5}
.wrd-chart-card{min-height:342px}
.wrd-grid-low .wrd-card{min-height:296px}
.wrd-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:4px}
.wrd-card-heading{min-width:0}
.wrd-card-title{font-size:16.5px;font-weight:600;letter-spacing:.02em;color:var(--wrd-ink);margin:0;line-height:1.45}
.wrd-card-sub{font-size:11px;color:var(--wrd-muted);margin:5px 0 0;letter-spacing:.03em;line-height:1.5}
.wrd-badge{flex:0 0 auto;font-size:9.5px;letter-spacing:.08em;color:var(--wrd-green);background:rgba(82,109,85,.075);border-radius:4px;padding:3px 7px;line-height:1.4;margin-top:2px}
.wrd-badge.is-ai{color:#6E5B3E;background:rgba(179,165,138,.16)}
.wrd-chart-wrap{position:relative;width:100%;margin-top:12px;flex:1 1 auto;min-height:0}
.wrd-plot{cursor:crosshair;display:block;overflow:visible}
.wrd-axis{font-family:var(--wrd-sans);font-size:11px;fill:#A9A79D;letter-spacing:.02em}
.wrd-chart-empty{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:11px;color:var(--wrd-faint);font-size:11.5px;letter-spacing:.04em}
.wrd-empty-line{width:34px;height:1px;background:var(--wrd-line);display:block}
.wrd-peak{position:absolute;z-index:2;display:inline-flex;align-items:center;gap:4px;background:#FFFEFA;border:1px solid var(--wrd-line);border-radius:7px;padding:4px 8px;font-size:10.5px;color:var(--wrd-ink-soft);white-space:nowrap;pointer-events:none;box-shadow:0 4px 14px rgba(38,40,32,.045);font-variant-numeric:tabular-nums}
.wrd-peak-label{color:var(--wrd-muted)}
.wrd-peak-dot{color:var(--wrd-faint)}
.wrd-tip{position:absolute;z-index:3;pointer-events:none;background:#FFFEFA;border:1px solid var(--wrd-line);border-radius:8px;padding:6px 10px;font-size:10.5px;color:var(--wrd-ink);white-space:nowrap;box-shadow:0 6px 18px rgba(38,40,32,.06);transform:translate(-50%,-100%);font-variant-numeric:tabular-nums}
.wrd-tip-label{color:var(--wrd-muted);margin-bottom:2px}
.wrd-tip-value{color:var(--wrd-ink);font-weight:500}
.wrd-empty{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:11px;color:var(--wrd-faint);font-size:11.5px;letter-spacing:.04em;min-height:160px;text-align:center;padding:20px}
.wrd-cat-body{display:flex;align-items:center;gap:14px;margin-top:10px;flex:1 1 auto;min-height:0;flex-wrap:wrap;position:relative;padding-bottom:18px}
.wrd-donut-wrap{position:relative;flex:0 0 auto;width:clamp(126px,9.5vw,172px);height:clamp(126px,9.5vw,172px)}
.wrd-donut{display:block;width:100%;height:100%}
.wrd-donut-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;text-align:center;padding:0 12px}
.wrd-donut-num{font-family:var(--wrd-serif);font-size:clamp(22px,2.1vw,30px);font-weight:500;line-height:1;color:var(--wrd-ink);font-variant-numeric:tabular-nums}
.wrd-donut-unit{font-size:10.5px;color:var(--wrd-muted);margin-top:5px;letter-spacing:.04em;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wrd-legend{flex:1 1 96px;min-width:0;display:flex;flex-direction:column;gap:9px}
.wrd-legend-row{display:flex;align-items:center;gap:7px;font-size:11.5px;color:var(--wrd-ink-soft);line-height:1.3;cursor:default;transition:color .16s ease}
.wrd-legend-row.is-active{color:var(--wrd-ink)}
.wrd-legend-dot{width:6px;height:6px;border-radius:50%;flex:0 0 auto}
.wrd-legend-name{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wrd-legend-pct{color:var(--wrd-muted);font-variant-numeric:tabular-nums;flex:0 0 auto}
.wrd-cat-foot{position:absolute;left:0;right:0;bottom:0;font-size:10.5px;color:var(--wrd-faint);letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.4}
.wrd-hours-wrap{margin-top:14px}
.wrd-calendar>.wrd-card-head{align-items:center}
.wrd-years{display:flex;align-items:center;gap:1px;flex:0 0 auto;margin-top:-2px}
.wrd-year{border:0;background:transparent;color:var(--wrd-muted);font-size:10.5px;letter-spacing:.04em;padding:4px 7px;border-radius:999px;cursor:pointer;transition:background .16s ease,color .16s ease;line-height:1.4}
.wrd-year[aria-pressed="true"]{background:var(--wrd-surface-2);color:var(--wrd-ink)}
.wrd-year:hover:not([aria-pressed="true"]){color:var(--wrd-ink)}
.wrd-cal-stats{display:flex;align-items:center;flex-wrap:wrap;gap:4px 0;margin-top:8px;font-size:10.5px;color:var(--wrd-muted);letter-spacing:.02em}
.wrd-cal-stat{padding:0 13px;line-height:1.5}
.wrd-cal-stat:first-child{padding-left:0}
.wrd-cal-stat + .wrd-cal-stat{border-left:1px solid var(--wrd-line)}
.wrd-cal-plot{position:relative;margin-top:9px;flex:1 1 auto;display:flex;flex-direction:column}
.wrd-cal-svg{display:block;width:100%;overflow:visible}
.wrd-cal-label{font-family:var(--wrd-sans);font-size:9px;fill:#A9A79D;letter-spacing:.02em}
.wrd-cal-legend{display:flex;align-items:center;justify-content:flex-end;gap:4px;margin-top:5px;font-size:9px;color:var(--wrd-faint)}
.wrd-cal-swatch{width:8px;height:8px;border-radius:2px;display:block}
.wrd-cal-skeleton{margin-top:12px}
.wrd-textbtn{display:inline-flex;align-items:center;gap:4px;border:0;background:transparent;color:var(--wrd-muted);font-size:10.5px;cursor:pointer;padding:2px 0;letter-spacing:.03em;white-space:nowrap;line-height:1.5}
.wrd-textbtn:hover{color:var(--wrd-green)}
.wrd-rec-list{display:flex;flex-direction:column;margin-top:7px;flex:1 1 auto;min-height:0}
.wrd-rec{display:flex;gap:11px;align-items:center;padding:7px 0;border-bottom:1px solid var(--wrd-line);text-decoration:none;color:inherit;min-width:0}
.wrd-rec:last-child{border-bottom:0;padding-bottom:1px}
.wrd-rec:hover .wrd-rec-title{color:var(--wrd-green)}
.wrd-rec-cover{width:34px;height:48px;border-radius:3px;object-fit:cover;background:var(--wrd-surface-2);flex:0 0 auto;display:block}
.wrd-rec-cover.wrd-cover-fallback{font-size:12px}
.wrd-rec-main{min-width:0;flex:1 1 auto}
.wrd-rec-title{font-size:12.5px;line-height:1.36;color:var(--wrd-ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;transition:color .16s ease;letter-spacing:.01em}
.wrd-rec-author{font-size:10.5px;color:var(--wrd-muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.4}
.wrd-rec-reason{font-size:10px;color:var(--wrd-green);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:.01em;line-height:1.4}
.wrd-rec-foot{font-size:9px;color:var(--wrd-faint);margin-top:auto;padding-top:8px;letter-spacing:.05em;line-height:1.4}
.wrd-rec-skeleton{display:flex;flex-direction:column;gap:12px;margin-top:12px}
.wrd-rec-skeleton-row{display:flex;gap:11px;align-items:center}
.wrd-skel-rec{width:34px;height:48px;border-radius:3px;flex:0 0 auto}
.wrd-rec-skeleton-lines{flex:1 1 auto;min-width:0}
.wrd-summary-body{display:flex;flex-direction:column;gap:14px;flex:1 1 auto;margin-top:12px;min-height:0}
.wrd-summary-text{margin:0;font-size:14px;line-height:1.92;color:var(--wrd-ink-soft);letter-spacing:.015em;white-space:pre-line;max-width:66ch}
.wrd-tag{display:inline-flex;align-items:center;font-family:var(--wrd-sans);font-size:9.5px;letter-spacing:.09em;color:var(--wrd-green);background:rgba(82,109,85,.075);border-radius:3px;padding:2px 5px;margin-right:7px;vertical-align:1px;line-height:1.5}
.wrd-topics{display:flex;flex-wrap:wrap;gap:6px}
.wrd-topic{font-size:10.5px;color:var(--wrd-ink-soft);background:var(--wrd-surface-2);border-radius:999px;padding:3px 9px;letter-spacing:.03em;line-height:1.5}
.wrd-facts{margin-top:auto;border-top:1px solid var(--wrd-line);padding-top:11px}
.wrd-facts-label{font-size:9px;letter-spacing:.14em;color:var(--wrd-faint);margin-bottom:6px}
.wrd-facts-list{display:flex;flex-wrap:wrap;gap:3px 0;font-size:10.5px;color:var(--wrd-muted);line-height:1.6}
.wrd-fact + .wrd-fact::before{content:"·";color:#D3CFC4;margin:0 7px}
.wrd-feature{display:flex;gap:17px;margin-top:14px;text-decoration:none;color:inherit;min-width:0}
.wrd-feature:hover .wrd-feature-title{text-decoration:underline;text-underline-offset:4px;text-decoration-color:#C9C2B2}
.wrd-cover{width:88px;height:122px;border-radius:4px;object-fit:cover;background:var(--wrd-surface-2);flex:0 0 auto;box-shadow:0 9px 20px rgba(38,40,32,.11);display:block}
.wrd-cover-fallback{display:flex;align-items:center;justify-content:center;font-family:var(--wrd-serif);font-size:22px;color:#B3A58A;background:#EFEAE0}
.wrd-feature-main{display:flex;flex-direction:column;min-width:0;flex:1 1 auto;padding-top:2px}
.wrd-feature-title{font-family:var(--wrd-serif);font-size:19.5px;font-weight:600;line-height:1.34;margin:0;color:var(--wrd-ink);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;letter-spacing:.01em}
.wrd-feature-author{margin:6px 0 0;font-size:11.5px;color:var(--wrd-muted);line-height:1.5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wrd-progress{display:flex;align-items:center;gap:9px;margin-top:auto;padding-top:14px}
.wrd-progress-track{flex:1 1 auto;height:3px;background:var(--wrd-line);border-radius:2px;overflow:hidden}
.wrd-progress-fill{height:100%;background:var(--wrd-green);border-radius:2px}
.wrd-progress-num{font-size:10.5px;color:var(--wrd-muted);font-variant-numeric:tabular-nums;flex:0 0 auto;letter-spacing:.02em}
.wrd-mini-list{margin-top:14px;border-top:1px solid var(--wrd-line);padding-top:11px;display:flex;flex-direction:column;gap:10px}
.wrd-mini{display:flex;align-items:center;gap:10px;text-decoration:none;color:inherit;min-width:0}
.wrd-mini:hover .wrd-mini-title{color:var(--wrd-green)}
.wrd-mini-cover{width:28px;height:39px;border-radius:3px;object-fit:cover;background:var(--wrd-surface-2);flex:0 0 auto;display:block}
.wrd-mini-cover.wrd-cover-fallback{font-size:12px}
.wrd-mini-main{min-width:0;flex:1 1 auto}
.wrd-mini-title{font-size:12px;line-height:1.35;color:var(--wrd-ink-soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:color .16s ease}
.wrd-mini-meta{display:flex;align-items:center;gap:7px;margin-top:3px;font-size:10px;color:var(--wrd-muted);min-width:0}
.wrd-mini-author{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1 1 auto}
.wrd-mini-progress{flex:0 0 auto;font-variant-numeric:tabular-nums}
.wrd-mini-bar{height:2px;background:var(--wrd-line);border-radius:1px;margin-top:5px;overflow:hidden}
.wrd-mini-bar span{display:block;height:100%;background:#93A58C;border-radius:1px}
.wrd-note-body{display:flex;flex-direction:column;flex:1 1 auto;margin-top:2px;min-height:0}
.wrd-quote-mark{font-family:var(--wrd-serif);font-size:42px;line-height:1;height:26px;color:#D9D5C9;user-select:none}
.wrd-quote-link{text-decoration:none;color:inherit;display:block;min-height:0}
.wrd-quote{margin:2px 0 0;font-family:var(--wrd-serif);font-size:17.5px;line-height:1.88;letter-spacing:.015em;color:var(--wrd-ink);white-space:pre-line;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}
.wrd-quote-link:hover .wrd-quote{color:#33402F}
.wrd-quote-src{display:flex;align-items:center;flex-wrap:wrap;gap:7px;margin-top:auto;padding-top:16px;font-size:10.5px;color:var(--wrd-muted);line-height:1.5}
.wrd-kind{color:var(--wrd-green);background:rgba(82,109,85,.075);border-radius:3px;padding:1px 5px;font-size:9px;letter-spacing:.06em}
.wrd-quote-book{color:var(--wrd-ink-soft)}
.wrd-quote-author,.wrd-quote-date{color:var(--wrd-faint)}
.wrd-quote-date{margin-left:auto;font-variant-numeric:tabular-nums}
.wrd-dots{display:flex;align-items:center;gap:6px;justify-content:flex-end;margin-top:12px}
.wrd-dot-btn{width:6px;height:6px;border-radius:999px;border:0;padding:0;background:#D9D5C9;cursor:pointer;transition:width .2s ease,background .2s ease}
.wrd-dot-btn[aria-current="true"]{width:16px;background:var(--wrd-green)}
.wrd-footer{margin-top:26px;text-align:center;font-size:9.5px;color:#B7B4A9;letter-spacing:.1em}
.wrd-skel{background:#EDEAE2;border-radius:5px;animation:wrd-pulse 1.7s ease-in-out infinite}
.wrd-skel-cover{width:88px;height:122px;border-radius:4px}
.wrd-skel-lines{flex:1;min-width:0}
.wrd-card-skeleton{display:flex;gap:17px;margin-top:14px}
.wrd-notes-skeleton{margin-top:4px}
@keyframes wrd-pulse{0%,100%{opacity:.6}50%{opacity:1}}
.wrd-error{flex:1 1 auto;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;max-width:520px;padding:80px 0}
.wrd-error-mark{width:34px;height:34px;border-radius:50%;border:1px solid #DCD4C3;color:var(--wrd-warm);display:grid;place-items:center;font-family:var(--wrd-serif);font-size:16px;margin-bottom:20px}
.wrd-error-title{font-family:var(--wrd-serif);font-size:28px;font-weight:600;margin:0 0 12px;color:var(--wrd-ink)}
.wrd-error-text{font-size:13px;line-height:1.8;color:var(--wrd-muted);margin:0 0 22px;white-space:pre-wrap}
.wrd-btn{border:1px solid var(--wrd-green);background:var(--wrd-green);color:#FBFAF7;font-size:12px;letter-spacing:.06em;border-radius:999px;padding:8px 20px;cursor:pointer;transition:background .18s ease}
.wrd-btn:hover{background:#455C48}
.wrd-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
@media (max-width:1320px){
  .wrd-inner{padding:24px 34px 42px}
  .wrd-donut-wrap{width:172px;height:172px}
  .wrd-grid-3{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)}
  .wrd-trend{grid-column:1 / -1}
  .wrd-grid-mid{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)}
  .wrd-grid-low{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
  .wrd-summary{grid-column:1 / -1}
}
@media (max-width:980px){
  .wrd-donut-wrap{width:150px;height:150px}
  .wrd-kpis{grid-template-columns:1fr 1fr;row-gap:24px}
  .wrd-kpi{padding:0 18px}
  .wrd-kpi:nth-child(3){border-left:0;padding-left:2px}
  .wrd-kpi:nth-child(3),.wrd-kpi:nth-child(4){border-top:1px solid var(--wrd-line);padding-top:22px}
  .wrd-grid-3,.wrd-grid-low,.wrd-grid-mid{grid-template-columns:1fr}
  .wrd-trend,.wrd-summary{grid-column:auto}
  .wrd-hero{flex-direction:column;align-items:flex-start;gap:18px}
  .wrd-topbar{flex-wrap:wrap;gap:12px}
  .wrd-top-actions{flex-wrap:wrap;gap:10px}
}
@media (max-width:620px){
  .wrd-inner{padding:20px 18px 36px}
  .wrd-kpis{grid-template-columns:1fr}
  .wrd-kpi{padding:0 2px}
  .wrd-kpi + .wrd-kpi{border-left:0;border-top:1px solid var(--wrd-line);padding-top:22px}
  .wrd-kpi:nth-child(3){border-top:1px solid var(--wrd-line)}
  .wrd-filters{width:100%;justify-content:space-between}
  .wrd-filter{flex:1 1 0;padding:7px 8px}
  .wrd-cover{width:74px;height:104px}
}
@media (prefers-reduced-motion:reduce){
  .wrd-spin,.wrd-skel{animation:none!important}
  .wrd-page *{transition:none!important}
}
`

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        const translate = ctx.locale.bind(NS)
        const t = (key, vars) => {
          let text = ''
          try {
            text = translate(key, vars)
          } catch {
            text = ''
          }
          if (!text || text === key) {
            const active = String(ctx.locale.getLocale()?.active ?? '')
            text = (active.startsWith('zh') ? ZH[key] : EN[key] || ZH[key]) || key
          }
          if (vars && text) {
            for (const [name, value] of Object.entries(vars)) {
              text = text.split(`{${name}}`).join(String(value))
            }
          }
          return text
        }

        for (const locale of ['zh', 'zh-CN', 'zh-Hans', 'en', 'en-US']) {
          ctx.effect(() => {
            try {
              return ctx.locale.register(NS, locale, locale.startsWith('zh') ? ZH : EN)
            } catch {
              return () => {}
            }
          })
        }

        function PanelIcon(props) {
          const size = Number(props?.size) || 20
          return h(
            'svg',
            {
              viewBox: '0 0 24 24',
              width: size,
              height: size,
              fill: 'none',
              stroke: 'currentColor',
              strokeWidth: props?.active ? 1.9 : 1.55,
              strokeLinecap: 'round',
              strokeLinejoin: 'round',
              'aria-hidden': 'true',
              style: { display: 'block', opacity: props?.active ? 1 : 0.84 },
            },
            h('path', { d: 'M3.5 5.6A5.4 5.4 0 0 1 9 7.8v11a5.4 5.4 0 0 0-5.5-2.2V5.6Z' }),
            h('path', { d: 'M20.5 5.6A5.4 5.4 0 0 0 15 7.8v11a5.4 5.4 0 0 1 5.5-2.2V5.6Z' }),
            h('path', { d: 'M12 8v10.8' }),
          )
        }

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
        }, function WereadDashboardPage() {
          return h(Dashboard, { t })
        }))

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 6,
          label: () => t('nav'),
        }, PanelIcon))
      },
    }
  },
})
