import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoDir = path.resolve(__dirname, '..')
const workspaceRoot = path.resolve(repoDir, '..')

const FALLBACK_AUTH_SVG = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">',
  '<rect x="3" y="11" width="18" height="11" rx="2"/>',
  '<path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  '</svg>',
].join('')

/**
 * 在生成市场索引图标时，为仅含 currentColor 线条的 24x24 SVG 自动包裹彩色圆角底框，
 * 避免在 <img src="data:image/svg+xml;..."> 中失去主题继承而显示为暗色线条。
 */
function formatMarketSvg(svgRaw, gradient) {
  if (!gradient || !svgRaw.includes('currentColor')) {
    return svgRaw
  }
  const innerMatch = svgRaw.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i)
  if (!innerMatch) return svgRaw
  const strokeWidthMatch = svgRaw.match(/stroke-width="([^"]+)"/i)
  const strokeWidth = strokeWidthMatch?.[1] ?? '1.9'
  const inner = innerMatch[1].replaceAll('currentColor', '#ffffff').trim()
  const [fromColor, toColor] = gradient
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">',
    `<defs><linearGradient id="bg" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse"><stop stop-color="${fromColor}"/><stop offset="1" stop-color="${toColor}"/></linearGradient></defs>`,
    '<rect x="4" y="4" width="56" height="56" rx="14" fill="url(#bg)"/>',
    `<g transform="translate(14 14) scale(1.5)" fill="none" stroke="#ffffff" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`,
    '</svg>',
  ].join('')
}

function toSvgDataUri(svgRaw) {
  return `data:image/svg+xml;base64,${Buffer.from(svgRaw, 'utf8').toString('base64')}`
}

