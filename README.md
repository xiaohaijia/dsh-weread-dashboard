# dsh-weread-dashboard

> 微信读书工作台 · **WeRead Workspace** for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)

把真实微信读书数据汇聚成一块极简、克制、可阅读的工作台。只保留一个侧栏入口「微信读书工作台」，所有阅读数据、图表、阅读日历、个性化推荐、AI 总结与笔记都集中在一个页面中。

> 本项目是第三方社区插件，不是 DeepSeek 或微信读书官方项目。

## 命名

项目遵循 DSH 插件的命名习惯：

| 项目 | 名称 |
| --- | --- |
| GitHub 仓库 / 包名 | `dsh-weread-dashboard` |
| 插件行 id | `weread-dashboard` |
| 侧栏入口 | `微信读书工作台`（英文环境为 `WeRead Workspace`） |
| 页面标题 | 微信读书工作台 |
| 客户端模块 id | `dsh-weread-dashboard` |

`dsh-` 前缀 + 领域/功能名，kebab-case，与 `dsh-plugin-manager`、`dsh-session-title`、`dsh-tool-web` 等官方包保持一致；仓库名与包名相同，便于本地安装和后续发布。

## 功能

- **单入口工作台**：左侧只增加一个入口，没有书架、笔记、统计等二级菜单。
- **核心指标**：累计阅读时长、有效阅读天数、读过的书 / 读完数量、个人笔记总量。
- **阅读趋势**：全部按年、本年按月、本月 / 本周按日；平滑面积图，悬停查看数值。
- **阅读分类分布**：真实分类的环形图，悬停显示占比、时长和书籍数量。
- **阅读时段偏好**：24 小时柱状图，显示最常阅读的时段。
- **阅读日历**：全年每日热力图，支持 2026 / 2025 / 2024 切换；显示阅读天数、最长连续天数、全年总时长，悬停查看每一天。
- **为你推荐**：读取微信读书个性化推荐，每次展示 3 本，支持换一批；推荐理由会结合你常读的分类或读过的作者。
- **AI 阅读总结**：基于真实统计、分类、时段、趋势、书籍与笔记生成；区分「客观数据」和「推断」，失败时回退到本地数据归纳。
- **最近在读**：真实封面、作者、阅读进度，点击打开微信读书详情页。
- **值得回顾的笔记**：从真实划线和个人想法中挑选，杂志式引文排版，支持切换。
- **同步与缓存**：手动同步刷新全部模块；接口异常时回退上次缓存并提示。

## 数据来源

- 数据通过微信读书 Agent API Gateway 获取，依赖已安装的 `weread-skills` 能力与 `WEREAD_API_KEY`。
- 所有数字、书名、封面、划线、想法均来自当前账号的真实数据，没有示例数据或编造内容。
- API Key 只在 Host 进程内使用，不会发送到浏览器。
- AI 总结使用 DSH 当前配置的默认模型（通过 `ctx.llm` 调用）；生成时会把聚合后的阅读数据发送给该模型。可在配置中关闭 `aiSummary`。

## 安装

### 前置条件

- DeepSeek Harness（Web profile，包含 `@deepseek-ai/dsh-base` 与 `@deepseek-ai/dsh-web-app`）
- 可用的微信读书 `WEREAD_API_KEY`
- Node.js 20+

### 步骤

1. 克隆仓库到本地任意目录：

   ```bash
   git clone https://github.com/xiaohaijia/dsh-weread-dashboard.git
   ```

2. 在 DSH 中从本地目录安装 bundle：
   - 让 Agent 调用 `plugin_manager install_bundle`，`target` 指向本目录的绝对路径；或
   - 使用你所在版本的插件管理器提供的本地 bundle 安装入口。

3. 配置微信读书 API Key（任选一种）：
   - 插件配置中的 `apiKey`；
   - 系统环境变量 `WEREAD_API_KEY`，设置后重启 DSH；
   - 文件 `~/.weread/api-key`（第一行）；
   - Windows 用户环境变量（插件会从注册表读取，设置后重启 DSH）。

4. 重启或刷新 DSH 页面，左侧出现书本图标，悬停显示「微信读书工作台」。

本项目是纯 JavaScript 插件，无需构建步骤，也没有运行时 npm 依赖。

## 配置

配置位于本包的 `cordis.patch.yml`，安装后可通过 DSH 的配置编辑器或 profile patch 覆盖：

