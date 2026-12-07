# `@civilization/dsh-plugin-index`

DeepSeek Harness (DSH) **第三方插件市场索引仓库**（遵循 DSH Format 1 `plugin-market-index` 规范）。

在 DSH Web 端 **「插件 → 发现 → 添加索引源」** 中填入下面的索引地址，即可直接浏览、检索并一键安装由 `civilization-os` 维护的 11 款增强插件。

---

## 🔗 索引源 URL

- **GitHub Raw 主地址**（推荐）：
  ```text
  https://raw.githubusercontent.com/civilization-os/dsh-plugin-index/main/index.json
  ```
- **jsDelivr CDN 镜像**（国内直连加速可选）：
  ```text
  https://cdn.jsdelivr.net/gh/civilization-os/dsh-plugin-index@main/index.json
  ```

---

## 🧭 使用方式

1. 打开 DSH 左侧导航栏 **「插件」** → 切换到 **「发现」** 标签页；
2. 点击 **「+ 添加索引源」**；
3. 粘贴上方任意一个 `index.json` URL 并点击 **「+ 添加」**；
4. 添加成功后即可按分类浏览卡片并点击安装所需插件。

> **协作插件推荐组合**：同时安装 **`@civilization/dsh-team-studio`**（Team 协作指挥台）与 **`@civilization/dsh-intent-guard`**（意图对齐守卫），可解锁多专家分工看板 + 总目标对齐核验的完整联动体验。

---

## 📦 已收录插件清单（共 11 款）

| 分类 | 包名 | 插件名称 | 当前版本 | 核心能力 | 源码仓库 |
| :--- | :--- | :--- | :---: | :--- | :--- |
| 智能协作与守卫 | `@civilization/dsh-team-studio` | **Team 协作指挥台** | `0.1.1` | Linear 2.0 风格右侧指挥台、专家预设与写范围守卫、二级汇报钻取与任务清单 | [dsh-team-studio](https://github.com/civilization-os/dsh-team-studio) |
| 智能协作与守卫 | `@civilization/dsh-intent-guard` | **意图对齐守卫** | `0.2.1` | 低推理旁路解析用户意图，回合结束前自动核验目标一致性并触发纠偏 | [dsh-intent-guard](https://github.com/civilization-os/dsh-intent-guard) |
| 可视化与知识库 | `@civilization/deepseek-genui` | **GenUI 交互组件工坊** | `1.0.5` | 7 维富媒体生成式 UI 工作台，内置离线 Mermaid、ReactFlow 与交互图表 | [deepseek-harness-genui](https://github.com/civilization-os/deepseek-harness-genui) |
| 工作区与开发工具 | `@civilization/dsh-git-workbench` | **Git 版本控制工作台** | `0.4.10` | 多泳道 DAG 提交图谱、工作区 Diff 比对、标签管理与分支切换胶囊 | [dsh-git-workbench](https://github.com/civilization-os/dsh-git-workbench) |
| 工作区与开发工具 | `@civilization/dsh-workspace-files` | **工作区文件增强** | `0.4.0` | 增强工作区文件树浏览、即时模糊检索与一键 `@-mention` 引用 | [dsh-workspace-files](https://github.com/civilization-os/dsh-workspace-files) |
| 工作区与开发工具 | `@civilization/deepseek-harness-skill-mcp` | **技能与 MCP 中心** | `0.3.6` | 左侧栏统一管理自定义 Skill 目录、热插拔 Stdio/HTTP/SSE MCP 与工具白名单 | [dsh-skill-mcp](https://github.com/civilization-os/dsh-skill-mcp) |
| 浏览器与桌面自动化 | `@civilization/deepseek-harness-playwright` | **Playwright 浏览器驱动** | `0.9.4` | 本机 Chrome/Edge 自动化控制、DOM 提取、信任域管控与 Runbook 调试 | [dsh-playwright](https://github.com/civilization-os/dsh-playwright) |
| 浏览器与桌面自动化 | `@civilization/dsh-computer-operator` | **桌面操作助手** | `0.1.0` | 基于 Windows 原生接口与多模态视觉定位的键鼠与窗口桌面自动化 | [dsh-computer-operator](https://github.com/civilization-os/dsh-computer-operator) |
| 可视化与知识库 | `@civilization/dsh-drawio` | **Draw.io 架构白板** | `0.4.6` | 本地离线 Draw.io 编辑器集成与模型自动绘制/编辑流程图工具 | [dsh-drawio](https://github.com/civilization-os/dsh-drawio) |
| 可视化与知识库 | `@civilization/dsh-obsidian` | **Obsidian 知识库联动** | `0.1.6` | 本地 Obsidian Vault 嗅探、活跃笔记感知、双链图谱与客户端唤起 | [dsh-obsidian](https://github.com/civilization-os/dsh-obsidian) |
| 安全与远程访问 | `@civilization/dsh-auth-login` | **密码登录与免 Token 访问** | `0.1.0` | 移动端/桌面端密码登录界面、HMAC-SHA256 会话 Cookie 与防暴力破解 | [dsh-auth-login](https://github.com/civilization-os/dsh-auth-login) |

---

## 🛠️ 维护与校验 `index.json`

当任意插件在 GitHub 推送了新版本提交后，运行以下脚本即可自动从各仓库读取 `package.json` 版本号、图标和远端最新 40 位 commit SHA，重新生成并调用 DSH 官方 `parseMarketIndex()` 校验 [index.json](./index.json)：

```powershell
cd dsh-plugin-index
node scripts/build-index.mjs
```