const CATALOG = [
  {
    dir: 'dsh-team-studio',
    repo: 'dsh-team-studio',
    iconBg: ['#6366f1', '#4338ca'],
    title: { en: 'Team Studio', zh: 'Team 协作指挥台' },
    description: {
      en: 'Multi-Agent collaboration studio sidebar with role presets, read-only & write-scope guardrails, drill-down deliverables, task board, and Intent Guard integration.',
      zh: 'Multi-Agent 协作指挥台：内置专家角色模板、只读与 write_scopes 写范围守卫、二级汇报钻取、任务与产物看板，并联动 Intent Guard 实现总意图对齐。',
    },
    category: 'agent-collaboration',
    labels: ['recommended', 'sidebar-right', 'guardrails'],
    keywords: ['multi-agent', 'team', 'orchestration', 'subagent', 'write-guard', 'sidebar'],
    featured: 100,
  },
  {
    dir: 'dsh-intent-guard',
    repo: 'dsh-intent-guard',
    iconBg: ['#10b981', '#047857'],
    title: { en: 'Intent Guard', zh: '意图对齐守卫' },
    description: {
      en: 'Lightweight sidecar intent parser and turn-end alignment verifier using low-reasoning checks to prevent goal drift and trigger automatic steering.',
      zh: '轻量旁路意图解析与目标一致性校验守卫：低推理旁路提炼目标清单，结束前核验执行结果并自动触发偏差纠偏。',
    },
    category: 'agent-collaboration',
    labels: ['recommended', 'guardrails'],
    keywords: ['intent', 'guardrails', 'verification', 'alignment', 'steering'],
    featured: 95,
  },
  {
    dir: 'deepseek-genui',
    repo: 'deepseek-harness-genui',
    title: { en: 'GenUI Interactive Studio', zh: 'GenUI 交互组件工坊' },
    description: {
      en: '7-dimensional rich generative UI workbench for DSH featuring offline Mermaid diagrams, ReactFlow graphs, interactive charts, and host-isolated rendering.',
      zh: 'DSH 富媒体交互组件工作台：支持离线 Mermaid、ReactFlow 拓扑图、交互式数据可视化图表及宿主隔离渲染。',
    },
    category: 'knowledge-ui',
    labels: ['recommended', 'sidebar-left'],
    keywords: ['genui', 'generative-ui', 'mermaid', 'reactflow', 'visualization'],
    featured: 90,
  },
  {
    dir: 'dsh-git-workbench',
    repo: 'dsh-git-workbench',
    title: { en: 'Git Workbench', zh: 'Git 版本控制工作台' },
    description: {
      en: 'IDEA-grade Git workbench sidebar featuring a multi-lane DAG commit graph, diff inspector, tag management, branch pill switcher, and AI Git tools.',
      zh: 'IDEA 级 Git 版本控制工作台：多泳道 DAG 提交图谱、工作区 Diff 比对、标签管理、底部分支切换胶囊及模型 Git 工具集。',
    },
    category: 'workspace',
    labels: ['recommended', 'sidebar-right'],
    keywords: ['git', 'dag', 'diff', 'version-control', 'branch', 'sidebar'],
    featured: 88,
  },
  {
    dir: 'dsh-workspace-files',
    repo: 'dsh-workspace-files',
    title: { en: 'Workspace Files+', zh: '工作区文件增强' },
    description: {
      en: 'Enhanced right-sidebar workspace file explorer with instant fuzzy search, dual-view navigation, and one-click @-mention rich tag insertion.',
      zh: '增强型右侧栏工作区文件浏览器：支持即时模糊检索、目录树双视图跳转与一键向输入框插入官方 @-mention 引用标签。',
    },
    category: 'workspace',
    labels: ['sidebar-right'],
    keywords: ['files', 'explorer', 'search', 'mention', 'workspace'],
    featured: 82,
  },
  {
    dir: 'dsh-skill-mcp',
    repo: 'dsh-skill-mcp',
    title: { en: 'Skill & MCP Hub', zh: '技能与 MCP 中心' },
    description: {
      en: 'Unified left-sidebar hub for scanning custom external Skills, hot-plugging Stdio/HTTP/SSE MCP servers, and managing global tool allowlists.',
      zh: '左侧栏一级技能与 MCP 服务中枢：支持扫描自定义 Skill 目录、热插拔 Stdio/HTTP/SSE MCP 服务以及工具权限白名单管理。',
    },
    category: 'workspace',
    labels: ['sidebar-left'],
    keywords: ['skill', 'mcp', 'tools', 'stdio', 'sse'],
    featured: 80,
  },
  {
    dir: 'dsh-playwright',
    repo: 'dsh-playwright',
    title: { en: 'Playwright Browser Driver', zh: 'Playwright 浏览器驱动' },
    description: {
      en: 'Native Chrome/Edge browser automation driver with DOM extraction, trusted origin policies, sensitive header control, and reusable Runbook debugging.',
      zh: '本机 Chrome/Edge 浏览器自动化驱动：支持网页交互、DOM 树提取、安全信任域管控与 Runbook 录制回放调试工作台。',
    },
    category: 'automation',
    labels: ['sidebar-left'],
    keywords: ['playwright', 'browser', 'automation', 'runbook', 'e2e'],
    featured: 78,
  },
  {
    dir: 'dsh-computer-operator',
    repo: 'dsh-computer-operator',
    title: { en: 'Windows Computer Operator', zh: '桌面操作助手' },
    description: {
      en: 'Windows native desktop automation plugin with multimodal visual grounding, mouse/keyboard control, window actions, and safety safeguards.',
      zh: '基于 Windows 原生接口与多模态视觉定位的桌面自动化插件，支持鼠标键盘操作、窗口交互与安全护栏。',
    },
    category: 'automation',
    labels: ['windows'],
    keywords: ['computer-use', 'desktop', 'windows', 'gui', 'automation'],
    featured: 75,
  },
  {
    dir: 'dsh-drawio',
    repo: 'dsh-drawio',
    title: { en: 'Draw.io Whiteboard', zh: 'Draw.io 架构白板' },
    description: {
      en: 'Offline local Draw.io diagram editor inside DSH for previewing/editing .drawio files and generating architecture diagrams via AI tools.',
      zh: '本地离线 Draw.io 流程图与架构图编辑器：工作台直接预览编辑 .drawio 文件，并内置 AI 自动绘图与改图工具。',
    },
    category: 'knowledge-ui',
    labels: [],
    keywords: ['drawio', 'diagram', 'architecture', 'flowchart', 'whiteboard'],
    featured: 72,
  },
  {
    dir: 'dsh-obsidian',
    repo: 'dsh-obsidian',
    title: { en: 'Obsidian Knowledge Bridge', zh: 'Obsidian 知识库联动' },
    description: {
      en: 'Right-sidebar integration for local Obsidian vaults featuring active note awareness, backlink graph navigation, and agent note tools.',
      zh: '原生联动本地 Obsidian 知识库：自动嗅探活动 Vault、活跃笔记感知、双链拓扑图谱及一键唤起客户端。',
    },
    category: 'knowledge-ui',
    labels: ['sidebar-right'],
    keywords: ['obsidian', 'notes', 'vault', 'knowledge-graph', 'markdown'],
    featured: 70,
  },
  {
    dir: 'dsh-auth-login',
    repo: 'dsh-auth-login',
    iconBg: ['#0ea5e9', '#1d4ed8'],
    title: { en: 'Password Auth & Remote Access', zh: '密码登录与免 Token 访问' },
    description: {
      en: 'Replaces URL launch tokens with a mobile-friendly password login page, HMAC-SHA256 session cookies, brute-force protection, and LAN/proxy host compatibility.',
      zh: '以响应式密码登录页与 HMAC-SHA256 签名 Cookie 替代 URL 启动 Token，支持局域网/反代/移动端直接安全访问。',
    },
    category: 'security',
    labels: ['guardrails'],
    keywords: ['auth', 'login', 'password', 'remote-access', 'security', 'cookie'],
    featured: 68,
  },
]