```yaml
- insert:
    - id: weread-dashboard
      name: 'dsh-weread-dashboard'
      config:
        cacheTtlMinutes: 10
        readingCacheTtlMinutes: 30
        calendarCacheTtlMinutes: 60
        recommendCacheTtlMinutes: 30
        aiSummary: true
        # apiKey: 'wrk-...'   # 可选；更推荐使用环境变量
```

| 字段 | 默认值 | 说明 |
| --- | --- | --- |
| `cacheTtlMinutes` | `10` | 阅读统计缓存时间 |
| `readingCacheTtlMinutes` | `30` | 书架、笔记、最近在读缓存时间 |
| `calendarCacheTtlMinutes` | `60` | 阅读日历缓存时间 |
| `recommendCacheTtlMinutes` | `30` | 个性化推荐缓存时间 |
| `aiSummary` | `true` | 是否生成 AI 阅读总结 |
| `apiKey` | 空 | 可选，覆盖环境变量中的 Key |

## 结构

```text
dsh-weread-dashboard/
├── index.js                 # Host 插件入口，注册 HTTP 路由
├── lib/
│   ├── weread.js            # 微信读书网关、Key 解析、磁盘缓存
│   ├── dashboard.js         # 统计、趋势、分类、时段、总结聚合
│   ├── summary.js           # 本地数据归纳（AI 失败时回退）
│   ├── ai.js                # AI 总结生成、指纹缓存
│   ├── reading.js           # 最近在读、值得回顾的笔记
│   ├── calendar.js          # 阅读日历（按日聚合）
│   ├── recommend.js         # 个性化推荐与推荐理由
│   └── service.js           # 路由与缓存编排
├── client.js                # Web 客户端：侧栏入口 + 主面板 + 全部 UI
├── locale/                  # 插件管理器中显示的多语言元数据
├── icon.svg                 # 插件图标
├── cordis.patch.yml         # bundle patch
└── package.json
```

Host 端提供：

- `GET /weread-dashboard/api/dashboard?range=all|year|month|week`
- `GET /weread-dashboard/api/reading`
- `GET /weread-dashboard/api/calendar?year=YYYY`
- `GET /weread-dashboard/api/recommendations`
- `GET /weread-dashboard/api/summary?range=...`
- `POST /weread-dashboard/api/sync?range=...`
- `GET /weread-dashboard/api/cover?url=...`（封面同源代理）
- `GET /weread-dashboard/api/health`

## 缓存与隐私

- 数据缓存位置：`~/.dsh/cache/weread-dashboard/`。
- 缓存只在本机，不发送到第三方；微信读书 API Key 不进入浏览器。
- AI 总结会把聚合后的阅读统计、书名、分类与笔记摘要发送给 DSH 当前配置的模型；如果在意隐私，可将 `aiSummary` 设为 `false`。
- 本项目不包含遥测、统计上报或远程日志。

## 已知限制

- 阅读日历通过逐月调用 `/readdata/detail` 聚合（当前年份 11–12 次请求），首次加载需要几秒，之后走 60 分钟缓存。
- 年度接口不返回小时级分布，因此「本年」筛选下时段偏好可能为空状态。
- 本月 / 本周可能因为当前没有阅读记录而显示空状态，这是真实数据，不是加载失败。
- 个性化推荐来自微信读书算法；推荐理由会结合你的分类 / 作者偏好，但推荐结果本身由微信读书提供。
- AI 总结依赖 DSH 已配置的模型；模型不可用时会显示本地归纳，不影响其他模块。
- 功能、槽位注册与接口联调在 DSH Web 环境完成；响应式样式已实现，但未逐像素验证。
- 微信读书 Skill / 网关字段可能随版本变化；当前离线按 Skill `1.0.4` 文档实现。

## 开发

- 纯 ESM / JavaScript，无构建。
- 语法检查：

  ```bash
  node --check index.js
  node --check client.js
  for f in lib/*.js; do node --check "$f"; done
  ```

- 修改客户端后刷新 DSH 页面即可；Host 端修改需重启或重新加载插件。

## 免责声明

本项目为第三方社区作品，与微信读书、腾讯及 DeepSeek 官方无关。使用前请确认你拥有相应 API 的访问权限，并自行承担数据与账号相关风险。

## License

[MIT](LICENSE)