function resolveRemoteHead(repo, url, dirPath) {
  let lastErr = null
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const lsOut = execSync(`git ls-remote ${url}.git HEAD`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
      const commit = lsOut.split(/\s+/)[0]
      if (/^[0-9a-f]{40}$/.test(commit)) return commit
      lastErr = new Error(`Unexpected ls-remote output: ${lsOut}`)
    } catch (err) {
      lastErr = err
    }
  }
  try {
    const sha = execSync(`gh api repos/civilization-os/${repo}/commits/HEAD --jq .sha`, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim()
    if (/^[0-9a-f]{40}$/.test(sha)) return sha
  } catch (err) {
    lastErr = err
  }
  try {
    const localTracking = execSync(`git -C "${dirPath}" rev-parse --verify origin/main`, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim()
    if (/^[0-9a-f]{40}$/.test(localTracking)) {
      console.warn(`! ${repo} 使用本地 origin/main (${localTracking.slice(0, 7)})，因远程查询失败: ${lastErr?.message}`)
      return localTracking
    }
  } catch {
    // 忽略
  }
  throw new Error(`Invalid remote HEAD commit for ${url}: ${lastErr?.message ?? 'unknown error'}`)
}

const plugins = CATALOG.map((item) => {
  const dirPath = path.join(workspaceRoot, item.dir)
  const pkg = JSON.parse(fs.readFileSync(path.join(dirPath, 'package.json'), 'utf8'))
  const url = `https://github.com/civilization-os/${item.repo}`
  const commit = resolveRemoteHead(item.repo, url, dirPath)

  let ts = Math.floor(Date.now() / 1000)
  try {
    const rawTs = execSync(`git -C "${dirPath}" show -s --format=%ct ${commit}`, { encoding: 'utf8' }).trim()
    if (/^\d+$/.test(rawTs)) ts = Number(rawTs)
  } catch {
    // 保留当前时间戳回退
  }

  const iconFile = path.join(dirPath, 'icon.svg')
  const svgRaw = fs.existsSync(iconFile) ? fs.readFileSync(iconFile, 'utf8') : FALLBACK_AUTH_SVG
  const marketSvg = formatMarketSvg(svgRaw, item.iconBg)

  return {
    name: pkg.name,
    title: item.title,
    description: item.description,
    icon: toSvgDataUri(marketSvg),
    author: typeof pkg.author === 'string' && pkg.author.trim() ? pkg.author : 'civilization-os',
    homepage: `${url}#readme`,
    repository: { url },
    metadata: {
      category: item.category,
      keywords: item.keywords,
      labels: item.labels,
      sortKeys: {
        featured: item.featured,
        updated: ts,
      },
    },
    versions: [
      {
        version: pkg.version,
        publishTimestamp: ts,
        source: {
          type: 'git',
          url,
          commit,
        },
        engines: {
          ...(pkg.engines?.dsh ? { dsh: pkg.engines.dsh } : { dsh: '>=0.2.0 <0.3.0' }),
        },
      },
    ],
  }
})

const indexDoc = {
  format: 1,
  title: {
    en: 'Civilization OS DSH Plugin Market',
    zh: 'Civilization OS 插件市场索引',
  },
  description: {
    en: 'Curated DeepSeek Harness (DSH) ecosystem plugins by civilization-os: multi-agent collaboration, intent verification, Git DAG workbench, GenUI, Playwright, Skill/MCP, and Obsidian.',
    zh: 'Civilization OS 维护的 DeepSeek Harness (DSH) 扩展生态索引：收录多 Agent 协作指挥台、意图一致性守卫、Git 工作台、GenUI、Obsidian、Playwright、Skill/MCP 等 11 款插件。',
  },
  metadata: {
    categories: {
      'agent-collaboration': { title: { en: 'Agents & Guardrails', zh: '智能协作与守卫' } },
      workspace: { title: { en: 'Workspace & DevTools', zh: '工作区与开发工具' } },
      automation: { title: { en: 'Browser & Desktop', zh: '浏览器与桌面自动化' } },
      'knowledge-ui': { title: { en: 'UI & Knowledge', zh: '可视化与知识库' } },
      security: { title: { en: 'Security & Remote Access', zh: '安全与远程访问' } },
    },
    labels: {
      recommended: { title: { en: 'Recommended', zh: '精选推荐' } },
      'sidebar-right': { title: { en: 'Right Sidebar', zh: '右侧栏' } },
      'sidebar-left': { title: { en: 'Left Sidebar', zh: '左侧栏' } },
      guardrails: { title: { en: 'Guardrails', zh: '护栏增强' } },
      windows: { title: { en: 'Windows', zh: 'Windows' } },
    },
    sortKeys: {
      featured: { title: { en: 'Featured', zh: '综合推荐' }, order: 'desc' },
      updated: { title: { en: 'Recently Updated', zh: '最近更新' }, order: 'desc' },
    },
  },
  plugins,
}

const outPath = path.join(repoDir, 'index.json')
fs.writeFileSync(outPath, `${JSON.stringify(indexDoc, null, 2)}\n`, 'utf8')
console.log(`Generated ${outPath} with ${plugins.length} plugins.`)

// 若本机已安装官方 @deepseek-ai/dsh-plugin-market-index，顺带用官方 parseMarketIndex 做严格格式校验
const candidateValidators = [
  process.env.DSH_MARKET_INDEX_MODULE,
  path.join(process.env.APPDATA || '', 'npm/node_modules/@deepseek-ai/dsh/node_modules/@deepseek-ai/dsh-plugin-market-index/lib/index.js'),
].filter(Boolean)

for (const modPath of candidateValidators) {
  if (!fs.existsSync(modPath)) continue
  const { parseMarketIndex, marketInstallTarget } = await import(pathToFileURL(modPath).href)
  const parsed = parseMarketIndex(indexDoc, 'https://raw.githubusercontent.com/civilization-os/dsh-plugin-index/main/index.json')
  console.log(`Official parseMarketIndex validated OK: ${parsed.plugins.length} plugins.`)
  console.log('Sample install target:', marketInstallTarget(parsed.plugins[0].name, parsed.plugins[0].versions[0]))
  break
}
